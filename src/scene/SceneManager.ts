import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import gsap from 'gsap';
import { AuroraSky, winterGLSL } from './AuroraSky';
import { SnowEnvironment, WinterLighting } from './SnowEnvironment';
import { AuroraTreeSystem } from './AuroraTreeSystem';
import { MemoryOrbs } from './MemoryOrbs';
import { MeteorShower } from './MeteorShower';
import { SegmentedPortal, createStudioEnvMap } from './SegmentedPortal';
import { RadialWarpCurtain } from './RadialWarpCurtain';
import { GiftCluster } from './GiftCluster';
import { FairytaleCourier } from './FairytaleCourier';
import { DistantMountainBeacon } from './DistantMountainBeacon';
import type { MemoryItem } from '../config/personal';
import type { AudioEngine } from '../audio/AudioEngine';

export type MorphStage = 'tree' | 'giftbox' | 'heart';

export interface SceneCallbacks {
  onStargateActivate: () => void;
  onStargateAlign: () => void;
  onWormholeLaunch: () => void;
  onGrowthStarIgnite: () => void;
  onExploreReady: () => void;
  onNorthStarClick: () => void;
  onGiftBoxClick: () => void;
  onParcelOpen?: (index: number, name: string, repeat: boolean) => void;
  onMemoryOrbClick: (item: MemoryItem) => void;
  onMemoryOrbHover: (item: MemoryItem | null, screenPos: { x: number; y: number } | null) => void;
  onGiftFormed: () => void;
  onHeartFormed: () => void;
  onCoupleArrived: () => void;
  onBoyWhistle: () => void;
  onCourierPluck: () => void;
  onCourierDeliver: () => void;
  onFinaleMeteorsStart: () => void;
  onFinaleMountainIgnite: () => void;
  onMountainBeaconHover: (screenPos: { x: number; y: number } | null) => void;
  onMountainBeaconClick: () => void;
}

// Pixel units are CSS pixels. The canvas may have a different DPR from the
// offscreen passes: snap to whole device pixels, then resolve four samples/cell.
const PIXEL_ART = {
  cellCSS: 2,
  maxSceneSamples: 2_100_000,
  levels: 48,
  dither: 0.64,
  bandMix: 0.48,
} as const;

const isMobileRuntime = (): boolean =>
  window.matchMedia('(pointer: coarse)').matches ||
  /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  Math.min(window.innerWidth, window.innerHeight) < 640;

function pixelLayout(width: number, height: number) {
  const mobile = isMobileRuntime();
  const dpr = THREE.MathUtils.clamp(window.devicePixelRatio || 1, 1, mobile ? 1.5 : 2);
  const maxSamples = mobile ? 920_000 : PIXEL_ART.maxSceneSamples;
  const displayRatio = Math.min(dpr, width * height > maxSamples ? 1.5 : mobile ? 1.5 : 2);
  const costScale = 2 * Math.sqrt(width * height / maxSamples);
  const css = THREE.MathUtils.clamp(Math.max(PIXEL_ART.cellCSS, costScale), 2, 3);
  const cell = THREE.MathUtils.clamp(
    Math.round(css * displayRatio), Math.ceil(2 * displayRatio), Math.floor(3 * displayRatio)
  );
  const columns = Math.max(1, Math.ceil(Math.floor(width * displayRatio) / cell));
  const rows = Math.max(1, Math.ceil(Math.floor(height * displayRatio) / cell));
  return {
    displayRatio, cell, columns, rows,
    sceneWidth: 2 * columns, sceneHeight: 2 * rows,
    particleRatio: 2 * rows / Math.max(height, 1),
  };
}

export class SceneManager {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly composer: EffectComposer;
  private readonly bloomPass: UnrealBloomPass;
  private readonly pixelPass: ShaderPass;
  private readonly lighting: WinterLighting;
  private readonly controls: OrbitControls;

  private readonly auroraSky: AuroraSky;
  private readonly snowEnv: SnowEnvironment;
  private readonly portal: SegmentedPortal;
  private readonly radialCurtain: RadialWarpCurtain;
  private readonly giftCluster: GiftCluster;
  private readonly fairytaleCourier: FairytaleCourier;
  private readonly ridgeReveal = { value: 0 };
  private readonly distantMountain: DistantMountainBeacon;
  private readonly treeSystem: AuroraTreeSystem;
  public readonly memoryOrbs: MemoryOrbs;
  public readonly meteorShower: MeteorShower;

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2(-99, -99);
  private parcelPress: { id: number; index: number } | null = null;
  private pointerDownPos = { x: 0, y: 0 };

  private clock = new THREE.Clock();
  private rafId = 0;

  private state = {
    reveal: 0.98,
    windowView: 1.0,  // 1.0 = deep space -> 0.0 in Arctic valley
    roseIntro: 1.0,   // 1.0 = Dreamcore Plum-Noir backdrop -> 0.0 = Arctic Aurora Sky
    groundAlpha: 0.0, // 0.0 in deep space -> 1.0 as tree crystallizes
    growTime: 0,      // 0 -> 1 serene rising-light illumination
    giftMorph: 0,     // 0 = Tree -> 1 = Monumental 3D Giant Christmas Gift Box
    heartMorph: 0,    // 0 -> 1 = 3D Pulsating Aurora Heart + Bottom Heartbeat Ripple Halo
    lidOpen: 0,       // 0 -> 1 = Giant Gift Box lid & champagne-gold bow lift open!
    camRoll: 0,       // Subtle cinema tilt during opening swoop
  };

  private interactionStage: 'stargate' | 'transiting' | 'explore' = 'stargate';
  private morphStage: MorphStage = 'tree';
  private isMorphing = false;
  private isModalOpen = false;
  private hasReturnedFromHeartOnce = false;
  private hoveredOrbId: number | null = null;
  private isNorthStarHovered = false;
  private isGiftBoxHovered = false;
  private isMountainHovered = false;
  private isStargateHovered = false;

  private gateParallaxTarget = { x: 0, y: 0 };
  private gateParallaxCur = { x: 0, y: 0 };

  private savedCameraPos = new THREE.Vector3(0, 5.05, 16.2);
  private savedTarget = new THREE.Vector3(0, 4.35, 0);
  private readonly isMobileDevice = isMobileRuntime();

