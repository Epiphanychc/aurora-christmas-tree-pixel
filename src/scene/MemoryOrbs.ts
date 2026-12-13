import * as THREE from 'three';
import type { MemoryItem } from '../config/personal';
import type { AudioMetrics } from '../audio/AudioEngine';

import { syncWinterGrid, winterGLSL } from './AuroraSky';
import { WinterBlocks } from './GiftCluster';

// Three stacked octagonal cuts. Independent triangle normals keep each facet crisp.
function crystal(r: number): THREE.BufferGeometry {
  const points: number[] = [];
  const rings = [
    [0, -1.06],
    [0.69, -0.65],
    [1, -0.12],
    [0.91, 0.47],
    [0.44, 0.9],
    [0, 1.04],
  ];
  const v = (i: number, k: number) => {
    const [w, h] = rings[i],
      a = (k + 0.5) * Math.PI * 0.25;
    return [r * w * Math.cos(a), r * h, r * w * Math.sin(a)];
  };
  for (let i = 0; i < rings.length - 1; i++)
    for (let k = 0; k < 8; k++) {
      const a = v(i, k),
        b = v(i + 1, k),
        c = v(i + 1, k + 1),
        d = v(i, k + 1);
      if (i !== rings.length - 2) points.push(...a, ...b, ...c);
      if (i !== 0) points.push(...a, ...c, ...d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.computeVertexNormals();
  return g;
}

function lanternFrame(): THREE.BufferGeometry {
  const b = new WinterBlocks();
  const gold = '#eab368',
    light = '#fff1b6',
    shade = '#9b5740';
  for (const [y, w, h, c] of [
    [0.217, 0.222, 0.03, shade],
    [0.238, 0.204, 0.026, gold],
    [0.259, 0.153, 0.018, light],
    [0.279, 0.089, 0.03, gold],
    [-0.231, 0.135, 0.025, shade],
    [-0.251, 0.095, 0.022, gold],
    [-0.275, 0.035, 0.032, light],
    [-0.312, 0.065, 0.05, '#a3ffff'],
    [-0.347, 0.032, 0.025, '#54bfeb'],
  ] as const)
    b.box(0, y, 0, w, h, w, c);
  for (const side of [-1, 1]) b.box(0.034 * side, 0.318, 0, 0.014, 0.052, 0.015, gold);
  b.box(0, 0.347, 0, 0.08, 0.012, 0.017, light);
  b.box(0, 0.405, 0, 0.009, 0.105, 0.01, gold);
  // Segmented collars and four stepped spines leave the central jewel exposed.
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    b.frame.makeRotationY(a);
    b.box(0, 0.132, 0.192, 0.16, 0.016, 0.014, light);
    b.box(0, -0.155, 0.155, 0.129, 0.017, 0.016, gold);
    b.box(0, 0.12, 0.201, 0.03, 0.035, 0.018, gold);
    if (k % 2 !== 0) continue;
    for (const [y, z, h] of [
      [0.186, 0.146, 0.05],
      [0.154, 0.185, 0.035],
      [0.087, 0.21, 0.074],
      [0.008, 0.227, 0.09],
      [-0.067, 0.21, 0.066],
      [-0.117, 0.19, 0.047],
      [-0.17, 0.145, 0.033],
      [-0.2, 0.105, 0.038],
    ]) {
      b.box(0, y, z, 0.016, h, 0.019, gold);
    }
  }
  return b.geometry();
}

function northJewel(): THREE.BufferGeometry {
  const b = new WinterBlocks();
  for (let i = -5; i <= 5; i++) {
    const a = Math.abs(i);
    const w = (a === 0 ? 9 : a === 1 ? 5 : a === 2 ? 3 : 1) * 0.025;
    const c = a < 2 ? '#fffbdc' : a < 4 ? '#a8fff7' : '#5eead4';
    b.box(0, i * 0.026, 0, w, 0.026, 0.026, c);
    if (w > 0.03) b.box(0, i * 0.026, 0, 0.025, 0.026, w, c);
  }
  return b.geometry();
}

const cutVertex = /* glsl */ `
  varying vec3 vNormal,vLocal;
  void main(){
    vLocal=position;
    vNormal=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`;

// Keep the original public physical / standard material types. Use their live
// colour, emissive and opacity uniforms with a small, stepped lighting program.
function cutMaterial(m: THREE.MeshStandardMaterial, kind: 'glass' | 'core' | 'frame') {
  m.name = 'Lantern-' + kind;
  m.flatShading = true;
  m.customProgramCacheKey = () => m.name;
  m.onBeforeCompile = (shader) => {
    shader.vertexShader =
      kind === 'glass'
        ? cutVertex
        : /* glsl */ `
      attribute vec3 aTint;
      varying vec3 vBase;
      void main(){
        float incidence=dot(normalMatrix*normal,vec3(-.46,.65,.59));
        vBase=aTint*(.64+.22*step(-.15,incidence)+.33*step(.48,incidence));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `;
    shader.fragmentShader = /* glsl */ `
      uniform float opacity;
      uniform vec3 diffuse,emissive;
      ${kind === 'glass' ? 'varying vec3 vNormal,vLocal;' : 'varying vec3 vBase;'}
      void main(){
        ${
          kind === 'glass'
            ? `
          float facing=abs(vNormal.z);
          float cut=step(.36,dot(vNormal,vec3(-.64,.66,.39)));
          vec3 tint=mix(vec3(.023,.042,.15),diffuse,.09+.16*cut);
          tint+=emissive;
          gl_FragColor=vec4(tint,min(.90,opacity*(3.6+.7*(1.-facing))));
        `
            : kind === 'frame'
              ? `
          gl_FragColor=vec4(vBase+emissive*.24,opacity);
        `
              : `
          vec3 core=mix(vBase,vec3(1.,.77,.28),.68*step(.26,emissive.r));
          gl_FragColor=vec4(core+.38*emissive,opacity);
        `
        }
      }
    `;
  };
}

const crystalShellFragmentShader = /* glsl */ `
  varying vec3 vNormal,vLocal;
  uniform float uTime,uPhase,uOpacity,uVisited,uHover;
  ${winterGLSL.palette}
  ${winterGLSL.bayer}
  void main(){
    float d=bayer4(floor(gl_FragCoord.xy*.5));
    float face=abs(vNormal.z);
    float rim=1.-smoothstep(.28,.84,face);
    float shine=step(.79,dot(vNormal,vec3(-.57,.61,.55)));
    float pulse=.5+.5*sin(uTime*2.6+uPhase);
    float light=polarBands(.1+.60*rim+.28*shine+.12*pulse,7.,d,.8);
    vec3 hue=mix(LILAC,JADE,.5+.5*sin(uPhase+vLocal.y*11.));
    hue=mix(hue,GOLD,uVisited);
    gl_FragColor=vec4(mix(hue,vec3(1.,.96,.89),shine*.76),light*uOpacity*(.43+uHover*.36));
  }
`;

const glintVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main(){
    vUv=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`;
const glintFragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform float uOpacity,uTime,uVisited,uHover,uPhase;
  void main(){
    vec2 delta=1.-mod(gl_FragCoord.xy,2.);
    vec2 p=vUv+dFdx(vUv)*delta.x+dFdy(vUv)*delta.y-.5;
    vec2 width=max(2.*vec2(length(dFdx(vUv)),length(dFdy(vUv))),vec2(.00001));
    vec2 cell=abs(floor(p/width+.5));
    float arm=max(cell.x,cell.y);
    float flash=.5+.5*sin(uPhase+uTime*2.85);
    if(min(cell.x,cell.y)>.5||arm>1.+floor(flash*1.28+uHover*1.9))discard;
    vec3 c=mix(vec3(.84,.98,1.),vec3(1.,.88,.50),uVisited);
    gl_FragColor=vec4(c,uOpacity*(.56+flash*.44)/(1.+arm*.68));
  }
`;

const innerNebulaVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uVisited;
  uniform float uHover;
  uniform float uPhase;

  attribute float aRadius;
  attribute float aAngle;
  attribute float aY;
  attribute float aSpeed;
  attribute float aSize;

  varying vec3 vColor;
  varying float vAlpha;

  uniform vec2 uGrid;
  varying float vSpan;
  ${winterGLSL.grid}
  void main() {
    float ang = aAngle + uTime * aSpeed + uPhase;
    vec3 p = vec3(
      cos(ang) * aRadius,
      aY + sin(uTime * 1.7 + aAngle * 2.0) * 0.015,
      sin(ang) * aRadius
    );

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    float dist=max(1.,-mvPos.z);
    vSpan=1.+2.*step(1.52,aSize)*step(.65,12.*uPixelRatio/dist);
    gl_PointSize=vSpan*2.;
    gl_Position=alignPolarPoint(projectionMatrix*mvPos,uGrid,vSpan);
    vec3 cUnvisited = mix(vec3(0.45, 0.96, 0.92), vec3(0.98, 0.62, 0.88), 0.5 + 0.5 * sin(aAngle + uPhase));
    vec3 cVisited = mix(vec3(1.0, 0.92, 0.64), vec3(1.0, 0.80, 0.88), 0.5 + 0.5 * cos(aAngle));
    vColor = mix(cUnvisited, cVisited, uVisited) * (1.18 + uHover * 0.42);
    vAlpha = 0.80 + 0.20 * sin(uTime * 3.4 + aAngle * 4.0);
  }
`;

const innerNebulaFragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;

  varying float vSpan;
  void main(){
    vec2 p=abs(floor(gl_PointCoord*vSpan)-floor(vSpan*.5));
    if(min(p.x,p.y)>.5)discard;
    gl_FragColor=vec4(vColor,vAlpha*uOpacity*(vSpan>2. ? .19 : .061));
  }
`;

export interface MemoryOrbNode {
  item: MemoryItem;
  pivot: THREE.Group;
  hitMesh: THREE.Mesh;
  glassMaterial: THREE.MeshPhysicalMaterial;
  rimMaterial: THREE.ShaderMaterial;
  coreMaterial: THREE.MeshPhysicalMaterial;
  nebulaMaterial: THREE.ShaderMaterial;
  glintMesh: THREE.Mesh;
  glintMaterial: THREE.ShaderMaterial;
  goldMaterial: THREE.MeshStandardMaterial;
  filigreeGroup: THREE.Group;
  innerStarGroup: THREE.Group;
  basePos: THREE.Vector3;
  tierNorm: number;
  phase: number;
  visited: boolean;
  hoverAmount: number;
}

export class MemoryOrbs {
  public readonly group = new THREE.Group();
  public readonly nodes: MemoryOrbNode[] = [];
  public readonly hitMeshes: THREE.Mesh[] = [];
  private pluckedOrbId: number | null = null;

  constructor(memories: MemoryItem[], renderer: THREE.WebGLRenderer, pixelRatio: number) {
    // The custom cuts have no environment lookup. Retain the renderer argument.
    void renderer;
    const grid = new THREE.Vector2(1, 1);
    const orbGeo = crystal(0.238),
      rimShellGeo = crystal(0.242);
    const frameGeo = lanternFrame(),
      innerStarGeo = northJewel();
    const glintGeo = new THREE.PlaneGeometry(0.76, 0.76);
    const hitGeo = new THREE.SphereGeometry(0.5, 14, 14);

    const total = memories.length;
    memories.forEach((item, idx) => {
      const t = (idx + 0.55) / (total + 0.55);
      const y = 1.45 + t * 6.9;
      const treeRadiusAtY = 3.44 * Math.pow(1.0 - (y - 0.5) / 9.1, 0.92);
      const r = Math.max(0.74, treeRadiusAtY + 0.2);
      const angle = idx * 2.34 + 0.55;

      const basePos = new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
      const pivot = new THREE.Group();
      pivot.position.copy(basePos);

      const glassMaterial = new THREE.MeshPhysicalMaterial({
        color: ['#84e4ff', '#cc9fff', '#ff99cb'][idx % 3],
        emissive: '#293564',
        emissiveIntensity: 0.14,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const goldMaterial = new THREE.MeshStandardMaterial({
        color: '#f3d79b',
        emissive: '#804621',
        emissiveIntensity: 0.34,
        transparent: true,
        opacity: 0,
        depthWrite: true,
      });
      const coreMaterial = new THREE.MeshPhysicalMaterial({
        color: '#c8f6ff',
        emissive: '#80d4f8',
        emissiveIntensity: 0.48,
        transparent: true,
        opacity: 0,
        depthWrite: true,
      });
      cutMaterial(glassMaterial, 'glass');
      cutMaterial(goldMaterial, 'frame');
      cutMaterial(coreMaterial, 'core');
      pivot.renderOrder = 3;
      const glass = new THREE.Mesh(orbGeo, glassMaterial);
      glassMaterial.side = THREE.BackSide;
      glass.renderOrder = -1;
      pivot.add(glass);
      const filigreeGroup = new THREE.Group();
      const innerStarGroup = new THREE.Group();
      filigreeGroup.renderOrder = innerStarGroup.renderOrder = 3;
      const cage = new THREE.Mesh(frameGeo, goldMaterial);
      cage.renderOrder = 1;
      filigreeGroup.add(cage);
      innerStarGroup.add(new THREE.Mesh(innerStarGeo, coreMaterial));
      pivot.add(filigreeGroup, innerStarGroup);

      const rimMaterial = new THREE.ShaderMaterial({
        name: 'rimMaterial',
        vertexShader: cutVertex,
        fragmentShader: crystalShellFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uVisited: { value: 0 },
          uHover: { value: 0 },
          uOpacity: { value: 0 },
          uPhase: { value: idx * 1.25 },
        },
      });
      const rimMesh = new THREE.Mesh(rimShellGeo, rimMaterial);
      rimMesh.renderOrder = 4;
      rimMesh.frustumCulled = false;
      pivot.add(rimMesh);

      // 2. Swirling 64-Star Miniature Aurora Galaxy Sealed Inside the Crystal!
      const nebulaCount = 64;
      const nPos = new Float32Array(nebulaCount * 3);
      const nRad = new Float32Array(nebulaCount);
      const nAng = new Float32Array(nebulaCount);
      const nY = new Float32Array(nebulaCount);
      const nSpd = new Float32Array(nebulaCount);
      const nSize = new Float32Array(nebulaCount);

      for (let p = 0; p < nebulaCount; p++) {
        const strand = p % 2 === 0 ? 0 : Math.PI;
        const frac = p / nebulaCount;
        const rr = 0.042 + Math.sin(frac * Math.PI) * 0.135;
        const aa = frac * Math.PI * 4.0 + strand + (Math.random() - 0.5) * 0.45;
        const yy = (frac - 0.5) * 0.25 + (Math.random() - 0.5) * 0.03;
        nPos[p * 3] = Math.cos(aa) * rr;
        nPos[p * 3 + 1] = yy;
        nPos[p * 3 + 2] = Math.sin(aa) * rr;
        nRad[p] = rr;
        nAng[p] = aa;
        nY[p] = yy;
        nSpd[p] = (0.42 + Math.random() * 0.65) * (p % 2 === 0 ? 1 : -1);
        nSize[p] = 0.55 + Math.random() * 1.05;
      }

      const nebulaGeo = new THREE.BufferGeometry();
      nebulaGeo.setAttribute('position', new THREE.BufferAttribute(nPos, 3));
      nebulaGeo.setAttribute('aRadius', new THREE.BufferAttribute(nRad, 1));
      nebulaGeo.setAttribute('aAngle', new THREE.BufferAttribute(nAng, 1));
      nebulaGeo.setAttribute('aY', new THREE.BufferAttribute(nY, 1));
      nebulaGeo.setAttribute('aSpeed', new THREE.BufferAttribute(nSpd, 1));
      nebulaGeo.setAttribute('aSize', new THREE.BufferAttribute(nSize, 1));

      const nebulaMaterial = new THREE.ShaderMaterial({
        name: 'nebulaMaterial',
        vertexShader: innerNebulaVertexShader,
        fragmentShader: innerNebulaFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uGrid: { value: grid },
          uPixelRatio: { value: pixelRatio },
          uVisited: { value: 0 },
          uHover: { value: 0 },
          uOpacity: { value: 0 },
          uPhase: { value: idx * 1.37 },
        },
      });
      const dust = new THREE.Points(nebulaGeo, nebulaMaterial);
      dust.onBeforeRender = (webgl) => syncWinterGrid(webgl, grid);
      dust.renderOrder = 2;
      pivot.add(dust);

      const glintMaterial = new THREE.ShaderMaterial({
        name: 'glintMaterial',
        vertexShader: glintVertexShader,
        fragmentShader: glintFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uVisited: { value: 0 },
          uHover: { value: 0 },
          uPhase: { value: idx * 1.25 },
        },
      });
      const glintMesh = new THREE.Mesh(glintGeo, glintMaterial);
      glintMesh.position.set(0.085, 0.105, 0.105);
      glintMesh.renderOrder = 5;
      pivot.add(glintMesh);

      const hitMesh = new THREE.Mesh(hitGeo, new THREE.MeshBasicMaterial({ visible: false }));
      hitMesh.userData = { memoryId: item.id };
      pivot.add(hitMesh);

      this.group.add(pivot);
      this.hitMeshes.push(hitMesh);

      this.nodes.push({
        item,
        pivot,
        hitMesh,
        glassMaterial,
        rimMaterial,
        coreMaterial,
        nebulaMaterial,
        glintMesh,
        glintMaterial,
        goldMaterial,
        filigreeGroup,
        innerStarGroup,
        basePos,
        tierNorm: t,
        phase: idx * 1.25,
        visited: false,
        hoverAmount: 0,
      });
    });
  }

  public setPixelRatio(pr: number): void {
    this.nodes.forEach((n) => {
      n.nebulaMaterial.uniforms.uPixelRatio.value = pr;
    });
  }

  public setPluckedOrbId(id: number | null): void {
    this.pluckedOrbId = id;
  }

  public markVisited(memoryId: number): { newlyVisited: boolean; visitedCount: number } {
    const node = this.nodes.find((n) => n.item.id === memoryId);
    let newlyVisited = false;
    if (node && !node.visited) {
      node.visited = true;
      newlyVisited = true;
      node.glassMaterial.color.set('#ffe8b8');
      node.glassMaterial.emissive.set('#8a5a1e');
      node.coreMaterial.color.set('#fff3cc');
      node.coreMaterial.emissive.set('#f2be68');
    }
    const visitedCount = this.nodes.filter((n) => n.visited).length;
    return { newlyVisited, visitedCount };
  }

  public getNodeById(memoryId: number): MemoryOrbNode | undefined {
    return this.nodes.find((n) => n.item.id === memoryId);
  }

  public getOrbScreenPosition(memoryId: number, camera: THREE.Camera): { x: number; y: number } | null {
    const node = this.getNodeById(memoryId);
    if (!node || !node.pivot.visible) return null;
    const wp = new THREE.Vector3();
    node.pivot.getWorldPosition(wp);
    wp.project(camera);
    if (wp.z > 1) return null;
    return {
      x: (wp.x * 0.5 + 0.5) * window.innerWidth,
      y: (-wp.y * 0.5 + 0.5) * window.innerHeight,
    };
  }

  public update(
    elapsedTime: number,
    delta: number,
    camera: THREE.Camera,
    audio: AudioMetrics,
    growTime: number,
    morph: number,
    hoveredId: number | null
  ): void {
    this.group.rotation.y += delta * (morph > 0.5 ? 0.12 : 0.064);

    const cascadeFront = THREE.MathUtils.smoothstep(growTime, 0.66, 0.98);
    const morphVisibility = 1.0 - THREE.MathUtils.smoothstep(morph, 0.02, 0.34);

    this.nodes.forEach((node) => {
      const invTier = 1.0 - node.tierNorm;
      const orbWake = THREE.MathUtils.smoothstep(cascadeFront, invTier * 0.72, invTier * 0.72 + 0.28);
      const visibility = orbWake * morphVisibility;

      const isPlucked = this.pluckedOrbId === node.item.id;
      node.pivot.visible = !isPlucked && visibility > 0.01;
      if (!node.pivot.visible) return;

      const isHovered = hoveredId === node.item.id;
      node.hoverAmount += ((isHovered ? 1 : 0) - node.hoverAmount) * 0.14;

      node.pivot.position.y =
        node.basePos.y + Math.sin(elapsedTime * 1.45 + node.phase) * 0.028 + node.hoverAmount * 0.065;
      node.pivot.rotation.z = Math.sin(elapsedTime * 1.15 + node.phase) * 0.035;

      // Subtle living jewelry spin of the filigree cage & counter-rotating inner star jewel!
      node.filigreeGroup.rotation.y = elapsedTime * 0.22 + node.phase;
      node.innerStarGroup.rotation.y = -elapsedTime * 1.15 + node.phase;
      node.innerStarGroup.rotation.x = Math.sin(elapsedTime * 0.85 + node.phase) * 0.32;

      const targetScale = (0.72 + 0.28 * orbWake) * (1.0 + node.hoverAmount * 0.26);
      node.pivot.scale.setScalar(targetScale);

      const visitedVal = node.nebulaMaterial.uniforms.uVisited.value as number;
      const nextVisited = visitedVal + ((node.visited ? 1 : 0) - visitedVal) * 0.08;

      // Ultra-clear glass transparency -> never looks opaque or plastic!
      node.glassMaterial.opacity = visibility * (0.2 + node.hoverAmount * 0.1);
      node.glassMaterial.emissiveIntensity =
        (node.visited ? 0.28 : 0.14) + node.hoverAmount * 0.28 + audio.mid * 0.12;

      node.rimMaterial.uniforms.uTime.value = elapsedTime;
      node.rimMaterial.uniforms.uVisited.value = nextVisited;
      node.rimMaterial.uniforms.uHover.value = node.hoverAmount;
      node.rimMaterial.uniforms.uOpacity.value = visibility;

      node.goldMaterial.opacity = visibility * 0.98;
      node.coreMaterial.opacity = visibility * (0.86 + node.hoverAmount * 0.14);

      node.nebulaMaterial.uniforms.uTime.value = elapsedTime;
      node.nebulaMaterial.uniforms.uVisited.value = nextVisited;
      node.nebulaMaterial.uniforms.uHover.value = node.hoverAmount;
      node.nebulaMaterial.uniforms.uOpacity.value = visibility;

      node.glintMesh.lookAt(camera.position);
      node.glintMaterial.uniforms.uTime.value = elapsedTime;
      node.glintMaterial.uniforms.uOpacity.value = visibility * (0.68 + node.hoverAmount * 0.3);
      node.glintMaterial.uniforms.uVisited.value = nextVisited;
      node.glintMaterial.uniforms.uHover.value = node.hoverAmount;
    });
  }
}
