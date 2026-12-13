import * as THREE from 'three';
import gsap from 'gsap';

import { syncWinterGrid, winterGLSL } from './AuroraSky';
import { WinterBlocks } from './GiftCluster';

// Winter relief in world space. The highest block is also the source of
// the beacon coordinates. The base of every slope continues under snow.
const summit = new THREE.Vector3(-16.8, 11.65, -34.6);

function grain(i: number, j: number): number {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function cloud(x: number, z: number): number {
  const i = Math.floor(x),
    j = Math.floor(z);
  const a = THREE.MathUtils.smoothstep(x - i, 0, 1),
    b = THREE.MathUtils.smoothstep(z - j, 0, 1);
  const mix = THREE.MathUtils.lerp;
  return mix(mix(grain(i, j), grain(i + 1, j), a), mix(grain(i, j + 1), grain(i + 1, j + 1), a), b);
}

function mountainRange(clock: THREE.IUniform<number>): THREE.Group {
  const group = new THREE.Group();
  const cell = 0.269,
    dz = 0.34,
    rise = 0.17,
    cols = 233,
    rows = 115;
  const x0 = summit.x - 142 * cell,
    z0 = summit.z - 68 * dz;
  // x, z, height, half-width, depth, shear of the ridge.
  const peaks = [
    [-44, -47, 7.9, 12, 13, -0.31],
    [-35.1, -45, 10.25, 12, 14, 0.36],
    [-29.9, -39, 9.12, 9, 12, -0.22],
    [-23.3, -37.4, 8.96, 10, 12, 0.3],
    [summit.x, summit.z, summit.y, 12.4, 13.7, -0.16],
    [-12.4, -37.5, 9.39, 8, 10, 0.46],
    [-7.1, -43, 9.2, 10.7, 14, -0.3],
    [-3.2, -39, 5.4, 8, 11, 0.23],
    [-25, -31, 5, 9, 9, -0.33],
    [-11.3, -31, 4.6, 8, 9, 0.25],
  ];
  const heights = new Float32Array(cols * rows);
  const aspect = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = x0 + i * cell,
        z = z0 + j * dz;
      let y = -1,
        face = 0;
      const twist = (cloud(0.36 * x, 0.28 * z) - 0.5) * 1.67;
      const tooth = cloud(x * 0.75 + 4, z * 0.67) - 0.5;
      for (const [cx, cz, top, width, depth, lean] of peaks) {
        const dx = x - cx,
          d = z - cz;
        if (Math.abs(dx) > width * 1.35 || Math.abs(d) > depth * 1.25) continue;
        const t = Math.min(1, Math.hypot(dx, d) * 0.36);
        const u = (dx - lean * d + t * twist) / width,
          v = d / depth;
        const r = Math.max(Math.abs(u), Math.abs(v)) * 0.48 + (Math.abs(u) + Math.abs(v)) * 0.52;
        const fissure = Math.abs(Math.sin((u + 0.33 * v) * 8.8 + tooth * 0.57));
        const spur = Math.abs(Math.sin((u - 0.53 * v) * 13.6 + twist + 0.8 * tooth));
        const h = top * (1 - r) + t * (0.64 * tooth - 0.87 * fissure + 0.65 * twist + 0.69 * (spur - 0.5));
        if (h > y) {
          y = h;
          face = u + 0.065 * twist + 0.055 * tooth;
        }
      }
      // Fade the last few cells underground rather than exposing a wall.
      const fall = THREE.MathUtils.smoothstep(Math.min(i, j, cols - 1 - i, rows - 1 - j), 0, 9);
      const k = i + j * cols;
      heights[k] = Math.round(((y + 1) * fall - 1) / rise) * rise;
      aspect[k] = face;
    }
  // Mesh only the exposed risers and roofs. Every shared edge uses the
  // same quantized elevation, including when viewed from the other side.
  const xyz: number[] = [],
    tints: number[] = [],
    indices: number[] = [];
  function quad(
    x: number,
    y: number,
    z: number,
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    c: THREE.Color,
    light: number
  ) {
    const id = xyz.length / 3;
    xyz.push(x, y, z, x + ax, y + ay, z + az, x + ax + bx, y + ay + by, z + az + bz, x + bx, y + by, z + bz);
    for (let k = 0; k < 4; k++) tints.push(c.r * light, c.g * light, c.b * light);
    indices.push(id, id + 1, id + 2, id, id + 2, id + 3);
  }
  const tint = (hex: string) => new THREE.Color(hex).convertLinearToSRGB();
  const shade = tint('#16254a'),
    granite = tint('#344a75'),
    violet = tint('#445581');
  const ice = tint('#7396bc'),
    moon = tint('#c4e4ed'),
    c = new THREE.Color();
  const at = (i: number, j: number) => heights[j * cols + i];
  for (let j = 1; j < rows - 1; j++)
    for (let i = 1; i < cols - 1; i++) {
      const x = x0 + i * cell,
        z = z0 + j * dz,
        y = at(i, j);
      if (y < -0.66) continue;
      const a = x - cell * 0.5,
        b = z - dz * 0.5;
      const slope = (at(i + 1, j) - at(i - 1, j)) / (2 * cell);
      const sun = THREE.MathUtils.smoothstep(0.45 * slope - aspect[i + j * cols], -0.32, 0.42);
      const band = Math.round(3 * sun) / 3;
      const flutes = cloud(0.82 * x + 0.45 * y, z * 0.24 - 0.31 * y);
      const chute = cloud(1.34 * x - 0.42 * z, 0.76 * z - 0.14 * y);
      const spine = cloud(0.25 * x + 0.16 * y, 0.12 * z);
      const edge = cloud(x * 0.25 + 6, z * 0.32);
      const snowLine =
        7.0 -
        1.3 * band +
        1.9 * (edge - 0.5) +
        3.3 * (flutes - 0.5) +
        1.54 * (chute - 0.5) +
        0.71 * (grain(i, j) - 0.5);
      const cap = THREE.MathUtils.smoothstep(y - snowLine, -0.32, 0.31);
      c.copy(shade)
        .lerp(granite, band)
        .lerp(violet, 0.48 * flutes);
      const scree =
        THREE.MathUtils.smoothstep(y, 2.3, 6.1) * THREE.MathUtils.smoothstep(spine + 0.53 * chute, 0.9, 1.17);
      c.lerp(ice, 0.52 * scree);
      if (cap > 0) c.lerp(ice, cap).lerp(moon, cap * (0.03 + 0.81 * band) * (0.73 + 0.27 * chute));
      c.multiplyScalar(0.93 + 0.09 * edge + 0.055 * grain(i, j));
      quad(a, y, b, 0, 0, dz, cell, 0, 0, c, 1.04);
      for (const side of [-1, 1]) {
        const hx = at(i + side, j),
          hz = at(i, j + side);
        if (hx < y)
          quad(
            x + (side * cell) / 2,
            hx,
            z - (side * dz) / 2,
            0,
            y - hx,
            0,
            0,
            0,
            side * dz,
            c,
            side < 0 ? 0.96 : 0.856
          );
        if (hz < y)
          quad(
            x - (side * cell) / 2,
            hz,
            z + (side * dz) / 2,
            side * cell,
            0,
            0,
            0,
            y - hz,
            0,
            c,
            side > 0 ? 0.934 : 0.855
          );
      }
    }
  const relief = new THREE.BufferGeometry();
  relief.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  relief.setAttribute('aTint', new THREE.Float32BufferAttribute(tints, 3));
  relief.setIndex(indices);
  relief.computeBoundingSphere();
  const mat = new THREE.ShaderMaterial({
    name: 'SolsticeRidge',
    depthTest: true,
    depthWrite: true,
    uniforms: { uValleyReveal: { value: 1 }, uTime: clock },
    vertexShader: /* glsl */ `
     attribute vec3 aTint;
     varying vec3 vTint,vP;
     void main(){
       vTint=aTint;vP=position;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }
   `,
    fragmentShader: /* glsl */ `
     ${winterGLSL.bayer}
     uniform float uValleyReveal,uTime;
     varying vec3 vTint,vP;
     void main(){
       if(uValleyReveal<.5+bayer4(gl_FragCoord.xy))discard;
       float ridge=smoothstep(32.,54.,-vP.z);
       float low=1.-smoothstep(.35,5.,vP.y);
       float drift=.53*sin(.26*vP.x+.09*uTime)+.23*sin(.53*vP.x+.32*vP.z-.13*uTime);
       float dy=(vP.y-3.15-drift)*.84;
       float mist=exp(-dy*dy)*(.32+.14*ridge);
       vec3 c=mix(vTint,vec3(.17,.213,.354),.07+.48*ridge);
       c=mix(c,vec3(.075,.114,.21),low*.46);
       c=mix(c,vec3(.335,.408,.56),mist);
       gl_FragColor=vec4(c,1.);
     }
   `,
  });
  group.add(new THREE.Mesh(relief, mat));
  // Root the spruce silhouettes in individual height samples, never on a
  // flat strip. The nearest trees overlap the tapered terrain and snow.
  const trees = new WinterBlocks();
  for (let i = 1; i < cols - 1; i++) {
    let j = rows - 2;
    while (j > 1 && at(i, j) < 0.44) j--;
    if (j <= 1) continue;
    for (let n = 0; n < 4; n++) {
      const k = j - 3 * n - Math.floor(grain(i, n + 13) * 4);
      if (k < 1 || at(i, k) > 3.2 || grain(i, n) < 0.18) continue;
      const x = x0 + i * cell,
        z = z0 + k * dz,
        y = at(i, k);
      const h = (0.67 + 1.56 * grain(i + 7, n)) * (1 - 0.11 * n);
      const ink = n < 2 ? '#0d1930' : '#15294a';
      trees.box(x, y - 0.04, z, 0.12, 0.71, 0.14, ink);
      for (let tier = 0; tier < 4; tier++) {
        const w = h * (0.41 - 0.108 * tier);
        trees.box(x, y + h * (0.18 + 0.23 * tier), z, w, 0.31 * h, w, ink);
      }
      if (grain(i + 11, n) > 0.63) trees.box(x, y + 0.83 * h, z, 0.135 * h, 0.082 * h, 0.135 * h, '#465e80');
    }
  }
  group.add(new THREE.Mesh(trees.geometry(), mat));
  return group;
}

