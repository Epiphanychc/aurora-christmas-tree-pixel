import * as THREE from 'three';
import { winterSurface } from './SnowEnvironment';
import gsap from 'gsap';
import { ParticleCourierMesh } from './ParticleCourierMesh';

import { WinterBlocks } from './GiftCluster';
import { winterGLSL, syncWinterGrid } from './AuroraSky';

// Figure coordinates are centimetres. Each rigid part becomes one indexed draw.
class Doll extends WinterBlocks {
  put(x: number, y: number, z: number, w: number, h: number, d: number, c: string, lit = 0) {
    this.box(x * 0.01, y * 0.01, z * 0.01, w * 0.01, h * 0.01, d * 0.01, c, lit);
  }
}
const navy = '#243760',
  ink = '#131b37',
  blue = '#3f5889',
  gold = '#f7ca75',
  ivory = '#fff1ce',
  skin = '#ffd0ab',
  blush = '#ff9687',
  rose = '#ba3057',
  cranberry = '#8a254d',
  pink = '#eea29d',
  peach = '#ffd0b8',
  shadow = '#be6878',
  brown = '#442433',
  boot = '#422538';

function woolMaterial() {
  return new THREE.ShaderMaterial({
    name: 'WinterWool',
    transparent: true,
    depthWrite: false,
    uniforms: { uOpacity: { value: 0 }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `
     ${winterSurface.vertex}
     attribute vec3 aTint;
     attribute float aPiece;
     uniform float uTime;
     varying vec3 vColor;
     varying float vFlame;
     void main(){
       placeLight(position,normal);
       vFlame=step(.5,aPiece);
       vec3 n=normalMatrix*normal;
       float a=dot(n,vec3(-.46,.67,.57));
       float light=.72+.12*step(-.30,a)+.15*step(.11,a)+.09*step(.58,a);
       vec3 edge=vec3(.025,.044,.079)*step(.52,-n.x);
       vColor=aTint*light+edge;
       if(aPiece>.5)vColor=aTint*(1.075+.062*sin(uTime*3.6)+.031*sin(uTime*8.2+.52));
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }
   `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      uniform float uOpacity;
      ${winterSurface.fragment}
      varying float vFlame;
      void main(){
        vec3 c=frostLight(vColor,1.);
        // Preserve the lamp centre without letting it light itself twice.
        c=mix(c,satin(vColor,.86,1.08),vFlame);
        gl_FragColor=vec4(c,clamp(uOpacity,0.,1.));
      }
   `,
  });
}

function portrait(b: Doll, girl: boolean) {
  const y = girl ? 116 : 121;
  const hair = girl ? '#673338' : '#251f32',
    dark = girl ? '#40202c' : '#19182a';
  const strand = girl ? '#924933' : '#483449',
    shine = girl ? '#c27649' : '#73505b';
  b.put(0, y, 0, 37, 29, 32, skin);
  b.put(0, y - 12, 0, 32, 11, 30, skin);
  b.put(0, y - 17, 0, 23, 4, 25, skin);
  // Eyes, brows, catchlights, ears, rose cheeks and a tiny smile.
  for (const s of [-1, 1]) {
    b.put(s * 19, y - 3, -1, 5, 10, 10, '#f3a184');
    b.put(s * 8, y - 3, 16.7, 4.6, 7.5, 2, dark);
    b.put(s * 8, y - 5, 17.8, 3.8, 2.1, 0.6, '#7d3c39');
    b.put(s * 8 - 0.6, y - 1, 18, 2, 2.3, 1, '#fff7d8');
    b.put(s * 9, y + 3.7, 16.8, 6, 1.7, 1.3, hair);
    if (girl) b.put(s * 10.6, y + 0.1, 17.3, 2, 1.8, 1.4, dark);
    b.put(s * 13, y - 8.5, 16.45, 6.4, 3, 1.35, blush);
    b.put(s * 14, y - 8, 17.2, 2, 1, 0.5, '#ffc5a8');
  }
  b.put(0, y - 10.5, 16.6, 4, 1.6, 1.5, '#a34951');
  for (const s of [-1, 1]) b.put(2 * s, y - 9.6, 16.7, 1.4, 1.3, 1.4, '#a34951');
  b.put(0, y + 7, -9, 43, 29, 25, dark);
  b.put(0, y + 14, 0, 44, 13, 36, hair);
  b.put(0, y + 20, -1, 36, 7, 30, hair);
  b.put(0, y + 24, -2, 25, 4, 21, strand);
  for (const s of [-1, 1]) {
    b.put(19 * s, y + 5, 7.6, 6, 18, 18, hair);
    b.put(18 * s, y, 12, 4, 13, 7, dark);
    b.put(21 * s, y + 8, 10, 3, 9, 9, strand);
  }
  if (girl) {
    // Scalloped fringe. The long hair is built in separate locks on both sides
    // of the collar and also at the back, which fills the finale camera view.
    for (let i = -4; i <= 4; i++) {
      const h = [7, 9, 10, 8, 13][Math.abs(i)];
      b.put(i * 4, y + 14 - h / 2, 18, 4, h, 4, hair);
      b.put(i * 4, y + 12 - (i % 2), 20.2, 3, 2, 1, strand);
    }
    b.put(0, y - 14, -15, 43, 45, 13, dark);
    for (let i = -4; i <= 4; i++) {
      const len = 48 + Math.cos(i * 2.8) * 5;
      b.put(i * 4.65, y + 10 - len / 2, -21, 4.7, len, 5, i % 2 ? hair : strand);
      b.put(i * 4.65, y - 12 - (i % 3), -23.8, 2, 11, 1, i % 2 ? strand : shine);
      b.put(i * 4.65, y + 10 - len, -19, 4.65, 5, 8, hair);
    }
    for (const s of [-1, 1]) {
      b.put(s * 20, y - 15, -5, 8, 44, 24, hair);
      b.put(s * 22, y - 20, 0, 5, 27, 16, strand);
      b.put(s * 17.7, y - 10, 15, 5.5, 29, 6, hair);
      b.put(s * 16, y - 27, 15, 6, 14, 7, strand);
      b.put(s * 14, y - 36, 14, 6, 7, 6, hair);
      b.put(s * 18, y - 17, 18.1, 2, 8, 1, shine);
    }
    // Asymmetric beret, welt, pompom and gold star pin.
    b.put(0, y + 17, -1, 44, 6, 42, cranberry);
    b.put(2, y + 21, -1, 49, 7, 43, rose);
    b.put(4, y + 26, -2, 42, 6, 38, '#da3e63');
    b.put(6, y + 30, -2, 31, 4, 30, '#ec5572');
    b.put(8, y + 33, -4, 7, 4, 7, cranberry);
    b.put(8, y + 36, -4, 5, 3, 5, rose);
    b.put(-7, y + 27, 17.6, 14, 2, 1, '#ff8d8d');
    b.put(17, y + 20, 21, 3, 10, 2, gold);
    b.put(17, y + 20, 21, 9, 3, 2, gold);
    b.put(17, y + 20, 22.4, 3, 3, 1, ivory);
  } else {
    // Off-centre 6:4 part with a curved lock turning back over the forehead.
    for (const [x, dy, w, h, c] of [
      [-9, 15, 24, 10, hair],
      [-12, 10, 17, 9, hair],
      [-14, 6, 10, 7, hair],
      [-4, 11, 10, 8, hair],
      [0, 8, 8, 6, hair],
      [2, 5, 5, 5, hair],
      [1, 2, 5, 3, hair],
      [-1, 1, 3, 2, hair],
      [12, 14, 15, 10, dark],
      [14, 10, 12, 7, dark],
      [17, 6, 6, 6, dark],
      [-9, 17, 12, 2, strand],
      [-15, 14, 7, 2, strand],
      [-4, 15, 5, 2, shine],
      [0, 11, 3, 2, strand],
      [13, 16, 7, 2, strand],
      [17, 13, 5, 2, strand],
    ] as const)
      b.put(
        x,
        y + dy,
        c === strand || c === shine ? 21 : 18.5,
        w,
        h,
        c === strand || c === shine ? 1.4 : 4,
        c
      );
    b.put(6, y + 19, 17, 3, 6, 4, dark);
    b.put(0, y - 4, -14, 36, 15, 11, dark);
    for (let i = -3; i <= 3; i++) {
      b.put(i * 5.4, y - 6 + Math.cos(i * 2) * 2, -18, 5.4, 13, 5, hair);
      b.put(i * 5.4, y + 9, -21.6, 5, 3, 1.4, i % 2 ? strand : hair);
    }
  }
}

function winterFigure(girl: boolean) {
  const b = new Doll();
  const coat = girl ? pink : navy,
    light = girl ? peach : blue,
    edge = girl ? shadow : ink;
  const y = girl ? 84 : 89;
  for (const s of [-1, 1]) {
    b.put(8 * s, 25, 0, 11, 38, 13, girl ? '#76465a' : ink);
    b.put(8 * s, 8, 1, 13, 14, 17, boot);
    b.put(8 * s, 5, 5, 13, 9, 15, boot);
    b.put(8 * s, 1.4, 3, 14, 2.8, 21, '#22192e');
    b.put(8 * s, 14, 1, 13.25, 4, 17.25, girl ? ivory : '#494660');
    b.put(8 * s, 10, 10, 8, 2, 1, '#ae6960');
  }
  b.put(0, 42, 0, 36, 14, 24, edge);
  b.put(0, (y + 40) / 2, 0, 32, y - 40, 23, coat);
  b.put(0, 46, 0, 36, 19, 26, coat);
  b.put(0, y - 5, 0, 33, 12, 23, coat);
  b.put(0, 37, 0, 36, 3, 26.4, girl ? peach : ink);
  b.put(0, y + 10, 0, 14, 23, 14, skin);
  b.put(0, y + 4, 0, 22, 10, 19, ivory);
  b.put(0, y + 8, 0, 23, 4, 20, '#ffe3bb');
  b.put(0, y - 5, 11, 15, 16, 4, ivory);
  for (let i = -2; i <= 2; i++) b.put(i * 3, y - 4, 13, 1.4, 14, 1.6, '#e5bc9f');
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      b.put(s * (11 - j * 2), y - j * 3, 13.5, 7, 5, 3, girl ? ivory : light);
    }
    b.put(s * 12, 51, 13, 7, 3, 2, edge);
    b.put(s * 12, 52, 14, 7, 2, 1, light);
    b.put(s * 14, 63, -12, 2, 26, 2, light);
  }
  if (girl) {
    b.put(0, 58, 0, 35, 5, 25, shadow);
    b.put(0, 58, 13.4, 8, 6, 2, gold);
    b.put(0, 58, 14.6, 4, 3, 1, rose);
    b.put(0, 60, -14, 8, 7, 4, rose);
    for (const s of [-1, 1]) {
      b.put(s * 6, 60, -14, 7, 9, 4, cranberry);
      b.put(s * 4, 51, -14, 4, 13, 3, rose);
    }
    for (const y of [45, 67, 74]) b.put(0.5, y, 13.6, 3, 3, 2, gold);
    b.put(0, 37, 0, 38, 4, 27, ivory);
  } else {
    b.put(0, 60, 13.3, 1.2, 40, 1.4, ink);
    for (const s of [-1, 1])
      for (const y of [49, 60, 71]) {
        b.put(s * 6, y, 14, 4, 4, 2, '#ae7441');
        b.put(s * 6 - 0.5, y + 0.6, 15, 2.5, 2, 1.3, gold);
      }
    b.put(0, 91, 0, 30, 8, 28.6, '#a82c4b');
    b.put(0, 94, 0, 28, 4, 29, '#e15555');
    b.put(-10, 82, 15, 7, 18, 4, '#b1354d');
    b.put(-10, 75, 17, 7, 2, 1.1, gold);
    b.put(0, 57, -13, 32, 4, 3, ink);
    for (const s of [-1, 1]) b.put(s * 10, 57, -15, 3, 3, 1, gold);
  }
  portrait(b, girl);
  return b;
}

function lamp() {
  const b = new Doll();
  b.put(0, -20, 0, 14, 4, 13, boot);
  b.put(0, -18, 0, 15, 2, 14, gold);
  b.put(0, -12, 0, 11, 11, 11, '#ffd056', 1);
  b.put(0, -12, 0, 5, 8, 12, '#fff1ac', 1);
  for (const s of [-1, 1]) for (const z of [-1, 1]) b.put(5.6 * s, -12, 5.6 * z, 1.5, 12, 1.5, '#9e5b34');
  b.put(0, -6, 0, 16, 2.5, 14, boot);
  b.put(0, -4, 0, 11, 2, 11, gold);
  b.put(0, -2, 0, 5, 3, 6, boot);
  for (const s of [-1, 1]) b.put(5 * s, 1, 0, 1.5, 8, 2, gold);
  b.put(0, 5, 0, 11, 1.6, 2, gold);
  return b;
}

// Two sleeve segments meet at the elbow. Both inside wrists are solved in
// couple space, so breathing, head turns and pointing cannot break the clasp.
class Sleeve {
  readonly upper: THREE.Mesh;
  readonly lower: THREE.Mesh;
  readonly glove: THREE.Mesh;
  readonly pointer: THREE.Mesh;
  readonly shoulder = new THREE.Vector3();
  readonly elbow = new THREE.Vector3();
  readonly end = new THREE.Vector3();
  private readonly axis = new THREE.Vector3(0, 1, 0);
  private readonly dir = new THREE.Vector3();

  constructor(
    parent: THREE.Group,
    material: THREE.ShaderMaterial,
    readonly girl: boolean,
    readonly side: number
  ) {
    const fabric = girl ? pink : navy;
    const a = new Doll(),
      b = new Doll(),
      c = new Doll(),
      finger = new Doll();
    a.put(0, 50, 0, 11, 119, 12, fabric);
    b.put(0, 47, 0, 10, 112, 11, fabric);
    b.put(0, 86, 0, 11, 25, 12, girl ? ivory : blue);
    b.put(0, 80, 5.6, 3, 13, 1, gold);
    c.put(0, 0, 0, 8.6, 9, 9, girl ? rose : '#b6364a');
    c.put(-side * 4, 1.3, 3, 4, 5, 5, girl ? '#e25a6e' : '#e46051');
    finger.put(0, 5, 0, 3.9, 11, 4, '#e45949');
    this.upper = new THREE.Mesh(a.geometry(), material);
    this.lower = new THREE.Mesh(b.geometry(), material);
    this.glove = new THREE.Mesh(c.geometry(), material);
    this.pointer = new THREE.Mesh(finger.geometry(), material);
    this.pointer.visible = false;
    parent.add(this.upper, this.lower, this.glove);
    if (!girl && side < 0) parent.add(this.pointer);
  }
  private segment(m: THREE.Mesh, from: THREE.Vector3, to: THREE.Vector3) {
    this.dir.subVectors(to, from);
    m.position.copy(from);
    m.scale.y = Math.max(0.001, this.dir.length());
    m.quaternion.setFromUnitVectors(this.axis, this.dir.normalize());
  }
  solve(owner: THREE.Group, sway: number, whistle: number, watch: number, receive: number, point: number) {
    const s = this.side;
    const inner = this.girl ? s < 0 : s > 0;
    const root = this.shoulder.set(s * (this.girl ? 0.148 : 0.168), this.girl ? 0.84 : 0.885, 0.01);
    root.applyQuaternion(owner.quaternion).add(owner.position);
    const wrist = this.end;
    if (inner) {
      wrist.set(-s * 0.025, 0.535 + sway, 0.092 + this.girlOffset());
    } else if (this.girl) {
      wrist.set(0.5, 0.51 + sway, 0.055);
      wrist.y += 0.327 * receive;
      wrist.x += 0.066 * receive;
      wrist.z += 0.155 * receive;
    } else {
      wrist.set(-0.52, 0.53 + sway, 0.071);
      wrist.x += 0.174 * whistle - 0.042 * watch - 0.265 * point - 0.126 * Math.sin(point * Math.PI);
      wrist.y += 0.548 * whistle + 0.055 * watch + 0.72 * point;
      wrist.z += 0.149 * whistle + 0.15 * watch + 0.134 * point;
    }
    this.elbow.lerpVectors(root, wrist, 0.5);
    this.elbow.x += s * (inner ? 0.011 : 0.032);
    this.elbow.z += inner ? 0.004 : -0.035;
    if (!inner && this.girl) {
      this.elbow.y -= 0.076 * receive;
      this.elbow.x += 0.024 * receive;
    } else if (!inner) {
      this.elbow.x -= 0.076 * whistle + 0.156 * point;
      this.elbow.y -= 0.112 * whistle;
      this.elbow.z += 0.092 * whistle + 0.057 * point;
    }
    this.segment(this.upper, root, this.elbow);
    this.segment(this.lower, this.elbow, wrist);
    this.glove.position.copy(wrist);
    if (!inner && !this.girl) {
      this.pointer.visible = point > 0.18;
      this.pointer.scale.y = point;
      this.pointer.position.copy(wrist);
      this.pointer.quaternion.copy(this.lower.quaternion);
    }
  }
  private girlOffset() {
    return this.girl ? 0.009 : 0;
  }
}

const quadVertex = /* glsl */ `
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
const planeUV = /* glsl */ `
 varying vec2 vUv;
 vec2 localPixel(){
   vec2 d=1.-mod(gl_FragCoord.xy,2.);
   return (vUv+dFdx(vUv)*d.x+dFdy(vUv)*d.y-.5)*2.;
 }
`;
const lampFragment = /* glsl */ `
  ${planeUV}
  ${winterGLSL.bayer}
  uniform float uOpacity,uTime;
  void main(){
    vec2 p=localPixel();
    float r2=dot(p,p);
    float wick=.93+.06*sin(uTime*3.6)+.031*sin(uTime*8.2+.52);
    float light=exp(-4.6*r2)*(1.-smoothstep(.65,1.,r2));
    float a=polarBands(light,14.,bayer4(gl_FragCoord.xy*.5),.53);
    gl_FragColor=vec4(1.,.544,.153,a*.086*wick*uOpacity);
  }
`;
const whistleShader = /* glsl */ `
 ${planeUV}
 uniform float uProgress,uOpacity;
 void main(){
    vec2 p=localPixel();
    float r=length(p);
    float width=clamp(2.*length(dFdx(vUv)),.009,.047);
    float w=0.;
    for(int i=0;i<3;i++){
       float t=uProgress*1.28-float(i)*.14;
       float arc=step(abs(r-.09-.83*t),width)*step(.0,t);
       w+=arc*(1.-smoothstep(.35,1.,t));
    }
    float fade=.44+.56*smoothstep(-.18,.25,p.x+p.y);
    if(w*uOpacity<.002)discard;
    gl_FragColor=vec4(mix(vec3(1.,.82,.49),vec3(.47,.98,1.),r),min(1.,w*uOpacity*fade));
 }
`;
const handShader = /* glsl */ `
 ${planeUV}
 uniform float uTime,uOpacity;
 void main(){
    vec2 p=floor(localPixel()*9.+.5);
    float x=abs(p.x);
    if(p.y>2.||p.y< -2.||x>min(3.,p.y+2.)||(p.y==2.&&x!=1.&&x!=2.))discard;
    gl_FragColor=vec4(1.,.27,.41,uOpacity*(.82+.18*sin(uTime*2.6)));
 }
`;
const poolShader = /* glsl */ `
 ${planeUV}
 ${winterGLSL.bayer}
 uniform float uTime,uOpacity;
 void main(){
   vec2 p=localPixel();
   float r=length(p);
   float k=polarBands(1.-smoothstep(.17,.90,r),7.,bayer4(gl_FragCoord.xy*.5),.82);
   float rim=step(abs(r-.72),.012)*(.73+.27*sin(uTime*2.));
   gl_FragColor=vec4(.95,.73,.53,uOpacity*(.025*k+.023*rim));
 }
`;
const bloomShader = /* glsl */ `
 ${planeUV}
 uniform float uOpacity,uTime;
 void main(){
   vec2 p=abs(floor(localPixel()*36.+.5));
   float a=max(p.x,p.y),b=min(p.x,p.y);
   float star=step(b,.1)*max(0.,1.-a/30.);
   float diag=step(abs(p.x-p.y),.1)*max(0.,1.-a/12.);
   float r=length(p);
   float ring=step(abs(r-17.-sin(uTime*3.)*2.),.7);
   float value=max(star,diag)+ring*.52+step(a+b,9.)*.5;
   gl_FragColor=vec4(1.,.88,.61,min(1.,value*uOpacity));
 }
`;
const trailVertexShader = /* glsl */ `
 ${winterGLSL.grid}
 uniform vec2 uGrid;
 uniform float uPixelRatio;
 attribute float aSize,aFrac;
 varying float vSpan,vFrac;
 void main(){
   vec4 mv=modelViewMatrix*vec4(position,1.);
   vSpan=1.+2.*step(2.58,aSize*uPixelRatio);
   vFrac=aFrac;
   gl_Position=alignPolarPoint(projectionMatrix*mv,uGrid,vSpan);
   gl_PointSize=2.*vSpan;
 }
`;
const trailFragmentShader = /* glsl */ `
 uniform float uOpacity,uSliding;
 varying float vSpan,vFrac;
 void main(){
    vec2 p=abs(floor(gl_PointCoord*vSpan)-floor(vSpan*.5));
    if(min(p.x,p.y)>.5)discard;
    vec3 c=mix(vec3(1.,.82,.44),vec3(.46,.97,.98),uSliding);
    gl_FragColor=vec4(c,uOpacity*(.15+.53*vFrac*vFrac));
 }
`;

function glow(fragmentShader: string, order: number) {
  const mat = new THREE.ShaderMaterial({
    name: 'WinterGlow' + order,
    vertexShader: quadVertex,
    fragmentShader,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uProgress: { value: 0 } },
  });
  return mat;
}

function sampleExactGoldenRibbon(
  t: number,
  strandOffset: number,
  treeRotY: number,
  out: THREE.Vector3
): THREE.Vector3 {
  const baseRadius = 3.45;
  const treeHeight = 9.05;
  const turns = 5.5;
  const localAngle = t * Math.PI * 2 * turns + strandOffset;
  const envR = baseRadius * Math.pow(Math.max(0.04, 1.0 - t * 0.94), 0.92) + 0.22;
  const sag = -0.22 * (1.0 - Math.abs(Math.sin(localAngle * 3.5))) * (1.0 - t * 0.65);
  // Three.js Y-rotation maps (cos a, 0, sin a) -> (cos(a - rotY), 0, sin(a - rotY))
  const worldAngle = localAngle - treeRotY;
  const y = 0.62 + t * (treeHeight - 0.55) + sag;
  out.set(Math.cos(worldAngle) * envR, y, Math.sin(worldAngle) * envR);
  return out;
}

export class FairytaleCourier {
  public readonly group = new THREE.Group();

  private readonly coupleGroup = new THREE.Group();
  private readonly boyGroup = new THREE.Group();
  private readonly girlGroup = new THREE.Group();
  private readonly girlOuterArm = new THREE.Group();
  private readonly boyOuterArm = new THREE.Group();
  private readonly clearingGlowMat: THREE.ShaderMaterial;
  private readonly handHeartMat: THREE.ShaderMaterial;
  private readonly handHeartPlane: THREE.Mesh;
  private readonly whistleWaveMat: THREE.ShaderMaterial;
  private readonly whistleWavePlane: THREE.Mesh;
  private readonly coupleSpotLight: THREE.PointLight;

  private readonly courierGroup = new THREE.Group();
  private readonly particleCourier: ParticleCourierMesh;
  private readonly carriedOrbGroup = new THREE.Group();
  private readonly carriedOrbRimMat: THREE.ShaderMaterial;
  private readonly carriedOrbCoreGem: THREE.Mesh;
  private readonly carriedOrbGalaxy: THREE.Points;
  private readonly carriedOrbBloomMat: THREE.ShaderMaterial;
  private readonly carriedOrbPlane: THREE.Mesh;

  private readonly trailPoints: THREE.Points;
  private readonly trailPositions: Float32Array;
  private readonly trailMat: THREE.ShaderMaterial;
  private readonly trailHistory: THREE.Vector3[] = [];
  private readonly trailLen = 58;

  public isCoupleUnlocked = false;
  public isFetching = false;

  private coupleReveal = 0;
  private courierReveal = 0;
  private courierDissolve = 0;
  private courierPoseVal = 0;
  private santaHandReachVal = 0;
  private courierPose:
    | 'idle'
    | 'whistle'
    | 'summon'
    | 'run_up'
    | 'pluck'
    | 'slide_down'
    | 'deliver'
    | 'dissolve'
    | 'bloom' = 'idle';
  private girlReceiveAmount = 0;
  private boyWhistleAmount = 0;
  private boyLookUpAmount = 0;
  private finalePointTarget = 0;
  private finalePointAmount = 0;

  private readonly summonCourierPos = new THREE.Vector3(1.42, 0.08, 2.55);
  private readonly girlReceiveWorldPos = new THREE.Vector3(0.58, 0.88, 2.96);
  private readonly santaLocalHandOffset = new THREE.Vector3(0.18, 1.18, 0.24);
  private readonly tmpVecA = new THREE.Vector3();
  private readonly tmpVecB = new THREE.Vector3();
  private readonly tmpVecC = new THREE.Vector3();
  private readonly tmpHandWorld = new THREE.Vector3();

  private readonly wool = woolMaterial();
  private readonly sleeves: Sleeve[];
  private readonly lantern: THREE.Mesh;
  private readonly lampPool: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private strideWeight = 0;
  private readonly grid = new THREE.Vector2(1, 1);

  constructor(envMap: THREE.Texture, pixelRatio: number) {
    void envMap;
    this.coupleGroup.position.set(0, 0.04, 2.75);
    this.coupleGroup.visible = false;
    this.group.add(this.coupleGroup);
    this.boyGroup.position.set(-0.29, 0, 0);
    this.girlGroup.position.set(0.29, 0, 0);
    this.boyOuterArm.position.set(-0.168, 0.885, 0.01);
    this.girlOuterArm.position.set(0.148, 0.84, 0.01);
    this.boyGroup.add(new THREE.Mesh(winterFigure(false).geometry(), this.wool), this.boyOuterArm);
    this.girlGroup.add(new THREE.Mesh(winterFigure(true).geometry(), this.wool), this.girlOuterArm);
    this.coupleGroup.add(this.boyGroup, this.girlGroup);
    this.sleeves = [
      new Sleeve(this.coupleGroup, this.wool, false, -1),
      new Sleeve(this.coupleGroup, this.wool, false, 1),
      new Sleeve(this.coupleGroup, this.wool, true, -1),
      new Sleeve(this.coupleGroup, this.wool, true, 1),
    ];
    this.lantern = new THREE.Mesh(lamp().geometry(), this.wool);
    // The group is the fixed world anchor, outside the couple's GSAP
    // turntable. The foot of the lantern sits on the -0.02 snow plane.
    const size = 1.15;
    this.lantern.scale.setScalar(size);
    this.lantern.position.set(-0.79, -0.02 + 0.22 * size, 2.98);
    this.lantern.visible = false;
    this.group.add(this.lantern);
    const poolMat = glow(lampFragment, 3);
    poolMat.depthTest = true;
    this.lampPool = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.38), poolMat);
    this.lampPool.position.set(this.lantern.position.x, -0.014, this.lantern.position.z);
    this.lampPool.rotation.x = -Math.PI / 2;
    this.lampPool.renderOrder = 3;
    this.lampPool.visible = false;
    this.group.add(this.lampPool);
    this.coupleSpotLight = new THREE.PointLight('#ffdca8', 0, 6.2, 1.6);
    this.coupleSpotLight.position.set(0, 2.35, 2.25);
    this.coupleGroup.add(this.coupleSpotLight);
    this.handHeartMat = glow(handShader, 4);
    this.handHeartPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.29), this.handHeartMat);
    this.handHeartPlane.position.set(0, 0.655, 0.14);
    this.handHeartPlane.renderOrder = 4;
    this.coupleGroup.add(this.handHeartPlane);
    this.clearingGlowMat = glow(poolShader, 1);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), this.clearingGlowMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.03, 0.02);
    pool.renderOrder = 1;
    this.coupleGroup.add(pool);
    this.whistleWaveMat = glow(whistleShader, 6);
    this.whistleWavePlane = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.75), this.whistleWaveMat);
    this.whistleWavePlane.position.set(0.018, 1.105, 0.245);
    this.whistleWavePlane.renderOrder = 6;
    this.boyGroup.add(this.whistleWavePlane);

    this.particleCourier = new ParticleCourierMesh(pixelRatio);
    this.courierGroup.add(this.particleCourier.points);
    this.courierGroup.position.copy(this.summonCourierPos);
    this.courierGroup.scale.setScalar(1.22);
    this.courierGroup.visible = false;
    this.courierGroup.renderOrder = 4;
    this.group.add(this.courierGroup);

    // Handheld version of the eight-sided lantern on the tree.
    this.carriedOrbGroup.visible = false;
    this.carriedOrbGroup.renderOrder = 5;
    const crystal = new THREE.CylinderGeometry(0.137, 0.137, 0.16, 8, 1, true);
    this.carriedOrbRimMat = new THREE.ShaderMaterial({
      name: 'MemoryPrism',
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 } },
      vertexShader: /* glsl */ `
        varying vec3 vN;
        void main(){ vN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vN;
        void main(){
          float rim=1.-abs(vN.z);
          float k=floor((.5+.5*sin(uTime*2.+vN.x*3.))*4.)*.25;
          gl_FragColor=vec4(mix(vec3(.26,.85,.97),vec3(.77,.45,1.),k),.29+.53*rim);
        }
      `,
    });
    const glass = new THREE.Mesh(crystal, this.carriedOrbRimMat);
    glass.renderOrder = 4;
    const frame = new Doll(),
      star = new Doll();
    for (const s of [-1, 1]) {
      frame.put(0, 8 * s, 0, 25, 1.5, 25, gold);
      frame.put(0, 10 * s, 0, 18, 3, 18, '#429dcf');
      frame.put(0, 12 * s, 0, 11, 2, 11, gold);
      frame.put(0, 14 * s, 0, 5, 3, 5, ivory);
    }
    for (let i = -3; i <= 3; i++) {
      const w = i === 0 ? 15 : Math.abs(i) === 1 ? 7 : 2;
      star.put(0, 2.4 * i, 0, w, 2.4, 2.4, '#fff2bb', 1);
      if (w > 2) star.put(0, 2.4 * i, 0, 2.3, 2.4, w, '#adfff7', 1);
    }
    const enamel = woolMaterial();
    enamel.uniforms.uOpacity.value = 1;
    enamel.transparent = false;
    enamel.depthWrite = true;
    this.carriedOrbCoreGem = new THREE.Mesh(star.geometry(), enamel);
    this.carriedOrbGroup.add(glass, this.carriedOrbCoreGem, new THREE.Mesh(frame.geometry(), enamel));
    const dust = new THREE.BufferGeometry();
    const xyz: number[] = [];
    for (let i = 0; i < 40; i++) {
      const r = 0.032 + Math.random() * 0.078,
        a = Math.random() * Math.PI * 2;
      xyz.push(Math.cos(a) * r, (Math.random() - 0.5) * 0.14, Math.sin(a) * r);
    }
    dust.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
    this.carriedOrbGalaxy = new THREE.Points(
      dust,
      new THREE.ShaderMaterial({
        name: 'MemoryDust',
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uGrid: { value: this.grid } },
        vertexShader: /* glsl */ `
        ${winterGLSL.grid}
        uniform vec2 uGrid;
        void main(){
          gl_Position=alignPolarPoint(projectionMatrix*modelViewMatrix*vec4(position,1.),uGrid,1.);
          gl_PointSize=2.;
        }
      `,
        fragmentShader: 'void main(){gl_FragColor=vec4(.78,.91,1.,.43);}',
      })
    );
    this.carriedOrbGalaxy.onBeforeRender = (r) => syncWinterGrid(r, this.grid);
    this.carriedOrbGroup.add(this.carriedOrbGalaxy);
    this.carriedOrbBloomMat = glow(bloomShader, 7);
    this.carriedOrbPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.75), this.carriedOrbBloomMat);
    this.carriedOrbPlane.renderOrder = 6;
    this.carriedOrbGroup.add(this.carriedOrbPlane);
    this.group.add(this.carriedOrbGroup);

    // ---- GOLDEN-CYAN RIBBON-RUN SPARKLE TRAIL ----
    this.trailPositions = new Float32Array(this.trailLen * 3);
    const trailFracs = new Float32Array(this.trailLen);
    const trailSizes = new Float32Array(this.trailLen);
    for (let i = 0; i < this.trailLen; i++) {
      const f = i / (this.trailLen - 1);
      trailFracs[i] = f;
      trailSizes[i] = 0.55 + f * f * 2.2;
      this.trailHistory.push(this.summonCourierPos.clone());
    }
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(this.trailPositions, 3));
    trailGeo.setAttribute('aFrac', new THREE.BufferAttribute(trailFracs, 1));
    trailGeo.setAttribute('aSize', new THREE.BufferAttribute(trailSizes, 1));

    this.trailMat = new THREE.ShaderMaterial({
      name: 'RunDust',
      vertexShader: trailVertexShader,
      fragmentShader: trailFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uGrid: { value: this.grid },
        uPixelRatio: { value: pixelRatio },
        uOpacity: { value: 0 },
        uSliding: { value: 0 },
      },
    });
    this.trailPoints = new THREE.Points(trailGeo, this.trailMat);
    this.trailPoints.onBeforeRender = (r) => syncWinterGrid(r, this.grid);
    this.trailPoints.frustumCulled = false;
    this.trailPoints.renderOrder = 4;
    this.trailPoints.visible = false;
    this.group.add(this.trailPoints);
  }

  public setPixelRatio(pr: number): void {
    this.trailMat.uniforms.uPixelRatio.value = pr;
    this.particleCourier.setPixelRatio(pr);
  }

  /** Computes Mini Santa's live world-space right hand position so the crystal orb sits right in his hand! */
  private getSantaHandWorldPos(out: THREE.Vector3): THREE.Vector3 {
    out.copy(this.santaLocalHandOffset);
    this.courierGroup.localToWorld(out);
    return out;
  }

  /**
   * Called the FIRST time the user returns from Heart -> Tree!
   * Materializes ONLY the refined hand-holding Boy & Girl figurines on the snowy clearing.
   */
  public unlockCouple(): void {
    if (this.isCoupleUnlocked) return;
    this.isCoupleUnlocked = true;

    const proxy = { v: 0 };
    gsap.to(proxy, {
      v: 1,
      duration: 1.5,
      ease: 'back.out(1.22)',
      onUpdate: () => {
        this.coupleReveal = proxy.v;
      },
    });
  }

  // Timing is height-dependent. The existing timeline controls all event boundaries.
  public dispatchFetchOrb(
    _memoryId: number,
    getOrbWorldPos: () => THREE.Vector3,
    getTreeRotationY: () => number,
    callbacks: {
      onBoyWhistle: () => void;
      onPlucked: () => void;
      onDelivered: () => void;
      onOpenReady: () => void;
    }
  ): void {
    if (this.isFetching) return;
    this.isFetching = true;

    // Reset courier hidden until Boy whistles!
    this.courierGroup.position.copy(this.summonCourierPos);
    this.courierGroup.lookAt(0, this.summonCourierPos.y, 0);
    this.courierGroup.visible = false;
    this.courierReveal = 0;
    this.courierDissolve = 0;
    this.particleCourier.setReveal(0);
    this.particleCourier.setDissolve(0);
    this.courierPoseVal = 0;
    this.strideWeight = 0;
    this.santaHandReachVal = 0;
    this.trailPoints.visible = false;

    for (let i = 0; i < this.trailLen; i++) {
      this.trailHistory[i].copy(this.summonCourierPos);
    }

    // ---- LOCK ONTO THE EXACT VISIBLE GOLDEN SPIRAL RIBBON STRAND + HEIGHT-PROPORTIONAL TIMING! ----
    const initialOrbPos = getOrbWorldPos();
    const initRotY = getTreeRotationY();
    const targetT = THREE.MathUtils.clamp((initialOrbPos.y - 0.62) / 8.5, 0.1, 0.9);

    // Choose whichever of the 2 visible golden garland strands (0 or PI) passes closest to this orb!
    const pStrand0 = sampleExactGoldenRibbon(targetT, 0, initRotY, new THREE.Vector3());
    const pStrand1 = sampleExactGoldenRibbon(targetT, Math.PI, initRotY, new THREE.Vector3());
    const strandOffset =
      pStrand0.distanceToSquared(initialOrbPos) <= pStrand1.distanceToSquared(initialOrbPos) ? 0 : Math.PI;

    // Height-proportional durations: higher orbs take proportionally longer at a calm, majestic speed!
    const tWhistleEnd = 1.18;
    const runUpDur = 1.65 + targetT * 2.85; // low orb ~1.95s, mid orb ~3.05s, highest orb ~4.20s!
    const tPluckStart = tWhistleEnd + runUpDur;
    const pluckDur = 0.5;
    const tDownStart = tPluckStart + pluckDur;
    const runDownDur = 1.5 + targetT * 2.35; // smooth height-proportional return down the exact golden ribbon!
    const tDeliverStart = tDownStart + runDownDur;
    const deliverDur = 0.8;
    const tDissolveStart = tDeliverStart + deliverDur;
    const dissolveDur = 1.15; // Poetic unhurried bottom-to-top aurora firefly ascension!
    const tBloomStart = tDissolveStart + 0.84;
    const bloomDur = 0.38;
    const tOpenReady = tBloomStart + bloomDur;

    // Strictly level snow-ground landing spot right in front of the Girl (100% clear of widened gift clusters!)
    const deliverGroundPos = new THREE.Vector3(1.16, 0.04, 3.42);

    const tl = gsap.timeline();
    const revProxy = { v: 0 };
    const disProxy = { v: 0 };
    const whistleProxy = { p: 0 };

    // ---- BEAT 0 (0.00s -> 1.18s): CALM BOY WHISTLE + STARDUST SUMMON OF SANTA & REINDEER! ----
    tl.call(
      () => {
        this.courierPose = 'whistle';
        this.whistleWaveMat.uniforms.uOpacity.value = 0.92;
        this.whistleWaveMat.uniforms.uProgress.value = 0;
        callbacks.onBoyWhistle();
      },
      undefined,
      0
    );

    tl.to(
      whistleProxy,
      {
        p: 1,
        duration: 0.96,
        ease: 'power1.out',
        onUpdate: () => {
          this.whistleWaveMat.uniforms.uProgress.value = whistleProxy.p;
        },
        onComplete: () => {
          this.whistleWaveMat.uniforms.uOpacity.value = 0;
        },
      },
      0.08
    );

    tl.call(
      () => {
        this.courierPose = 'summon';
        this.courierGroup.visible = true;
        this.trailPoints.visible = true;
        this.trailMat.uniforms.uSliding.value = 0;
      },
      undefined,
      0.5
    );

    tl.to(
      revProxy,
      {
        v: 1,
        duration: 0.64,
        ease: 'power2.out',
        onUpdate: () => {
          this.courierReveal = revProxy.v;
        },
      },
      0.5
    );

    // ---- BEAT 1: GALLOP STEADILY UP THE EXACT VISIBLE GOLDEN SPIRAL RIBBON (HIGHER = LONGER!) ----
    const runProxy = { p: 0 };
    tl.call(
      () => {
        this.courierPose = 'run_up';
      },
      undefined,
      tWhistleEnd
    );

    tl.to(this.trailMat.uniforms.uOpacity, { value: 0.85, duration: 0.32 }, tWhistleEnd);
    tl.to(
      runProxy,
      {
        p: 1,
        duration: runUpDur,
        ease: 'none', // constant calm ribbon-running velocity from bottom to top!
        onUpdate: () => {
          const rotY = getTreeRotationY();
          this.strideWeight =
            THREE.MathUtils.smoothstep(runProxy.p, 0, 0.085) *
            (1 - THREE.MathUtils.smoothstep(runProxy.p, 0.9, 1));
          if (runProxy.p < 0.09) {
            // Smooth hop from clearing onto the bottom of the exact visible golden ribbon strand
            const hop = runProxy.p / 0.09;
            sampleExactGoldenRibbon(0.02, strandOffset, rotY, this.tmpVecA);
            this.courierGroup.position.lerpVectors(this.summonCourierPos, this.tmpVecA, hop);
            this.courierGroup.position.y += Math.sin(hop * Math.PI) * 0.45;
            this.courierGroup.lookAt(this.tmpVecA.x, this.courierGroup.position.y, this.tmpVecA.z);
          } else if (runProxy.p < 0.91) {
            // Strictly follow the ACTUAL visible golden spiral garland ribbon on the tree!
            const frac = (runProxy.p - 0.09) / 0.82;
            const tCur = THREE.MathUtils.lerp(0.02, targetT, frac);
            const tAhead = Math.min(0.98, tCur + 0.018);
            sampleExactGoldenRibbon(tCur, strandOffset, rotY, this.tmpVecA);
            sampleExactGoldenRibbon(tAhead, strandOffset, rotY, this.tmpVecB);
            this.courierGroup.position.copy(this.tmpVecA);
            // Keep reindeer gracefully upright with only gentle natural slope pitch
            const clampedDy = THREE.MathUtils.clamp(this.tmpVecB.y - this.tmpVecA.y, -0.14, 0.14);
            this.courierGroup.lookAt(this.tmpVecB.x, this.tmpVecA.y + clampedDy, this.tmpVecB.z);
          } else {
            // Smooth final stride from the golden ribbon right beside the target crystal orb!
            const b = (runProxy.p - 0.91) / 0.09;
            const liveOrb = getOrbWorldPos();
            sampleExactGoldenRibbon(targetT, strandOffset, rotY, this.tmpVecA);
            this.tmpVecC.copy(liveOrb);
            this.tmpVecC.y -= 0.78;
            this.courierGroup.position.lerpVectors(this.tmpVecA, this.tmpVecC, b);
            this.courierGroup.lookAt(liveOrb.x, this.courierGroup.position.y, liveOrb.z);
          }
        },
      },
      tWhistleEnd
    );

    // ---- BEAT 2: MINI SANTA REACHES OUT & PLUCKS THE MINIATURE JEWEL CRYSTAL ORB! ----
    tl.call(
      () => {
        this.strideWeight = 0;
        this.courierPose = 'pluck';
        const liveOrb = getOrbWorldPos();
        this.carriedOrbGroup.position.copy(liveOrb);
        this.carriedOrbGroup.scale.setScalar(1.0);
        this.carriedOrbGroup.visible = true;
        this.carriedOrbBloomMat.uniforms.uOpacity.value = 0.32;
        callbacks.onPlucked();
      },
      undefined,
      tPluckStart + 0.08
    );
    const pluckProxy = { k: 0 };
    tl.to(
      pluckProxy,
      {
        k: 1,
        duration: 0.36,
        ease: 'power2.out',
        onUpdate: () => {
          this.getSantaHandWorldPos(this.tmpHandWorld);
          this.carriedOrbGroup.position.lerp(this.tmpHandWorld, pluckProxy.k);
        },
      },
      tPluckStart + 0.1
    );
    // Extinguish flare quickly so the carried miniature crystal bauble shows its crisp glass/galaxy/gold craftsmanship!
    tl.to(this.carriedOrbBloomMat.uniforms.uOpacity, { value: 0.0, duration: 0.24 }, tPluckStart + 0.18);

    // ---- BEAT 3: GRACEFUL RUN/GLIDE BACK DOWN THE EXACT VISIBLE GOLDEN RIBBON & LAND SQUARELY ON ALL 4 HOOVES! ----
    const slideProxy = { p: 0 };
    tl.call(
      () => {
        this.courierPose = 'slide_down';
        this.trailMat.uniforms.uSliding.value = 1;
      },
      undefined,
      tDownStart
    );

    tl.to(
      slideProxy,
      {
        p: 1,
        duration: runDownDur,
        ease: 'none',
        onUpdate: () => {
          const rotY = getTreeRotationY();
          // Settle over the entire swoop in animation time, even at low FPS.
          this.strideWeight =
            THREE.MathUtils.smoothstep(slideProxy.p, 0, 0.09) *
            (1 - THREE.MathUtils.smoothstep(slideProxy.p, 0.82, 0.99));
          if (slideProxy.p < 0.84) {
            const frac = slideProxy.p / 0.84;
            const tCur = THREE.MathUtils.lerp(targetT, 0.02, frac);
            const tAhead = Math.max(0.0, tCur - 0.018);
            sampleExactGoldenRibbon(tCur, strandOffset, rotY, this.tmpVecA);
            sampleExactGoldenRibbon(tAhead, strandOffset, rotY, this.tmpVecB);
            this.courierGroup.position.copy(this.tmpVecA);
            const clampedDy = THREE.MathUtils.clamp(this.tmpVecB.y - this.tmpVecA.y, -0.14, 0.14);
            this.courierGroup.lookAt(this.tmpVecB.x, this.tmpVecA.y + clampedDy, this.tmpVecB.z);
          } else {
            // Land smoothly onto exact snow ground level (y = 0.04) with ZERO pitch -> all 4 hooves planted upright!
            const swoop = (slideProxy.p - 0.84) / 0.16;
            const easeSwoop = 1 - Math.pow(1 - swoop, 2);
            sampleExactGoldenRibbon(0.02, strandOffset, rotY, this.tmpVecA);
            this.courierGroup.position.lerpVectors(this.tmpVecA, deliverGroundPos, easeSwoop);
            this.courierGroup.position.y += Math.sin(swoop * Math.PI) * 0.22 * (1 - swoop);
            // Strictly level lookAt Y = current Y -> reindeer stands 100% upright on all 4 hooves!
            this.courierGroup.lookAt(
              this.girlReceiveWorldPos.x,
              this.courierGroup.position.y,
              this.girlReceiveWorldPos.z
            );
            if (swoop > 0.65) {
              this.courierPose = 'deliver';
            }
          }
          this.getSantaHandWorldPos(this.carriedOrbGroup.position);
        },
      },
      tDownStart
    );

    // ---- BEAT 4: STANDING SQUARELY ON ALL 4 HOOVES, SANTA HANDS DELICATE JEWEL ORB TO THE GIRL! ----
    tl.call(
      () => {
        this.courierPose = 'deliver';
        // Lock strictly level on snow ground on all 4 hooves facing the Girl!
        this.courierGroup.position.copy(deliverGroundPos);
        this.courierGroup.lookAt(this.girlReceiveWorldPos.x, deliverGroundPos.y, this.girlReceiveWorldPos.z);
        this.strideWeight = 0;
        callbacks.onDelivered();
      },
      undefined,
      tDeliverStart
    );
    tl.to(this.trailMat.uniforms.uOpacity, { value: 0, duration: 0.35 }, tDeliverStart - 0.08);

    // Pass the refined miniature jewel crystal bauble smoothly from Santa's hand into the Girl's raised right hand!
    tl.to(
      this.carriedOrbGroup.position,
      {
        x: this.girlReceiveWorldPos.x,
        y: this.girlReceiveWorldPos.y + 0.04,
        z: this.girlReceiveWorldPos.z,
        duration: 0.56,
        ease: 'power2.inOut',
      },
      tDeliverStart + 0.08
    );

    // ---- BEAT 5: POETIC BOTTOM-TO-TOP AURORA FIREFLY ASCENSION EXIT -> THEN ORB BLOOMS! ----
    tl.call(
      () => {
        this.courierPose = 'dissolve';
      },
      undefined,
      tDissolveStart
    );

    tl.to(
      disProxy,
      {
        v: 1,
        duration: dissolveDur,
        ease: 'power1.inOut',
        onUpdate: () => {
          this.courierDissolve = disProxy.v;
        },
        onComplete: () => {
          this.courierReveal = 0;
          this.courierDissolve = 0;
          this.courierGroup.visible = false;
        },
      },
      tDissolveStart
    );

    // Final refined starlight bloom transition into the gilded Polaroid modal!
    tl.call(
      () => {
        this.courierPose = 'bloom';
      },
      undefined,
      tBloomStart
    );

    tl.to(
      this.carriedOrbGroup.position,
      {
        x: 0.34,
        y: 1.54,
        z: 4.1,
        duration: bloomDur,
        ease: 'power2.in',
      },
      tBloomStart
    );
    tl.to(
      this.carriedOrbGroup.scale,
      {
        x: 2.35,
        y: 2.35,
        z: 2.35,
        duration: bloomDur,
        ease: 'power2.in',
      },
      tBloomStart
    );
    tl.to(
      this.carriedOrbBloomMat.uniforms.uOpacity,
      { value: 0.82, duration: 0.26, ease: 'power2.out' },
      tBloomStart
    );

    tl.call(
      () => {
        this.carriedOrbGroup.visible = false;
        this.carriedOrbBloomMat.uniforms.uOpacity.value = 0;
        this.trailPoints.visible = false;
        callbacks.onOpenReady();
      },
      undefined,
      tOpenReady
    );
  }

  /**
   * Called after closing the Polaroid modal: clears fetch state & ensures Particle Santa & Reindeer remain hidden.
   */
  /**
   * 9/9 Finale choreography: turns the Boy & Girl hand-in-hand to gaze toward the Aurora Tree &
   * distant mountain horizon (backs facing the wide-angle camera!), ensuring they're visible even if
   * the user collected all 9 orbs before morphing to the Heart!
   */
  public enterFinaleBackViewPose(): void {
    if (!this.isCoupleUnlocked) {
      this.isCoupleUnlocked = true;
      const proxy = { v: this.coupleReveal };
      gsap.to(proxy, {
        v: 1,
        duration: 1.2,
        ease: 'power2.out',
        onUpdate: () => {
          this.coupleReveal = proxy.v;
        },
      });
    }
    gsap.to(this.coupleGroup.rotation, {
      y: Math.PI,
      duration: 1.5,
      ease: 'power2.inOut',
    });
  }

  /** Boy lifts his outer arm pointing lovingly toward the falling meteors & distant glowing mountain peak! */
  public setPointingAtMeteors(active: boolean): void {
    this.finalePointTarget = active ? 1 : 0;
  }

  /** Smoothly turns the hand-holding Boy & Girl right back around to face front & lowers pointing arm! */
  public resetCoupleToFront(): void {
    this.finalePointTarget = 0;
    gsap.to(this.coupleGroup.rotation, {
      y: 0,
      duration: 1.25,
      ease: 'power2.inOut',
    });
  }

  public finishDelivery(): void {
    this.isFetching = false;
    this.courierPose = 'idle';
    this.courierReveal = 0;
    this.courierDissolve = 0;
    this.particleCourier.setReveal(0);
    this.particleCourier.setDissolve(0);
    this.courierGroup.visible = false;
    this.carriedOrbGroup.visible = false;
    this.trailPoints.visible = false;
    this.whistleWaveMat.uniforms.uOpacity.value = 0;
  }

  public update(elapsedTime: number, camera: THREE.Camera, anyMorph: number): void {
    const morphVis = 1.0 - THREE.MathUtils.smoothstep(anyMorph, 0.02, 0.34);

    // 1. Update Refined Hand-Holding Couple Figurines
    const cVis = this.coupleReveal * morphVis;
    this.coupleGroup.visible = cVis > 0.01;
    this.lantern.visible = this.lampPool.visible = this.coupleGroup.visible;
    this.lampPool.material.uniforms.uTime.value = elapsedTime;
    this.lampPool.material.uniforms.uOpacity.value = THREE.MathUtils.clamp(cVis, 0, 1);
    this.coupleSpotLight.intensity = cVis * 0.62;
    this.wool.uniforms.uTime.value = elapsedTime;
    this.wool.uniforms.uOpacity.value = cVis;
    this.clearingGlowMat.uniforms.uOpacity.value = cVis;
    this.clearingGlowMat.uniforms.uTime.value = elapsedTime;
    this.handHeartMat.uniforms.uOpacity.value = cVis * 0.72;
    this.handHeartMat.uniforms.uTime.value = elapsedTime;
    this.handHeartPlane.lookAt(camera.position);
    this.whistleWavePlane.lookAt(camera.position);

    if (this.coupleGroup.visible) {
      const s = 0.35 + 0.65 * Math.min(1, this.coupleReveal);
      this.coupleGroup.scale.setScalar(s * 1.15);
      const fade = cVis < 0.985;
      if (this.wool.transparent !== fade) {
        this.wool.transparent = fade;
        this.wool.depthWrite = !fade;
        this.wool.needsUpdate = true;
      }
      const whistling = this.courierPose === 'whistle' ? 1 : 0;
      const receiving =
        this.courierPose === 'deliver' || this.courierPose === 'dissolve' || this.courierPose === 'bloom'
          ? 1
          : 0;
      const watching =
        this.courierPose === 'run_up' || this.courierPose === 'pluck' || this.courierPose === 'slide_down'
          ? 1
          : 0;

      this.boyWhistleAmount += (whistling - this.boyWhistleAmount) * 0.36;
      this.girlReceiveAmount += (receiving - this.girlReceiveAmount) * 0.14;
      this.boyLookUpAmount += (watching - this.boyLookUpAmount) * 0.12;
      this.finalePointAmount += (this.finalePointTarget - this.finalePointAmount) * 0.07;

      const sway = Math.sin(elapsedTime * 1.45) * 0.008;
      this.boyGroup.position.y = sway;
      this.girlGroup.position.y = sway;

      // Boy outer left arm: hangs down normally, lifts to whistle, OR points high diagonally up-left so silhouette reads clearly from behind!
      const pt = this.finalePointAmount;
      this.boyOuterArm.rotation.x = -this.boyWhistleAmount * 1.72 - this.boyLookUpAmount * 0.48 - pt * 2.22;
      this.boyOuterArm.rotation.z =
        -0.04 + this.boyWhistleAmount * 0.62 - this.boyLookUpAmount * 0.12 + pt * 0.76;
      this.boyGroup.rotation.y =
        0.09 - this.boyWhistleAmount * 0.12 + this.girlReceiveAmount * 0.2 + pt * 0.28;

      // Girl hangs outer right arm naturally down, lifting gracefully forward when Santa hands her the crystal orb,
      // and leans fondly slightly toward the Boy as they watch the meteor shower together!
      this.girlOuterArm.rotation.x = -this.girlReceiveAmount * 1.08;
      this.girlOuterArm.rotation.z = 0.04 + this.girlReceiveAmount * 0.16;
      this.girlGroup.rotation.y = -0.09 + this.girlReceiveAmount * 0.28 + pt * 0.24;
      for (const sleeve of this.sleeves) {
        sleeve.solve(
          sleeve.girl ? this.girlGroup : this.boyGroup,
          sway,
          this.boyWhistleAmount,
          this.boyLookUpAmount,
          this.girlReceiveAmount,
          pt
        );
      }

      this.handHeartPlane.position.y = 0.655 + sway;
    }

    // 2. Update Whistle-Summoned Particle Santa & Golden-Antlered Reindeer!
    const effCourierVis = this.courierReveal * morphVis;
    this.courierGroup.visible = effCourierVis > 0.005 && this.courierDissolve < 0.998;
    if (this.courierGroup.visible) {
      const targetPose = this.courierPose === 'run_up' ? 1.0 : this.courierPose === 'slide_down' ? 1.72 : 0.0;
      const targetReach = this.courierPose === 'pluck' || this.courierPose === 'deliver' ? 1.0 : 0.0;

      const poseLerp = this.courierPose === 'deliver' ? 0.34 : 0.18;
      this.courierPoseVal += (targetPose - this.courierPoseVal) * poseLerp;
      this.santaHandReachVal += (targetReach - this.santaHandReachVal) * 0.22;

      this.particleCourier.setReveal(effCourierVis);
      this.particleCourier.setDissolve(this.courierDissolve);
      const landed =
        this.courierGroup.position.y <= 0.04001 &&
        (this.courierPose === 'deliver' || this.courierPose === 'dissolve');
      const weight = landed ? 0 : this.strideWeight;
      this.particleCourier.material.uniforms.uStride.value = weight;
      this.particleCourier.setPose(weight > 0 ? this.courierPoseVal : 0);
      this.particleCourier.setHandReach(this.santaHandReachVal);
      this.particleCourier.update(elapsedTime);
    }

    // 3. Carried miniature jewel crystal orb inner galaxy + core gem rotation + bloom flare!
    if (this.carriedOrbGroup.visible) {
      this.carriedOrbRimMat.uniforms.uTime.value = elapsedTime;
      this.carriedOrbCoreGem.rotation.y = elapsedTime * 2.2;
      this.carriedOrbCoreGem.rotation.x = Math.sin(elapsedTime * 1.4) * 0.4;
      this.carriedOrbGalaxy.rotation.y = -elapsedTime * 1.6;
      this.carriedOrbBloomMat.uniforms.uTime.value = elapsedTime;
      this.carriedOrbPlane.lookAt(camera.position);
    }

    // 4. Update ribbon-run golden-cyan sparkle trail
    if (this.trailPoints.visible) {
      for (let i = 0; i < this.trailLen - 1; i++) {
        this.trailHistory[i].copy(this.trailHistory[i + 1]);
      }
      this.trailHistory[this.trailLen - 1].copy(this.courierGroup.position);
      this.trailHistory[this.trailLen - 1].y += 0.36;

      for (let i = 0; i < this.trailLen; i++) {
        const pt = this.trailHistory[i];
        this.trailPositions[i * 3] = pt.x;
        this.trailPositions[i * 3 + 1] = pt.y;
        this.trailPositions[i * 3 + 2] = pt.z;
      }
      (this.trailPoints.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    }
  }
}
