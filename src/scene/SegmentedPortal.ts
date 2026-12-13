import * as THREE from 'three';
import { syncWinterGrid, winterGLSL } from './AuroraSky';
import type { AudioMetrics } from '../audio/AudioEngine';

/**
 * High-contrast dark-studio HDR-style PMREM environment map for glass baubles & couture gifts.
 */
export function createStudioEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#020104');

  const softboxes: Array<{ pos: [number, number, number]; scale: [number, number, number]; color: string }> = [
    { pos: [12, 9, 10], scale: [14, 1.1, 0.2], color: '#ffffff' },
    { pos: [-11, 7, 9], scale: [12, 0.9, 0.2], color: '#ffd6ee' },
    { pos: [0, 13, 4], scale: [18, 0.8, 0.2], color: '#ff9fd2' },
    { pos: [11, -8, 9], scale: [11, 1.0, 0.2], color: '#f472b6' },
    { pos: [-10, -7, 6], scale: [10, 0.9, 0.2], color: '#a5f3fc' },
    { pos: [0, 4, -14], scale: [16, 1.2, 0.2], color: '#e9d5ff' },
    { pos: [7, 11, -8], scale: [9, 0.8, 0.2], color: '#fde68a' },
  ];

  softboxes.forEach(({ pos, scale, color }) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color }));
    m.position.set(...pos);
    m.scale.set(...scale);
    m.lookAt(0, 0, 0);
    envScene.add(m);
  });

  const rt = pmrem.fromScene(envScene, 0.015);
  pmrem.dispose();
  return rt.texture;
}