  /** Extra camera pull-back & FOV boost for narrow portrait mobile screens so tree + gifts + mountain frame cleanly! */
  private getPortraitMetrics(): { pull: number; fovBoost: number } {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    if (aspect >= 0.92) return { pull: 0, fovBoost: 0 };
    const t = THREE.MathUtils.clamp((0.92 - aspect) / 0.48, 0, 1);
    return { pull: t * 6.8, fovBoost: t * 9.0 };
  }

  constructor(
    private readonly canvas: HTMLCanvasElement,
    memories: MemoryItem[],
    private readonly audioEngine: AudioEngine,
    private readonly callbacks: SceneCallbacks
  ) {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const layout = pixelLayout(width, height);
    const pixelRatio = layout.particleRatio;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false, // The final resolve handles coverage; the canvas only draws a fullscreen triangle.
      powerPreference: 'high-performance',
    });
    this.renderer.shadowMap.enabled = true;
    // One nearest-filtered depth map. The snow receiver performs its own
    // pixel-locked PCF instead of filtering packed RGBA twice.
    this.renderer.shadowMap.type = THREE.BasicShadowMap;
    this.renderer.setPixelRatio(layout.displayRatio);
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#04050e', 0.008);

    const ambientLight = new THREE.AmbientLight('#b8c8f8', 0.72);
    const keyLight = new THREE.DirectionalLight('#fff4f9', 2.4);
    keyLight.position.set(10, 16, 40);
    const rimLight = new THREE.DirectionalLight('#67e8f9', 1.25);
    rimLight.position.set(-12, 12, 14);
    const roseFill = new THREE.DirectionalLight('#f472b6', 1.85);
    roseFill.position.set(-10, -8, 34);
    const crystalBackRim = new THREE.DirectionalLight('#ffd6ee', 1.65);
    crystalBackRim.position.set(12, -6, 16);
    const giftSpot = new THREE.PointLight('#ffe8b5', 2.6, 16, 1.4);
    giftSpot.position.set(0, 3.6, 4.8);
    this.scene.add(ambientLight, keyLight, rimLight, roseFill, crystalBackRim, giftSpot);

    const pm = this.getPortraitMetrics();
    this.camera = new THREE.PerspectiveCamera(46 + pm.fovBoost * 0.75, width / height, 0.1, 240);
    // Act 1: Monumental centered macro framing of the transparent cut-crystal rose-quartz stargate (exact f_00.jpg!)
    this.camera.position.set(0.0, 5.2, 35.6 + pm.pull * 1.15);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.055;
    this.controls.enablePan = false;
    this.controls.minDistance = 6.0;
    this.controls.maxDistance = 36 + pm.pull * 1.5;
    this.controls.minPolarAngle = 0.35;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.target.set(0, 5.2, 22.0);
    this.controls.enabled = false;

    // Linear filtering here is intentional: the centre of four texels yields
    // a single coverage-preserving 2x2 sample. Material textures stay nearest.
    const target = new THREE.WebGLRenderTarget(layout.sceneWidth, layout.sceneHeight, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      generateMipmaps: false,
      depthBuffer: true,
    });
    this.composer = new EffectComposer(this.renderer, target);
    this.composer.setPixelRatio(1);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    // Keep the original finite HDR guard before bloom, including on Metal.
    const nanGuardPass = new ShaderPass({
      uniforms: { tDiffuse: { value: null } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        varying vec2 vUv;
        void main() {
          vec4 texel = texture2D(tDiffuse, vUv);
          vec3 c = texel.rgb;
          vec3 safe = vec3(
            (c.r >= 0.0 && c.r <= 32.0) ? c.r : 0.0,
            (c.g >= 0.0 && c.g <= 32.0) ? c.g : 0.0,
            (c.b >= 0.0 && c.b <= 32.0) ? c.b : 0.0
          );
          gl_FragColor = vec4(safe, (texel.a >= 0.0 && texel.a <= 1.0) ? texel.a : 1.0);
        }
      `,
    });
    this.composer.addPass(nanGuardPass);

    // Crisp, restrained optical Bloom (crystal facet glints shimmer cleanly with ZERO light pollution!)
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(layout.sceneWidth, layout.sceneHeight),
      0.34,
      0.58,
      0.74
    );
    this.composer.addPass(this.bloomPass);

    // Replace film grading in-place; do not add a second full-frame copy.
    // The authored shaders already output display-referred colours, so keep
    // the original pipeline's curve instead of applying a second sRGB encode.
    this.pixelPass = new ShaderPass({
      name: 'PolarPixelResolve',
      uniforms: {
        tDiffuse: { value: null },
        uGrid: { value: new THREE.Vector2(layout.columns, layout.rows) },
        uCell: { value: layout.cell },
        uLevels: { value: PIXEL_ART.levels },
        uDither: { value: PIXEL_ART.dither },
        uMix: { value: PIXEL_ART.bandMix },
      },
      vertexShader: /* glsl */ `
        void main() {
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform vec2 uGrid;
        uniform float uCell, uLevels, uDither, uMix;
        ${winterGLSL.bayer}
        float finiteChannel(float v) {
          return (v >= 0.0 && v < 65504.0) ? min(v, 32.0) : 0.0;
        }
        void main() {
          vec2 cell = min(floor(gl_FragCoord.xy / max(uCell, 1.0)), uGrid - 1.0);
          vec2 uv = (cell + 0.5) / uGrid;
          vec3 raw = texture2D(tDiffuse, uv).rgb;
          vec3 c = vec3(finiteChannel(raw.r), finiteChannel(raw.g), finiteChannel(raw.b));
          vec2 p = uv - 0.5;
          c *= clamp(1.0 - 0.46 * dot(p, p), 0.72, 1.0);
          c = mix(c, smoothstep(vec3(0.0), vec3(1.0), c), 0.10);
          // Compress only highlights above the knee. Preserve dark sky values.
          vec3 hot = max(c - 0.76, vec3(0.0));
          c = min(c, vec3(0.76)) + 0.21 * hot / (0.21 + hot);
          float levels = max(uLevels, 2.0);
          float q = bayer4(cell) * clamp(uDither, 0.0, 1.0);
          vec3 stepped = floor(c * levels + 0.5 + q) / levels;
          float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
          float weight = smoothstep(0.018, 0.10, luma) * clamp(uMix, 0.0, 1.0);
          gl_FragColor = vec4(clamp(mix(c, stepped, weight), 0.0, 1.0), 1.0);
        }
      `,
    });
    this.composer.addPass(this.pixelPass);

    const envMap = createStudioEnvMap(this.renderer);

    // 1. Deep starry aurora sky + single-direction meteors (renderOrder 0)
    this.auroraSky = new AuroraSky();
    this.auroraSky.mesh.renderOrder = 0;
    this.scene.add(this.auroraSky.mesh);

    this.snowEnv = new SnowEnvironment(pixelRatio);
    this.snowEnv.group.renderOrder = 0;
    this.scene.add(this.snowEnv.group);

    this.meteorShower = new MeteorShower(24);
    this.meteorShower.setWindowScenicMode(false);
    this.meteorShower.group.renderOrder = 0;
    this.scene.add(this.meteorShower.group);

    // 2. V10 Reference-Faithful Macro Segmented Crystal-Glass & Rose-Chrome Stargate + Radial Silk Curtain
    this.portal = new SegmentedPortal(pixelRatio, envMap);
    this.scene.add(this.portal.group);

    this.radialCurtain = new RadialWarpCurtain(pixelRatio);
    this.scene.add(this.radialCurtain.group);

    // 3. Emerging 3D Aurora Christmas Tree, Couture Gifts & PBR Crystal Baubles (renderOrder 2-4)
    this.treeSystem = new AuroraTreeSystem(pixelRatio);
    this.treeSystem.group.traverse((obj) => {
      obj.renderOrder = 2;
    });
    this.scene.add(this.treeSystem.group);

    this.giftCluster = new GiftCluster(envMap);
    this.giftCluster.group.traverse((obj) => {
      obj.renderOrder = 2;
    });
    this.scene.add(this.giftCluster.group);

    this.fairytaleCourier = new FairytaleCourier(envMap, pixelRatio);
    this.scene.add(this.fairytaleCourier.group);

    this.distantMountain = new DistantMountainBeacon(pixelRatio);
    this.prepareRidge();
    this.scene.add(this.distantMountain.group);

    this.memoryOrbs = new MemoryOrbs(memories, this.renderer, pixelRatio);
    this.scene.add(this.memoryOrbs.group);

    const mapSize = Math.min(this.renderer.capabilities.maxTextureSize,
      Math.min(width, height) < 640 ? 1024 : 1536);
    this.lighting = new WinterLighting(this.snowEnv.group, this.giftCluster.group,
      this.fairytaleCourier.group, this.treeSystem.group, mapSize);
    this.scene.add(this.lighting.moon, this.lighting.moon.target);

    // Enlarge invisible touch hit-targets on mobile so finger taps land effortlessly!
    if (this.isMobileDevice) {
      this.treeSystem.northStarHitTarget.scale.multiplyScalar(1.45);
      this.distantMountain.hitTarget.scale.multiplyScalar(1.45);
      this.memoryOrbs.hitMeshes.forEach((m) => m.scale.multiplyScalar(1.38));
      this.lighting.moon.shadow.mapSize.set(512, 512);
    }

    // Pre-compile all WebGL shaders upfront -> ZERO stutter or black-screen flashes!
    this.controls.update();
    this.renderer.compile(this.scene, this.camera);
    this.composer.render();

    this.bindEvents();
    this.animate();
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handleGlobalPointerMove);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointerup', this.handlePointerUp);
    this.canvas.addEventListener('pointercancel', this.clearParcel);
    this.canvas.addEventListener('pointerleave', this.clearParcel);
  }

  private handleResize = (): void => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const layout = pixelLayout(width, height);
    const pixelRatio = layout.particleRatio;

    const pm = this.getPortraitMetrics();
    this.camera.aspect = width / height;
    if (this.interactionStage === 'explore') {
      this.camera.fov = 42 + pm.fovBoost;
    } else if (this.interactionStage === 'stargate') {
      this.camera.fov = 46 + pm.fovBoost * 0.75;
    }
    this.controls.maxDistance = 36 + pm.pull * 1.5;
    this.camera.updateProjectionMatrix();

    this.renderer.setPixelRatio(layout.displayRatio);
    this.renderer.setSize(width, height);
    // EffectComposer also resizes the bloom mip chain. A second call with
    // CSS dimensions here would break its scale after a DPR change.
    this.composer.setSize(layout.sceneWidth, layout.sceneHeight);
    this.pixelPass.uniforms.uGrid.value.set(layout.columns, layout.rows);
    this.pixelPass.uniforms.uCell.value = layout.cell;

    this.snowEnv.setPixelRatio(pixelRatio);
    this.portal.setPixelRatio(pixelRatio);
    this.radialCurtain.setPixelRatio(pixelRatio);
    this.radialCurtain.setAspect(width / Math.max(1, height));
    this.treeSystem.setPixelRatio(pixelRatio);
    this.memoryOrbs.setPixelRatio(pixelRatio);
    this.fairytaleCourier.setPixelRatio(pixelRatio);
    this.distantMountain.setPixelRatio(pixelRatio);
  };

  private updatePointer(e: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private clearParcel = (): void => {
    this.parcelPress = null;
    this.giftCluster.setHover(null);
    this.canvas.style.cursor = 'default';
  };

  private canPickParcel(): boolean {
    return this.interactionStage === 'explore' && this.morphStage === 'tree'
      && !this.isMorphing && !this.isModalOpen && !this.fairytaleCourier.isFetching;
  }

  private handleGlobalPointerMove = (e: PointerEvent): void => {
    if (this.parcelPress && (e.pointerId !== this.parcelPress.id ||
        Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y) > (e.pointerType === 'touch' ? 16 : 8))) {
      this.parcelPress = null;
    }
    this.updatePointer(e);

    if (this.interactionStage === 'stargate') {
      this.gateParallaxTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
      this.gateParallaxTarget.y = (e.clientY / window.innerHeight - 0.5) * 2;

      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObject(this.portal.hitTarget, false);
      this.isStargateHovered = hits.length > 0;
      this.canvas.style.cursor = this.isStargateHovered ? 'pointer' : 'default';
      return;
    }

    if (this.isModalOpen || this.fairytaleCourier.isFetching || this.interactionStage !== 'explore') {
      this.clearParcel();
      if (this.hoveredOrbId !== null) {
        this.hoveredOrbId = null;
        this.callbacks.onMemoryOrbHover(null, null);
      }
      if (this.isMountainHovered) {
        this.isMountainHovered = false;
        this.callbacks.onMountainBeaconHover(null);
      }
      this.isNorthStarHovered = false;
      return;
    }

    this.raycaster.setFromCamera(this.pointer, this.camera);
    if (this.morphStage === 'tree') {
      this.isGiftBoxHovered = false;
      const starHits = this.raycaster.intersectObject(this.treeSystem.northStarHitTarget, false);
      this.isNorthStarHovered = starHits.length > 0;

      const orbHits = this.raycaster.intersectObjects(this.memoryOrbs.hitMeshes, false);
      const nextOrbId = orbHits.length > 0 ? (orbHits[0].object.userData.memoryId as number) : null;
      this.hoveredOrbId = nextOrbId;

      if (nextOrbId !== null) {
        const node = this.memoryOrbs.getNodeById(nextOrbId);
        const pos = this.memoryOrbs.getOrbScreenPosition(nextOrbId, this.camera);
        this.callbacks.onMemoryOrbHover(node ? node.item : null, pos);
      } else {
        this.callbacks.onMemoryOrbHover(null, null);
      }

      // Check hover on the distant glowing mountain peak after 9/9 finale ignites it!
      if (this.distantMountain.isInteractive && nextOrbId === null) {
        const mHits = this.raycaster.intersectObject(this.distantMountain.hitTarget, false);
        this.isMountainHovered = mHits.length > 0;
        this.callbacks.onMountainBeaconHover(
          this.isMountainHovered ? this.distantMountain.getScreenPosition(this.camera) : null
        );
      } else {
        if (this.isMountainHovered) {
          this.isMountainHovered = false;
          this.callbacks.onMountainBeaconHover(null);
        }
      }

      const priority = this.hoveredOrbId !== null || this.isNorthStarHovered || this.isMountainHovered;
      const parcel = !priority && this.canPickParcel() && e.target === this.canvas
        && e.pointerType !== 'touch' && e.buttons === 0 ? this.giftCluster.pick(this.raycaster) : null;
      this.giftCluster.setHover(parcel);
      this.canvas.style.cursor = priority || parcel !== null ? 'pointer' : 'grab';
    } else if (this.morphStage === 'giftbox') {
      if (this.hoveredOrbId !== null) {
        this.hoveredOrbId = null;
        this.callbacks.onMemoryOrbHover(null, null);
      }
      this.isNorthStarHovered = false;
      const giftHits = this.raycaster.intersectObject(this.treeSystem.giftBoxHitTarget, false);
      this.isGiftBoxHovered = !this.isMorphing && giftHits.length > 0;
      this.canvas.style.cursor = this.isGiftBoxHovered ? 'pointer' : 'grab';
    } else {
      if (this.hoveredOrbId !== null) {
        this.hoveredOrbId = null;
        this.callbacks.onMemoryOrbHover(null, null);
      }
      this.isNorthStarHovered = false;
      this.isGiftBoxHovered = false;
      const heartHits = this.raycaster.intersectObject(this.treeSystem.heartHitTarget, false);
      this.canvas.style.cursor = !this.isMorphing && heartHits.length > 0 ? 'pointer' : 'grab';
    }
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
    this.parcelPress = null;
    if (!this.canPickParcel() || e.button !== 0 || !e.isPrimary) return;
    this.updatePointer(e);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    if (this.raycaster.intersectObject(this.treeSystem.northStarHitTarget, false).length ||
        this.raycaster.intersectObjects(this.memoryOrbs.hitMeshes, false).length ||
        (this.distantMountain.isInteractive && this.raycaster.intersectObject(this.distantMountain.hitTarget, false).length)) return;
    const index = this.giftCluster.pick(this.raycaster);
    if (index !== null) this.parcelPress = { id: e.pointerId, index };
  };

  private handlePointerUp = (e: PointerEvent): void => {
    const press = this.parcelPress;
    this.parcelPress = null;
    if (this.isModalOpen || this.fairytaleCourier.isFetching) return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    const tapLimit = e.pointerType === 'touch' ? 16 : 8;
    if (Math.hypot(dx, dy) > tapLimit) return;

    this.updatePointer(e);
    this.raycaster.setFromCamera(this.pointer, this.camera);

    if (this.interactionStage === 'stargate') {
      const hits = this.raycaster.intersectObject(this.portal.hitTarget, false);
      if (hits.length > 0) {
        this.activateStargateOneTake();
      }
      return;
    }

    if (this.interactionStage === 'explore' && this.morphStage === 'tree') {
      const starHits = this.raycaster.intersectObject(this.treeSystem.northStarHitTarget, false);
      if (starHits.length > 0) {
        this.callbacks.onNorthStarClick();
        return;
      }

      const orbHits = this.raycaster.intersectObjects(this.memoryOrbs.hitMeshes, false);
      if (orbHits.length > 0) {
        const memoryId = orbHits[0].object.userData.memoryId as number;
        const node = this.memoryOrbs.getNodeById(memoryId);
        if (node) {
          this.callbacks.onMemoryOrbHover(null, null);
          this.callbacks.onMemoryOrbClick(node.item);
        }
        return;
      }

      if (this.distantMountain.isInteractive) {
        const mHits = this.raycaster.intersectObject(this.distantMountain.hitTarget, false);
        if (mHits.length > 0) {
          this.isMountainHovered = false;
          this.callbacks.onMountainBeaconHover(null);
          this.callbacks.onMountainBeaconClick();
          return;
        }
      }
      // Ground parcels are the last choice, after all existing story targets.
      if (press && press.id === e.pointerId && this.canPickParcel()
          && this.giftCluster.pick(this.raycaster) === press.index) {
        const result = this.giftCluster.unpack(press.index, this.camera.position);
        if (result) {
          this.giftCluster.setHover(null);
          this.callbacks.onParcelOpen?.(press.index, result.name, result.repeat);
        }
      }
    } else if (this.interactionStage === 'explore' && this.morphStage === 'giftbox' && !this.isMorphing) {
      const giftHits = this.raycaster.intersectObject(this.treeSystem.giftBoxHitTarget, false);
      if (giftHits.length > 0) {
        this.callbacks.onGiftBoxClick();
      }
    } else if (this.interactionStage === 'explore' && this.morphStage === 'heart' && !this.isMorphing) {
      const heartHits = this.raycaster.intersectObject(this.treeSystem.heartHitTarget, false);
      if (heartHits.length > 0) {
        this.callbacks.onGiftBoxClick();
      }
    }
  };

  /**
   * V10 REFERENCE-FAITHFUL DREAMCORE OPENING (Faithfully choreographed to video 0.00s -> 4.00s!):
   * - 0.00s - 1.45s: Monumental macro segmented rose-crystal & rose-chrome rings accelerate, flatten & widen
   *   as camera dives straight through the architectural stargate.
   * - 0.95s - 3.85s: Full-screen Radial Silk Aurora Curtain + 900 soft-focus 4-point bokeh stars bloom across
   *   the entire viewport in Dreamcore Rose-Plum, then seamlessly shift (2.05s -> 3.85s) into Aurora Emerald-Cyan
   *   & Orchid-Lavender as the Plum-Noir backdrop reveals our Arctic Aurora sky!
   * - 1.65s - 5.25s: Serene in-place crystallization of the 38,000-particle Aurora Christmas Tree, Bethlehem Star,
   *   9 PBR blown-glass memory baubles, and 15 interactive velvet gifts!
   */
  public activateStargateOneTake(): void {
    if (this.interactionStage !== 'stargate') return;
    this.interactionStage = 'transiting';
    this.canvas.style.cursor = 'default';
    this.callbacks.onStargateActivate();

    const p = this.portal.state;
    const rc = this.radialCurtain.state;
    const tl = gsap.timeline();

    // ---- BEAT 1 (0.0s -> 1.35s): PUSH FORWARD THROUGH SHATTERED CRYSTAL STARGATE ----
    // Dissolve Act 1 center optical star core early BEFORE camera reaches z=22 so it NEVER enlarges into lens!
    tl.to(p, { coreOpacity: 0.0, duration: 0.48, ease: 'power2.in' }, 0.06);
    tl.to(p, { energy: 1.0, duration: 1.0, ease: 'power2.inOut' }, 0);
    tl.to(p, { alignFlat: 1.0, duration: 0.95, ease: 'power2.inOut' }, 0.05);
    tl.to(p, { expand: 1.18, duration: 1.3, ease: 'power2.in' }, 0.08);
    tl.to(p, { opacity: 0.0, duration: 0.50, ease: 'power2.in' }, 0.88);

    // Camera PUSHES FORWARD smoothly through portal (z=35.6 -> z=14.2)
    tl.to(this.camera.position, { x: 0, y: 5.0, z: 14.2, duration: 1.35, ease: 'power2.inOut' }, 0);
    tl.to(this.controls.target, { x: 0, y: 4.9, z: 0, duration: 1.3, ease: 'power2.inOut' }, 0);

    // Cinema roll & lens breath during portal push-in
    tl.to(this.state, { camRoll: -0.065, duration: 1.15, ease: 'power2.inOut' }, 0.18);
    tl.to(this.state, { camRoll: 0.0, duration: 1.8, ease: 'power2.out' }, 1.45);

    const pm = this.getPortraitMetrics();
    const fovProxy = { fov: this.camera.fov };
    tl.to(
      fovProxy,
      {
        fov: 58 + pm.fovBoost * 0.5,
        duration: 1.25,
        ease: 'power2.inOut',
        onUpdate: () => {
          this.camera.fov = fovProxy.fov;
          this.camera.updateProjectionMatrix();
        },
      },
      0.12
    );
    tl.to(
      fovProxy,
      {
        fov: 42 + pm.fovBoost,
        duration: 2.6,
        ease: 'power2.out',
        onUpdate: () => {
          this.camera.fov = fovProxy.fov;
          this.camera.updateProjectionMatrix();
        },
      },
      1.45
    );

    // ---- BEAT 2 (0.88s -> 3.95s): REAL 3D TWIN ROTATING AURORA RIBBONS + THIN ENERGY RING + PULL-BACK ----
    tl.call(() => this.callbacks.onStargateAlign(), undefined, 0.95);
    tl.call(() => this.callbacks.onWormholeLaunch(), undefined, 1.25);

    tl.to(rc, { curtainIntensity: 0.94, duration: 0.56, ease: 'power2.out' }, 0.88);
    tl.to(rc, { curtainIntensity: 0.0, duration: 1.65, ease: 'power2.inOut' }, 2.48);

    tl.to(rc, { bokehOpacity: 0.96, duration: 0.42, ease: 'power2.out' }, 0.95);
    tl.to(rc, { bokehProgress: 1.0, duration: 3.3, ease: 'power1.inOut' }, 0.95);
    tl.to(rc, { bokehOpacity: 0.0, duration: 0.95, ease: 'power2.inOut' }, 3.35);

    // Camera GENTLY PULLS BACK (z=14.2 -> z=18.6) as the 2 real 3D aurora ribbons rotate open wide!
    tl.to(this.camera.position, { x: 0, y: 5.15, z: 18.6, duration: 1.5, ease: 'power2.out' }, 1.38);

    // Seamless Color Transition (2.15s -> 3.95s): Dreamcore Wine-Rose -> Signature Aurora Cyan & Lavender!
    tl.to(rc, { auroraShift: 1.0, duration: 1.7, ease: 'power2.inOut' }, 2.15);
    tl.to(this.state, { roseIntro: 0.0, duration: 1.85, ease: 'power2.inOut' }, 2.05);

    // Restrained optical Bloom throughout -> ZERO light pollution!
    tl.to(this.bloomPass, { strength: 0.36, radius: 0.60, threshold: 0.74, duration: 0.55, ease: 'power2.out' }, 1.0);
    tl.to(this.bloomPass, { strength: 0.32, radius: 0.56, threshold: 0.74, duration: 1.85, ease: 'power2.inOut' }, 2.35);

    // ---- BEAT 3 (2.90s -> 5.45s): PANORAMIC SETTLE & SERENE AURORA TREE CRYSTALLIZATION ----
    tl.to(this.state, { windowView: 0.0, groundAlpha: 1.0, duration: 2.0, ease: 'power2.inOut' }, 2.0);
    tl.to(this.camera.position, { x: 0, y: 5.05, z: 16.2 + pm.pull, duration: 2.45, ease: 'power2.inOut' }, 2.90);
    tl.to(this.controls.target, { x: 0, y: 4.35, z: 0, duration: 2.45, ease: 'power2.inOut' }, 2.90);

    let starIgnited = false;
    tl.to(
      this.state,
      {
        growTime: 1.0,
        duration: 3.6,
        ease: 'power1.inOut',
        onUpdate: () => {
          if (!starIgnited && this.state.growTime >= 0.64) {
            starIgnited = true;
            this.callbacks.onGrowthStarIgnite();
          }
        },
        onComplete: () => {
          this.interactionStage = 'explore';
          this.controls.enabled = true;
          this.callbacks.onExploreReady();
        },
      },
      1.85
    );
  }

  /**
   * 3-Stage Morph Journey:
   * - 'tree' -> 'giftbox': Laminar silk-flow into Monumental Sculpted 3D Christmas Gift Box
   * - 'giftbox' -> 'heart': Lid & champagne-gold bow lift open, releasing 3D Pulsating Aurora Heart + Bottom Ripple Halo!
   * - 'heart' -> 'tree': Serene laminar silk-flow back to the 38,000-particle Aurora Christmas Tree!
   */
  public advanceMorphStage(): MorphStage {
    if (this.interactionStage !== 'explore' || this.isMorphing || this.fairytaleCourier.isFetching) {
      return this.morphStage;
    }

    this.clearParcel();
    this.isMorphing = true;
    this.hoveredOrbId = null;
    this.isGiftBoxHovered = false;
    this.callbacks.onMemoryOrbHover(null, null);

    if (this.morphStage === 'tree') {
      // Stage 1 -> 2: Tree -> Giant Christmas Gift Box!
      this.morphStage = 'giftbox';
      this.treeSystem.setMorphDirection(1);
      this.state.lidOpen = 0;

      // Orient gift box at a flattering 3/4 couture angle toward the viewer
      const camAzimuth = Math.atan2(this.camera.position.x, this.camera.position.z);
      const targetRot = camAzimuth - 0.58;
      const currentRot = this.treeSystem.group.rotation.y;
      const diff = Math.atan2(Math.sin(targetRot - currentRot), Math.cos(targetRot - currentRot));

      const tl = gsap.timeline({
        onComplete: () => {
          this.isMorphing = false;
          this.callbacks.onGiftFormed();
        },
      });
      tl.to(this.treeSystem.group.rotation, { y: currentRot + diff, duration: 1.95, ease: 'power3.inOut' }, 0);
      tl.to(this.state, { giftMorph: 1.0, heartMorph: 0.0, lidOpen: 0.0, duration: 1.95, ease: 'power3.inOut' }, 0);
      tl.to(this.controls.target, { x: 0, y: 3.45, z: 0, duration: 1.85, ease: 'power3.inOut' }, 0);
      return this.morphStage;
    }

    if (this.morphStage === 'giftbox') {
      // Stage 2 -> 3: Satin Ribbons Untie & Uncoil -> Beating Heart LEAPS OUT + Whisper-Thin Floor Ripples!
      this.morphStage = 'heart';
      this.treeSystem.setMorphDirection(1);

      const camAzimuth = Math.atan2(this.camera.position.x, this.camera.position.z);
      const currentRot = this.treeSystem.group.rotation.y;
      const diff = Math.atan2(Math.sin(camAzimuth - currentRot), Math.cos(camAzimuth - currentRot));

      let chimeFired = false;
      const tl = gsap.timeline({
        onComplete: () => {
          this.isMorphing = false;
        },
      });

      // Beat A: Champagne-gold ribbons & 4-loop bow loosen and uncoil gracefully outward!
      tl.to(this.state, { lidOpen: 1.0, duration: 0.95, ease: 'power2.out' }, 0);
      // Beat B: Heart springs buoyantly UP and OUT of the untied gift box & aligns face-on!
      tl.to(this.treeSystem.group.rotation, { y: currentRot + diff, duration: 2.15, ease: 'power2.inOut' }, 0.35);
      tl.to(
        this.state,
        {
          heartMorph: 1.0,
          duration: 2.10,
          ease: 'power2.out',
          onUpdate: () => {
            if (!chimeFired && this.state.heartMorph >= 0.88) {
              chimeFired = true;
              this.callbacks.onHeartFormed();
            }
          },
        },
        0.48
      );
      // Frame both the floating beating heart AND the delicate thin floor ripples underneath!
      tl.to(this.controls.target, { x: 0, y: 4.30, z: 0, duration: 2.0, ease: 'power2.out' }, 0.40);
      return this.morphStage;
    }

    // Stage 3 -> 1: Heart -> Back to Aurora Christmas Tree!
    this.morphStage = 'tree';
    this.treeSystem.setMorphDirection(-1);

    const tl = gsap.timeline({
      onComplete: () => {
        this.state.lidOpen = 0;
        this.isMorphing = false;
        if (!this.hasReturnedFromHeartOnce) {
          this.hasReturnedFromHeartOnce = true;
          this.fairytaleCourier.unlockCouple();
          this.callbacks.onCoupleArrived();
        }
      },
    });
    const pmReturn = this.getPortraitMetrics();
    tl.to(this.state, { giftMorph: 0.0, heartMorph: 0.0, duration: 2.6, ease: 'power2.inOut' }, 0);
    tl.to(this.camera.position, { x: 0, y: 5.2, z: 17.0 + pmReturn.pull, duration: 2.4, ease: 'power2.inOut' }, 0);
    tl.to(this.controls.target, { x: 0, y: 3.78, z: 0.55, duration: 2.3, ease: 'power2.inOut' }, 0);
    return this.morphStage;
  }

  public getMorphStage(): MorphStage {
    return this.morphStage;
  }

  public flyToMemoryOrb(memoryId: number, onArrived: () => void): void {
    const node = this.memoryOrbs.getNodeById(memoryId);
    if (!node || this.fairytaleCourier.isFetching) return;

    this.clearParcel();
    this.isModalOpen = true;
    this.controls.enabled = false;
    this.hoveredOrbId = null;
    this.callbacks.onMemoryOrbHover(null, null);
    this.savedCameraPos.copy(this.camera.position);
    this.savedTarget.copy(this.controls.target);

    // Frame the full Aurora Tree + golden spiral ribbon + snowy clearing couple so the climb & slide are crystal-clear!
    gsap.to(this.camera.position, {
      x: 0.15,
      y: 5.05,
      z: 16.8,
      duration: 0.95,
      ease: 'power2.out',
    });
    gsap.to(this.controls.target, {
      x: 0.0,
      y: 3.72,
      z: 0.75,
      duration: 0.95,
      ease: 'power2.out',
    });

    const tmpOrbPos = new THREE.Vector3();
    this.fairytaleCourier.dispatchFetchOrb(
      memoryId,
      () => {
        node.pivot.getWorldPosition(tmpOrbPos);
        return tmpOrbPos;
      },
      () => this.treeSystem.group.rotation.y,
      {
        onBoyWhistle: () => {
          this.callbacks.onBoyWhistle();
        },
        onPlucked: () => {
          // Moment Mini Santa reaches out and plucks the crystal orb off the branch!
          this.memoryOrbs.setPluckedOrbId(memoryId);
          this.callbacks.onCourierPluck();
        },
        onDelivered: () => {
          // Moment Santa & Reindeer arrive in front of the Girl and Santa hands her the crystal orb!
          this.callbacks.onCourierDeliver();
          gsap.to(this.camera.position, {
            x: 0.28,
            y: 1.72,
            z: 6.15,
            duration: 0.68,
            ease: 'power2.out',
          });
          gsap.to(this.controls.target, {
            x: 0.24,
            y: 1.06,
            z: 2.78,
            duration: 0.68,
            ease: 'power2.out',
          });
        },
        onOpenReady: () => {
          // Moment Santa & Reindeer have dissolved together & orb blooms open -> unfold Polaroid modal!
          onArrived();
        },
      }
    );
  }

  public returnFromMemoryOrb(): void {
    this.isModalOpen = false;
    this.memoryOrbs.setPluckedOrbId(null);
    this.fairytaleCourier.finishDelivery();
    gsap.to(this.camera.position, {
      x: this.savedCameraPos.x,
      y: this.savedCameraPos.y,
      z: this.savedCameraPos.z,
      duration: 1.1,
      ease: 'power2.inOut',
    });
    gsap.to(this.controls.target, {
      x: this.savedTarget.x,
      y: this.savedTarget.y,
      z: this.savedTarget.z,
      duration: 1.1,
      ease: 'power2.inOut',
      onComplete: () => {
        if (!this.isModalOpen) {
          this.controls.enabled = true;
        }
      },
    });
  }

  /**
   * 9/9 Collector's Finale Choreography:
   * - Beat 1 (0.00s -> 2.45s): Couple turns hand-in-hand facing the tree & mountains; camera pulls far back
   *                            behind their backs into a grand Makoto Shinkai wide-angle panorama!
   * - Beat 2 (2.45s -> 5.30s): Directed Aurora Meteor Shower awakens & streaks down toward the distant left
   *                            mountain ridge; Boy lifts his arm pointing lovingly toward the falling meteors!
   * - Beat 3 (5.30s onward):   Delicate twinkling starlight motes ignite on that distant mountain peak;
   *                            controls unlock so she can click the mountain starlight to reveal the secret confession!
   */
  public playFinalePanorama(): void {
    this.clearParcel();
    this.isModalOpen = true;
    this.controls.enabled = false;
    this.memoryOrbs.setPluckedOrbId(null);
    this.fairytaleCourier.finishDelivery();
    this.fairytaleCourier.enterFinaleBackViewPose();

    const tl = gsap.timeline();

    const pmFinale = this.getPortraitMetrics();
    // Beat 1: Wide-angle over-the-backs cinematic pullback (wider & deeper than default!)
    tl.to(
      this.camera.position,
      {
        x: 1.65,
        y: 4.15,
        z: 21.2 + pmFinale.pull * 1.1,
        duration: 2.35,
        ease: 'power2.inOut',
      },
      0
    );
    tl.to(
      this.controls.target,
      {
        x: -2.4,
        y: 4.45,
        z: -8.0,
        duration: 2.35,
        ease: 'power2.inOut',
      },
      0
    );

    // Beat 2 (2.45s): ONLY AFTER the wide back-view shot settles, meteors streak down & Boy points toward them!
    tl.call(
      () => {
        this.meteorShower.triggerGrandShower(24, true);
        this.fairytaleCourier.setPointingAtMeteors(true);
        this.callbacks.onFinaleMeteorsStart();
      },
      undefined,
      2.45
    );

    // Beat 3 (5.30s): Distant left alpine mountain peak softly ignites with clickable starlight motes!
    tl.call(
      () => {
        this.distantMountain.ignite();
        this.isModalOpen = false;
        this.controls.enabled = true;
        this.callbacks.onFinaleMountainIgnite();
      },
      undefined,
      5.30
    );
  }

  /** Smoothly resets camera framing AND turns the hand-holding couple back to face forward! */
  public resetViewAndCouple(): boolean {
    if (this.interactionStage !== 'explore' || this.isMorphing || this.fairytaleCourier.isFetching || this.isModalOpen) {
      return false;
    }
    this.fairytaleCourier.resetCoupleToFront();
    const pmReset = this.getPortraitMetrics();
    const targetY = this.morphStage === 'giftbox' ? 3.45 : this.morphStage === 'heart' ? 4.30 : 3.80;
    const targetZ = this.morphStage === 'tree' ? 0.55 : 0.0;
    const camZ = (this.morphStage === 'tree' ? 16.8 : 16.2) + pmReset.pull;

    gsap.to(this.camera.position, {
      x: 0,
      y: 5.15,
      z: camZ,
      duration: 1.35,
      ease: 'power2.inOut',
    });
    gsap.to(this.controls.target, {
      x: 0,
      y: targetY,
      z: targetZ,
      duration: 1.35,
      ease: 'power2.inOut',
    });
    return true;
  }

  public setModalOpen(open: boolean): void {
    if (open) this.clearParcel();
    this.isModalOpen = open;
    if (!open && this.interactionStage === 'explore') {
      this.controls.enabled = true;
    } else if (open) {
      this.controls.enabled = false;
    }
  }

  // The first ridge shader writes opaque colour. Use ordered coverage here
  // so front and back faces never accumulate during the reveal. A newer
  // ridge with its own uValleyReveal can bind the same clock directly.
  private prepareRidge(): void {
    const group = this.distantMountain.group;
    group.visible = false;
    group.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const mat = obj.material;
      if (!(mat instanceof THREE.ShaderMaterial)) return;
      if (mat.uniforms.uValleyReveal) {
        mat.uniforms.uValleyReveal = this.ridgeReveal;
      } else if (mat.name === 'SolsticeRidge') {
        mat.uniforms.uValleyReveal = this.ridgeReveal;
        mat.fragmentShader = `
          uniform float uValleyReveal;
          ${winterGLSL.bayer}
          varying vec3 vColor;
          void main() {
            if (uValleyReveal < .5 + bayer4(gl_FragCoord.xy)) discard;
            gl_FragColor = vec4(vColor, 1.);
          }
        `;
      }
    });
  }

  private updateRidge(): void {
    const { groundAlpha, growTime, windowView } = this.state;
    // The last warp motes expire at 4.30 s (growth just under .80).
    const valley = this.interactionStage !== 'stargate' && windowView <= .001;
    const amount = valley ? groundAlpha * THREE.MathUtils.smoothstep(growTime, .80, .997) : 0;
    this.ridgeReveal.value = amount;
    this.distantMountain.group.visible = amount > 0;
  }

  private animate = (): void => {
    this.rafId = window.requestAnimationFrame(this.animate);
    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsedTime = this.clock.getElapsedTime();

    const audio = this.audioEngine.update(elapsedTime);

    if (this.interactionStage === 'stargate') {
      this.gateParallaxCur.x += (this.gateParallaxTarget.x - this.gateParallaxCur.x) * 0.05;
      this.gateParallaxCur.y += (this.gateParallaxTarget.y - this.gateParallaxCur.y) * 0.05;
      this.camera.position.x = this.gateParallaxCur.x * 0.85;
      this.camera.position.y = 5.2 - this.gateParallaxCur.y * 0.52;
      this.controls.target.set(0, 5.2, 22.0);
    }

    if (this.hoveredOrbId !== null && this.interactionStage === 'explore' && !this.isModalOpen) {
      const node = this.memoryOrbs.getNodeById(this.hoveredOrbId);
      const pos = this.memoryOrbs.getOrbScreenPosition(this.hoveredOrbId, this.camera);
      this.callbacks.onMemoryOrbHover(node ? node.item : null, pos);
    }

    if (this.isMountainHovered && this.interactionStage === 'explore' && !this.isModalOpen) {
      this.callbacks.onMountainBeaconHover(this.distantMountain.getScreenPosition(this.camera));
    }

    const anyMorph = Math.max(this.state.giftMorph, this.state.heartMorph);

    this.auroraSky.update(
      elapsedTime,
      audio,
      this.state.reveal,
      anyMorph,
      this.state.windowView,
      this.state.roseIntro
    );
    this.portal.update(elapsedTime, audio);
    this.radialCurtain.update(elapsedTime);
    this.snowEnv.group.visible = this.state.groundAlpha > 0.01;
    this.snowEnv.update(
      elapsedTime,
      audio,
      THREE.MathUtils.smoothstep(this.state.growTime, 0.15, 0.75),
      anyMorph,
      this.state.groundAlpha
    );
    this.giftCluster.update(delta, this.state.growTime, anyMorph);
    this.fairytaleCourier.update(elapsedTime, this.camera, anyMorph);
    this.updateRidge();
    this.distantMountain.update(elapsedTime, this.camera, this.isMountainHovered);
    this.treeSystem.update(
      elapsedTime,
      delta,
      this.camera,
      audio,
      this.state.growTime,
      this.state.giftMorph,
      this.state.heartMorph,
      this.state.lidOpen,
      this.isNorthStarHovered,
      this.isGiftBoxHovered
    );
    this.memoryOrbs.update(
      elapsedTime,
      delta,
      this.camera,
      audio,
      this.state.growTime,
      anyMorph,
      this.hoveredOrbId
    );
    // Sample poses only after all time lines have published their current transforms.
    this.lighting.update(elapsedTime, THREE.MathUtils.smoothstep(this.state.growTime, .15, .75),
      this.state.giftMorph, this.state.heartMorph, delta);
    this.meteorShower.update(delta, this.camera, this.state.growTime > 0.85);

    if (this.interactionStage === 'explore') {
      // Reduce light spread only while wrapping. Restore the normal
      // audio-reactive settings as the heart rises. Leave warp tweens alone.
      const shell = THREE.MathUtils.smoothstep(this.state.giftMorph, .48, .96)
        * (1 - THREE.MathUtils.smoothstep(this.state.heartMorph, .01, .38));
      const strength = .277 + Math.min(.092, audio.bass * .078 + audio.beatPulse * .044);
      this.bloomPass.strength = THREE.MathUtils.lerp(strength, .124, shell);
      this.bloomPass.threshold = .803 + .154 * shell;
    }

    this.controls.update();

    if (Math.abs(this.state.camRoll) > 0.0005) {
      this.camera.rotateZ(this.state.camRoll);
    }

    this.composer.render();
  };

  public dispose(): void {
    window.cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handleGlobalPointerMove);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.canvas.removeEventListener('pointercancel', this.clearParcel);
    this.canvas.removeEventListener('pointerleave', this.clearParcel);
    this.lighting.dispose();
    this.giftCluster.dispose();
    this.controls.dispose();
    this.auroraSky.dispose();
    this.snowEnv.dispose();
    for (const pass of this.composer.passes) pass.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
