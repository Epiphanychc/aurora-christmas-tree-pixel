import * as THREE from 'three';

interface Meteor {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  head: THREE.Vector3;
  velocity: THREE.Vector3;
  tailLength: number;
  width: number;
  age: number;
  life: number;
  active: boolean;
}

import { syncWinterGrid } from './AuroraSky';
const radiant = new THREE.Vector3(-0.91, -0.56, -0.18).normalize();
// Work in the composer's display cells. The expanded quad includes room for
// a cross-shaped tip and its loose chips, even on small viewports.
const meteorVertexShader = /* glsl */ `
  uniform vec3 uHead,uTail;
  uniform vec2 uGrid;
  varying vec2 vHead,vTail;
  void main(){
    vec4 h=projectionMatrix*modelViewMatrix*vec4(uHead,1.);
    vec4 t=projectionMatrix*modelViewMatrix*vec4(uTail,1.);
    vec2 grid=max(uGrid,vec2(1.));
    vHead=floor((h.xy/max(h.w,.01)*.5+.5)*grid)+.5;
    vTail=floor((t.xy/max(t.w,.01)*.5+.5)*grid)+.5;
    vec2 along=vHead-vTail;
    along*=inversesqrt(max(dot(along,along),.0001));
    vec2 across=vec2(-along.y,along.x);
    vec2 cell=mix(vTail,vHead,uv.x)+(uv.x-.5)*10.*along+(uv.y-.5)*14.*across;
    vec4 clip=mix(t,h,uv.x);
    clip.xy=(cell*2./grid-1.)*clip.w;
    gl_Position=clip;
  }
`;
const meteorFragmentShader = /* glsl */ `
  uniform vec3 uColorHead,uColorTail;
  uniform float uOpacity,uAge,uSeed,uWidth;
  varying vec2 vHead,vTail;
  void main(){
    vec2 p=floor(gl_FragCoord.xy*.5)+.5-vHead;
    vec2 motion=vTail-vHead;
    float len=max(length(motion),.001);
    vec2 dir=motion/len;
    float s=dot(p,dir), across=dot(p,vec2(-dir.y,dir.x));
    float t=1.-clamp(s/len,0.,1.);
    float level=floor(10.*t+.5)*.10;
    float line=step(0.,s)*step(abs(across),.52+step(.79,t)*uWidth*1.8);
    vec2 a=abs(p);
    float tip=step(min(a.x,a.y),.1)*max(0.,1.-max(a.x,a.y)*.29);
    float band=s+uAge*9.;
    float seed=fract((floor(band/8.)+uSeed)*.618034);
    float dy=sign(seed-.5)*(1.6+floor(6.*abs(seed-.5)));
    float dust=step(3.,s)*step(abs(across-dy),.54)*step(mod(band,8.),1.25);
    float alpha=max(tip,line*level*level*.88+level*dust*.71)*uOpacity;
    if(alpha<.006)discard;
    vec3 c=mix(uColorTail,uColorHead,t*t);
    c=mix(c,vec3(1.18,1.09,.86),tip*.9);
    gl_FragColor=vec4(c,min(alpha,1.));
  }
`;

export class MeteorShower {
  public readonly group = new THREE.Group();
  private readonly meteors: Meteor[] = [];
  private showerIntensity = 0;
  private showerTimer = 0;
  private finaleDirectedMode = false;
  private ambientTimer = 1.6;
  private windowScenicMode = false;

  private readonly grid = new THREE.Vector2(1, 1);

