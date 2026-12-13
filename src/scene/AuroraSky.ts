import * as THREE from 'three';
import type { AudioMetrics } from '../audio/AudioEngine';

// Shared shader chunks live here so the first batch stays a three-file drop-in.
// Colour values follow the existing, display-referred composer convention.
export const winterGLSL = {
  palette: /* glsl */ `
    const vec3 INK = vec3(4., 6., 17.) / 255.;
    const vec3 JADE = vec3(94., 234., 212.) / 255.;
    const vec3 LILAC = vec3(192., 132., 252.) / 255.;
    const vec3 ROSE = vec3(244., 114., 182.) / 255.;
    const vec3 GOLD = vec3(243., 215., 155.) / 255.;
    const vec3 BRASS = vec3(214., 177., 106.) / 255.;
    const vec3 GLACIER = vec3(0.38, 0.72, 0.95);
  `,
  bayer: /* glsl */ `
    float bayer2(vec2 bitXY) {
      return 2.0 * mod(bitXY.x + bitXY.y, 2.0) + bitXY.y;
    }
    // Midpoint thresholds in (-0.5, 0.5), zero mean, no dynamic array indexing.
    float bayer4(vec2 cell) {
      vec2 p = mod(floor(cell), 4.0);
      float entry = 4.0 * bayer2(mod(p, 2.0)) + bayer2(floor(p * 0.5));
      return (entry + 0.5) / 16.0 - 0.5;
    }
    float polarBands(float x, float stepsN, float d, float amount) {
      float n = max(stepsN, 1.0);
      float a = clamp(x, 0.0, 1.0);
      return mix(a, floor(a * n + 0.5 + d * 0.64) / n, amount);
    }
  `,
  grid: /* glsl */ `
    // The composer raster has two samples per axis for each displayed cell.
    // Odd sizes have half-integer centres; even sizes straddle cell boundaries.
    vec4 alignPolarPoint(vec4 clip, vec2 grid, float sizeInCells) {
      if (clip.w > 0.0001) {
        vec2 cells = max(grid, vec2(1.0));
        vec2 pos = (0.5 * clip.xy / clip.w + 0.5) * cells;
        float offset = 0.5 * mod(sizeInCells, 2.0);
        pos = floor(pos + 0.5 - offset) + offset;
        clip.xy = (pos * 2.0 / cells - 1.0) * clip.w;
      }
      return clip;
    }
  `,
} as const;

// Called only at draw time (not during shader compilation). The active target
// can differ from the canvas on Retina screens and after a display change.
export function syncWinterGrid(renderer: THREE.WebGLRenderer, grid: THREE.Vector2): void {
  const rt = renderer.getRenderTarget();
  if (rt) grid.set(rt.width * 0.5, rt.height * 0.5);
  else renderer.getDrawingBufferSize(grid).multiplyScalar(0.5);
}