const mountainMotesVertexShader = /* glsl */ `
  uniform float uTime,uReveal,uPixelRatio,uHover;
  uniform vec2 uGrid;
  attribute float aDelay,aPhase,aSize;
  attribute vec3 aColor;
  varying float vOpacity,vSpan;
  varying vec3 vColor;
  ${winterGLSL.grid}
  void main(){
    float vis=smoothstep(aDelay,min(.99,aDelay+.36),uReveal);
    vec3 p=position;
    p.y+=sin(uTime*1.4+aPhase)*.08*vis;
    vec4 mv=modelViewMatrix*vec4(p,1.);
    float blink=.55+.45*sin(uTime*(2.2+fract(aPhase)*2.4)+aPhase*12.);
    vSpan=1.+2.*step(2.46,aSize)*step(.6,blink+uHover*.17)*step(.52,uPixelRatio);
    gl_PointSize=2.*vSpan;
    gl_Position=alignPolarPoint(projectionMatrix*mv,uGrid,vSpan);
    vColor=aColor*(.84+.28*blink+uHover*.22);
    vOpacity=vis*(.19+.56*blink);
  }
`;
const mountainMotesFragmentShader = /* glsl */ `
  varying float vOpacity,vSpan;
  varying vec3 vColor;
  void main(){
    vec2 p=abs(floor(gl_PointCoord*vSpan)-floor(vSpan*.5));
    if(min(p.x,p.y)>.5||vOpacity<.003)discard;
    gl_FragColor=vec4(vColor,vOpacity*(1.-max(p.x,p.y)*.6));
  }
`;
const beaconHaloVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
const beaconHaloFragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime,uHover,uReveal;
  ${winterGLSL.palette}
  void main(){
    vec2 dx=dFdx(vUv),dy=dFdy(vUv);
    vec2 delta=1.-mod(gl_FragCoord.xy,2.);
    vec2 p=vUv+dx*delta.x+dy*delta.y-.5;
    float unit=max(.0001,2.*length(dx));
    vec2 a=abs(floor(p/unit+.5));
    float pulse=.78+.22*sin(uTime*2.1);
    float size=clamp(.118/unit,4.,13.)*(1.+uHover*.45);
    float ray=step(min(a.x,a.y),.1)*max(0.,1.-max(a.x,a.y)/(size*1.65));
    float gem=step(a.x+a.y,max(1.,floor(size*.42)));
    float phase=fract(uTime*.42);
    float ring=step(abs(length(p)-.11-phase*.34),unit*.50)*(1.-smoothstep(.45,1.,phase));
    float light=max(gem,ray)*pulse+ring*(.32+.42*uHover);
    if(light*uReveal<.004)discard;
    gl_FragColor=vec4(mix(mix(GOLD,JADE,uHover*.76),vec3(1.2,1.,.92),gem),min(1.,light*uReveal));
  }
