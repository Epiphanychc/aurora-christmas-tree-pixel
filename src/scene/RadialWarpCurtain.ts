import * as THREE from 'three';
import { syncWinterGrid, winterGLSL } from './AuroraSky';

// Preserve world-space funnel, tilted drape and both phase offsets.
// The camera can cross this mesh, so all sampling uses surface coordinates.
function create3DHelicalAuroraRibbonGeometry(
  phaseOffset: number,
  widthBias = 1.0,
  uSteps = 76,
  vSteps = 14
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= uSteps; i++) {
    const u = i / uSteps; // 0 = deep far vanishing end -> 1 = wide foreground wrapping past camera!
    const z = THREE.MathUtils.lerp(-5.0, 25.5, u);

    // Graceful 3D funnel flare
    const tunnelR = 1.40 + Math.pow(u, 1.44) * 11.4;

    // Multi-inflection organic S-curve waves ("有凸有凹" — multiple convex crests & concave troughs along length!)
    const uEase = Math.pow(u, 0.72);
    const radialWave =
      (Math.sin(u * Math.PI * 3.1 + phaseOffset) * 0.95 +
        Math.cos(u * Math.PI * 5.2 - phaseOffset * 0.65) * 0.44) *
      uEase;
    const angWave =
      (Math.sin(u * Math.PI * 2.7 - phaseOffset * 0.5) * 0.25 +
        Math.cos(u * Math.PI * 4.8 + phaseOffset * 0.8) * 0.11) *
      uEase;

    // Sweeping logarithmic spiral twist with organic multi-inflection bend
    const theta = phaseOffset + u * 3.05 + angWave;

    // Balanced lush ribbon tail width (neither upper too wide nor lower too narrow!)
    const angSpan = THREE.MathUtils.lerp(0.84, 1.92 * widthBias, Math.pow(u, 0.80));

    for (let j = 0; j <= vSteps; j++) {
      const v = j / vSteps;
      const vCentered = (v - 0.5) * 2.0;

      const a = theta + vCentered * angSpan * 0.5;
      const edgeRuffle = Math.sin(u * Math.PI * 4.0 + v * Math.PI * 2.0 + phaseOffset) * (0.24 + u * 0.78);
      const billowR =
        tunnelR +
        radialWave +
        Math.sin(v * Math.PI) * (0.44 + u * 1.35) +
        edgeRuffle;
      const zDrape = z + vCentered * (0.38 + u * 1.42) + Math.cos(u * Math.PI * 3.4 + v * 2.2) * 0.36 * u;

      const x = Math.cos(a) * billowR * 1.20;
      const y = Math.sin(a) * billowR * 0.94;

      positions.push(x, y, zDrape);
      uvs.push(u, v);
    }
  }

  const row = vSteps + 1;
  for (let i = 0; i < uSteps; i++) {
    for (let j = 0; j < vSteps; j++) {
      const a = i * row + j;
      const b = (i + 1) * row + j;
      const c = (i + 1) * row + (j + 1);
      const d = i * row + (j + 1);
      indices.push(a, b, c, a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

const helicalRibbonVertexShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vUv = uv;
    vec3 p = position;
    // Subtle living silk undulation along the 3D ribbon surface
    float wave = sin(uv.x * 8.0 - uTime * 1.6 + uv.y * 4.0) * 0.18 * uv.x;
    p.x += wave;
    p.y += cos(uv.x * 7.0 - uTime * 1.3 + uv.y * 3.0) * 0.14 * uv.x;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

// Reconstruct the interpolated UV at the centre of a Batch 1 pixel. Leave
// triangle coverage alone so thin silhouettes still benefit from 2x2 sampling.
const snappedUV = /* glsl */ `
  vec2 polarUV(vec2 uv0) {
    vec2 delta = 1.0 - mod(gl_FragCoord.xy, 2.0);
    return uv0 + dFdx(uv0)*delta.x + dFdy(uv0)*delta.y;
  }
`;

const helicalRibbonFragmentShader = /* glsl */ `
  uniform float uTime, uIntensity, uAuroraShift, uPhase;
  varying vec2 vUv;
  varying float vDepth;
  ${winterGLSL.palette}
  ${winterGLSL.bayer}
  ${snappedUV}
  void main() {
    vec2 st = clamp(polarUV(vUv), 0.0, 1.0);
    float d = bayer4(floor(gl_FragCoord.xy*0.5));
    float edgeV = smoothstep(0.0,0.22,st.y)*(1.0-smoothstep(0.78,1.0,st.y));
    float edgeU = smoothstep(0.02,0.22,st.x)*(1.0-smoothstep(0.86,1.0,st.x));
    float nearFade = smoothstep(0.8,3.8,vDepth);
    float flow1 = 0.5 + 0.5*sin(st.x*9.5 - uTime*1.35 + st.y*5.2 + uPhase);
    float flow2 = 0.5 + 0.5*cos(st.x*16.0 - uTime*2.10 - st.y*9.0 - uPhase);
    float coord = st.y*6.0 + (flow1-0.5)*0.72 + sin(st.x*4.5-uTime*0.85)*0.34;
    float wave = sin(coord*3.14159265);
    float body = polarBands(smoothstep(-0.68,0.76,wave), 6.0, d, 0.88);
    float fold = abs(fract(coord+0.25)-0.5);
    // Attenuate fine threads near the vanishing point, where many occupy one cell.
    float footprint = 2.0*fwidth(vUv.y)*6.0;
    float thread = (1.0-smoothstep(0.06,0.31,footprint));
    float filament = (1.0-step(0.041 + 0.015*d,fold))*thread;
    float shoulder = (1.0-smoothstep(0.028,0.16,fold));
    float edge1 = 1.0-smoothstep(0.006,0.088,abs(st.y-0.20));
    float edge2 = 1.0-smoothstep(0.004,0.078,abs(st.y-0.80));
    float satin = 0.68 + 0.32*sin(st.x*7.0-uTime*1.35+flow2*2.0);
    float detail = shoulder*0.27 + filament*0.19 + edge1*0.54 + edge2*0.41;
    float light = polarBands(0.13 + 0.45*body + 0.15*flow2 + detail*satin, 12.0,d,0.88);
    // Distinct lilac shadows, rose folds and champagne threads shift into jade.
    vec3 dark = mix(vec3(0.27,0.054,0.26),vec3(0.069,0.18,0.37),uAuroraShift);
    vec3 rose = mix(LILAC,ROSE,0.45+0.55*flow1);
    vec3 ice = mix(GLACIER,JADE,0.35+0.65*flow2);
    vec3 mid = mix(rose,ice,uAuroraShift);
    vec3 bright = mix(mix(vec3(1.0,0.78,0.86),GOLD,edge1*0.54),
                      mix(vec3(0.78,1.0,0.95),vec3(0.9,0.81,1.0),edge2),uAuroraShift);
    vec3 col = mix(dark,mid,clamp(light*1.22,0.0,1.0));
    col = mix(col,bright,clamp(0.62*detail*satin + 0.48*filament,0.0,0.86));
    float fade = edgeU*edgeV*nearFade;
    float silk = polarBands(fade*(0.32+light*0.54+filament*0.10),15.0,d,0.73);
    float alpha = clamp(silk*uIntensity,0.0,0.85);
    gl_FragColor = vec4(col,alpha);
  }
`;

function createThinEnergyRingGeometry(segments = 160): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const ang = u * Math.PI * 2;
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    // Finer, more delicate energy thread bounds (0.90..1.10 -> slim crisp energy filament!)
    positions.push(c * 0.90, s * 0.90, 0);
    uvs.push(u, 0);
    positions.push(c * 1.10, s * 1.10, 0);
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

const energyRingVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 p = position;
    float ang = uv.x * 6.2831853;

    // Pronounced asymmetric convex/concave organic ripple ("有凹凸的圆环", NOT a uniform circle!)
    float ripple = 0.115 * sin(ang * 2.0 + 0.75 + uTime * 1.45 + uProgress * 2.1)
                 + 0.088 * cos(ang * 3.0 - 1.15 - uTime * 1.15)
                 + 0.056 * sin(ang * 5.0 + 2.10 + uTime * 1.85)
                 + 0.032 * cos(ang * 7.0 - 0.55 - uTime * 1.40);
    float radScale = 1.0 + ripple;
    p.xy *= radScale;
    p.z += (sin(ang * 3.0 - uTime * 1.5) * 0.12 + cos(ang * 4.0 + uTime * 1.2) * 0.06);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;



const energyRingFragmentShader = /* glsl */ `
  uniform float uTime, uOpacity, uAuroraShift;
  varying vec2 vUv;
  ${winterGLSL.palette}
  ${winterGLSL.bayer}
  ${snappedUV}
  void main() {
    vec2 st = polarUV(vUv);
    vec2 grad = vec2(dFdx(vUv.y),dFdy(vUv.y));
    float px = max(2.0*length(grad),0.00001);
    float offset = (st.y-0.5)/px;
    float a = st.x*6.2831853;
    float w1 = 0.5+0.5*sin(2.0*a-uTime*1.25+0.8);
    float w2 = 0.5+0.5*cos(3.0*a+uTime*0.90-1.3);
    float hot = 0.5+0.5*sin(a+uTime*0.7-0.4);
    float lum = polarBands(0.28+0.45*w1+0.23*w2+0.16*hot*hot,7.0,0.0,1.0);
    // An integer number of beads per revolution keeps the UV seam closed.
    float dots = abs(fract(st.x*88.0-uTime*.95)-.5);
    float bead = 1.0-step(.18,dots);
    float pulse = (1.0-step(.55,abs(offset))) * (0.57+0.43*bead);
    float fleck = (1.0-step(.48,abs(offset-2.55))) * bead * step(.54,lum);
    float alpha = (pulse + 0.52*fleck) * uOpacity * (0.46+0.54*lum);
    if (alpha < 0.002) discard;
    vec3 hue = mix(mix(ROSE,LILAC,w2*.54),JADE,uAuroraShift);
    hue = mix(hue,mix(GOLD,vec3(1.0,0.97,1.0),w1),0.26+0.56*bead);
    gl_FragColor = vec4(hue,clamp(alpha,0.0,0.94));
  }
`;

// A small cut star marks the end of the tunnel. The supporting plane keeps
// its world-space size and position. The silhouette uses integer cell offsets.
const vortexCoreVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
  }
`;
const vortexCoreFragmentShader = /* glsl */ `
  uniform float uOpacity, uAuroraShift;
  varying vec2 vUv;
  ${winterGLSL.palette}
  ${snappedUV}
  void main() {
    vec2 center = polarUV(vUv) - 0.5;
    vec2 dx = dFdx(vUv), dy = dFdy(vUv);
    float du = max(length(vec2(dx.x,dy.x))*2.0,0.00001);
    float dv = max(length(vec2(dx.y,dy.y))*2.0,0.00001);
    vec2 p = abs(floor(center / vec2(du,dv) + .5));
    float span = clamp(floor(.082/dv+.5),3.0,9.0);
    float arm = max(p.x,p.y), side = min(p.x,p.y);
    float jewel = step(p.x+p.y,floor(0.43*span));
    if (jewel<0.5 && (side>0.0 || arm>span)) discard;
    vec3 face = mix(ROSE,JADE,uAuroraShift);
    vec3 col = mix(face,GOLD,0.42*jewel);
    if (side == 0.0 && arm < 0.68*span) col = vec3(1.17,1.08,0.93);
    gl_FragColor = vec4(col,clamp(uOpacity*(1.0-0.55*arm/span),0.0,1.0));
  }
`;

// A single indexed strip batch avoids implementation-dependent GL line widths.
// Reconstruct the original head and tail in view space, clip before division,
// then extrude one pixel in the screen-normal direction.
const streaksVertexShader = /* glsl */ `
  uniform float uTime, uProgress;
  uniform vec2 uGrid;
  attribute float aZOffset, aSpeed, aEnd, aSide;
  varying float vEnd, vFade;
  ${winterGLSL.grid}
  void main() {
    float cycle = fract(aZOffset + uProgress*aSpeed*1.4 + uTime*aSpeed*0.18);
    float z = mix(-4.0,25.0,cycle);
    vec4 head = modelViewMatrix * vec4(position.xy,z,1.0);
    vec4 tail = modelViewMatrix * vec4(position.xy,z-(1.6+aSpeed*1.8),1.0);
    float nearZ = -0.105;
    float amount = clamp((head.z-nearZ)/max(head.z-tail.z,0.0001),0.0,1.0);
    vec4 h = projectionMatrix * mix(head,tail,amount);
    vec4 t = projectionMatrix * tail;
    vec2 grid = max(uGrid,vec2(1.0));
    vec2 delta = (h.xy/max(h.w,0.1)-t.xy/max(t.w,0.1))*grid;
    vec2 n = vec2(-delta.y,delta.x)*inversesqrt(max(dot(delta,delta),0.000001));
    vec4 clip = alignPolarPoint(mix(h,t,aEnd),grid,1.0);
    clip.xy += n*aSide*clip.w/grid;
    gl_Position = clip;
    vEnd = mix(amount,1.0,aEnd);
    vFade = smoothstep(0.0,0.18,cycle)*(1.0-smoothstep(0.80,1.0,cycle));
  }
`;
const streaksFragmentShader = /* glsl */ `
  uniform float uOpacity, uAuroraShift;
  varying float vEnd, vFade;
  ${winterGLSL.palette}
  void main() {
    float section = floor(clamp(vEnd,0.0,1.0)*8.0)/8.0;
    float taper = 1.0-section;
    vec3 col = mix(mix(vec3(1.0,0.88,0.96),ROSE,section),mix(GOLD,JADE,section),uAuroraShift);
    gl_FragColor = vec4(col,taper*taper*vFade*uOpacity*0.64);
  }
`;

const bokehStarsVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uProgress;
  uniform float uOpacity;
  uniform float uAuroraShift;

  attribute vec3 aBurstPos;
  attribute vec3 aTreeGatherPos;
  attribute float aSize;
  attribute float aPhase;
  attribute float aTier;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vSpan;
  uniform vec2 uGrid;
  ${winterGLSL.grid}
  ${winterGLSL.palette}

  mat2 rot2(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    float expand = 1.0 - pow(max(1.0 - min(1.0, uProgress * 2.2), 0.0001), 2.1);
    float gather = smoothstep(0.48, 0.98, uProgress);

    vec3 center = vec3(0.0, 4.9, 2.0);
    vec3 outPos = center + aBurstPos * (0.28 + 0.72 * expand);
    vec3 pos = mix(outPos, aTreeGatherPos, gather);

    vec3 rel = pos - center;
    float spinAmt = (uProgress * 1.1 + uTime * 0.12) * (aTier > 1.5 ? 1.0 : 0.62);
    rel.xz = rot2(spinAmt) * rel.xz;
    pos = center + rel;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float dist = max(2.2, -mvPos.z);
    float twinkle = 0.56 + 0.44 * sin(uTime * (2.4 + fract(aPhase) * 3.2) + aPhase * 6.283);


    float projected = aSize * uPixelRatio * (84.0 / dist) * (0.60+0.40*expand);
    float span = 1.0;
    if (aTier < 0.5) span = projected > 8.2 ? 5.0 : 3.0;
    else if (aTier < 1.5) span = 2.0;
    else if (projected > 6.0 && twinkle > 0.78) span = 3.0;
    vSpan = span;
    gl_Position = alignPolarPoint(gl_Position,uGrid,span);
    gl_PointSize = 2.0*span;
    vec3 first = mix(vec3(1.0,0.94,0.98),mix(ROSE,LILAC,0.32),fract(aPhase*3.7));
    vec3 last = mix(JADE,LILAC,fract(aPhase*5.3));
    if (fract(aPhase*9.1)>0.78) last = GOLD;
    vColor = mix(first,last,uAuroraShift);
    float tierAlpha = aTier < 0.5 ? 0.96 : (aTier < 1.5 ? 0.42 : 0.86);
    float ndcR = length(gl_Position.xy/max(gl_Position.w,0.001));
    float centerSafe = mix(0.38,1.0,smoothstep(0.02,0.16,ndcR));
    vAlpha = twinkle*uOpacity*tierAlpha*centerSafe*smoothstep(0.0,0.12,uProgress)
           * (1.0-smoothstep(0.78,1.0,uProgress));
  }
`;
const bokehStarsFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha, vSpan;
  void main() {
    vec2 p = abs(floor(gl_PointCoord*vSpan)-floor(vSpan*0.5));
    if (vSpan > 2.0 && min(p.x,p.y)>0.0) discard;
    float arm = vSpan > 2.0 ? max(p.x,p.y) : 0.0;
    float shape = 1.0-0.39*step(0.5,arm)-0.25*step(1.5,arm);
    vec3 col = mix(vColor,vec3(1.0,0.98,0.94),step(2.5,vSpan)*step(arm,0.1)*0.54);
    gl_FragColor = vec4(col,clamp(vAlpha*shape,0.0,0.93));
  }
`;

export class RadialWarpCurtain {
  public readonly group = new THREE.Group();

  private readonly vortexGroup = new THREE.Group();
  private readonly ribbonMaterials: THREE.ShaderMaterial[] = [];
  private readonly energyRingMesh: THREE.Mesh;
  private readonly energyRingMat: THREE.ShaderMaterial;
  private readonly corePearlMesh: THREE.Mesh;
  private readonly corePearlMat: THREE.ShaderMaterial;
  private readonly streaksLines: THREE.Mesh;
  private readonly streaksMat: THREE.ShaderMaterial;
  private readonly bokehPoints: THREE.Points;
  private readonly bokehMaterial: THREE.ShaderMaterial;

  public state = {
    curtainIntensity: 0.0,
    bokehProgress: 0.0,
    bokehOpacity: 0.0,
    auroraShift: 0.0,
  };

  constructor(pixelRatio: number) {
    const grid = new THREE.Vector2(1, 1);
    // Anchor the 3D vortex centered along the tree & portal sightline (0, 4.9, 0)
    this.vortexGroup.position.set(0, 4.9, 0);
    this.group.add(this.vortexGroup);

    // 1. Original twin spirals with perspective width compensation.
    const ribbonConfigs: Array<{ phase: number; widthBias: number }> = [
      { phase: 0.0, widthBias: 0.88 },     // Upper ribbon slightly sleeker so closer tilt never makes it overly wide
      { phase: Math.PI, widthBias: 1.18 }, // Lower ribbon slightly fuller so both sweeping wings look balanced!
    ];
    ribbonConfigs.forEach(({ phase, widthBias }, idx) => {
      const mat = new THREE.ShaderMaterial({
        name: 'PolarSilk',
        vertexShader: helicalRibbonVertexShader,
        fragmentShader: helicalRibbonFragmentShader,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide, forceSinglePass: true,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uIntensity: { value: 0 },
          uAuroraShift: { value: 0 },
          uPhase: { value: idx * 3.14159 },
        },
      });
      this.ribbonMaterials.push(mat);

      const geo = create3DHelicalAuroraRibbonGeometry(phase, widthBias, 76, 14);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      mesh.renderOrder = 1;
      this.vortexGroup.add(mesh);
    });

    // 2. Ripple with one-cell teeth and a second row of beads.
    this.energyRingMat = new THREE.ShaderMaterial({
      name: 'RippleBeads',
      vertexShader: energyRingVertexShader,
      fragmentShader: energyRingFragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide, forceSinglePass: true,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uOpacity: { value: 0 },
        uAuroraShift: { value: 0 },
      },
    });
    this.energyRingMesh = new THREE.Mesh(createThinEnergyRingGeometry(160), this.energyRingMat);
    this.energyRingMesh.position.set(0, 4.9, 7.8);
    this.energyRingMesh.frustumCulled = false;
    this.energyRingMesh.renderOrder = 2;
    this.group.add(this.energyRingMesh);

    // 3. Small pixel star at the original vanishing point.
    this.corePearlMat = new THREE.ShaderMaterial({
      name: 'PearlGuide',
      vertexShader: vortexCoreVertexShader,
      fragmentShader: vortexCoreFragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide, forceSinglePass: true,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uOpacity: { value: 0 },
        uAuroraShift: { value: 0 },
      },
    });
    this.corePearlMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), this.corePearlMat);
    this.corePearlMesh.position.set(0, 4.9, 4.2);
    this.corePearlMesh.renderOrder = 2;
    this.group.add(this.corePearlMesh);

    // 4. Each of the original 86 streaks now spans one screen cell.
    const streakCount = 86;
    const sPos = new Float32Array(streakCount * 4 * 3);
    const sZOff = new Float32Array(streakCount * 4);
    const sSpeed = new Float32Array(streakCount * 4);
    const sEnd = new Float32Array(streakCount * 4);
    const sSide = new Float32Array(streakCount * 4);
    const indices = new Uint16Array(streakCount * 6);

    for (let i = 0; i < streakCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 1.3 + Math.pow(Math.random(), 0.70) * 8.2;
      const x = Math.cos(ang) * rad * 1.25;
      const y = 4.9 + Math.sin(ang) * rad * 0.92;
      const zOff = Math.random();
      const spd = 0.55 + Math.random() * 0.85;

      const first = i * 4;
      for (let e = 0; e < 4; ++e) {
        const idx = first + e;
        sPos[idx * 3] = x;
        sPos[idx * 3 + 1] = y;
        sZOff[idx] = zOff;
        sSpeed[idx] = spd;
        sEnd[idx] = e < 2 ? 0 : 1;
        sSide[idx] = e % 2 ? 1 : -1;
      }
      indices.set([first,first+1,first+2, first+2,first+1,first+3],i*6);
    }
    const streakGeo = new THREE.BufferGeometry();
    streakGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    streakGeo.setAttribute('aZOffset', new THREE.BufferAttribute(sZOff, 1));
    streakGeo.setAttribute('aSpeed', new THREE.BufferAttribute(sSpeed, 1));
    streakGeo.setAttribute('aEnd', new THREE.BufferAttribute(sEnd, 1));
    streakGeo.setAttribute('aSide', new THREE.BufferAttribute(sSide, 1));
    streakGeo.setIndex(new THREE.BufferAttribute(indices, 1));

    this.streaksMat = new THREE.ShaderMaterial({
      name: 'WarpFilaments',
      vertexShader: streaksVertexShader,
      fragmentShader: streaksFragmentShader,
      side: THREE.DoubleSide, forceSinglePass: true,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uGrid: { value: grid },
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uOpacity: { value: 0 },
        uAuroraShift: { value: 0 },
      },
    });
    this.streaksLines = new THREE.Mesh(streakGeo, this.streaksMat);
    this.streaksLines.onBeforeRender = renderer => syncWinterGrid(renderer, grid);
    this.streaksLines.frustumCulled = false;
    this.streaksLines.renderOrder = 2;
    this.group.add(this.streaksLines);

    // Keep all 480 initial positions, tiers, phases and tree destinations.
    const count = 480;
    const positions = new Float32Array(count * 3);
    const burstPos = new Float32Array(count * 3);
    const gatherPos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const tiers = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const rPick = Math.random();
      const tier = rPick < 0.18 ? 0.0 : rPick < 0.44 ? 1.0 : 2.0;
      tiers[i] = tier;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const minRad = tier < 1.5 ? 1.8 : 0.9;
      const maxSpan = tier < 1.5 ? 9.4 : 8.2;
      const rad = minRad + Math.pow(Math.random(), 0.65) * maxSpan;

      burstPos[i3] = Math.sin(phi) * Math.cos(theta) * rad * 1.38;
      burstPos[i3 + 1] = Math.cos(phi) * rad * 0.86;
      burstPos[i3 + 2] = Math.sin(phi) * Math.sin(theta) * rad * 1.15;

      const hNorm = Math.random();
      const coneR = 3.55 * Math.pow(1.0 - hNorm, 0.9) * (0.35 + 0.72 * Math.random());
      const gAng = Math.random() * Math.PI * 2;
      gatherPos[i3] = Math.cos(gAng) * coneR;
      gatherPos[i3 + 1] = 0.4 + hNorm * 9.0;
      gatherPos[i3 + 2] = Math.sin(gAng) * coneR;

      if (tier < 0.5) {
        sizes[i] = 1.15 + Math.random() * 1.0;
      } else if (tier < 1.5) {
        sizes[i] = 1.05 + Math.random() * 1.2;
      } else {
        sizes[i] = 0.56 + Math.random() * 0.86;
      }
      phases[i] = Math.random() * Math.PI * 2;
    }

    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    bGeo.setAttribute('aBurstPos', new THREE.BufferAttribute(burstPos, 3));
    bGeo.setAttribute('aTreeGatherPos', new THREE.BufferAttribute(gatherPos, 3));
    bGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    bGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    bGeo.setAttribute('aTier', new THREE.BufferAttribute(tiers, 1));

    this.bokehMaterial = new THREE.ShaderMaterial({
      name: 'WarpSparks',
      vertexShader: bokehStarsVertexShader,
      fragmentShader: bokehStarsFragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uGrid: { value: grid },
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uProgress: { value: 0 },
        uOpacity: { value: 0 },
        uAuroraShift: { value: 0 },
      },
    });
    this.bokehPoints = new THREE.Points(bGeo, this.bokehMaterial);
    this.bokehPoints.onBeforeRender = renderer => syncWinterGrid(renderer, grid);
    this.bokehPoints.frustumCulled = false;
    this.bokehPoints.renderOrder = 3;
    this.group.add(this.bokehPoints);
  }

  public setAspect(_aspect: number): void {
    // Pure 3D meshes inherit PerspectiveCamera aspect automatically!
  }

  public setPixelRatio(pr: number): void {
    this.bokehMaterial.uniforms.uPixelRatio.value = pr;
  }

  public update(elapsedTime: number): void {
    const showVortex = this.state.curtainIntensity > 0.003;
    const showBokeh =
      this.state.bokehOpacity > 0.003 && this.state.bokehProgress > 0.001 && this.state.bokehProgress < 0.999;

    this.vortexGroup.visible = showVortex;
    this.energyRingMesh.visible = showVortex;
    this.corePearlMesh.visible = showVortex;
    this.streaksLines.visible = showVortex;

    if (showVortex) {
      const prog = this.state.bokehProgress;
      // Gentle balanced 3D oblique cinema tilt + smooth twin-ribbon rotational opening!
      this.vortexGroup.rotation.x = 0.08 - prog * 0.04;
      this.vortexGroup.rotation.y = -0.14 + prog * 0.08;
      this.vortexGroup.rotation.z = -0.25 + prog * 1.65;
      const openScale = 0.85 + Math.pow(prog, 1.35) * 1.15;
      this.vortexGroup.scale.set(openScale, openScale, 1.0);

      this.ribbonMaterials.forEach((m) => {
        m.uniforms.uTime.value = elapsedTime;
        m.uniforms.uIntensity.value = this.state.curtainIntensity;
        m.uniforms.uAuroraShift.value = this.state.auroraShift;
      });

      // Thin organic energy ring expands cleanly outward (scale 0.65 -> 3.85) right around the pearl core!
      const ringScale = 0.65 + THREE.MathUtils.smoothstep(prog, 0.0, 0.85) * 3.2;
      this.energyRingMesh.scale.set(ringScale * 1.12, ringScale, 1.0);
      this.energyRingMesh.rotation.z = -prog * 0.45;
      const ringEnv =
        THREE.MathUtils.smoothstep(prog, 0.0, 0.12) * (1.0 - THREE.MathUtils.smoothstep(prog, 0.62, 0.94));
      this.energyRingMat.uniforms.uTime.value = elapsedTime;
      this.energyRingMat.uniforms.uProgress.value = prog;
      this.energyRingMat.uniforms.uOpacity.value = this.state.curtainIntensity * ringEnv;
      this.energyRingMat.uniforms.uAuroraShift.value = this.state.auroraShift;

      // Quiet central pearl star fades smoothly as the Aurora Tree ignites
      const pearlEnv = 1.0 - THREE.MathUtils.smoothstep(prog, 0.50, 0.88);
      this.corePearlMat.uniforms.uOpacity.value = this.state.curtainIntensity * pearlEnv;
      this.corePearlMat.uniforms.uAuroraShift.value = this.state.auroraShift;

      // 3D radial warp streaks
      this.streaksMat.uniforms.uTime.value = elapsedTime;
      this.streaksMat.uniforms.uProgress.value = prog;
      this.streaksMat.uniforms.uOpacity.value = this.state.curtainIntensity * (1.0 - THREE.MathUtils.smoothstep(prog, 0.60, 0.95));
      this.streaksMat.uniforms.uAuroraShift.value = this.state.auroraShift;
    }

    this.bokehPoints.visible = showBokeh;
    if (showBokeh) {
      this.bokehMaterial.uniforms.uTime.value = elapsedTime;
      this.bokehMaterial.uniforms.uProgress.value = this.state.bokehProgress;
      this.bokehMaterial.uniforms.uOpacity.value = this.state.bokehOpacity;
      this.bokehMaterial.uniforms.uAuroraShift.value = this.state.auroraShift;
    }
  }
}