const vertexShader = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    // Remove translation from the sky only. Camera pose, FOV and roll are untouched.
    vWorldDir = position;
    vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
    gl_Position = clip.xyww;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime, uBass, uMid, uReveal, uMorph, uWindowView, uRoseIntro;
  varying vec3 vWorldDir;
  ${winterGLSL.palette}
  ${winterGLSL.bayer}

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

  // Two ranges with different drainage, snow depths and aerial perspective.
  float skyline(vec2 h, float layer) {
    vec2 q=h*(4.2+2.1*layer)+vec2(9.37,4.5)*layer+vec2(4.82,-2.89);
    float bed=lattice(q);
    float crag=1.-abs(2.*lattice(q*2.64+3.9)-1.);
    float spine=1.-abs(2.*lattice(q*5.27-4.5)-1.);
    float tooth=lattice(q*13.8+8.)-.5;
    float ridge=.010+.078*bed+.047*crag+.022*spine+.013*tooth;
    return floor((ridge*(1.-.25*layer)-.036*layer)*480.)/480.;
  }

  vec3 rangeColour(vec2 h,float y,float ridge,float layer,float d) {
    float down=max(ridge-y,0.);
    vec2 t=vec2(-h.y,h.x);
    vec2 flank=h+t*(down*.59);
    float ledge=lattice(flank*55.+layer*12.);
    float cracks=lattice((flank+t*down*.65)*169.+vec2(43.*down,2.));
    float slope=skyline(h+t*.009,layer)-ridge;
    float facing=smoothstep(-.015,.013,slope+.018*(ledge-.5));
    facing=polarBands(facing,4.,d,.85);
    float snowDepth=(.007+.020*ledge+.021*facing+.014*(cracks-.5))
                   *smoothstep(.024,.102,ridge+.009*layer);
    float frost=smoothstep(-.003,.003,snowDepth-down);
    vec3 shadow=mix(vec3(.115,.138,.257),vec3(.055,.073,.156),layer);
    vec3 stone=shadow+vec3(.035,.054,.078)*facing;
    vec3 snow=mix(vec3(.198,.249,.395),vec3(.487,.585,.719),facing);
    snow*=.80+.20*polarBands(.65*ledge+.35*cracks,4.,d,.8);
    vec3 rock=mix(stone,snow,frost*(.87-.44*layer));
    float mist=smoothstep(.012,.102,down)*(.85-.32*layer);
    return mix(rock,mix(vec3(.204,.245,.367),vec3(.089,.118,.209),layer),mist);
  }
  float firs(vec2 h,float y,float layer){
    // Use the better-conditioned of the two projections. Crossfade the
    // heights across octants to avoid a stretched forest at the poles.
    vec2 p=h*(112.+layer*38.)+layer*7.;
    vec2 id=floor(p);
    vec2 seed=vec2(polarHash(vec2(id.x,7.)),polarHash(vec2(id.y,24.)));
    vec2 cone=1.-2.*abs(fract(p)-.5);
    vec2 crown=(.010+.018*seed)*cone;
    float needles=mix(crown.x,crown.y,smoothstep(.35,.83,abs(h.x)));
    float foot=-.056+.033*lattice(h*7.6+layer*8.)+.018*lattice(h*18.-layer*5.)-.026*layer;
    return step(y,foot+needles);
  }


  void main() {
    vec3 dir = vWorldDir * inversesqrt(max(dot(vWorldDir, vWorldDir), 1e-8));
    vec2 h = dir.xz / max(length(dir.xz), 0.0001);
    float y = dir.y;
    float deep = clamp(max(uWindowView, uMorph), 0.0, 1.0);
    float rose = clamp(uRoseIntro, 0.0, 1.0);
    float d = 0.68 * bayer4(floor(gl_FragCoord.xy * 0.5));
    vec3 horizon = mix(vec3(0.077, 0.100, 0.215), vec3(0.034, 0.022, 0.083), deep);
    horizon = mix(horizon, vec3(0.050, 0.014, 0.052), rose);
    vec3 zenith = mix(INK, vec3(0.020, 0.006, 0.022), rose);
    float height = polarBands(smoothstep(-0.05, 0.56, y), 12.0, d, 0.68);
    vec3 sky = mix(horizon, zenith, height);
    if (deep > 0.001 && y > -0.12 && y < 0.75) {
      float neb = folds(h * 2.2 + vec2(uTime * 0.015, y * 3.4));
      float fade = smoothstep(-0.12, 0.14, y) * (1.0 - smoothstep(0.12, 0.75, y));
      vec3 mist = mix(mix(LILAC, GLACIER, neb), ROSE, rose);
      sky += mist * polarBands(neb, 11.0, d, 0.66) * fade * deep * mix(0.112, 0.042, rose);
    }
    if (y > -0.085 && y < 0.89) {
      vec3 silk = curtain(h,y,0.,deep,d)+curtain(h,y,1.,deep,d);
      silk *= (1.0 + uBass * 0.34 + uMid * 0.24) * (0.48 + 0.52 * uReveal) * (1.0 - rose * 0.95);
      sky += silk / (1.0 + silk * 0.52);
    }

    float valley=(1.-.44*smoothstep(.12,.78,uMorph))*(1.-smoothstep(.10,.90,uWindowView))
                *(1.-smoothstep(.0,.38,rose));
    if(valley>.001 && y<.19){
      float a=skyline(h,0.);
      float b=skyline(h,1.);
      float fog=1.-smoothstep(.0,.136,abs(y-.046));
      sky+=vec3(.085,.101,.152)*fog*valley;
      if(y<=a)sky=mix(sky,rangeColour(h,y,a,0.,d),valley);
      if(y<=b)sky=mix(sky,rangeColour(h,y,b,1.,d),valley);
      if(y<.045){
        sky=mix(sky,vec3(.061,.082,.159),valley*firs(h,y,0.));
        sky=mix(sky,vec3(.031,.044,.100),valley*firs(h,y,1.));
        sky=mix(sky,vec3(.065,.087,.157),valley*(1.-smoothstep(-.126,-.048,y)));
      }
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`;

const starVertex = /* glsl */ `
  uniform float uTime, uMorph, uWindowView;
  uniform vec2 uGrid;
  attribute vec3 aStar;
  varying vec3 vLight;
  varying float vSpan;
  ${winterGLSL.palette}
  ${winterGLSL.grid}
  void main() {
    float deep = clamp(max(uWindowView, uMorph), 0.0, 1.0);
    float fade = smoothstep(mix(0.112, -0.08, deep), mix(0.24, 0.08, deep), position.y);
    float twinkle = sin(uTime * (1.2 + aStar.x * 2.5) + aStar.y * 47.0);
    vSpan = aStar.z;
    float sparkle = 0.68 + 0.32 * floor(twinkle * 4.0 + 0.5) * 0.25;
    vec3 tint = mix(vec3(0.69, 0.85, 1.0), GOLD, aStar.y);
    vLight = tint * fade * sparkle * (0.34 + 0.52 * aStar.x + 0.17 * deep + 0.32 * (vSpan - 1.0));
    vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * (position * 110.0), 1.0);
    gl_Position = alignPolarPoint(clip, uGrid, vSpan);
    gl_PointSize = vSpan * 2.0;
  }
`;

const starFragment = /* glsl */ `
  varying vec3 vLight;
  varying float vSpan;
  void main() {
    vec2 p = abs(floor(gl_PointCoord * vSpan) - floor(vSpan * 0.5));
    if (min(p.x, p.y) > 0.0) discard;
    gl_FragColor = vec4(vLight * (1.0 - 0.61 * max(p.x, p.y)), 1.0);
  }
`;

// Seeded independently: adding stars must not consume the project's random
// sequence used for the existing tree, memories, courier or falling snow.
function makeStars(): THREE.BufferGeometry {
  const count = 3800;
  let seed = 0x25122026;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const directions = new Float32Array(count * 3);
  const details = new Float32Array(count * 3);
  for (let i = 0; i < count; ++i) {
    const y = rnd() * 1.08 - 0.08;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const phi = rnd() * Math.PI * 2;
    directions.set([r * Math.cos(phi), y, r * Math.sin(phi)], 3 * i);
    details.set([rnd(), rnd(), rnd() > 0.958 ? 3 : 1], 3 * i);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(directions, 3));
  geometry.setAttribute('aStar', new THREE.BufferAttribute(details, 3));
  return geometry;
}

export class AuroraSky {
  public readonly mesh: THREE.Mesh;
  private readonly material: THREE.ShaderMaterial;
  private readonly stars: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;

  constructor() {
    const geometry = new THREE.SphereGeometry(110, 48, 32);
    const uniforms = {
      uTime: { value: 0 }, uBass: { value: 0 }, uMid: { value: 0 },
      uReveal: { value: 0.95 }, uMorph: { value: 0 },
      uWindowView: { value: 1.0 }, uRoseIntro: { value: 1.0 },
    };
    this.material = new THREE.ShaderMaterial({
      name: 'PolarNight', vertexShader, fragmentShader, uniforms,
      side: THREE.BackSide, depthWrite: false,
    });
    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.frustumCulled = false;
    const grid = new THREE.Vector2(1, 1);
    const pointsMaterial = new THREE.ShaderMaterial({
      name: 'NorthStars', vertexShader: starVertex, fragmentShader: starFragment,
      uniforms: { ...uniforms, uGrid: { value: grid } },
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    this.stars = new THREE.Points(makeStars(), pointsMaterial);
    this.stars.frustumCulled = false;
    this.stars.renderOrder = -1;
    this.stars.onBeforeRender = renderer => syncWinterGrid(renderer, grid);
    this.mesh.add(this.stars);
  }

  public update(
    elapsedTime: number,
    audio: AudioMetrics,
    reveal: number,
    morph: number,
    windowView: number,
    roseIntro = 0
  ): void {
    this.material.uniforms.uTime.value = elapsedTime;
    this.material.uniforms.uBass.value = audio.bass;
    this.material.uniforms.uMid.value = audio.mid;
    this.material.uniforms.uReveal.value = reveal;
    this.material.uniforms.uMorph.value = morph;
    this.material.uniforms.uWindowView.value = windowView;
    this.material.uniforms.uRoseIntro.value = roseIntro;
  }

  public dispose(): void {
    this.stars.geometry.dispose();
    this.stars.material.dispose();
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