`;

export class DistantMountainBeacon {
  public readonly group = new THREE.Group();
  public readonly hitTarget: THREE.Mesh;
  public readonly beaconWorldPos = summit.clone().add(new THREE.Vector3(0, 0.47, 0.54));

  private readonly ridgeClock = { value: 0 };
  private readonly motesMat: THREE.ShaderMaterial;
  private readonly haloMat: THREE.ShaderMaterial;
  private readonly haloPlane: THREE.Mesh;
  private reveal = 0;
  private hoverAmount = 0;
  public isInteractive = false;

  constructor(pixelRatio: number) {
    const grid = new THREE.Vector2(1, 1);
    this.group.add(mountainRange(this.ridgeClock));

    // 2. Delicate twinkling starlight motes ("点点微光") scattered across the distant mountainside!
    const count = 130;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const delays = new Float32Array(count);

    const cGold = new THREE.Color('#ffe8a6');
    const cPearl = new THREE.Color('#fff4e4');
    const cRose = new THREE.Color('#ffb0d8');
    const cCyan = new THREE.Color('#7cf5eb');
    const tmpCol = new THREE.Color();

    for (let i = 0; i < count; i++) {
      // Cluster denser near the glowing summit and along its flanks, sprinkling organically down the slope
      const spread = Math.pow(Math.random(), 1.35);
      const ang = Math.random() * Math.PI * 2;
      const rx = spread * 4.8;
      const ry = (Math.random() - 0.52) * 2.4 * (1.0 - spread * 0.35);
      positions[i * 3] = this.beaconWorldPos.x + Math.cos(ang) * rx;
      positions[i * 3 + 1] = Math.max(1.25, this.beaconWorldPos.y + ry - spread * 2.65);
      positions[i * 3 + 2] = this.beaconWorldPos.z + spread * 2.7 + Math.sin(ang) * (rx * 0.26);

      const pick = Math.random();
      if (pick < 0.48) tmpCol.copy(cGold);
      else if (pick < 0.72) tmpCol.copy(cPearl);
      else if (pick < 0.88) tmpCol.copy(cRose);
      else tmpCol.copy(cCyan);

      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;

      sizes[i] = i < 18 ? 2.4 + Math.random() * 1.8 : 0.95 + Math.random() * 1.45;
      phases[i] = Math.random() * Math.PI * 2;
      delays[i] = spread * 0.58 + Math.random() * 0.14;
    }

    const motesGeo = new THREE.BufferGeometry();
    motesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    motesGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    motesGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    motesGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    motesGeo.setAttribute('aDelay', new THREE.BufferAttribute(delays, 1));

    this.motesMat = new THREE.ShaderMaterial({
      name: 'SummitLights',
      vertexShader: mountainMotesVertexShader,
      fragmentShader: mountainMotesFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uGrid: { value: grid },
        uPixelRatio: { value: pixelRatio },
        uReveal: { value: 0 },
        uHover: { value: 0 },
      },
    });
    const motesPoints = new THREE.Points(motesGeo, this.motesMat);
    motesPoints.onBeforeRender = (r) => syncWinterGrid(r, grid);
    motesPoints.frustumCulled = false;
    motesPoints.renderOrder = 3;
    this.group.add(motesPoints);

    // 3. Soft breathing starlight beacon flare + subtle interactive sonar ring at the summit
    this.haloMat = new THREE.ShaderMaterial({
      name: 'Beacon',
      vertexShader: beaconHaloVertexShader,
      fragmentShader: beaconHaloFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uReveal: { value: 0 },
        uHover: { value: 0 },
      },
    });
    this.haloMat.forceSinglePass = true;
    this.haloPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 5.8), this.haloMat);
    this.haloPlane.position.copy(this.beaconWorldPos);
    this.haloPlane.renderOrder = 4;
    this.group.add(this.haloPlane);

    // 4. Generous invisible click/hover hit sphere on the distant mountain glow
    this.hitTarget = new THREE.Mesh(
      new THREE.SphereGeometry(4.4, 14, 14),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.hitTarget.position.copy(this.beaconWorldPos);
    this.group.add(this.hitTarget);
  }

  public setPixelRatio(pr: number): void {
    this.motesMat.uniforms.uPixelRatio.value = pr;
  }

  /** Softly awakens the twinkling starlight motes on the distant mountainside! */
  public ignite(): void {
    this.isInteractive = true;
    const proxy = { v: this.reveal };
    gsap.to(proxy, {
      v: 1.0,
      duration: 2.4,
      ease: 'power2.out',
      onUpdate: () => {
        this.reveal = proxy.v;
      },
    });
  }

  public getScreenPosition(camera: THREE.Camera): { x: number; y: number } | null {
    if (!this.isInteractive || this.reveal < 0.25) return null;
    const wp = this.beaconWorldPos.clone().project(camera);
    if (wp.z > 1) return null;
    return {
      x: (wp.x * 0.5 + 0.5) * window.innerWidth,
      y: (-wp.y * 0.5 + 0.5) * window.innerHeight,
    };
  }

  public update(elapsedTime: number, camera: THREE.Camera, isHovered: boolean): void {
    this.ridgeClock.value = elapsedTime;
    this.hoverAmount += ((isHovered && this.isInteractive ? 1 : 0) - this.hoverAmount) * 0.14;
    this.motesMat.uniforms.uTime.value = elapsedTime;
    this.motesMat.uniforms.uReveal.value = this.reveal;
    this.motesMat.uniforms.uHover.value = this.hoverAmount;

    this.haloMat.uniforms.uTime.value = elapsedTime;
    this.haloMat.uniforms.uReveal.value = this.reveal;
    this.haloMat.uniforms.uHover.value = this.hoverAmount;
    this.haloPlane.lookAt(camera.position);
  }
}