// One nearest-sampled ramp per mineral. These are display-referred colours,
// following Batch 1's compositor. The PMREM above stays available to the gifts.
function cutPalette(): THREE.DataTexture {
  const rows = [
    ['34142f','692348','9f355f','cf5282','f472b6','ffafd0','ffe2dc','fff6d5'],
    ['1c173a','3e225c','66398a','9452ba','c084fc','d6a6ff','f1d5ff','fff1fa'],
    ['102141','183d5d','286c86','3fa6b7','5eead4','9df6e9','d2fff4','fffde1'],
    ['402036','773947','b56553','d6a169','f3d79b','ffe5b0','fff4d4','fffef5'],
    ['311630','562040','85305f','ba4474','ec769c','ffbc9f','ffdfac','fff7dc'],
  ];
  const bytes = new Uint8Array(8 * rows.length * 4);
  rows.forEach((row, y) => row.forEach((hex, x) => {
    const rgb = parseInt(hex, 16);
    bytes.set([rgb >> 16, (rgb >> 8) & 255, rgb & 255, 255], (8*y+x)*4);
  }));
  const tex = new THREE.DataTexture(bytes, 8, rows.length);
  tex.minFilter = tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

const cutVertex = /* glsl */ `
  attribute vec3 aCut;
  varying vec3 vCut;
  varying float vLight;
  void main() {
    vec3 n = normalMatrix * normal;
    n *= inversesqrt(max(dot(n, n), 1e-8));
    vLight = dot(n, vec3(-0.49, 0.71, 0.501));
    vCut = aCut;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const cutFragment = /* glsl */ `
  uniform sampler2D uPalette;
  uniform float uTime, uOpacity, uEnergy, uCore;
  varying vec3 vCut;
  varying float vLight;
  ${winterGLSL.palette}
  ${winterGLSL.bayer}
  void main() {
    float t = uTime * 1.75;
    float pulse = 0.88 + 0.12 * sin(t);
    float phase = 0.5 + 0.5 * cos(vCut.z - t * 0.66);
    float d = bayer4(floor(gl_FragCoord.xy * 0.5));
    float light = step(-0.03, vLight) + step(0.35, vLight) + step(0.72, vLight) - 2.0;
    float shine = step(0.925, phase + 0.024 * d) * step(2.0, vCut.y);
    float shade = clamp(floor(vCut.y + light + shine + 0.5), 0.0, 7.0);
    vec3 col = texture2D(uPalette, (vec2(shade, vCut.x) + 0.5) / vec2(8., 5.)).rgb;
    float flash = step(5.5, shade) * (0.16 + 0.28 * shine);
    col = mix(col, mix(GOLD, JADE, step(0.72, fract(vCut.z))), flash * 0.40);
    col *= mix(0.85 + 0.09 * phase, pulse * 1.12, uCore);
    col += (0.12 * uEnergy + 0.035) * col + flash * vec3(0.21, 0.18, 0.13);
    float alpha = mix(0.78 + 0.20 * step(3.0, shade), 1.0, uCore);
    gl_FragColor = vec4(min(col, vec3(1.24, 1.17, 1.12)), clamp(alpha * uOpacity, 0.0, 1.0));
  }
`;

type Cell = { x: number; y: number; half: number; row: number; tone: number; phase: number };
type Lattice = Map<number, Cell>;
const key = (x: number, y: number) => y * 1024 + x;
function cell(grid: Lattice, x: number, y: number, half: number, row: number, tone: number, phase: number): void {
  grid.set(key(x, y), { x, y, half, row, tone, phase });
}

// Each occupied cell is a column running from -half to +half. Emit only
// exterior faces, including the step between adjacent, unequal heights.
// Bake static local transforms once. Spin, tilt and expansion stay on the groups.
class ReliefBatch {
  private readonly xyz: number[] = [];
  private readonly normals: number[] = [];
  private readonly cuts: number[] = [];
  private readonly indices: number[] = [];
  private readonly p = new THREE.Vector3();
  private readonly n = new THREE.Vector3();

  add(grid: Lattice, pitch: number, transform: THREE.Matrix4): void {
    const nm = new THREE.Matrix3().getNormalMatrix(transform);
    const quad = (c: Cell, x: number, y: number, z: number,
                  ux: number, uy: number, uz: number, vx: number, vy: number, vz: number) => {
      const first = this.xyz.length / 3;
      const n = this.n.set(uy*vz-uz*vy, uz*vx-ux*vz, ux*vy-uy*vx).applyMatrix3(nm).normalize();
      for (let i = 0; i < 4; ++i) {
        const a = i === 1 || i === 2 ? 1 : 0;
        const b = i >= 2 ? 1 : 0;
        const p = this.p.set((x + a*ux + b*vx)*pitch, (y + a*uy + b*vy)*pitch,
                             (z + a*uz + b*vz)*pitch).applyMatrix4(transform);
        this.xyz.push(p.x, p.y, p.z);
        this.normals.push(n.x, n.y, n.z);
        this.cuts.push(c.row, c.tone, c.phase);
      }
      this.indices.push(first, first+1, first+2, first, first+2, first+3);
    };
    for (const c of grid.values()) {
      const { x, y, half: h } = c;
      quad(c, x-.5, y-.5, h, 1,0,0, 0,1,0);
      quad(c, x-.5, y+.5,-h, 1,0,0, 0,-1,0);
      for (let k = 0; k < 4; ++k) {
        const dx = [1,0,-1,0][k], dy = [0,1,0,-1][k];
        const other = grid.get(key(x+dx, y+dy))?.half ?? 0;
        if (other >= h) continue;
        const sx = x + (dx+dy)*0.5, sy = y + (dy-dx)*0.5;
        if (other === 0) quad(c, sx,sy,-h, -dy,dx,0, 0,0,2*h);
        else {
          quad(c, sx,sy,-h, -dy,dx,0, 0,0,h-other);
          quad(c, sx,sy,other, -dy,dx,0, 0,0,h-other);
        }
      }
    }
  }

  geometry(): THREE.BufferGeometry {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.xyz, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geo.setAttribute('aCut', new THREE.Float32BufferAttribute(this.cuts, 3));
    geo.setIndex(this.indices);
    geo.computeBoundingSphere();
    return geo;
  }
}

// Rasterise each curved shard in its own short angular interval. The tangent
// projection stays monotone here, even when the arc crosses a full turn.
function addArc(batch: ReliefBatch, radius: number, start: number, sweep: number,
                width: number, z: number, id: number, orbit: number): void {
  const mid = start + sweep * .5, cx = Math.cos(mid), cy = Math.sin(mid);
  const pitch = width / 5.7;
  const range = Math.ceil((radius * sweep * .52 + width) / pitch);
  const ox = Math.round(radius * cx / pitch), oy = Math.round(radius * cy / pitch);
  const stone: Lattice = new Map();
  const main = [0,1,4,0,1,4,0,4][(id+orbit*3)%8];
  const flip = id % 2 ? -1 : 1;
  for (let y = oy-range; y <= oy+range; ++y) {
    for (let x = ox-range; x <= ox+range; ++x) {
      const r = Math.hypot(x,y) * pitch;
      const across = (r-radius) * 2 / width;
      if (Math.abs(across) > 1.1 || r < .001) continue;
      const t = .5 + (y*cx - x*cy)*pitch / (2*r*Math.sin(sweep*.5));
      const u = t + flip * across * .062;
      if (u < 0 || u > 1) continue;
      const end = Math.min(u,1-u);
      const span = .35 + .68 * Math.min(1, end * 5.8);
      const v = across / span;
      if (Math.abs(v) > 1) continue;
      const bright = v > .49;
      const facet = u + v*.12;
      let row = main;
      let shade = v < -.52 ? 1 : bright ? 5 : v > .06 ? 4 : 2;
      if (facet > .38 && facet < .68) shade += v < 0 ? 1 : -1;
      if (end < .06 || (bright && u > .78)) { row = 3; shade = bright ? 6 : 4; }
      else if (v < -.46 && u < .33) { row = 2; shade = 3; }
      else if (v > .62 && u < .41) shade = 6;
      if (Math.abs(v) < .23 && Math.abs(u-.54) < .042) { row = 3; shade = 6; }
      const half = Math.abs(v) > .64 ? .70 : Math.abs(v) > .24 ? 1.18 : 1.65;
      cell(stone,x,y,half,row,shade,id*2.4 + orbit*.71 + Math.floor(u*18)*.19);
    }
  }
  batch.add(stone, pitch, new THREE.Matrix4().makeRotationX(flip*.08).setPosition(0,0,z));
}

function crystalCut(type: number, mineral: number, phase: number): Lattice {
  const out: Lattice = new Map();
  const side = type === 0 ? 6 : type === 1 ? 5 : 4;
  for (let x = -side; x <= side; ++x) {
    const h = Math.abs(x) / side;
    const span = Math.round((1-h) * (type % 2 ? 1.48 : 2.34));
    for (let y = -span; y <= span; ++y) {
      const tone = y === span && x < 0 ? 6 : y > 0 ? 5 : y < 0 ? 1 : x < 0 ? 4 : 3;
      cell(out, x,y, y===0 && h<.58 ? 1.29 : .62, mineral, tone, phase+x*.18);
    }
  }
  return out;
}

function northJewel(): THREE.BufferGeometry {
  // Four gilded arms, cut rose diamond, an ivory cross and four small satellites.
  const star: Lattice = new Map();
  for (let y = -24; y <= 24; ++y) {
    for (let x = -23; x <= 23; ++x) {
      const ax = Math.abs(x), ay = Math.abs(y);
      const major = Math.max(ax,ay), minor = Math.min(ax,ay);
      const sum = ax+ay;
      const phase = (x-y)*.16;
      let half = 1, row = 3, tone = 5;
      if (sum <= 7) {
        half = 3 + (7-sum)*.65;
        row = sum === 7 ? 3 : 4;
        tone = sum === 7 ? 5 : y > 0 ? (x <= 0 ? 6 : 4) : (x <= 0 ? 3 : 2);
        if (sum <= 2 || (minor === 0 && major <= 4)) { row=3; tone=7; }
      } else if ((major <= 10 && minor <= 3) || (major <= 14 && minor <= 1) ||
                 (minor === 0 && major <= (ay > ax ? 21 : 18))) {
        half = minor === 0 ? 2.3 : 1.25;
        tone = minor === 0 ? 6 : x+y > 0 ? 4 : 2;
      } else if (sum === 14 && minor >= 3) {
        row = 4; tone = x*y > 0 ? 4 : 3;
      } else if (Math.abs(ax-10)+Math.abs(ay-10) <= 1) {
        row = x*y > 0 ? 2 : 3; tone=5;
      } else if (minor === 0 && major === (ay > ax ? 24 : 21)) {
        tone=6;
      } else continue;
      cell(star,x,y,half,row,tone,phase);
    }
  }
  const batch = new ReliefBatch();
  batch.add(star, .038, new THREE.Matrix4());
  return batch.geometry();
}

const trailVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const trailFragment = /* glsl */ `
  uniform float uTime, uOpacity, uEnergy, uSpeed, uPhase;
  varying vec2 vUv;
  ${winterGLSL.palette}
  ${winterGLSL.bayer}
  void main() {
    vec2 dx = dFdx(vUv), dy = dFdy(vUv);
    vec2 offset = 1.0 - mod(gl_FragCoord.xy, 2.0);
    vec2 st = vUv + dx*offset.x + dy*offset.y;
    float px = max(2.0 * length(vec2(dx.y, dy.y)), 0.00001);
    float a = st.x * 6.2831853;
    float travel = a*2.0 - uTime*uSpeed + uPhase;
    float wave = 0.72*sin(a*2.0+uPhase) + 0.43*cos(a*5.0-uPhase*1.6);
    float d = abs(st.y - 0.5)/px;
    float line = (1.0-step(0.53,d)) * smoothstep(-0.54,0.32,wave);
    float dash = step(0.65,fract(st.x*84.0)) * (1.0-step(0.46,abs(d-2.7)));
    float pulse = polarBands(0.5+0.5*sin(travel),6.0,0.0,0.9);
    float ink = line * (0.35+0.48*pulse) + dash*0.25*step(0.14,wave);
    if (ink < 0.01) discard;
    vec3 hue = mix(ROSE, LILAC, 0.5+0.5*cos(a+uPhase));
    hue = mix(hue, GOLD, 0.44*step(0.78,pulse));
    gl_FragColor = vec4(hue, clamp(ink*uOpacity*(0.77+0.25*uEnergy),0.0,0.85));
  }
`;

const glintVertex = /* glsl */ `
  uniform vec2 uGrid;
  uniform float uTime, uPixelRatio, uOpacity;
  attribute float aSize, aPhase;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha, vSpan;
  ${winterGLSL.grid}
  void main() {
    vec4 mv = modelViewMatrix * vec4(position,1.0);
    float t = 0.5 + 0.5*sin(uTime*(2.0+fract(aPhase)*2.6) + aPhase*6.283);
    float pulse = t*t;
    float width = aSize * uPixelRatio * (46.0/max(2.0,-mv.z)) * (0.55 + 0.45*pulse);
    vSpan = width > 2.18 && pulse > 0.48 ? 3.0 : 1.0;
    gl_Position = alignPolarPoint(projectionMatrix * mv, uGrid, vSpan);
    gl_PointSize = vSpan*2.0;
    vColor = aColor;
    vAlpha = (0.18 + 0.82*pulse)*uOpacity;
  }
`;
const glintFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha, vSpan;
  void main() {
    vec2 p = abs(floor(gl_PointCoord*vSpan)-floor(0.5*vSpan));
    if (min(p.x,p.y)>0.0) discard;
    float axis = max(p.x,p.y);
    gl_FragColor = vec4(mix(vColor,vec3(1.0,0.96,0.90),0.4*(1.0-axis)),vAlpha*(1.0-0.58*axis));
  }
`;

function createFlatOrbitalRibbonGeometry(innerR: number, outerR: number, segments: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const ang = u * Math.PI * 2;
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const zWave = Math.sin(ang * 2.0) * 0.14;

    positions.push(c * innerR, s * innerR, zWave);
    uvs.push(u, 0);

    positions.push(c * outerR, s * outerR, -zWave);
    uvs.push(u, 1);

    if (i < segments) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

interface CrystalOrbitUnit {
  group: THREE.Group;
  baseTilt: THREE.Euler;
  baseOffset: THREE.Vector3;
  aspectX: number;
  spinSpeed: number;
  spinAngle: number;
  trailMat: THREE.ShaderMaterial;
}

export class SegmentedPortal {
  public readonly group = new THREE.Group();
  public readonly hitTarget: THREE.Mesh;

  private readonly orbits: CrystalOrbitUnit[] = [];
  private readonly crystalMaterials: THREE.ShaderMaterial[] = [];
  private readonly glintMaterial: THREE.ShaderMaterial;
  private readonly coreStarMaterial: THREE.ShaderMaterial;
  private readonly coreStar: THREE.Mesh;
  private readonly palette = cutPalette();
  private lastElapsed = 0;

  public state = {
    opacity: 1.0,
    coreOpacity: 1.0, // Fades out cleanly BEFORE camera crosses z=22 so it NEVER enlarges into lens!
    energy: 0.0,
    alignFlat: 0.0,
    expand: 0.0,
  };

  constructor(pixelRatio: number, _envMap: THREE.Texture) {
    this.group.position.set(0, 5.2, 22.0);


    const material = (core: boolean) => new THREE.ShaderMaterial({
      name: core ? 'NorthJewel' : 'RoseQuartz',
      vertexShader: cutVertex, fragmentShader: cutFragment,
      transparent: true, depthWrite: true, side: THREE.FrontSide,
      uniforms: {
        uPalette: { value: this.palette }, uCore: { value: core ? 1 : 0 },
        uTime: { value: 0 }, uEnergy: { value: 0 }, uOpacity: { value: 1 },
      },
    });
    const gems = material(false);
    this.crystalMaterials.push(gems);
    this.coreStarMaterial = material(true);
    this.coreStar = new THREE.Mesh(northJewel(), this.coreStarMaterial);
    this.coreStar.position.set(0, 0, -0.32);
    this.coreStar.renderOrder = 3;
    this.group.add(this.coreStar);

    const grid = new THREE.Vector2(1,1);
    this.glintMaterial = new THREE.ShaderMaterial({
      name: 'PortalFire',
      vertexShader: glintVertex, fragmentShader: glintFragment,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 }, uGrid: { value: grid },
        uPixelRatio: { value: pixelRatio }, uOpacity: { value: .9 },
      },
    });
    const addGlints = (parent: THREE.Group, pos: number[], sizes: number[], phases: number[], colors: number[]) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
      geo.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));
      geo.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3));
      const points = new THREE.Points(geo, this.glintMaterial);
      points.renderOrder = 2;
      points.frustumCulled = false;
      points.onBeforeRender = renderer => syncWinterGrid(renderer, grid);
      parent.add(points);
    };

    // Keep the three original orbital radii, angular gaps, offsets and speeds.
    const orbitSpecs = [
      {
        r: 4.55,
        aspectX: 1.44,
        offset: new THREE.Vector3(-0.18, 0.04, 2.15),
        tilt: new THREE.Euler(0.22, -0.09, 0.06),
        speed: 0.12,
        trailHalfW: 0.26,
        // Arc layout: [startAngle, shortArcLen, radOffset, zOffset, width]
        shards: [
          [0.15, 0.30,  0.04,  0.07, 0.22],
          [0.72, 0.22, -0.07, -0.05, 0.19],
          [1.52, 0.32,  0.06,  0.08, 0.23],
          [2.12, 0.20, -0.05, -0.04, 0.18],
          [2.88, 0.28,  0.05,  0.06, 0.21],
          [3.62, 0.24, -0.08, -0.06, 0.19],
          [4.38, 0.34,  0.03,  0.05, 0.22],
          [5.18, 0.22, -0.06, -0.04, 0.18],
        ] as Array<[number, number, number, number, number]>,
        crystalCount: 28,
        chipCount: 58,
      },
      {
        r: 3.74,
        aspectX: 1.40,
        offset: new THREE.Vector3(0.16, 0.06, 0.0),
        tilt: new THREE.Euler(0.18, 0.08, -0.05),
        speed: -0.16,
        trailHalfW: 0.22,
        shards: [
          [0.42, 0.30,  0.05,  0.07, 0.20],
          [1.18, 0.22, -0.06, -0.05, 0.17],
          [1.98, 0.28,  0.04,  0.06, 0.19],
          [2.78, 0.24, -0.05, -0.04, 0.18],
          [3.56, 0.32,  0.05,  0.05, 0.20],
          [4.48, 0.20, -0.07, -0.05, 0.16],
          [5.32, 0.28,  0.04,  0.04, 0.18],
        ] as Array<[number, number, number, number, number]>,
        crystalCount: 24,
        chipCount: 54,
      },
      {
        r: 2.94,
        aspectX: 1.36,
        offset: new THREE.Vector3(-0.08, -0.02, -2.35),
        tilt: new THREE.Euler(0.25, -0.05, 0.03),
        speed: 0.20,
        trailHalfW: 0.19,
        shards: [
          [0.12, 0.28,  0.04,  0.05, 0.17],
          [1.15, 0.26, -0.05, -0.04, 0.16],
          [2.28, 0.30,  0.05,  0.05, 0.18],
          [3.42, 0.24, -0.04, -0.05, 0.16],
          [4.62, 0.28,  0.04,  0.04, 0.17],
        ] as Array<[number, number, number, number, number]>,
        crystalCount: 20,
        chipCount: 48,
      },
    ];

    const glintPositions: number[] = [];
    const glintSizes: number[] = [];
    const glintPhases: number[] = [];
    const glintColors: number[] = [];
    const glintPal = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#ffe0f2'),
      new THREE.Color('#e0f2fe'),
      new THREE.Color('#f5d0fe'),
    ];

    let seed = 7919;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    orbitSpecs.forEach((spec, idx) => {
      const oGroup = new THREE.Group();
      oGroup.position.copy(spec.offset);
      oGroup.rotation.copy(spec.tilt);
      oGroup.scale.set(spec.aspectX, 1.0, 1.0);

      // Broken one-cell filaments carry a second row of short dash marks.
      const trailMat = new THREE.ShaderMaterial({
        name: 'OrbitFilament', forceSinglePass: true,
        vertexShader: trailVertex,
        fragmentShader: trailFragment,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 1 },
          uEnergy: { value: 0 },
          uSpeed: { value: spec.speed * 2.2 },
          uPhase: { value: idx * 2.25 },
        },
      });
      const trailGeo = createFlatOrbitalRibbonGeometry(spec.r - spec.trailHalfW, spec.r + spec.trailHalfW, 144);
      oGroup.add(new THREE.Mesh(trailGeo, trailMat));


      const batch = new ReliefBatch();
      const breaks: number[] = [];
      const ends: number[] = [], sizes: number[] = [], phases: number[] = [], colors: number[] = [];
      spec.shards.forEach(([start, sweep, offset, z, width], id) => {
        const radius = spec.r + offset;
        addArc(batch, radius, start, sweep, width, z, id, idx);
        for (const angle of [start, start+sweep]) {
          breaks.push(angle);
          const point = new THREE.Vector3(Math.cos(angle)*radius, Math.sin(angle)*radius, .07)
            .applyAxisAngle(new THREE.Vector3(1,0,0), (id%2 ? -1 : 1)*.08);
          ends.push(point.x, point.y, point.z+z);
          sizes.push(.58 + rand()*.42);
          phases.push(rand()*Math.PI*2);
          const col = glintPal[Math.floor(rand()*glintPal.length)];
          colors.push(col.r, col.g, col.b);
        }
      });
      // Anchor each endpoint to its rotating frame, including the expansion.
      addGlints(oGroup, ends, sizes, phases, colors);

      const dummy = new THREE.Object3D();
      const rows = [0,1,2,3,4,1,0,3];
      for (let s = 0; s < spec.crystalCount; ++s) {
        const angle = s < Math.floor(spec.crystalCount*.74)
          ? breaks[s%breaks.length] + (rand()-.5)*.24 : rand()*Math.PI*2;
        const radius = spec.r + (rand()-.5)*.58;
        dummy.position.set(Math.cos(angle)*radius, Math.sin(angle)*radius, (rand()-.5)*.54);
        dummy.rotation.set((rand()-.5)*.90,(rand()-.5)*.90,angle+Math.PI*.5+(rand()-.5)*.68);
        dummy.updateMatrix();
        const type = s%4;
        const shape = crystalCut(type, rows[(s+2*idx)%rows.length], angle*3);
        batch.add(shape, [.043,.045,.042,.038][type], dummy.matrix);
      }
      for (let i = 0; i < spec.chipCount; ++i) {
        const angle = i < Math.floor(spec.chipCount*.70)
          ? breaks[i%breaks.length] + (rand()-.5)*.44 : rand()*Math.PI*2;
        const radius = spec.r + (rand()-.5)*1.15;
        dummy.position.set(Math.cos(angle)*radius, Math.sin(angle)*radius, (rand()-.5)*.92);
        dummy.rotation.set(rand()*Math.PI,rand()*Math.PI,rand()*Math.PI);
        const size = (i%5===0 ? 1.35 : i%2===0 ? 1.0 : .72) * (.68+rand()*.88);
        dummy.scale.set(size, size*.85, size*.75);
        dummy.updateMatrix();
        const chip: Lattice = new Map();
        const hue = rows[(i+idx)%rows.length];
        cell(chip,0,0,.55,hue,4,angle);
        if (i%3 !== 0) cell(chip,1,0,.38,hue,2,angle);
        if (i%5 === 0) cell(chip,0,1,.36,hue,6,angle);
        batch.add(chip, .072, dummy.matrix);
      }
      const ring = new THREE.Mesh(batch.geometry(), gems);
      ring.renderOrder = 1;
      oGroup.add(ring);

      this.group.add(oGroup);
      this.orbits.push({
        group: oGroup,
        baseTilt: spec.tilt.clone(),
        baseOffset: spec.offset.clone(),
        aspectX: spec.aspectX,
        spinSpeed: spec.speed * 0.45, // calm, majestic zero-gravity drift!
        spinAngle: spec.tilt.z,
        trailMat,
      });
    });

    // 6. Fine sparkling crystal-dust glints
    for (let i = 0; i < 190; i++) {
      const r = 2.0 + rand() * 4.0;
      const a = rand() * Math.PI * 2;
      glintPositions.push(Math.cos(a) * r * 1.42, Math.sin(a) * r, (rand() - 0.5) * 5.2);
      glintSizes.push(0.40 + rand() * 0.62);
      glintPhases.push(rand() * Math.PI * 2);
      const col = glintPal[i % glintPal.length];
      glintColors.push(col.r, col.g, col.b);
    }

    addGlints(this.group, glintPositions, glintSizes, glintPhases, glintColors);

    this.hitTarget = new THREE.Mesh(
      new THREE.CircleGeometry(6.6, 32),
      new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })
    );
    this.hitTarget.position.z = 2.2;
    this.group.add(this.hitTarget);
  }

  public setPixelRatio(pr: number): void {
    this.glintMaterial.uniforms.uPixelRatio.value = pr;
  }

  public update(elapsedTime: number, audio: AudioMetrics): void {
    const dt = Math.min(Math.max(elapsedTime - this.lastElapsed, 0), 0.05);
    this.lastElapsed = elapsedTime;

    const active = this.state.opacity > 0.004;
    this.group.visible = active;
    if (!active) return;

    this.crystalMaterials.forEach((m) => {
      m.uniforms.uTime.value = elapsedTime;
      m.uniforms.uOpacity.value = this.state.opacity;
      m.uniforms.uEnergy.value = this.state.energy + audio.mid * 0.2;
    });

    // GSAP removes the entire relief before the lens crosses the gate.
    this.coreStar.visible = this.state.coreOpacity > 0.005;
    if (this.coreStar.visible) {
      this.coreStarMaterial.uniforms.uTime.value = elapsedTime;
      this.coreStarMaterial.uniforms.uOpacity.value = this.state.opacity * this.state.coreOpacity;
      this.coreStarMaterial.uniforms.uEnergy.value = this.state.energy + audio.mid * 0.25;
    }

    // Delta integration preserves the idle spin even after a long wait.
    const speedBoost = 1.0 + this.state.energy * 0.75;
    const scaleBoost = 1.0 + this.state.expand * 1.08;

    this.orbits.forEach((o, idx) => {
      const breathe = Math.sin(elapsedTime * 0.36 + idx * 1.6) * 0.016;
      o.spinAngle += dt * o.spinSpeed * speedBoost;

      o.group.rotation.x = THREE.MathUtils.lerp(o.baseTilt.x + breathe, 0, this.state.alignFlat);
      o.group.rotation.y = THREE.MathUtils.lerp(o.baseTilt.y - breathe, 0, this.state.alignFlat);
      o.group.rotation.z = o.spinAngle;

      o.group.position.set(
        THREE.MathUtils.lerp(o.baseOffset.x, 0, this.state.alignFlat),
        THREE.MathUtils.lerp(o.baseOffset.y, 0, this.state.alignFlat),
        o.baseOffset.z
      );
      o.group.scale.set(o.aspectX * scaleBoost, scaleBoost, scaleBoost);

      o.trailMat.uniforms.uTime.value = elapsedTime;
      o.trailMat.uniforms.uOpacity.value = this.state.opacity;
      o.trailMat.uniforms.uEnergy.value = this.state.energy + audio.mid * 0.2;
    });

    this.glintMaterial.uniforms.uTime.value = elapsedTime;
    this.glintMaterial.uniforms.uOpacity.value = this.state.opacity * 0.88;
  }
}
