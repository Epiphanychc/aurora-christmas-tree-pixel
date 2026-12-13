import * as THREE from 'three';
import { winterGLSL, syncWinterGrid } from './AuroraSky';
import { WinterBlocks } from './GiftCluster';

// One articulated surface plus a matching cloud of square flecks. Both
// programs use the same local pivots, stride phase and ascending release front.
const joints = /* glsl */ `
 uniform float uTime,uReveal,uDissolve,uPose,uHandReach,uStride;
 mat2 bend(float a){
   float c=cos(a),s=sin(a);
   return mat2(c,s,-s,c);
 }
 vec3 ride(vec3 p,float part){
    float w=clamp(uStride,0.,1.)*smoothstep(0.,.42,uPose);
    float slide=smoothstep(1.,1.72,uPose);
    // A slightly elastic four-beat canter. One clock for the body,
    // hinged legs, surface flecks and the eventual firefly release.
    float tau=6.2831853;
    float cycle=uTime*2.14+.024*sin(2.6*uTime);
    float beat=cycle*tau;
    float lift=.5+.5*cos(beat+.84);
    float bounce=(.023+.074*lift*lift+.014*sin(2.*beat))*(1.-.33*slide);
    float pitch=(.068*sin(beat-.32)+.018*sin(2.*beat))*(1.-.33*slide);
    bool lower=part>6.5;
    if(lower || (part>.5 && part<4.5)){
      float leg=part-(lower?6.:0.);
      bool front=leg<2.5;
      // Hind pair pushes off before the leading and trailing forefeet.
      float delay=leg<1.5?.43:(leg<2.5?.558:(leg<3.5?.0:.143));
      float ph=fract(cycle-delay);
      float swing=-cos(tau*ph)*(front?.55:.53);
      float fold=smoothstep(.38,.64,ph)*(1.-smoothstep(.67,.94,ph));
      // Bias the fore and hind arcs outward. In the gathered phase,
      // the two folded hooves on the same side still clear each other.
      float stride=swing+(front?-.21:.21)+(front?-.61:.44)*fold;
      float upperAngle=mix(stride,.50*stride+(front?-.32:.28),slide);
      float kneeAngle=(front?1.03:-.89)*fold*(1.-.32*slide);
      vec2 hip=vec2(.39,front?.23:-.24);
      vec2 knee=vec2(.235,hip.y);
      if(lower)p.yz=knee+bend(w*kneeAngle)*(p.yz-knee);
      p.yz=hip+bend(w*upperAngle)*(p.yz-hip);
    }else if(part>5.5){
      float reach=clamp(uHandReach,0.,1.);
      p.yz+=vec2(.034,.083)*reach*smoothstep(.91,1.15,p.y);
    }else if(part>4.5){
      p.x+=sin(10.*uTime-8.*p.z)*(.009+.012*w);
    }
    // The parent tracks the true slope of the spiral. Add only the stride
    // pitch locally. Ease out at the raised hand to keep the orb anchored.
    float follow=w*(1.-smoothstep(.87,1.18,p.y)*step(5.5,part)*(1.-step(6.5,part)));
    vec2 centre=vec2(.46,0.);
    p.yz=centre+bend(pitch*follow)*(p.yz-centre);
    p.y+=bounce*follow;
    return p;
 }

 float releaseAt(float y,float seed){
    float delay=clamp(y/1.25,0.,1.)*.38+seed*.22;
    return smoothstep(delay,min(.99,delay+.44),clamp(uDissolve,0.,1.));
 }
`;
const coatVertex = /* glsl */ `
  ${joints}
  attribute vec3 aTint;
  attribute float aPiece;
  varying vec3 vTint;
  varying float vHeight;
  void main(){
    vec3 p=ride(position,aPiece);
    float light=dot(normalMatrix*normal,vec3(-.54,.72,.43));
    vTint=aTint*(.70+.17*step(-.2,light)+.14*step(.25,light)+.10*step(.61,light));
    vHeight=position.y;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`;
const coatFragment = /* glsl */ `
  ${joints}
  ${winterGLSL.bayer}
  varying vec3 vTint;
  varying float vHeight;
  void main(){
    float threshold=.5+bayer4(floor(gl_FragCoord.xy*.5));
    float vis=smoothstep(.52,.97,uReveal)*(1.-smoothstep(.0,.16,releaseAt(vHeight,threshold)));
    if(vis<threshold)discard;
    gl_FragColor=vec4(vTint,1.);
  }
`;

