import * as THREE from 'three';
import type { AudioMetrics } from '../audio/AudioEngine';
import { syncWinterGrid, winterGLSL } from './AuroraSky';

// Stable integer hash: the scenery never changes the snow's Math.random sequence.
function sampleTile(x: number, z: number): number {
  let v = Math.imul(x, 0x1f123bb5) ^ Math.imul(z, 0x5f356495) ^ 0x25122026;
  v = Math.imul(v ^ (v >>> 16), 0x7feb352d);
  v = Math.imul(v ^ (v >>> 15), 0x846ca68b);
  return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
}

function driftNoise(x: number, z: number): number {
  const i = Math.floor(x),
    j = Math.floor(z);
  const u = THREE.MathUtils.smoothstep(x - i, 0, 1);
  const v = THREE.MathUtils.smoothstep(z - j, 0, 1);
  const a = THREE.MathUtils.lerp(sampleTile(i, j), sampleTile(i + 1, j), u);
  const b = THREE.MathUtils.lerp(sampleTile(i, j + 1), sampleTile(i + 1, j + 1), u);
  return THREE.MathUtils.lerp(a, b, v);
}

// Single indexed terrain draw. Keep a flat, exact contact patch under the
// gifts, shoes and hooves. Farther out use wider samples for long drifts.
function makeSnowfield(): THREE.BufferGeometry {
  const n = 160;
  const geo = new THREE.PlaneGeometry(2, 2, n, n);
  geo.rotateX(-Math.PI / 2);
  const p = geo.getAttribute('position');
  const stretch = (v: number) => v * (26 + 34 * v * v);
  for (let i = 0; i < p.count; i++) {
    const x = stretch(p.getX(i)),
      z = stretch(p.getZ(i));
    const r = Math.hypot(x, z);
    const weight = THREE.MathUtils.smoothstep(r, 4.85, 14);
    const u = 0.87 * x + 0.49 * z,
      v = 0.87 * z - 0.49 * x;
    const drifts =
      1.19 * (driftNoise(0.104 * u, 0.137 * v) - 0.47) +
      0.245 * (driftNoise(0.23 * x + 17, 0.29 * z - 7) - 0.5) +
      0.05 * (driftNoise(0.55 * u, 0.61 * v) - 0.5);
    const foot = THREE.MathUtils.smoothstep(r, 22, 42);
    const bank = foot * (0.34 + 0.54 * driftNoise(0.18 * x, 0.12 * z));
    p.setXYZ(i, x, weight * drifts + bank, z);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

// Stable, independent grains. Spatial interpolation of large forms comes
// from the terrain normals, not stretched rows of repeated texels.

function makeFrostMap(): THREE.DataTexture {
  const side = 128;
  const pixels = new Uint8Array(side * side * 4);
  for (let z = 0; z < side; ++z) {
    for (let x = 0; x < side; ++x) {
      const i = (z * side + x) * 4;
      pixels[i] = 255 * sampleTile(x, z);
      pixels[i + 1] = 255 * sampleTile(x + 13, z + 37);
      pixels[i + 2] = 255 * sampleTile(x - 127, z + 211);
      pixels[i + 3] = 255;
    }
  }
  const map = new THREE.DataTexture(pixels, side, side, THREE.RGBAFormat);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = map.minFilter = THREE.NearestFilter;
  map.generateMipmaps = false;
  map.needsUpdate = true;
  return map;
}

// Shared, per-scene lighting contract. Colours use the display-referred
// palette of the original composer. No second gamma transform or tone mapper.
const lightSources = /* glsl */ `
  uniform vec4 uSceneGlow; // parcel weight, heart weight, double beat, growth
  uniform vec4 uLamp;      // X,Y,Z of wick and its flicker envelope
  uniform vec4 uOpenings[15]; // compact active list, zero terminator
  uniform vec3 uMoon;
  vec3 safeUnit(vec3 v){return v*inversesqrt(max(dot(v,v),1e-8));}

  // Bound the brightest channel while preserving the hue of the material.
  vec3 satin(vec3 color,float knee,float ceiling){
    vec3 c=max(color,vec3(0.));
    float peak=max(c.r,max(c.g,c.b));
    float excess=max(0.,peak-knee);
    float span=ceiling-knee;
    return c*((min(knee,peak)+span*excess/(span+excess))/max(peak,.00001));
  }
  vec3 centreHue(vec3 p){
    float a=.5+.5*sin(.79*p.x-.57*p.z+1.4*sin(.54*p.z+.47*p.x));
    vec3 aurora=mix(vec3(.23,.94,.85),vec3(.71,.49,1.),a);
    vec3 tree=mix(aurora,vec3(1.,.79,.48),.41/(1.+.25*dot(p.xz,p.xz)));
    vec3 box=mix(tree,vec3(1.,.664,.285),uSceneGlow.x);
    return mix(box,vec3(1.,.182,.404)*(.85+.76*uSceneGlow.z),uSceneGlow.y)*uSceneGlow.w;
  }
  float localPower(vec3 n,vec3 v,float invRadius2){
    float r2=dot(v,v);
    float fall=max(0.,1.-r2*invRadius2);
    float wrap=clamp(dot(n,v)*inversesqrt(max(.00001,r2))*.73+.39,.11,1.);
    return fall*fall*wrap/(1.+1.44*r2);
  }
  vec3 spill(vec3 p,vec3 n){
    float fire=uLamp.w*localPower(n,uLamp.xyz-p,1./4.84);
    float foil=0.;
    for(int i=0;i<15;i++){
      vec4 f=uOpenings[i];
      if(f.w<=0.)break;
      foil+=f.w*localPower(n,f.xyz-p,.31);
    }
    return vec3(1.,.454,.113)*(.834*fire)+vec3(1.,.685,.301)*(.76*foil/(1.+.67*foil));
  }
`;

export const winterSurface = {
  vertex: /* glsl */ `
    varying vec3 vLitPos,vLitNormal;
    varying vec2 vFaceUV;
    void placeLight(vec3 point,vec3 localNormal){
      // WinterBlocks preserves the four indexed corners of each voxel face.
      int id=gl_VertexID & 3;
      vFaceUV=vec2(float(id & 1),float(id >> 1));
      vLitPos=(modelMatrix*vec4(point,1.)).xyz;
      // normalMatrix already compensates for non-uniform squash and stretch.
      vLitNormal=(vec4(normalMatrix*localNormal,0.)*viewMatrix).xyz;
    }
  `,
  fragment: /* glsl */ `
    ${lightSources}
    varying vec3 vLitPos,vLitNormal;
    varying vec2 vFaceUV;
    vec3 frostLight(vec3 pigment,float strength){
      vec3 p=vLitPos;
      vec3 n=safeUnit(vLitNormal);
      vec3 v=safeUnit(cameraPosition-p);
      float moon=dot(n,uMoon);
      float side=smoothstep(-.72,.48,moon);
      vec3 toTree=vec3(0.,2.2,0.)-p;
      float nearCore=1./(1.+.059*dot(toTree,toTree));
      float diffuse=.26+.74*max(0.,dot(n,safeUnit(toTree)));
      vec3 bounce=centreHue(p)*nearCore*diffuse*.29;
      bounce+=spill(p,n)*(1.-.45*smoothstep(.64,1.41,p.y));
      // Four cold grazing-angle bands. Retain the embroidery in the highlights.
      float grazing=1.-clamp(abs(dot(n,v)),0.,1.);
      float rim=floor(4.*grazing*grazing+.5)*.25;
      float back=.34+.66*smoothstep(-.42,.55,-dot(v,uMoon));
      // Select only the sunward edge of sufficiently large faces. At
      // distance the Fresnel bands take over instead of drawing a wire grid.
      vec2 dx=dFdx(vFaceUV),dy=dFdy(vFaceUV);
      vec2 pixel=max(abs(dx)+abs(dy),vec2(.00001));
      vec2 axis=(mat3(viewMatrix)*uMoon).xy;
      vec2 toward=(axis.x*dx+axis.y*dy)/pixel;
      vec2 borders=mix(vFaceUV,1.-vFaceUV,step(vec2(0.),toward))/pixel;
      vec2 strengthUV=(1.-smoothstep(vec2(.75),vec2(2.26),borders))
                      *(1.-smoothstep(vec2(.084),vec2(.24),pixel))*abs(toward);
      float crest=max(strengthUV.x,strengthUV.y);
      vec3 line=mix(vec3(.29,.84,.85),vec3(.78,.88,1.),side);
      line*=back*(rim*(.132+.18*side)+.235*crest);
      vec3 base=pigment*(.855+.117*side);
      base+=vec3(.018,.028,.053)*max(0.,moon);
      return satin(base+strength*(line+bounce*(.46+.59*pigment)),.656,.944);
    }
  `,
} as const;

// The actual colour-pass vertex shader is also the depth-pass vertex shader.
// This follows tail wag, stretching and the lid's heartbeat even during untying.
function casterDepth(source: THREE.ShaderMaterial, large: boolean) {
  return new THREE.ShaderMaterial({
    name: 'MoonDepth_' + source.name,
    uniforms: source.uniforms,
    vertexShader: source.vertexShader,
    fragmentShader: /* glsl */ `
      #include <packing>
      ${winterGLSL.bayer}
      ${large ? 'varying float vPart; uniform float uGiftMorph,uHeartMorph,uRibbonUntie;' : 'uniform float uOpacity;'}
      void main(){
        ${
          large
            ? `
          float cover=smoothstep(.67,.96,uGiftMorph)*(1.-smoothstep(.01,.38,uHeartMorph));
          if(vPart>1.5)cover*=1.-smoothstep(.02,.40,uRibbonUntie);
        `
            : 'float cover=uOpacity;'
        }
        if(cover<.5+bayer4(gl_FragCoord.xy))discard;
        gl_FragColor=packDepthToRGBA(gl_FragCoord.z);
      }
    `,
  });
}

// The contact atlas is local to the clearing. A footprint only costs a few
// hundred texels; never rasterise the terrain, or upload a map for a still pose.
const side = 256,
  cells = side / 12;
class ContactField {
  private readonly pixels = new Uint8Array(side * side);
  readonly texture = new THREE.DataTexture(this.pixels, side, side, THREE.RedFormat);
  private readonly marks: THREE.Vector4[] = [];
  private readonly strengths: number[] = [];
  private count = 0;
  private dirty = true;
  constructor() {
    this.texture.minFilter = this.texture.magFilter = THREE.LinearFilter;
    this.texture.generateMipmaps = false;
    this.texture.needsUpdate = true;
  }
  put(x: number, z: number, rx: number, rz: number, opacity: number) {
    if (opacity < 0.01) return;
    const i = this.count++;
    const mark = this.marks[i] ?? (this.marks[i] = new THREE.Vector4());
    const px = side * 0.5 + x * cells - 0.5,
      py = side * 0.5 + z * cells - 0.5;
    const w = rx * cells,
      h = rz * cells;
    if (
      Math.abs(mark.x - px) + Math.abs(mark.y - py) < 0.17 &&
      Math.abs(mark.z - w) + Math.abs(mark.w - h) < 0.13 &&
      Math.abs(this.strengths[i] - opacity) < 0.008
    )
      return;
    mark.set(px, py, w, h);
    this.strengths[i] = opacity;
    this.dirty = true;
  }
  flush() {
    const count = this.count;
    this.count = 0;
    if (count !== this.marks.length) this.dirty = true;
    if (!this.dirty) return;
    this.marks.length = this.strengths.length = count;
    this.dirty = false;
    const out = this.pixels;
    out.fill(0);
    for (let i = 0; i < count; i++) {
      const { x, y, z: w, w: h } = this.marks[i];
      const amount = 255 * this.strengths[i];
      const right = Math.min(side - 1, Math.ceil(x + w)),
        bottom = Math.min(side - 1, Math.ceil(y + h));
      const left = Math.max(0, Math.floor(x - w));
      for (let b = Math.max(0, Math.floor(y - h)); b <= bottom; b++) {
        const v = (b - y) / h,
          f = 1 - v * v;
        for (let a = left; a <= right; a++) {
          const u = (a - x) / w,
            q = f - u * u;
          if (q <= 0) continue;
          const k = b * side + a;
          out[k] = Math.max(out[k], amount * q * q);
        }
      }
    }
    this.texture.needsUpdate = true;
  }
}

// One shadow projector for the whole clearing. The analytic shaders read its
// world-space direction. Zero PBR intensity preserves the existing orb lighting.
export class WinterLighting {
  readonly moon = new THREE.DirectionalLight(0xbdeaff, 0);
  private readonly contacts = new ContactField();
  private readonly shared = {
    uMoon: { value: new THREE.Vector3() },
    uSceneGlow: { value: new THREE.Vector4(0, 0, 0, 0) },
    uLamp: { value: new THREE.Vector4(0, 0, 0, 0) },
    uOpenings: { value: Array.from({ length: 15 }, () => new THREE.Vector4(0, 0, 0, 0)) },
  };
  private readonly depth = new Map<THREE.ShaderMaterial, THREE.ShaderMaterial>();
  private readonly packages: {
    root: THREE.Object3D;
    cap: THREE.Mesh;
    body: THREE.Mesh;
    burst: THREE.Points;
    w: number;
    d: number;
    last: THREE.Matrix4;
  }[] = [];
  private readonly boots: THREE.Mesh[] = [];
  private readonly point = new THREE.Vector3();
  private readonly shellState = new THREE.Vector2();
  private readonly pivot = new THREE.Vector2();
  private readonly shadowParams = new THREE.Vector4();
  private readonly ground: THREE.Mesh;
  private readonly lamp: THREE.Mesh;
  private readonly shell: THREE.Mesh;
  private readonly shadowTex: THREE.IUniform<THREE.Texture | null> = { value: null };
  private lastOpacity = -1;
  private dynamic = false;
  private readonly taps = { value: 1 };
  private pressure = 0;

  constructor(
    snow: THREE.Group,
    private readonly gifts: THREE.Group,
    couple: THREE.Group,
    tree: THREE.Group,
    resolution: number
  ) {
    const moon = this.moon;
    moon.name = 'AuroraMoon';
    moon.position.set(-8, 14, -6);
    moon.castShadow = true;
    this.shared.uMoon.value.copy(moon.position).normalize();
    const sh = moon.shadow;
    sh.mapSize.set(resolution, resolution);
    sh.bias = -0.00036;
    sh.normalBias = 0.017;
    sh.autoUpdate = false;
    sh.needsUpdate = false;
    Object.assign(sh.camera, { left: -10, right: 10, bottom: -10, top: 10, near: 1, far: 36 });
    sh.camera.updateProjectionMatrix();

    const meshNamed = (o: THREE.Object3D, name: string): o is THREE.Mesh =>
      o instanceof THREE.Mesh && o.material instanceof THREE.ShaderMaterial && o.material.name === name;
    this.ground = snow.children.find((o) => meshNamed(o, 'TerracedSnow')) as THREE.Mesh;
    this.lamp = couple.children.find((o) => meshNamed(o, 'WinterWool')) as THREE.Mesh;
    this.shell = tree.children.find((o) => meshNamed(o, 'Keepsake')) as THREE.Mesh;
    this.ground.receiveShadow = true;
    const groundMat = this.ground.material as THREE.ShaderMaterial;
    Object.assign(groundMat.uniforms, this.shared, {
      uFine: this.taps,
      uContact: { value: this.contacts.texture },
      uMoonMap: this.shadowTex,
      uMoonMatrix: { value: sh.matrix },
      uShadowParams: { value: this.shadowParams },
      uTurn: { value: this.pivot },
      uShell: { value: this.shellState },
    });
    // Three allocates the packed map lazily, before the first receiver draw.
    this.ground.onBeforeRender = () => {
      this.shadowTex.value = sh.map?.texture ?? null;
      this.shadowParams.set(1 / sh.mapSize.x, sh.bias, sh.normalBias, sh.map && this.dynamic ? 1 : 0);
    };
    const attach = (o: THREE.Mesh) => {
      const m = o.material as THREE.ShaderMaterial;
      Object.assign(m.uniforms, this.shared);
      let pass = this.depth.get(m);
      if (!pass) {
        m.shadowSide = THREE.FrontSide;
        pass = casterDepth(m, o === this.shell);
        this.depth.set(m, pass);
      }
      o.customDepthMaterial = pass;
      o.castShadow = true;
    };
    attach(this.shell);
    // Exclude the translucent carried orb, additive sprites and courier dust.
    couple.traverse((o) => {
      if (meshNamed(o, 'WinterWool') && o.material !== this.lamp.material) {
        Object.assign((o.material as THREE.ShaderMaterial).uniforms, this.shared);
      }
      if (o instanceof THREE.Mesh && o.material === this.lamp.material) {
        attach(o);
        if (o !== this.lamp) {
          o.geometry.computeBoundingBox();
          if (o.parent?.parent?.parent === couple && o.geometry.boundingBox.min.y === 0) this.boots.push(o);
        }
      }
    });
    gifts.traverse((o) => {
      if (meshNamed(o, 'WinterParcels') || meshNamed(o, 'Keepsake')) attach(o);
      else if (meshNamed(o, 'FrostGlass'))
        Object.assign((o.material as THREE.ShaderMaterial).uniforms, this.shared);
    });
    for (const root of gifts.children) {
      const halves = root.children.filter((o) => meshNamed(o, 'WinterParcels')) as THREE.Mesh[];
      const body = halves.find((o) => o.position.z === 0);
      const cap = halves.find((o) => o.position.z < 0);
      const burst = root.children.find((o) => o instanceof THREE.Points);
      if (!body || !cap || !burst) continue;
      body.geometry.computeBoundingBox();
      const size = body.geometry.boundingBox!.getSize(new THREE.Vector3());
      this.packages.push({ root, body, cap, burst, w: size.x, d: size.z, last: new THREE.Matrix4() });
    }
  }

  update(t: number, growth: number, gift: number, heart: number, delta = 0) {
    // Hysteresis limits bandwidth during sustained slow frames. Keep map
    // resolution, animation rate and the 2-pixel resolve unchanged.
    if (delta > 0 && delta < 0.05 && growth > 0.97) {
      this.pressure = THREE.MathUtils.clamp(this.pressure + (delta > 0.0195 ? delta : -0.42 * delta), 0, 1);
      if (this.pressure > 0.86) this.taps.value = 0;
      if (this.pressure < 0.08) this.taps.value = 1;
    }
    const step = THREE.MathUtils.smoothstep;
    // Exactly the same phase and second beat as AuroraTreeSystem. No timer drift.
    const phase = t * 0.82 - Math.floor(t * 0.82);
    const a = (phase - 0.12) * 14,
      b = (phase - 0.28) * 16;
    const beat = Math.exp(-a * a) + 0.64 * Math.exp(-b * b);
    this.shared.uSceneGlow.value.set(step(gift, 0.12, 0.91), step(heart, 0.18, 0.88), beat, growth);
    const angle = this.shell.parent!.rotation.y;
    this.shellState.set(gift, heart);
    this.pivot.set(Math.cos(angle), Math.sin(angle));
    const pos = this.point;
    const visibility = this.lamp.visible
      ? THREE.MathUtils.clamp((this.lamp.material as THREE.ShaderMaterial).uniforms.uOpacity.value, 0, 1)
      : 0;
    this.lamp.getWorldPosition(pos);
    const wick = 0.93 + 0.06 * Math.sin(3.6 * t) + 0.031 * Math.sin(8.2 * t + 0.52);
    this.shared.uLamp.value.set(pos.x, pos.y + 0.026, pos.z, visibility * wick);
    if (visibility > 0) {
      this.contacts.put(pos.x, pos.z, 0.284, 0.284, 0.95 * visibility);
      for (const boot of this.boots) {
        boot.updateWorldMatrix(true, false);
        for (const dir of [-1, 1]) {
          pos.set(dir * 0.08, 0, 0.03).applyMatrix4(boot.matrixWorld);
          this.contacts.put(pos.x, pos.z, 0.21, 0.236, 0.93 * visibility);
        }
      }
    }

    const flashes = this.shared.uOpenings.value;
    let n = 0;
    const alpha =
      this.gifts.visible && this.packages.length
        ? (this.packages[0].body.material as THREE.ShaderMaterial).uniforms.uOpacity.value
        : 0;
    let refresh = this.lastOpacity !== alpha || this.shell.visible || visibility > 0;
    this.lastOpacity = alpha;
    if (alpha > 0) {
      for (const { root, cap, burst, w, d, last } of this.packages) {
        root.updateMatrix();
        if (!root.matrix.equals(last)) {
          last.copy(root.matrix);
          refresh = true;
        }
        const p = root.position;
        this.contacts.put(p.x, p.z, w * 0.99, d * 0.99, alpha * (1 - step(p.y, 0, 0.52)));
        // Open lid pivots at the rear edge. Its toy keeps rotating after landing.
        if (cap.rotation.x < 0) {
          refresh = true;
          cap.getWorldPosition(pos);
          this.contacts.put(pos.x, pos.z, w * 0.61, 0.265, alpha * 0.71 * (1 - step(pos.y, 0.046, 0.31)));
        }
        if (burst.visible && n < flashes.length) {
          const u = (burst.material as THREE.ShaderMaterial).uniforms;
          const age = u.uAge.value;
          const pulse = (0.74 + 0.26 * step(age, 0, 0.076)) * (1 - step(age, 0.085, 0.59));
          if (pulse > 0) {
            burst.getWorldPosition(pos);
            flashes[n++].set(pos.x, pos.y + 0.17, pos.z, alpha * pulse * (u.uCount.value < 20 ? 0.54 : 1));
          }
        }
      }
    }
    if (n < flashes.length) flashes[n].set(0, 0, 0, 0);
    this.contacts.flush();
    this.dynamic = alpha > 0 || visibility > 0 || this.shell.visible;
    // Do not spend a second geometry pass on the gate, warp or pure heart.
    this.moon.shadow.needsUpdate = this.dynamic && (refresh || !this.moon.shadow.map);
  }

  dispose() {
    this.moon.shadow.dispose();
    this.contacts.texture.dispose();
    this.depth.forEach((m) => m.dispose());
    this.depth.clear();
    this.ground.onBeforeRender = () => {};
    this.moon.removeFromParent();
    this.moon.target.removeFromParent();
  }
}

const groundVertexShader = /* glsl */ `
  varying vec3 vWorldPos;
  varying float vFacing;
  varying vec3 vSilk;
  uniform float uTime,uMorph;
  ${winterGLSL.palette}
  ${winterGLSL.bayer}
  // Evaluate the sky's primary curtain at reflected directions once per
  // terrain vertex. Interpolation provides the low-pass response of ice.
  float polarHash(vec2 p) {
    vec3 z = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    z += dot(z, z.yzx + 33.33);
    return fract((z.x + z.y) * z.z);
  }
  float lattice(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(polarHash(i), polarHash(i + vec2(1., 0.)), f.x),
               mix(polarHash(i + vec2(0., 1.)), polarHash(i + 1.), f.x), f.y);
  }
  float folds(vec2 p) {
    mat2 rot = mat2(1.64, 1.21, -1.21, 1.64);
    vec2 q = rot * p + 7.1;
    return 0.57 * lattice(p) + 0.29 * lattice(q) + 0.14 * lattice(rot * q);
  }

  // The same point on the XZ unit circle always samples the same column.
  // Advection is slow along the horizon; height only fans the rays slightly.
  vec3 curtain(vec2 h, float y, float layer, float deep, float d) {
    float t = uTime * .052;
    vec2 tangent = vec2(-h.y, h.x);
    vec2 offset = vec2(6.7, -3.4)*layer;
    vec2 wind = vec2(t, -.42*t) * mix(1., -.69, layer);
    float fold = folds(h*3.4 + wind*.58 + offset);
    float surge = sin(dot(h,vec2(5.4,3.1))+fold*3.7+layer*3.45+t);
    float curl = lattice(h*8.2+offset+wind);
    float base = .112 + .081*layer + .063*surge + .114*(fold-.5)
               + .034*(curl-.5) - .066*deep;
    float z = y-base;
    // Long, overlapping columns. Their lengths and intensities vary
    // independently, so the hem never reads as a single outlined strip.
    vec2 p = h+tangent*(z*(.162*h.x+.057*surge)+.026*(curl-.5)+.012*wind.x);
    float cloud = lattice(p*6.4+offset+wind*.62);
    float plume = lattice(p*22.5+offset*.57+wind);
    float strand = lattice(p*73.+offset+wind*2.);
    float thread = lattice(p*208.+offset+wind*4.);
    float comb = .47*plume+.34*strand+.19*thread;
    float height = .116+.25*cloud+.168*plume;
    float up = max(0.,z)/max(height,.10);
    float onset = smoothstep(-.074,.043,z+.018*(strand-.5));
    float ray = onset * exp(-up*(1.05+up*1.14));
    float bright = .24+.46*cloud+.68*comb*comb+.14*strand;
    float hemDist=(z-.012)/(.036+.030*cloud);
    float glow = exp(-hemDist*hemDist)*(.08+.21*cloud);
    float strength = (ray*bright+glow)*(.34+.66*cloud)
                   * (1.-smoothstep(.41,.89,y))*smoothstep(-.085,.060,y);
    // Ordered colour steps below one display level in the dim upper veil.
    float weight = polarBands(strength,31.,d,.32);
    vec3 aqua=mix(vec3(.095,.91,.676),vec3(.225,.79,.893),layer);
    vec3 hue=mix(aqua,vec3(.36,.61,.99),smoothstep(.024,.174,z+.049*layer));
    hue=mix(hue,vec3(.753,.361,.965),smoothstep(.075,.232,z+.072*layer));
    hue=mix(hue,ROSE,smoothstep(.19,.39,z+.12*deep)*(.28+.34*cloud));
    return hue*weight*mix(.75,.48,layer);
  }


  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldPos = world.xyz;
    vec3 ray=world.xyz-cameraPosition;
    ray*=inversesqrt(max(dot(ray,ray),.00001));
    vec3 reflection=reflect(ray,normal);
    vec2 h=reflection.xz/max(.0001,length(reflection.xz));
    vSilk=curtain(h,reflection.y,0.,uMorph,0.);
    vFacing = max(dot(mat3(modelMatrix) * normal, vec3(-0.38, 0.82, 0.42)), 0.0);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const groundFragmentShader = /* glsl */ `
  uniform float uTime, uGrowth, uMorph, uBass, uGroundAlpha;
  uniform sampler2D uFrost;
  uniform vec2 uShell;
  varying vec3 vWorldPos;
  varying float vFacing;
  ${winterGLSL.palette}
  ${winterGLSL.bayer}
  uniform sampler2D uMoonMap,uContact;
  uniform float uFine;
  uniform mat4 uMoonMatrix;
  uniform vec4 uShadowParams;
  uniform vec2 uTurn;
  varying vec3 vSilk;
  #include <packing>
  ${lightSources}

  float depthTap(vec2 uv){
    return unpackRGBAToDepth(texture2D(uMoonMap,uv));
  }
  float shadeSnow(vec3 p,float d){
    if(uShadowParams.w<.5)return 0.;
    vec3 uvz=(uMoonMatrix*vec4(p+vec3(0.,uShadowParams.z,0.),1.)).xyz;
    if(any(greaterThan(abs(uvz-.5),vec3(.488))))return 0.;
    float z=uvz.z+uShadowParams.y;
    float gap=z-depthTap(uvz.xy);
    // Tight umbra at the boots, wider for high blockers. Ordered offsets
    // are constant over each resolved pixel, never seeded by time.
    float radius=mix(1.18,3.35,smoothstep(.003,.087,max(0.,gap)));
    vec2 dx=vec2(1.,.44*d)*radius*uShadowParams.x;
    vec2 dy=vec2(-dx.y,dx.x);
    vec2 q=uvz.xy+(dx+dy)*(.29*d);
    float s=2.*step(0.,gap);
    s+=step(depthTap(q+dx),z)+step(depthTap(q-dx),z);
    s+=step(depthTap(q+dy),z)+step(depthTap(q-dy),z);
    if(uFine<.5)return polarBands(s/6.,5.,d,.69);
    dx*=.74;dy*=.74;
    s+=step(depthTap(q+dx+dy),z)+step(depthTap(q-dx-dy),z);
    s+=step(depthTap(q+dx-dy),z)+step(depthTap(q-dx+dy),z);
    float cover=s*.1;
    return clamp(cover+.34*d*cover*(1.-cover),0.,1.);
  }

  vec3 iceEcho(vec3 p,float rough,float noise,float d){
    vec3 eye=safeUnit(cameraPosition-p);
    float grazing=1.-clamp(eye.y,0.,1.);
    float ice=(.21+.79*grazing*grazing)*(.97-.63*rough);
    // Closest point of the reflected sight line to the vertical tree axis.
    // A broad, broken lobe rather than a second render of the particle system.
    vec2 axis=eye.xz*inversesqrt(max(.0001,dot(eye.xz,eye.xz)));
    float run=dot(axis,p.xz);
    float h=run*eye.y/max(.16,length(eye.xz))+.27*noise;
    float x=dot(p.xz,vec2(axis.y,-axis.x))+.17*noise+.052*d;
    float edge=max(.49,2.46-.38*h);
    float mask=(1.-smoothstep(.06,edge,abs(x)))*smoothstep(.04,1.24,run)
              *(1.-smoothstep(2.8,6.9,h));
    float ripple=.5+.5*sin(6.7*h+1.24*x+2.3*noise+.36*sin(3.1*x));
    float threads=polarBands(ripple,7.,d,.74);
    vec3 lower=mix(JADE,GOLD,.78*threads);
    lower=mix(lower,LILAC,smoothstep(.3,3.,h)*.74);
    float tree=1.-max(uSceneGlow.x,uSceneGlow.y);
    vec3 reflected=mix(centreHue(p),lower*uSceneGlow.w,tree);
    return ice*(.184*vSilk+mask*reflected*(.134+.196*threads));
  }
  void main() {
    vec2 xz=vWorldPos.xz;
    float dist2=dot(xz,xz);
    float dist=sqrt(max(dist2,0.));
    float alpha=(1.-smoothstep(34.,56.,dist))*uGroundAlpha;
    vec2 texel=mat2(.866,.5,-.5,.866)*xz*11.;
    vec2 footprint=fwidth(texel);
    float detail=1.-smoothstep(.38,1.55,max(footprint.x,footprint.y));
    vec2 mid=1.-mod(gl_FragCoord.xy,2.);
    vec3 cell=vWorldPos+dFdx(vWorldPos)*mid.x+dFdy(vWorldPos)*mid.y;
    if(alpha<=.001)discard;
    vec3 tile=texture2D(uFrost,texel/128.).rgb;
    vec3 snow=texture2D(uFrost,(mat2(.68,-.74,.74,.68)*texel*.39+18.)/128.).rgb;
    float d=bayer4(floor(gl_FragCoord.xy*.5));
    float grain=(tile.g-.5)*detail+(snow.r-.5)*(.25+.40*detail);
    float height=smoothstep(-.49,.61,vWorldPos.y);
    float facet=smoothstep(.67,.956,vFacing);
    float sun=polarBands(.41*height+.59*facet,14.,d,.48);
    vec3 col=mix(vec3(.061,.077,.163),vec3(.212,.277,.411),sun);
    col+=vec3(.019,.026,.037)*grain;
    float wisp=.5+.5*sin(.47*xz.x+.32*xz.y+1.35*sin(.55*xz.y+.31*xz.x));
    float scatter=.80+.21*sun+.07*wisp+.048*grain;
    float shade=0.,contact=0.;
    if(dist2<108.){
      shade=shadeSnow(cell,d);
      contact=texture2D(uContact,xz/12.+.5).r;
      vec2 local=abs(mat2(uTurn.x,uTurn.y,-uTurn.y,uTurn.x)*xz);
      float under=1.-smoothstep(1.45,3.,max(local.x,local.y));
      float solid=smoothstep(.67,.96,uShell.x)*(1.-smoothstep(.01,.38,uShell.y));
      contact=max(contact,.84*under*solid);
    }
    vec3 shadowInk=vec3(7.,11.,30.)/255.;
    col+=mix(GLACIER,LILAC,wisp)*(.016+.024*wisp)*facet;
    col=mix(col,shadowInk,.53*shade);
    vec3 core=centreHue(vWorldPos);
    float gold=.125*(1.-uSceneGlow.y);
    vec3 inner=mix(core,GOLD*uGrowth,.48*(1.-uSceneGlow.y));
    vec3 diffuse=inner*exp(-.102*dist2)*(.175+gold)*(1.+.11*uBass)
                +core*exp(-.022*dist2)*.146;
    col+=scatter*diffuse*(1.-.35*shade);
    col+=JADE*exp(-.45*dist2)*(1.-uGrowth)*(.18+.08*sin(2.4*uTime));
    float rough=clamp(.16+.52*snow.b+.29*tile.r+.23*(1.-detail),.1,1.);
    col+=iceEcho(cell,rough,grain,d)*(1.-.62*shade);
    if(dist2<58.)col+=spill(vWorldPos,vec3(0.,1.,0.));
    float phase=.5+.5*sin(uTime*(1.34+tile.r)+tile.g*37.+snow.b*18.);
    float spark=step(.989,tile.b)*polarBands(phase*phase*phase,6.,d,.84);
    col+=mix(vec3(.72,.91,1.),GOLD,step(.79,tile.r))*spark*.27*detail*(1.-shade*.8);
    col=mix(col,shadowInk,.72*contact);
    float mist=smoothstep(11.,43.,dist);
    col=mix(col,vec3(.068,.094,.179)+vec3(.024,.030,.048)*height,mist);
    gl_FragColor=vec4(satin(col,.565,.794),clamp(alpha,0.,1.));
  }
`;

const snowVertexShader = /* glsl */ `
  uniform float uTime, uWind, uPixelRatio;
  uniform vec2 uGrid;
  attribute float aScale, aSpeed, aPhase;
  varying float vAlpha, vColour;
  ${winterGLSL.grid}
  void main() {
    vec3 pos = position;
    pos.y = mod(pos.y - uTime * aSpeed, 24.0) - 0.5;
    pos.x += sin(uTime * 0.42 + aPhase + pos.y * 0.22) * (0.55 + uWind * 0.35);
    pos.z += cos(uTime * 0.38 + aPhase * 1.4) * 0.45;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(1.5, -mv.z);
    float projected = aScale * (26.0 / dist) * uPixelRatio;
    float span = 1.0 + step(3.55, projected);
    gl_Position = alignPolarPoint(projectionMatrix * mv, uGrid, span);
    gl_PointSize = 2.0 * span;
    float nearFade = smoothstep(1.6, 5.5, dist);
    float yFade = smoothstep(-0.3, 1.6, pos.y) * (1.0 - smoothstep(19.0, 23.5, pos.y));
    vAlpha = yFade * nearFade * (1.0 - smoothstep(6.0, 42.0, dist))
           * mix(0.20, 0.46, smoothstep(3.2, 11.0, dist)) * (0.55 + 0.23 * aScale);
    vColour = fract(aPhase * 3.17);
  }
`;
const snowFragmentShader = /* glsl */ `
  varying float vAlpha, vColour;
  void main() {
    // The point primitive itself is the square. No Gaussian or radial mask.
    vec3 tint = mix(vec3(0.68, 0.85, 1.0), vec3(1.0, 0.93, 0.82), step(0.86, vColour));
    gl_FragColor = vec4(tint, vAlpha);
  }
`;

export class SnowEnvironment {
  public readonly group = new THREE.Group();
  private readonly groundMaterial: THREE.ShaderMaterial;
  private readonly snowMaterial: THREE.ShaderMaterial;
  private readonly groundGeo = makeSnowfield();
  private readonly snowGeo = new THREE.BufferGeometry();
  private readonly frostMap = makeFrostMap();

  constructor(pixelRatio: number) {
    this.groundMaterial = new THREE.ShaderMaterial({
      name: 'TerracedSnow',
      vertexShader: groundVertexShader,
      fragmentShader: groundFragmentShader,
      transparent: true,
      depthWrite: true,
      uniforms: {
        uFrost: { value: this.frostMap },
        uTime: { value: 0 },
        uGrowth: { value: 0 },
        uMorph: { value: 0 },
        uBass: { value: 0 },
        uGroundAlpha: { value: 0 },
      },
    });
    const groundMesh = new THREE.Mesh(this.groundGeo, this.groundMaterial);
    groundMesh.position.y = -0.02;
    this.group.add(groundMesh);

    const snowCount = 2200;
    const positions = new Float32Array(snowCount * 3);
    const scales = new Float32Array(snowCount);
    const speeds = new Float32Array(snowCount);
    const phases = new Float32Array(snowCount);
    for (let i = 0; i < snowCount; i++) {
      const r = Math.sqrt(Math.random()) * 25;
      const theta = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = Math.random() * 24;
      positions[i * 3 + 2] = Math.sin(theta) * r;
      scales[i] = 0.55 + Math.random() * 1.45;
      speeds[i] = 0.42 + Math.random() * 0.85;
      phases[i] = Math.random() * Math.PI * 2;
    }
    this.snowGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.snowGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    this.snowGeo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    this.snowGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const grid = new THREE.Vector2(1, 1);
    this.snowMaterial = new THREE.ShaderMaterial({
      name: 'PolarSnowflakes',
      vertexShader: snowVertexShader,
      fragmentShader: snowFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uWind: { value: 0 },
        uGrid: { value: grid },
      },
    });
    const snowPoints = new THREE.Points(this.snowGeo, this.snowMaterial);
    snowPoints.onBeforeRender = (renderer) => syncWinterGrid(renderer, grid);
    this.group.add(snowPoints);
  }

  public setPixelRatio(pr: number): void {
    this.snowMaterial.uniforms.uPixelRatio.value = pr;
  }

  public update(
    elapsedTime: number,
    audio: AudioMetrics,
    growth: number,
    morph: number,
    groundAlpha = 1.0
  ): void {
    this.groundMaterial.uniforms.uTime.value = elapsedTime;
    this.groundMaterial.uniforms.uGrowth.value = growth;
    this.groundMaterial.uniforms.uMorph.value = morph;
    this.groundMaterial.uniforms.uBass.value = audio.bass;
    this.groundMaterial.uniforms.uGroundAlpha.value = groundAlpha;
    this.snowMaterial.uniforms.uTime.value = elapsedTime;
    this.snowMaterial.uniforms.uWind.value = audio.mid;
  }

  public dispose(): void {
    this.groundGeo.dispose();
    this.snowGeo.dispose();
    this.frostMap.dispose();
    this.groundMaterial.dispose();
    this.snowMaterial.dispose();
  }
}