  constructor(poolSize = 24) {
    const palette: Array<[string, string]> = [
      ['#fff9ed', '#5eead4'],
      ['#fff5f8', '#f472b6'],
      ['#f5f3ff', '#c084fc'],
      ['#fef3c7', '#60a5fa'],
    ];

    for (let i = 0; i < poolSize; i++) {
      const geo = new THREE.PlaneGeometry(1, 1);
      const [headHex, tailHex] = palette[i % palette.length];
      const mat = new THREE.ShaderMaterial({
        name: 'IceMeteor',
        vertexShader: meteorVertexShader,
        fragmentShader: meteorFragmentShader,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uHead: { value: new THREE.Vector3() },
          uTail: { value: new THREE.Vector3() },
          uGrid: { value: this.grid },
          uSeed: { value: i * 0.81 },
          uAge: { value: 0 },
          uWidth: { value: 0.2 },
          uColorHead: { value: new THREE.Color(headHex) },
          uColorTail: { value: new THREE.Color(tailHex).convertLinearToSRGB() },
          uOpacity: { value: 0 },
        },
      });

      const mesh = new THREE.Mesh(geo, mat);
      mat.forceSinglePass = true;
      mesh.visible = false;
      mesh.onBeforeRender = (r) => syncWinterGrid(r, this.grid);
      mesh.frustumCulled = false;
      this.group.add(mesh);

      this.meteors.push({
        mesh,
        material: mat,
        head: new THREE.Vector3(0, -100, 0),
        velocity: new THREE.Vector3(-1, -0.5, 0),
        tailLength: 5.5,
        width: 0.14,
        age: 0,
        life: 1.2,
        active: false,
      });
    }
  }

  /** Enable more frequent scenic shooting stars right across the arched window view during Act 1 */
  public setWindowScenicMode(enabled: boolean): void {
    this.windowScenicMode = enabled;
    if (enabled) {
      this.ambientTimer = 0.45;
      // Immediately launch one scenic shooting star so Act 1 greets her with motion right away
      this.spawnMeteor('window');
    }
  }

  /** Trigger a dramatic aurora meteor shower across the sky (e.g. 9/9 finale) */
  public triggerGrandShower(durationSeconds = 18, directedToMountain = false): void {
    this.showerIntensity = durationSeconds;
    this.finaleDirectedMode = directedToMountain;
    for (let i = 0; i < 6; i++) {
      this.spawnMeteor('shower');
    }
  }

  private spawnMeteor(mode: 'window' | 'ambient' | 'shower'): void {
    const meteor = this.meteors.find((m) => !m.active);
    if (!meteor) return;

    // Unified realistic astronomical radiant: ALL meteors streak gracefully from Upper-Right -> Lower-Left
    if (mode === 'window') {
      const x = 4.5 + Math.random() * 8.5;
      const y = 12.5 + Math.random() * 7.5;
      const z = -18 - Math.random() * 14;
      meteor.head.set(x, y, z);

      const speed = 11.5 + Math.random() * 5.0;
      meteor.velocity.copy(radiant).multiplyScalar(speed);
      meteor.tailLength = 5.6 + Math.random() * 3.2;
      meteor.width = 0.15 + Math.random() * 0.05;
      meteor.life = 1.15 + Math.random() * 0.65;
    } else if (mode === 'shower' && this.finaleDirectedMode) {
      // Directed finale meteor shower: arcs gracefully from Upper-Center/Right down toward the distant left mountain peak (-15, 3.6, -33)!
      const x = -4 + Math.random() * 28;
      const y = 14.5 + Math.random() * 11.5;
      const z = -22 - Math.random() * 16;
      meteor.head.set(x, y, z);

      const speed = 15.5 + Math.random() * 7.5;
      meteor.velocity.copy(radiant).multiplyScalar(speed);
      meteor.tailLength = 6.8 + Math.random() * 4.4;
      meteor.width = 0.17 + Math.random() * 0.07;
      meteor.life = 1.15 + Math.random() * 0.75;
    } else {
      const isShower = mode === 'shower';
      // Spawn across the upper-right sky arc so all streaks glide cleanly Upper-Right -> Lower-Left
      const x = -2 + Math.random() * 34;
      const y = 14.5 + Math.random() * 13.5;
      const z = -14 - Math.random() * 22;
      meteor.head.set(x, y, z);

      const speed = isShower ? 17 + Math.random() * 9 : 14 + Math.random() * 6;
      meteor.velocity.copy(radiant).multiplyScalar(speed);
      meteor.tailLength = isShower ? 6.4 + Math.random() * 4.2 : 4.8 + Math.random() * 2.6;
      meteor.width = isShower ? 0.16 + Math.random() * 0.07 : 0.13 + Math.random() * 0.05;
      meteor.life = 1.0 + Math.random() * 0.85;
    }

    meteor.age = 0;
    meteor.active = true;
    meteor.mesh.visible = true;
  }

  public update(delta: number, camera: THREE.Camera, isTreeVisible: boolean): void {
    void camera; // Projection is evaluated in the vertex shader.
    if (this.showerIntensity > 0) {
      this.showerIntensity = Math.max(0, this.showerIntensity - delta);
      this.showerTimer -= delta;
      if (this.showerTimer <= 0) {
        this.spawnMeteor('shower');
        this.showerTimer = 0.16 + Math.random() * 0.22;
      }
    } else if (this.windowScenicMode) {
      this.ambientTimer -= delta;
      if (this.ambientTimer <= 0) {
        this.spawnMeteor('window');
        this.ambientTimer = 1.15 + Math.random() * 1.15;
      }
    } else if (isTreeVisible) {
      this.ambientTimer -= delta;
      if (this.ambientTimer <= 0) {
        this.spawnMeteor('ambient');
        this.ambientTimer = 5.5 + Math.random() * 5.0;
      }
    }

    for (const m of this.meteors) {
      if (!m.active) {
        if (m.material.uniforms.uOpacity.value !== 0) {
          m.material.uniforms.uOpacity.value = 0;
        }
        continue;
      }

      m.age += delta;
      if (m.age >= m.life) {
        m.active = false;
        m.mesh.visible = false;
        m.material.uniforms.uOpacity.value = 0;
        continue;
      }

      m.head.addScaledVector(m.velocity, delta);
      const u = m.material.uniforms;
      u.uHead.value.copy(m.head);
      u.uTail.value.copy(m.head).addScaledVector(radiant, -m.tailLength);
      u.uWidth.value = m.width;
      u.uAge.value = m.age;
      const t = m.age / m.life;
      const fadeIn = THREE.MathUtils.smoothstep(t, 0, 0.14);
      const fadeOut = 1.0 - THREE.MathUtils.smoothstep(t, 0.56, 1.0);
      m.material.uniforms.uOpacity.value = fadeIn * fadeOut;
    }
  }
}