const courierParticleVertexShader = /* glsl */ `
  ${joints}
  ${winterGLSL.grid}
  ${winterGLSL.palette}
  uniform vec2 uGrid;
  uniform float uPixelRatio;
  attribute float aPart,aSeed;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha,vSpan;
  void main(){
    vec3 pos=ride(position,aPart);
    float rev=clamp(uReveal,0.,1.);
    float disperse=1.-rev;
    float scatter=disperse*disperse;
    float a=disperse*(4.2+aSeed*3.5);
    pos.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*pos.xz*(1.+scatter*(1.4+aSeed*1.1));
    pos.xz+=vec2(sin(aSeed*25.+uTime*3.),cos(aSeed*19.+uTime*2.6))*scatter*.35;
    pos.y+=scatter*(.45+aSeed*.95);
    float t=releaseAt(position.y,aSeed);
    float spiral=t*(2.6+aSeed*2.8)+aSeed*6.2831;
    float wind=t*(.18+aSeed*.48)+t*t*.55;
    pos.x+=cos(spiral)*wind+sin(uTime*2.8+aSeed*14.)*t*.14;
    pos.z+=sin(spiral)*wind*.72-t*t*.42;
    pos.y+=t*(.55+aSeed*.75)+t*t*(1.25+aSeed*1.15);
    vec4 mv=modelViewMatrix*vec4(pos,1.);
    float blink=.65+.35*sin(uTime*13.+aSeed*40.);
    float glitter=step(.975,aSeed)*step(.7,blink);
    vSpan=1.+2.*glitter*step(.5,uPixelRatio);
    gl_PointSize=2.*vSpan;
    gl_Position=alignPolarPoint(projectionMatrix*mv,uGrid,vSpan);
    vec3 magic=aSeed<.40?GOLD:(aSeed<.74?JADE:ROSE);
    float loose=max(1.-smoothstep(.40,.94,rev),smoothstep(.005,.21,t));
    vColor=mix(aColor,magic,loose);
    vAlpha=(.48*loose+.31*glitter)*blink*smoothstep(0.,.35,rev)*(1.-smoothstep(.36,1.,t));
  }
`;
const courierParticleFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha,vSpan;
  void main(){
    vec2 p=abs(floor(gl_PointCoord*vSpan)-floor(vSpan*.5));
    if(vAlpha<.004 || min(p.x,p.y)>.5)discard;
    gl_FragColor=vec4(vColor,vAlpha);
  }
`;

function buildRider() {
  const blocks = new WinterBlocks();
  const xyz: number[] = [],
    tint: number[] = [],
    parts: number[] = [],
    seeds: number[] = [];
  let state = 427;
  const next = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  // Dimensions in centimetres. Distribute particles on the six faces of each
  // block, so the same ear, hoof, cuff or antler survives until its own turn.
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, color: string, part = 0) => {
    blocks.box(x * 0.01, y * 0.01, z * 0.01, w * 0.01, h * 0.01, d * 0.01, color, part);
    const c = new THREE.Color(color).convertLinearToSRGB();
    const dims = [w, h, d];
    for (let k = 0; k < 3; k++) {
      const u = (k + 1) % 3,
        v = (k + 2) % 3;
      const count = Math.max(1, Math.round((dims[u] * dims[v]) / 21));
      for (let j = 0; j < count * 2; j++) {
        const p = [x, y, z];
        p[k] += (j % 2 === 0 ? 0.501 : -0.501) * dims[k];
        p[u] += (next() - 0.5) * dims[u];
        p[v] += (next() - 0.5) * dims[v];
        xyz.push(p[0] * 0.01, p[1] * 0.01, p[2] * 0.01);
        tint.push(c.r, c.g, c.b);
        parts.push(part);
        seeds.push(next());
      }
    }
  };
  const fur = '#ae5537',
    oak = '#73354a',
    cider = '#d77a47',
    cream = '#ffe3b3',
    snow = '#fff2d7',
    gold = '#f6b748',
    tip = '#fff2a0',
    ink = '#332339',
    red = '#d72e4a',
    wine = '#8d1c43',
    mint = '#48bbb1';
  // Chest, flanks, winter flecks, white tail and embroidered saddle.
  box(0, 42, -1, 32, 24, 66, fur);
  box(0, 46, -2, 30, 21, 57, cider);
  box(0, 32, -1, 24, 10, 52, cream);
  box(0, 45, -31, 26, 19, 13, cider);
  box(0, 51, -39, 12, 10, 10, cream);
  box(0, 56, -44, 8, 6, 7, snow);
  box(0, 55, -5, 35, 9, 35, wine);
  box(0, 51, -6, 36, 3, 33, gold);
  box(0, 64, 25, 22, 32, 19, cider);
  box(0, 59, 34, 14, 21, 6, cream);
  box(0, 65, 27, 26, 7, 24, red);
  box(0, 61, 40, 7, 7, 5, gold);
  box(0, 59, 43, 3, 2, 2, ink);
  // Stepped muzzle, coral nose and bright eyes visible in profile.
  box(0, 81, 36, 29, 23, 29, cider);
  box(0, 87, 34, 24, 15, 25, fur);
  box(0, 76, 51, 22, 12, 16, cream);
  box(0, 80, 59, 12, 9, 8, '#ff3659');
  box(-2, 82, 63, 5, 3, 1, '#ffb593');
  for (const s of [-1, 1]) {
    box(s * 14.5, 83, 43, 2, 8, 5, ink);
    box(s * 15.6, 85, 44, 1, 2, 2, snow);
    box(s * 9, 83, 51, 4, 7, 2, ink);
    box(s * 9, 85, 52, 2, 2, 1, snow);
    box(s * 15, 78, 42, 1, 3, 7, '#ff9976');
    box(s * 16, 91, 29, 10, 9, 8, cider);
    box(s * 21, 95, 28, 7, 7, 7, fur);
    box(s * 17, 92, 33, 7, 4, 2, '#ffb899');
    for (let j = 0; j < 3; j++) box(s * 16, 44 + (j % 2) * 4, -29 + j * 5, 2, 2, 3, cream);
    // Branched antlers sweep away from Santa's mitten and the carried jewel.
    box(s * 9, 97, 37, 4, 13, 4, gold);
    box(s * 14, 102, 37, 13, 4, 4, gold);
    box(s * 20, 107, 37, 4, 13, 4, gold);
    box(s * 25, 110, 37, 12, 4, 4, gold);
    box(s * 30, 116, 37, 4, 14, 4, gold);
    box(s * 30, 124, 37, 4, 4, 4, tip);
    box(s * 20, 115, 37, 4, 5, 4, tip);
    box(s * 12, 107, 37, 3, 8, 3, tip);
    box(s * 20, 104, 43, 3, 4, 11, gold);
    box(s * 20, 108, 48, 3, 7, 3, tip);
    for (const front of [true, false]) {
      const z = front ? 23 : -24,
        part = (front ? 1 : 3) + (s > 0 ? 1 : 0);
      box(s * 11, 32, z, 10, 21, 11, fur, part);
      // Distal segments hinge at the knee; 7..10 map to hips 1..4.
      box(s * 11, 16, z, 7, 21, 8, cider, part + 6);
      box(s * 11, 6, z, 8, 8, 9, cream, part + 6);
      // World snow is at -.02, the landing group at +.04, scale 1.22.
      box(s * 11, 4 - 6 / 1.22, z + 1, 10, 8, 13, ink, part + 6);
    }
  }
  // Little rider in a cranberry coat with a pearl cuff, belt and fur trim.
  box(0, 73, -8, 31, 30, 26, red);
  box(0, 62, -8, 33, 6, 28, snow);
  box(0, 70, -8, 33, 5, 28, ink);
  box(0, 70, 7, 8, 6, 3, gold);
  box(0, 81, -8, 27, 17, 25, red);
  box(0, 82, -23, 25, 18, 8, wine, 5);
  box(0, 76, -27, 24, 6, 4, red, 5);
  box(0, 90, -8, 30, 8, 27, mint);
  box(0, 102, -7, 35, 28, 31, '#ffbf96');
  box(0, 101, -19, 37, 24, 11, snow);
  box(0, 95, -6, 38, 12, 33, snow);
  box(0, 92, 10, 27, 13, 9, snow);
  box(0, 85, 11, 17, 6, 7, cream);
  box(0, 99, 12, 8, 6, 7, '#fa896d');
  for (const s of [-1, 1]) {
    box(s * 8, 104, 9, 4, 6, 2, ink);
    box(s * 8, 105, 10, 2, 2, 1, snow);
    box(s * 11, 109, 9, 8, 2, 2, snow);
    box(s * 17.6, 104, 4, 2, 6, 4, ink);
    box(s * 18.8, 105, 5, 1, 2, 2, snow);
    box(s * 19.4, 98, 5, 1, 3, 5, '#f77b75');
    box(s * 17, 106, -11, 4, 12, 9, snow);
    box(s * 17, 57, -6, 10, 14, 16, red);
    box(s * 20, 48, -4, 10, 9, 14, ink);
    box(s * 20, 52, -5, 10, 3, 14, cream);
  }
  box(0, 114, -7, 41, 8, 36, snow);
  box(0, 122, -8, 35, 10, 32, red);
  box(0, 129, -12, 26, 7, 23, red);
  box(0, 133, -21, 17, 6, 19, red, 5);
  box(0, 129, -30, 11, 8, 10, wine, 5);
  box(0, 123, -34, 12, 12, 12, snow, 5);
  // Reins and raised hand. Its resting tip is the courier's (.18,1.18,.24) anchor.
  box(-18, 80, 1, 10, 11, 23, red);
  box(-17, 79, 13, 11, 12, 6, snow);
  box(-16, 79, 20, 10, 10, 10, wine);
  box(-15, 75, 27, 3, 4, 12, gold);
  box(18, 86, 4, 11, 15, 21, red, 6);
  box(18, 96, 15, 11, 17, 12, red, 6);
  box(18, 107, 20, 12, 8, 12, snow, 6);
  box(18, 115, 23, 11, 11, 10, wine, 6);
  box(13, 114, 25, 5, 6, 5, red, 6);

  const sparks = new THREE.BufferGeometry();
  sparks.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  sparks.setAttribute('aColor', new THREE.Float32BufferAttribute(tint, 3));
  sparks.setAttribute('aPart', new THREE.Float32BufferAttribute(parts, 1));
  sparks.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 1));
  return { body: blocks.geometry(), sparks };
}

export class ParticleCourierMesh {
  public readonly points: THREE.Points;
  public readonly material: THREE.ShaderMaterial;
  constructor(pixelRatio: number) {
    const { body, sparks } = buildRider();
    const grid = new THREE.Vector2(1, 1);
    const uniforms = {
      uGrid: { value: grid },
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uReveal: { value: 0 },
      uDissolve: { value: 0 },
      uPose: { value: 0 },
      uStride: { value: 1 },
      uHandReach: { value: 0 },
    };
    this.material = new THREE.ShaderMaterial({
      name: 'FireflyCourier',
      vertexShader: courierParticleVertexShader,
      fragmentShader: courierParticleFragmentShader,
      uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(sparks, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 4;
    this.points.onBeforeRender = (r) => syncWinterGrid(r, grid);
    const coat = new THREE.Mesh(
      body,
      new THREE.ShaderMaterial({
        name: 'StagAndRider',
        uniforms,
        vertexShader: coatVertex,
        fragmentShader: coatFragment,
        depthWrite: true,
        depthTest: true,
      })
    );
    coat.frustumCulled = false;
    coat.renderOrder = 4;
    this.points.add(coat);
  }

  public setPixelRatio(pr: number): void {
    this.material.uniforms.uPixelRatio.value = pr;
  }

  public setReveal(reveal: number): void {
    this.material.uniforms.uReveal.value = reveal;
  }

  public setDissolve(dissolve: number): void {
    this.material.uniforms.uDissolve.value = dissolve;
  }

  public setPose(pose: number): void {
    this.material.uniforms.uPose.value = pose;
  }

  public setHandReach(reach: number): void {
    this.material.uniforms.uHandReach.value = reach;
  }

  public update(elapsedTime: number): void {
    this.material.uniforms.uTime.value = elapsedTime;
  }
}
