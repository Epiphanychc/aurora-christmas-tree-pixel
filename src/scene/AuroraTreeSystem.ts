import * as THREE from 'three';
import { winterSurface } from './SnowEnvironment';
import type { AudioMetrics } from '../audio/AudioEngine';

import { syncWinterGrid, winterGLSL } from './AuroraSky';
import { WinterBlocks, tieWinterBow } from './GiftCluster';

// All three representations use the same local coordinates and heartbeat clock.
// Part 2 is the anchored sash. Only parts 1 and 3 ride on the lid.
const giftMotion = /* glsl */ `
  mat2 rot2D(float a) {
    float c=cos(a), s=sin(a);
    return mat2(c,-s,s,c);
  }
  float heartbeatAt(float t){
    float phase=fract(t*.82);
    float a=(phase-.12)*14., b=(phase-.28)*16.;
    return exp(-a*a)+.64*exp(-b*b);
  }
  float lidBeat(float wave){
    return wave*smoothstep(.70,1.,uGiftMorph)*(1.-smoothstep(0.,.45,uHeartMorph))*(1.-.85*uRibbonUntie);
  }
  vec3 wrapPosition(vec3 p,float part,float thump,float phase){
    // The lid, trim, knot and sash fold must move as one rigid piece.
    bool onLid=abs(part-1.)<.1 || part>2.5;
    float lift=onLid?1.:clamp((p.y-.72)/3.45,0.,1.);
    p.xz*=1.+thump*.045*lift+uGiftHover*.024;
    if (onLid) {
      p.y+=thump*.32-4.35;
      p.xy=rot2D(thump*.060*sin(uTime*2.1))*p.xy;
      p.yz=rot2D(thump*.042)*p.yz;
      p.y+=4.35;
    }
    float ru=smoothstep(0.,1.,uRibbonUntie);
    if (ru>0.) {
      if(part>1.5){
        // The woven mesh dissolves in place. Only free thread particles
        // twist; shearing solid quads here would cut through the lid.
        if(phase<0.)return p;
        float h=clamp((p.y-.7)/4.8,0.,1.);
        p.xz=rot2D(ru*(1.85+h*1.15))*p.xz;
        p.xz*=1.+ru*(.48+h*.55);
        p.y+=ru*(.55+h*1.65)+sin(ru*3.14159+phase)*.25*smoothstep(0.,.14,ru);
      } else if(part>.5){
        p.y+=smoothstep(.4,1.,uRibbonUntie)*.95;
        p.xz*=1.+smoothstep(.4,1.,uRibbonUntie)*.14;
      }
    }
    return p;
  }
`;

function buildKeepsake(): THREE.BufferGeometry {
  const b = new WinterBlocks();
  const gold = '#f1b869',
    light = '#fff1b5',
    shade = '#bb6945';
  const base = 0.72,
    top = 4.17,
    seam = 3.92,
    lid = 4.68;
  b.box(0, (base + top) / 2, 0, 4.5, top - base, 4.5, '#702152');
  b.box(0, base + 0.065, 0, 4.54, 0.13, 4.54, '#441e49');
  b.box(0, base + 0.14, 0, 4.55, 0.04, 4.55, gold);
  b.box(0, top - 0.04, 0, 4.52, 0.08, 4.52, '#ffd9a5');
  b.box(0, (seam + lid - 0.114) / 2, 0, 4.88, lid - seam - 0.114, 4.88, '#b94269', 1);
  b.box(0, seam + 0.055, 0, 4.9, 0.11, 4.9, '#552048', 1);
  b.box(0, seam + 0.106, 0, 4.92, 0.042, 4.92, gold, 1);
  b.box(0, lid - 0.076, 0, 4.91, 0.086, 4.91, '#ed7990', 1);
  b.box(0, lid - 0.02, 0, 4.92, 0.04, 4.92, '#f1c87c', 1);
  for (let k = 0; k < 4; k++) {
    b.frame.makeRotationY((k * Math.PI) / 2);
    // Fold the satin over the rim; the vertical section starts exactly at base.
    for (const [x, w, col, z] of [
      [0, 0.7, shade, 0.014],
      [0, 0.59, gold, 0.026],
      [-0.21, 0.063, light, 0.035],
      [0.21, 0.063, light, 0.035],
      [0.12, 0.035, '#d98b48', 0.035],
    ] as const) {
      b.box(x, (base + top) / 2, 2.25 + z, w, top - base, 0.018, col, 2);
      b.box(x, (seam + lid) / 2, 2.454 + z, w, lid - seam, 0.022, col, 3);
    }
    for (const side of [-1, 1]) {
      b.box(side * 2.195, 2.35, 2.258, 0.055, 3.12, 0.024, '#d9778e');
      b.box(side * 2.38, 4.32, 2.45, 0.072, 0.48, 0.026, gold, 1);
    }
  }
  b.frame.identity();
  // One raised satin run through the centre and two flush end pieces.
  // Highlights are woven in the shader so they never compete for depth.
  const span = 2.5,
    half = 0.35;
  b.box(0, lid + 0.02, 0, 2 * half, 0.052, 2 * span, gold, 3);
  for (const sign of [-1, 1]) {
    b.box((sign * (span + half)) / 2, lid + 0.02, 0, span - half, 0.052, 2 * half, gold, 3);
  }
  tieWinterBow(b, lid + 0.048, 0.207, gold, light, shade);
  return b.geometry();
}

// Sample the actual model in proportion to face area. This keeps the particle
// bow, knot, corner trim and both layers of the sash on their solid counterparts.
function parcelSampler(g: THREE.BufferGeometry) {
  const { position: p, normal: n, aTint: c, aPiece: parts } = g.attributes;
  const index = g.index!;
  const sums: number[] = [];
  const a = new THREE.Vector3(),
    b = a.clone(),
    d = a.clone();
  let total = 0;
  function triangle(i: number) {
    a.fromBufferAttribute(p, index.getX(i));
    b.fromBufferAttribute(p, index.getX(i + 1)).sub(a);
    d.fromBufferAttribute(p, index.getX(i + 2)).sub(a);
  }
  for (let i = 0; i < index.count; i += 3) {
    triangle(i);
    const part = parts.getX(index.getX(i));
    total += b.cross(d).length() * (part === 3 ? 1.5 : 1);
    sums.push(total);
  }
  return (pos: THREE.Vector3, col: THREE.Color) => {
    const x = Math.random() * total;
    let lo = 0,
      hi = sums.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (sums[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    const i = lo * 3,
      v = index.getX(i);
    triangle(i);
    const u = Math.sqrt(Math.random()),
      q = Math.random();
    pos
      .copy(a)
      .addScaledVector(b, u * (1 - q))
      .addScaledVector(d, u * q);
    pos.addScaledVector(a.fromBufferAttribute(n, v), 0.006);
    pos.y = Math.max(0.72, pos.y);
    col.setRGB(c.getX(v), c.getY(v), c.getZ(v));
    return parts.getX(v);
  };
}

// Seamless stitched night forest, hand plotted on a 64 x 48 loom.
// The mask repeats on every face; the side panels share the same winter skyline.
function weave(): THREE.DataTexture {
  const data = new Uint8Array(64 * 48 * 4);
  const dot = (x: number, y: number, k: number) => {
    if (y >= 0 && y < 48) data[4 * (y * 64 + ((x + 64) % 64))] = k;
  };
  for (let x = 0; x < 64; x++) {
    const ridge = Math.round(5 + 1.35 * Math.cos(x * 0.37));
    for (let y = 0; y < 48; y++) {
      let k = y < ridge ? 50 : 0;
      if (y === ridge || y === 3 || y === 40) k = 130;
      if (y === 2 || y === 41) k = x % 3 === 1 ? 254 : 0;
      if (y > 16 && (x * 73 + y * 57 + x * y) % 79 === 3) k = 160;
      dot(x, y, k);
    }
  }
  for (const [x, h] of [
    [3, 10],
    [9, 14],
    [18, 11],
    [24, 15],
    [40, 12],
    [46, 10],
    [54, 16],
    [61, 11],
  ]) {
    for (let dy = 0; dy < h; dy++) {
      const half = Math.floor(dy * 0.34) - (dy % 5 === 0 && dy > 0 ? 1 : 0);
      for (let j = -half; j <= half; j++) dot(x + j, 5 + h - dy, Math.abs(j) === half ? 146 : 76);
    }
    dot(x, 6 + h, 245);
  }
  for (const x of [8, 16, 24, 40, 48, 56]) {
    const y = x % 16 === 0 ? 30 : 24;
    for (let i = -4; i <= 4; i++) {
      dot(x + i, y, 248);
      dot(x, y + i, 248);
      if (Math.abs(i) <= 2) {
        dot(x + i, y + i, 204);
        dot(x + i, y - i, 204);
      }
    }
    for (const a of [-1, 1])
      for (const j of [-1, 1]) {
        dot(x + 3 * a, y + j, 208);
        dot(x + j, y + 3 * a, 208);
      }
  }
  const tex = new THREE.DataTexture(data, 64, 48);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

const parcelVertex = /* glsl */ `
  ${winterSurface.vertex}
  attribute float aPiece;
  attribute vec3 aTint;
  uniform float uTime,uGiftMorph,uHeartMorph,uRibbonUntie,uGiftHover;
  varying vec3 vFace,vTint,vLocal;
  varying float vPart,vLight,vBeat;
  ${giftMotion}
  void main(){
    vLocal=position;
    vFace=abs(normal);
    vTint=aTint;
    vPart=aPiece;
    vBeat=lidBeat(heartbeatAt(uTime));
    vec3 p=wrapPosition(position,aPiece,vBeat,-1.);
    vec3 n=normal;
    if(abs(aPiece-1.)<.1||aPiece>2.5){
      n.xy=rot2D(vBeat*.060*sin(uTime*2.1))*n.xy;
      n.yz=rot2D(vBeat*.042)*n.yz;
    }
    placeLight(p,n);
    vLight=dot(normalMatrix*n,vec3(-.61,.69,.39));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`;
const parcelFragment = /* glsl */ `
  ${winterSurface.fragment}
  uniform float uGiftMorph,uHeartMorph,uRibbonUntie,uGiftHover;
  uniform sampler2D uWeave;
  varying vec3 vFace,vTint,vLocal;
  varying float vPart,vLight,vBeat;
  ${winterGLSL.palette}
  ${winterGLSL.bayer}
  void main(){
    float d=bayer4(floor(gl_FragCoord.xy*.5));
    float cover=smoothstep(.67,.96,uGiftMorph)*(1.-smoothstep(.01,.38,uHeartMorph));
    if(vPart>1.5)cover*=1.-smoothstep(.02,.40,uRibbonUntie);
    if(cover<d+.5)discard;
    vec3 c=vTint;
    float x=vFace.x>.5?vLocal.z:vLocal.x;
    float y=vLocal.y;
    if(vFace.y<.5 && vPart<.5 && abs(x)<2.25 && y>.9 && y<3.92){
      float k=texture2D(uWeave,vec2(x/4.5+.5,(y-.72)/3.45)).r;
      c=mix(c,vec3(.87,.28,.46),.50*polarBands((y-.72)/3.45,7.,d,.85));
      c=mix(c,mix(ROSE,GOLD,k),.83*k);
    }
    if(vFace.y<.5 && abs(vPart-1.)<.1 && y>4.07 && y<4.55){
      vec2 p=abs(floor(vec2(fract((x+.24)/.48)*7.,(y-4.07)*14.))-3.);
      if(p.x+p.y==2.)c=mix(c,GOLD,.85);
    }
    if(vPart>2.5 && vFace.y>.5 && abs(y-4.726)<.002){
      float across=min(abs(vLocal.x),abs(vLocal.z));
      c=mix(vec3(.86,.49,.185),vec3(.99,.782,.435),1.-smoothstep(.19,.30,across));
      c+=vec3(.07,.078,.068)*(1.-smoothstep(.018,.041,abs(across-.21)));
    }
    float light=.62+.15*step(-.41,vLight)+.18*step(.07,vLight)+.13*step(.54,vLight);
    float seam=smoothstep(3.55,4.10,y)*(1.-smoothstep(4.1,4.38,y));
    c*=light*(1.+uGiftHover*.11);
    c+=vec3(.34,.149,.069)*vBeat*seam;
    c=frostLight(c,.83);
    // Limit the sheen of the facing foil, without flattening the paper.
    float top=smoothstep(4.56,4.68,y);
    float luma=dot(c,vec3(.2126,.7152,.0722));
    c*=mix(1.,min(1.,.735/max(.001,luma)),top);
    gl_FragColor=vec4(c,1.);
  }
`;

const treeParticleVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uGrowTime;     // 0..1 across calm upward tree illumination
  uniform float uGiftMorph;    // 0 -> 1 Tree weaves into Giant Couture Christmas Gift Box
  uniform float uHeartMorph;   // 0 -> 1 Untied Gift Box releases leaping 3D Pulsating Aurora Heart
  uniform float uRibbonUntie;  // 0 -> 1 Champagne-gold ribbons & bow loosen and uncoil outward!
  uniform float uGiftHover;    // 0 -> 1 gentle warm shimmer when hovering the Giant Gift Box
  uniform float uMorphDir;     // 1.0 forward, -1.0 returning to Tree
  uniform float uBass;
  uniform float uMid;
  uniform float uTreble;
  uniform float uBeatPulse;
  uniform float uPixelRatio;

  attribute vec3 aTreePos;
  attribute vec3 aGiftPos;
  attribute vec3 aHeartPos;
  attribute vec3 aHeartNormal;
  attribute vec3 aTreeColor;
  attribute vec3 aGiftColor;
  attribute vec3 aHeartColor;
  attribute float aSize;
  attribute float aPhase;
  attribute float aTierNorm;      // 0 bottom -> 1 crown
  attribute float aBranchOut;     // 0 trunk -> 1 outer branch tip
  attribute float aGiftPart;      // 0 wall, 1 lid, 2 foot sash, 3 upper ribbon and bow
  attribute float aKind;          // 0 spruce needle, 1 champagne garland, 2 aurora wisp, 3 inner ember

  varying vec3 vColor;
  varying float vAlpha;
  varying float vSpan;
  uniform vec2 uGrid;
  ${winterGLSL.grid}
  ${giftMotion}

  void main() {
    float isGarland = step(0.5, aKind) * step(aKind, 1.5);
    float isWisp    = step(1.5, aKind) * step(aKind, 2.5);
    float isLid     = step(0.5, aGiftPart) * step(aGiftPart, 1.5);
    float isRibbon  = step(1.5, aGiftPart);

    // Shared exact lub-dub heartbeat clock (drives BOTH the trapped heart thumping inside the gift box AND the freed beating heart!)
    float beatWave=heartbeatAt(uTime);

    // =========================================================================
    // 1. SERENE IN-PLACE RISING LIGHT ILLUMINATION (Tree Mode)
    // =========================================================================
    float riseFront = smoothstep(0.02, 0.68, uGrowTime);
    float tierLight = smoothstep(aTierNorm * 0.76, aTierNorm * 0.76 + 0.24, riseFront);
    float calmEase = tierLight * tierLight * (3.0 - 2.0 * tierLight);

    vec3 grownTreePos = aTreePos;
    grownTreePos.xz *= mix(0.88, 1.0, calmEase);
    grownTreePos.y -= (1.0 - calmEase) * 0.18;

    float growthAlpha = calmEase;
    float bloomFlash = sin(calmEase * 3.14159265) * 0.35;

    if (isGarland > 0.5) {
      float cascadeFront = smoothstep(0.62, 0.96, uGrowTime);
      float invTier = 1.0 - aTierNorm;
      float gLocal = smoothstep(invTier * 0.74, invTier * 0.74 + 0.26, cascadeFront);
      growthAlpha = gLocal;
      bloomFlash = sin(gLocal * 3.14159265) * 0.45;
    }

    float treeBreath = 1.0 + uBass * 0.032 + 0.008 * sin(uTime * 1.5 + aTreePos.y * 0.6);
    grownTreePos.xz *= treeBreath;
    if (isWisp > 0.5) {
      float flowAngle = uTime * 0.20 + aPhase * 0.25;
      grownTreePos.xz = rot2D(flowAngle) * grownTreePos.xz;
      grownTreePos.y += sin(uTime * 1.3 + aPhase) * 0.12;
    } else {
      grownTreePos.x += sin(uTime * 0.75 + aPhase) * 0.016;
      grownTreePos.z += cos(uTime * 0.72 + aPhase) * 0.016;
    }

    // =========================================================================
    // 2. MONUMENTAL 3D GIANT GIFT BOX — WITH LIVING HEARTBEAT THUMPING THE LID FROM INSIDE!
    // =========================================================================
    float thump=lidBeat(beatWave);
    vec3 animatedGiftPos=wrapPosition(aGiftPos,aGiftPart,thump,aPhase);
    float ru=smoothstep(0.,1.,uRibbonUntie);
    float ribbonFade=1.-isRibbon*smoothstep(.55,1.,ru)*.45-isLid*smoothstep(.60,1.,ru)*.30;

    // =========================================================================
    // 3. SCULPTED 3D PULSATING AURORA HEART (Leaps buoyantly out of the untied gift box!)
    // =========================================================================
    vec3 heartCenter = vec3(0.0, 5.20, 0.0);
    vec3 heartOffset = aHeartPos - heartCenter;
    float heartbeat = 1.0 + beatWave * 0.072 + uBass * 0.062 + uBeatPulse * 0.038;
    vec3 animatedHeartPos = heartCenter + heartOffset * heartbeat;
    animatedHeartPos.y += sin(uTime * 1.0) * 0.08;

    // =========================================================================
    // 4. Per-particle delays for the three morph stages.
    // =========================================================================
    // Distinct part-based timing: ribbons lead first into golden satin streams, walls weave cleanly, lid crowns!
    float giftPartDelay = (isRibbon > 0.5) ? 0.0 : ((isLid > 0.5) ? 0.14 : (aTierNorm * 0.20));
    float giftWaveDelay = (uMorphDir > 0.0) ? (giftPartDelay + fract(aPhase * 0.37) * 0.05) : ((1.0 - aTierNorm) * 0.20);
    float localGift = clamp(uGiftMorph * 1.28 - giftWaveDelay, 0.0, 1.0);
    float gEase = localGift * localGift * (3.0 - 2.0 * localGift);

    // Heart leap timing: inner box core leaps upward first, then ribbons/walls swirl smoothly to complete the heart!
    float heartDelay = (uMorphDir > 0.0)
      ? ((isRibbon > 0.5 ? 0.16 : aTierNorm * 0.18) + fract(aPhase * 0.41) * 0.06)
      : ((1.0 - aTierNorm) * 0.22 + fract(aPhase * 0.41) * 0.06);
    float localHeart = clamp(uHeartMorph * 1.28 - heartDelay, 0.0, 1.0);
    float hEase = localHeart * localHeart * (3.0 - 2.0 * localHeart);

    vec3 basePos = mix(grownTreePos, animatedGiftPos, gEase);
    vec3 pos = mix(basePos, animatedHeartPos, hEase);

    // 4a. Silky layered ribbon-weave swirl during Tree -> Gift Box (with slight vertical grace)
    float midGift = sin(gEase * 3.14159265);
    if (midGift > 0.002 && uHeartMorph < 0.01) {
      vec3 pivot = vec3(0.0, 4.2, 0.0);
      vec3 rel = pos - pivot;
      float swirlDir = (isRibbon > 0.5) ? -1.15 : 0.72;
      rel.xz = rot2D(midGift * swirlDir * uMorphDir) * rel.xz;
      rel.y += midGift * (isRibbon > 0.5 ? 0.55 : 0.18);
      pos = pivot + rel;
    }

    // 4b. Preserve the original leap height and reversal.
    float midHeart = sin(hEase * 3.14159265);
    if (midHeart > 0.002) {
      vec3 pivot = vec3(0.0, 4.6, 0.0);
      vec3 rel = pos - pivot;
      if (uMorphDir > 0.0) {
        // Joyful buoyant upward spring leap out of the opened gift box!
        rel.y += midHeart * 1.65;
        rel.xz = rot2D(midHeart * 0.65) * rel.xz;
        // Subtle joyful pulse expansion at apex of the leap
        rel *= (1.0 + midHeart * 0.08);
      } else {
        // Serene laminar swirl returning to the Christmas Tree
        rel.xz = rot2D(-midHeart * 0.80) * rel.xz;
      }
      pos = pivot + rel;
    }

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    // One cell is two scene samples on both axes, even on a Retina display.
    float midAny=max(midGift,midHeart);
    float wrap=gEase*(1.-hEase);
    float dist=max(1.5,-mvPos.z);
    float twinkleSpeed=mix(2.,4.,isGarland)+fract(aPhase)*2.2;
    float twinkle=.5+.5*sin(uTime*twinkleSpeed+aPhase*6.283);
    float flash=step(.94,twinkle)*step(.67,fract(aPhase*5.91));
    float jewel=isGarland*step(1.54,aSize);
    float star=max(jewel*step(.77,twinkle),flash);
    float nearBoost=clamp(uPixelRatio*15./dist,.62,2.1);
    float span=1.+step(1.43,aSize*nearBoost)*step(.58,twinkle);
    span=mix(span,3.+2.*step(1.7,nearBoost),star);
    if(wrap>.5)span=1.+2.*flash;
    if(midAny>.3)span=1.+2.*flash;
    vSpan=span;
    gl_Position=alignPolarPoint(gl_Position,uGrid,span);
    gl_PointSize=span*2.;

    vec3 vn=normalMatrix*aHeartNormal;
    vec3 eye=-mvPos.xyz;
    float facing=abs(dot(vn,eye))*inversesqrt(max(dot(vn,vn)*dot(eye,eye),.00001));
    float rim=1.-clamp(facing,0.,1.);
    float fade=.42+.58*twinkle;
    float outer=.38+.62*aBranchOut;
    float tiers=1.-.56*smoothstep(.54,1.,aTierNorm);
    float needle=(.17+.27*aBranchOut)*outer*tiers;
    float treeAlpha=aKind<.5?needle:(aKind<1.5?(.33+.23*jewel)*tiers:(aKind<2.5?.092:.04));
    treeAlpha+=flash*.26;
    treeAlpha*=mix(1.,.87,smoothstep(.39,1.,aTierNorm));
    treeAlpha*=mix(1.,.95,smoothstep(.73,1.,aTierNorm))*(1.-.54*step(1.5,span)*isGarland);
    treeAlpha*=1.-.42*step(1.5,span)*(1.-isGarland);
    treeAlpha*=1.+.34*isGarland;
    vec3 treeCol=aTreeColor*(1.04+uMid*.24+bloomFlash*.38);
    treeCol=mix(treeCol,vec3(1.,.90,.62),.35*jewel);
    treeCol*=mix(vec3(.78,1.,.93),vec3(1.,.75,.90),aTierNorm);
    treeCol*=1.+uTreble*.26*isGarland;
    float seam=smoothstep(3.30,4.2,aGiftPos.y)*(1.-smoothstep(4.2,4.9,aGiftPos.y));
    float loose=smoothstep(0.,.40,uRibbonUntie);
    vec3 giftCol=mix(aGiftColor,vec3(1.,.89,.70),flash*.84+thump*seam*.13);
    giftCol*=1.+uMid*.20+uGiftHover*.22;
    float giftAlpha=(.105+flash*.62+thump*seam*.21)*ribbonFade;
    giftAlpha+=isRibbon*loose*.12;
    // Leave the embroidery and side glints intact. Foil seen edge-on
    // packs many additive flecks into one pixel, so attenuate this layer.
    float crown=smoothstep(4.53,4.67,aGiftPos.y);
    float flatFoil=1.-smoothstep(4.75,4.92,aGiftPos.y);
    giftAlpha*=1.-crown*(.58+.235*flatFoil);
    giftAlpha*=1.-.26*smoothstep(3.68,4.02,aGiftPos.y)*(1.-crown);
    giftAlpha*=1.-.35*loose*isRibbon;
    giftCol*=mix(vec3(1.),vec3(1.,.94,.75),crown);
    vec3 heartCol=aHeartColor*vec3(1.,.79,.94)*(1.+uMid*.18+beatWave*.20);
    heartCol=mix(heartCol,vec3(.97,.83,.97),rim*.22);
    float heartAlpha=.13+.13*rim+.34*flash;
    float alpha=mix(mix(treeAlpha,giftAlpha,gEase),heartAlpha,hEase);
    vColor=mix(mix(treeCol,giftCol,gEase),heartCol,hEase);
    float density=clamp(uGrid.y/360.,.54,1.32);
    vAlpha=clamp(growthAlpha*alpha*fade*(1.-.33*midAny)*density,0.,1.);
  }
`;

const treeParticleFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha,vSpan;
  void main(){
    vec2 arm=abs(floor(gl_PointCoord*vSpan)-floor(vSpan*.5));
    float intensity=1.;
    if(vSpan>=3.){
      if(min(arm.x,arm.y)>.5)discard;
      intensity=max(.21,1.-.51*max(arm.x,arm.y));
    }
    gl_FragColor=vec4(vColor,vAlpha*intensity);
  }
`;

const floorRippleVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main(){
    vUv=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`;
const floorRippleFragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime,uHeartAlpha,uBass;
  ${winterGLSL.palette}
  ${winterGLSL.bayer}
  void main(){
    vec2 delta=1.-mod(gl_FragCoord.xy,2.);
    vec2 p=2.*(vUv+dFdx(vUv)*delta.x+dFdy(vUv)*delta.y)-1.;
    float r=length(p);
    
    // Use the unsnapped gradient for a one-cell arc at oblique camera angles.
    vec2 dir=p/max(r,.0001);
    float cell=max(.001,4.*length(vec2(dot(dir,dFdx(vUv)),dot(dir,dFdy(vUv)))));
    if(r>1.)discard;
    float phase=fract(uTime*.82);
    float a=fract(phase-.12), b=fract(phase-.28);
    float ang=r>.0001?atan(p.y,p.x):0.;
    float wave=.012*sin(ang*3.+uTime*1.3)+.008*cos(ang*5.-uTime);
    float r0=.04+pow(max(a,.0001),.78)*.52+wave*a;
    float r1=.54+a*.41+wave*1.2;
    float r2=.03+pow(max(b,.0001),.80)*.42-wave*.7*b;
    float first=step(abs(r-r0),cell*.56)*smoothstep(0.,.08,a)*(1.-smoothstep(.55,1.,a));
    float last=step(abs(r-r1),cell*.49)*(1.-smoothstep(.05,.98,a));
    float echo=step(abs(r-r2),cell*.46)*smoothstep(0.,.08,b)*(1.-smoothstep(.45,.95,b));
    float d=bayer4(floor(gl_FragCoord.xy*.5));
    float light=polarBands(.63+.37*sin(ang*2.-uTime*.9+r*5.),6.,d,.88);
    float dots=step(.70,fract(ang*12.732395+uTime*.38));
    float reflection=polarBands(1.-smoothstep(.0,.36,r),8.,d,.9)*(.072+.06*uBass);
    float alpha=(first*.67+echo*.37)*light+last*(.14+.24*dots)+reflection;
    vec3 color=mix(ROSE,LILAC,smoothstep(.12,.57,r));
    color=mix(color,JADE,smoothstep(.54,.92,r));
    color=mix(color,GOLD,.34*dots*first);
    gl_FragColor=vec4(color,min(.79,alpha)*uHeartAlpha*(1.-smoothstep(.77,1.,r)));
  }
`;

// The sculpture rotates freely. Axial arms keep the star legible edge-on.
function createBethlehemStarGeometry(): THREE.BufferGeometry {
  const b = new WinterBlocks();
  for (let i = -8; i <= 10; i++) {
    const a = Math.abs(i),
      width = a === 0 ? 15 : a === 1 ? 7 : a === 2 ? 5 : a <= 4 ? 3 : 1;
    const gold = a < 2 ? '#fff8c7' : a < 5 ? '#ffda76' : '#f6a84f';
    b.box(0, i * 0.052, 0, width * 0.052, 0.052, 0.054, gold);
    if (width > 1) b.box(0, i * 0.052, 0, 0.051, 0.052, width * 0.052, gold);
  }
  for (const x of [-1, 1])
    for (const y of [-1, 1])
      for (let i = 2; i <= 4; i++) {
        b.box(i * x * 0.05, i * y * 0.05, 0, 0.055, 0.055, 0.055, '#ffe7a7');
        b.box(0, i * y * 0.05, i * x * 0.05, 0.055, 0.055, 0.055, '#ffe7a7');
      }
  return b.geometry();
}
const starSculptureVertexShader = /* glsl */ `
  attribute vec3 aTint;
  varying vec3 vColor;
  void main(){
    float light=dot(normalMatrix*normal,vec3(-.52,.6,.60));
    vColor=aTint*(.78+step(.04,light)*.18+step(.54,light)*.21);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`;
const starSculptureFragmentShader = /* glsl */ `
  varying vec3 vColor;
  uniform float uTime,uOpacity,uHover;
  void main(){
    gl_FragColor=vec4(vColor*(1.+.08*sin(uTime*2.8)+uHover*.22),uOpacity);
  }
`;
const anamorphicFlareVertexShader = floorRippleVertexShader;
const anamorphicFlareFragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime,uOpacity,uTreble,uHover;
  void main(){
    vec2 delta=1.-mod(gl_FragCoord.xy,2.);
    vec2 p=abs(floor(((vUv+dFdx(vUv)*delta.x+dFdy(vUv)*delta.y)-.5)*vec2(66.,37.)+.5));
    float arm=max(p.x,p.y),axis=min(p.x,p.y);
    float s=1.+uHover*.25+.08*sin(uTime*3.2);
    float strength=axis<.5?max(0.,1.-arm/(18.*s)):0.;
    if(axis==5. && arm==5.)strength=.70;
    if(axis==0. && (arm==13.||arm==16.))strength=.46;
    if(strength<=.01)discard;
    gl_FragColor=vec4(mix(vec3(1.,.85,.54),vec3(.56,.95,1.),step(10.,arm)),strength*uOpacity*(.64+uTreble*.16));
  }
`;
const cometTrailVertexShader = /* glsl */ `
  attribute float aTrailFrac,aSize;
  uniform float uPixelRatio;
  uniform vec2 uGrid;
  varying float vFrac,vSpan;
  ${winterGLSL.grid}
  void main(){
    vFrac=aTrailFrac;
    vec4 mv=modelViewMatrix*vec4(position,1.);
    vSpan=aTrailFrac>.97?5.:1.+step(2.,aSize*uPixelRatio*15./max(1.,-mv.z));
    gl_Position=alignPolarPoint(projectionMatrix*mv,uGrid,vSpan);
    gl_PointSize=2.*vSpan;
  }
`;
const cometTrailFragmentShader = /* glsl */ `
  uniform vec3 uHeadColor,uTailColor;
  uniform float uOpacity;
  varying float vFrac,vSpan;
  void main(){
    vec2 a=abs(floor(gl_PointCoord*vSpan)-floor(vSpan*.5));
    if(vSpan>2. && min(a.x,a.y)>.5)discard;
    gl_FragColor=vec4(mix(uTailColor,uHeadColor,vFrac),vFrac*uOpacity*.41);
  }
`;

function sample3DHeartPointAndNormal(outPos: THREE.Vector3, outNormal: THREE.Vector3): number {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);

  const dx = Math.sin(phi) * Math.cos(theta);
  const dy = Math.cos(phi);
  const dz = Math.sin(phi) * Math.sin(theta);

  let lo = 0.0;
  let hi = 1.65;
  for (let iter = 0; iter < 9; iter++) {
    const mid = 0.5 * (lo + hi);
    const x = dx * mid;
    const y = dy * mid;
    const z = dz * mid;
    const a = x * x + 2.25 * z * z + y * y - 1.0;
    const y3 = y * y * y;
    const f = a * a * a - x * x * y3 - 0.1125 * z * z * y3;
    if (f < 0) lo = mid;
    else hi = mid;
  }

  const rSurf = 0.5 * (lo + hi);
  const sx = dx * rSurf;
  const sy = dy * rSurf;
  const sz = dz * rSurf;

  const a = sx * sx + 2.25 * sz * sz + sy * sy - 1.0;
  const a2 = a * a;
  const sy2 = sy * sy;
  const sy3 = sy2 * sy;
  const gx = 6.0 * a2 * sx - 2.0 * sx * sy3;
  const gy = 6.0 * a2 * sy - 3.0 * sx * sx * sy2 - 0.3375 * sz * sz * sy2;
  const gz = 13.5 * a2 * sz - 0.225 * sz * sy3;

  outNormal.set(gx, gy, gz);
  if (outNormal.lengthSq() < 1e-6) outNormal.set(dx, dy, dz);
  else outNormal.normalize();

  const isShell = Math.random() < 0.82 ? 1.0 : 0.0;
  const shellFactor = isShell > 0.5 ? 0.975 + Math.random() * 0.045 : 0.48 + Math.random() * 0.48;
  const scale = 3.3;
  outPos.set(sx * shellFactor * scale, sy * shellFactor * scale + 5.15, sz * shellFactor * scale);
  return isShell;
}

interface GrowthComet {
  points: THREE.Points;
  material: THREE.ShaderMaterial;
  angleOffset: number;
}

export class AuroraTreeSystem {
  public readonly group = new THREE.Group();
  public readonly northStarHitTarget: THREE.Mesh;
  public readonly giftBoxHitTarget: THREE.Mesh;
  public readonly heartHitTarget: THREE.Mesh;
  public readonly seedHitTarget: THREE.Mesh;

  private readonly grid = new THREE.Vector2(1, 1);
  private readonly parcel: THREE.Mesh;
  private readonly particleMaterial: THREE.ShaderMaterial;
  private readonly floorRippleMesh: THREE.Mesh;
  private readonly floorRippleMat: THREE.ShaderMaterial;
  private readonly starGroup = new THREE.Group();
  private readonly starSculptureMat: THREE.ShaderMaterial;
  private readonly starFlareMaterial: THREE.ShaderMaterial;
  private readonly starSculptureMesh: THREE.Mesh;
  private readonly seedGroup = new THREE.Group();
  private readonly growthComets: GrowthComet[] = [];

  constructor(pixelRatio: number) {
    const parcelGeometry = buildKeepsake();
    const sampleGiantGiftBoxPoint = parcelSampler(parcelGeometry);
    const count = 38000;
    const positions = new Float32Array(count * 3);
    const treePos = new Float32Array(count * 3);
    const giftPos = new Float32Array(count * 3);
    const heartPos = new Float32Array(count * 3);
    const heartNormals = new Float32Array(count * 3);
    const treeColors = new Float32Array(count * 3);
    const giftColors = new Float32Array(count * 3);
    const heartColors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const tierNorms = new Float32Array(count);
    const branchOuts = new Float32Array(count);
    const giftParts = new Float32Array(count);
    const kinds = new Float32Array(count);

    const cDeepPine = new THREE.Color('#136f7e');
    const cCyan = new THREE.Color('#5eead4');
    const cIceBlue = new THREE.Color('#66b5ff');
    const cLavender = new THREE.Color('#c084fc');
    const cRose = new THREE.Color('#f472b6');
    const cBlush = new THREE.Color('#fde2f3');
    const cChampagne = new THREE.Color('#ffe9b5');
    const cAmberGold = new THREE.Color('#fac475');
    const cDeepRuby = new THREE.Color('#c84498');

    // The existing compositor expects display-referred colours. Retain rich shadows.
    for (const c of [
      cDeepPine,
      cCyan,
      cIceBlue,
      cLavender,
      cRose,
      cBlush,
      cChampagne,
      cAmberGold,
      cDeepRuby,
    ]) {
      c.lerp(c.clone().convertLinearToSRGB(), 0.38);
    }
    const tempColor = new THREE.Color();
    const tempGift = new THREE.Vector3();
    const tempGiftColor = new THREE.Color();
    const tempHeart = new THREE.Vector3();
    const tempHeartNorm = new THREE.Vector3();

    const treeHeight = 9.05;
    const baseRadius = 3.45;
    const numTiers = 12;

    interface BranchSpec {
      tierY: number;
      tierNorm: number;
      angle: number;
      length: number;
      droop: number;
    }
    const branches: BranchSpec[] = [];
    for (let t = 0; t < numTiers; t++) {
      const tierNorm = t / (numTiers - 1);
      const tierY = 0.65 + tierNorm * (treeHeight - 0.55);
      const branchesInTier = Math.max(5, Math.round(17 - tierNorm * 11));
      const baseTierLen = baseRadius * Math.pow(1.0 - tierNorm * 0.91, 0.94);

      for (let b = 0; b < branchesInTier; b++) {
        const angle = (b / branchesInTier) * Math.PI * 2 + t * 0.78 + (Math.random() - 0.5) * 0.24;
        const len = baseTierLen * (0.86 + Math.random() * 0.28);
        const droop = (0.34 + Math.random() * 0.18) * (1.0 - tierNorm * 0.55);
        branches.push({ tierY, tierNorm, angle, length: len, droop });
      }
    }

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const randKind = Math.random();

      let hNorm = 0;
      let branchOut = 0.5;
      let tx = 0;
      let ty = 0;
      let tz = 0;
      let kind = 0;

      if (randKind < 0.65) {
        kind = 0;
        const bIdx = Math.floor(Math.pow(Math.random(), 0.85) * branches.length);
        const br = branches[Math.min(branches.length - 1, bIdx)];

        const u = Math.pow(Math.random(), 0.72);
        branchOut = u;
        const r = br.length * u;

        const droopY = -br.droop * (u * u) + 0.14 * Math.pow(u, 4.0);
        const spreadWidth = (0.44 * (1.0 - u * 0.49) + 0.06) * (1.0 - br.tierNorm * 0.45);
        const spreadAngle = br.angle + Math.PI * 0.5;
        const sideOffset = (Math.random() - 0.5) * 2.0 * spreadWidth;
        const vertOffset = (Math.random() - 0.42) * 0.28 * (1.0 - u * 0.5);

        tx = Math.cos(br.angle) * r + Math.cos(spreadAngle) * sideOffset;
        tz = Math.sin(br.angle) * r + Math.sin(spreadAngle) * sideOffset;
        // Each bough slopes into the next tier. Fold trailing sprays down
        // at its tips while leaving both courier strands completely untouched.
        const fringe = Math.max(0, sideOffset / spreadWidth + 0.35);
        const tips = THREE.MathUtils.smoothstep(u, 0.35, 0.97);
        const drape = (0.5 + 0.23 * tips) * Math.min(1, fringe) * (0.78 + 0.22 * br.tierNorm);
        ty = br.tierY + droopY + vertOffset - drape + 0.2 * (1 - u);

        hNorm = THREE.MathUtils.clamp((ty - 0.4) / treeHeight, 0, 1);
        sizes[i] = 0.65 + Math.random() * 0.95;

        const colorPos = THREE.MathUtils.clamp(hNorm + (Math.random() - 0.5) * 0.15, 0, 1);
        if (colorPos < 0.36) {
          tempColor.copy(cCyan).lerp(cIceBlue, colorPos / 0.36);
        } else if (colorPos < 0.7) {
          tempColor.copy(cIceBlue).lerp(cLavender, (colorPos - 0.36) / 0.34);
        } else {
          tempColor.copy(cLavender).lerp(cRose, (colorPos - 0.7) / 0.3);
        }
        tempColor.lerp(cDeepPine, (1.0 - u) * 0.34);
        if (u > 0.84 && Math.random() < 0.22) {
          tempColor.lerp(cBlush, 0.38);
        }
      } else if (randKind < 0.8) {
        kind = 1;
        const garlandStrand = Math.floor(Math.random() * 2);
        const t = Math.pow(Math.random(), 0.78);
        const turns = 5.5;
        const angle = t * Math.PI * 2 * turns + garlandStrand * Math.PI;
        const envR = baseRadius * Math.pow(1.0 - t * 0.94, 0.92) + 0.08;

        const sagWave = Math.abs(Math.sin(angle * 3.5));
        const sag = -0.22 * (1.0 - sagWave) * (1.0 - t * 0.65);

        const jitter = (Math.random() - 0.5) * 0.09;
        tx = Math.cos(angle) * (envR + jitter);
        tz = Math.sin(angle) * (envR + jitter);
        ty = 0.62 + t * (treeHeight - 0.55) + sag + (Math.random() - 0.5) * 0.06;

        hNorm = THREE.MathUtils.clamp((ty - 0.4) / treeHeight, 0, 1);
        branchOut = 1.0;
        const isBulb = Math.random() < 0.22;
        sizes[i] = isBulb ? 1.55 + Math.random() * 0.95 : 0.55 + Math.random() * 0.65;
        tempColor.copy(isBulb ? cChampagne : cAmberGold);
      } else if (randKind < 0.91) {
        kind = 2;
        const stream = Math.random() < 0.5 ? 0 : Math.PI;
        const t = Math.random();
        const angle = t * Math.PI * 2 * 3.2 + stream + (Math.random() - 0.5) * 0.38;
        const envR = baseRadius * Math.pow(1.0 - t * 0.9, 0.92) + 0.32 + Math.random() * 0.48;

        tx = Math.cos(angle) * envR;
        tz = Math.sin(angle) * envR;
        ty = 0.45 + t * (treeHeight + 0.15) + (Math.random() - 0.5) * 0.25;

        hNorm = THREE.MathUtils.clamp(t, 0, 1);
        branchOut = 0.95;
        sizes[i] = 0.48 + Math.random() * 0.95;

        if (t < 0.45) {
          tempColor.copy(cCyan).lerp(cLavender, t / 0.45);
        } else {
          tempColor.copy(cLavender).lerp(cRose, (t - 0.45) / 0.55);
        }
      } else {
        kind = 3;
        const t = Math.random();
        const maxR = baseRadius * (1.0 - t) * 0.38;
        const r = maxR * Math.sqrt(Math.random());
        const angle = Math.random() * Math.PI * 2;

        tx = Math.cos(angle) * r;
        tz = Math.sin(angle) * r;
        ty = 0.3 + t * (treeHeight - 0.4);
        hNorm = t;
        branchOut = 0.25;
        sizes[i] = 0.7 + Math.random() * 0.9;
        tempColor.copy(cDeepPine).lerp(cAmberGold, Math.random() * 0.35);
      }

      positions[i3] = tx;
      positions[i3 + 1] = ty;
      positions[i3 + 2] = tz;

      treePos[i3] = tx;
      treePos[i3 + 1] = ty;
      treePos[i3 + 2] = tz;

      treeColors[i3] = tempColor.r;
      treeColors[i3 + 1] = tempColor.g;
      treeColors[i3 + 2] = tempColor.b;

      // Sample one destination on the same mesh used for opaque coverage.
      const giftPart = sampleGiantGiftBoxPoint(tempGift, tempGiftColor);
      giftPos[i3] = tempGift.x;
      giftPos[i3 + 1] = tempGift.y;
      giftPos[i3 + 2] = tempGift.z;
      giftColors[i3] = tempGiftColor.r;
      giftColors[i3 + 1] = tempGiftColor.g;
      giftColors[i3 + 2] = tempGiftColor.b;
      giftParts[i] = giftPart;

      sample3DHeartPointAndNormal(tempHeart, tempHeartNorm);
      heartPos[i3] = tempHeart.x;
      heartPos[i3 + 1] = tempHeart.y;
      heartPos[i3 + 2] = tempHeart.z;

      heartNormals[i3] = tempHeartNorm.x;
      heartNormals[i3 + 1] = tempHeartNorm.y;
      heartNormals[i3 + 2] = tempHeartNorm.z;

      const heartH = THREE.MathUtils.clamp((tempHeart.y - 1.8) / 6.8, 0, 1);
      if (kind === 1 && sizes[i] > 1.45) {
        tempColor.copy(cChampagne);
      } else if (Math.random() < 0.15) {
        tempColor.copy(cCyan).lerp(cLavender, 0.3);
      } else if (heartH < 0.38) {
        tempColor.copy(cDeepRuby).lerp(cRose, heartH / 0.38);
      } else if (heartH < 0.72) {
        tempColor.copy(cRose).lerp(cLavender, (heartH - 0.38) / 0.34);
      } else {
        tempColor.copy(cLavender).lerp(cRose, (heartH - 0.72) / 0.28);
      }

      heartColors[i3] = tempColor.r;
      heartColors[i3 + 1] = tempColor.g;
      heartColors[i3 + 2] = tempColor.b;

      phases[i] = Math.random() * 6.283;
      tierNorms[i] = hNorm;
      branchOuts[i] = branchOut;
      kinds[i] = kind;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aTreePos', new THREE.BufferAttribute(treePos, 3));
    geometry.setAttribute('aGiftPos', new THREE.BufferAttribute(giftPos, 3));
    geometry.setAttribute('aHeartPos', new THREE.BufferAttribute(heartPos, 3));
    geometry.setAttribute('aHeartNormal', new THREE.BufferAttribute(heartNormals, 3));
    geometry.setAttribute('aTreeColor', new THREE.BufferAttribute(treeColors, 3));
    geometry.setAttribute('aGiftColor', new THREE.BufferAttribute(giftColors, 3));
    geometry.setAttribute('aHeartColor', new THREE.BufferAttribute(heartColors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aTierNorm', new THREE.BufferAttribute(tierNorms, 1));
    geometry.setAttribute('aBranchOut', new THREE.BufferAttribute(branchOuts, 1));
    geometry.setAttribute('aGiftPart', new THREE.BufferAttribute(giftParts, 1));
    geometry.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));

    this.particleMaterial = new THREE.ShaderMaterial({
      name: 'AuroraNeedles',
      vertexShader: treeParticleVertexShader,
      fragmentShader: treeParticleFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uGrowTime: { value: 0 },
        uGiftMorph: { value: 0 },
        uHeartMorph: { value: 0 },
        uRibbonUntie: { value: 0 },
        uGiftHover: { value: 0 },
        uMorphDir: { value: 1 },
        uBass: { value: 0 },
        uMid: { value: 0 },
        uTreble: { value: 0 },
        uBeatPulse: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uGrid: { value: this.grid },
      },
    });

    const points = new THREE.Points(geometry, this.particleMaterial);
    points.frustumCulled = false;
    points.onBeforeRender = (renderer) => syncWinterGrid(renderer, this.grid);
    this.group.add(points);

    // Dissolve the solid backing on the same 4x4 Bayer lattice as the sky.
    // The point cloud carries the rest of the transformation without a second clock.
    const uniforms = this.particleMaterial.uniforms;
    const backing = new THREE.ShaderMaterial({
      name: 'Keepsake',
      vertexShader: parcelVertex,
      fragmentShader: parcelFragment,
      depthWrite: true,
      depthTest: true,
      uniforms: {
        uWeave: { value: weave() },
        uTime: uniforms.uTime,
        uGiftMorph: uniforms.uGiftMorph,
        uHeartMorph: uniforms.uHeartMorph,
        uRibbonUntie: uniforms.uRibbonUntie,
        uGiftHover: uniforms.uGiftHover,
      },
    });
    this.parcel = new THREE.Mesh(parcelGeometry, backing);
    this.parcel.visible = false;
    this.group.add(this.parcel);

    // 2. Heartbeat-Synchronized Bottom Ripple Halo Pool (radiates across floor on every single heartbeat!)
    const rippleGeo = new THREE.PlaneGeometry(26, 26);
    rippleGeo.rotateX(-Math.PI / 2);
    this.floorRippleMat = new THREE.ShaderMaterial({
      name: 'HeartTide',
      vertexShader: floorRippleVertexShader,
      fragmentShader: floorRippleFragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uHeartAlpha: { value: 0 },
        uBass: { value: 0 },
      },
    });
    this.floorRippleMesh = new THREE.Mesh(rippleGeo, this.floorRippleMat);
    this.floorRippleMesh.position.set(0, 0.16, 0);
    this.floorRippleMesh.renderOrder = 2;
    this.floorRippleMesh.visible = false;
    this.group.add(this.floorRippleMesh);

    // 3. Invisible interactive click target covering the Giant Gift Box so user can click it directly to unwrap!
    this.giftBoxHitTarget = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 5.4, 5.2),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.giftBoxHitTarget.position.set(0, 3.1, 0);
    this.group.add(this.giftBoxHitTarget);

    // 3b. Invisible interactive click target covering the Floating 3D Aurora Heart so clicking it returns cleanly to the Tree!
    this.heartHitTarget = new THREE.Mesh(
      new THREE.SphereGeometry(3.4, 14, 14),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.heartHitTarget.position.set(0, 5.15, 0);
    this.group.add(this.heartHitTarget);

    // 4. Single Poised Ascending Starlight Ribbon guiding calm upward tree illumination
    this.createGrowthComet(pixelRatio, 0, '#fff7de', '#5eead4');

    // 5. Sculpted 3D 8-Point Bethlehem Crystal North Star
    this.starGroup.position.set(0, 9.55, 0);
    const starGeo = createBethlehemStarGeometry();
    this.starSculptureMat = new THREE.ShaderMaterial({
      name: 'Polaris',
      vertexShader: starSculptureVertexShader,
      fragmentShader: starSculptureFragmentShader,
      transparent: true,
      depthWrite: true,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uHover: { value: 0 },
      },
    });
    this.starSculptureMesh = new THREE.Mesh(starGeo, this.starSculptureMat);
    this.starGroup.add(this.starSculptureMesh);

    this.starFlareMaterial = new THREE.ShaderMaterial({
      name: 'PolarisLight',
      vertexShader: anamorphicFlareVertexShader,
      fragmentShader: anamorphicFlareFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uTreble: { value: 0 },
        uHover: { value: 0 },
      },
    });
    const flarePlane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), this.starFlareMaterial);
    flarePlane.name = 'starFlare';
    this.starGroup.add(flarePlane);

    this.northStarHitTarget = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 16, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.starGroup.add(this.northStarHitTarget);
    this.group.add(this.starGroup);

    // Hidden legacy seed target
    this.seedHitTarget = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.seedGroup.visible = false;
    this.seedGroup.add(this.seedHitTarget);
    this.group.add(this.seedGroup);
  }

  private createGrowthComet(pixelRatio: number, angleOffset: number, headHex: string, tailHex: string): void {
    const trailCount = 90;
    const pos = new Float32Array(trailCount * 3);
    const fracs = new Float32Array(trailCount);
    const sizes = new Float32Array(trailCount);

    for (let i = 0; i < trailCount; i++) {
      const f = i / (trailCount - 1);
      fracs[i] = f;
      sizes[i] = 0.65 + f * f * 2.8;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aTrailFrac', new THREE.BufferAttribute(fracs, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.ShaderMaterial({
      name: 'Comet',
      vertexShader: cometTrailVertexShader,
      fragmentShader: cometTrailFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPixelRatio: { value: pixelRatio },
        uGrid: { value: this.grid },
        uHeadColor: { value: new THREE.Color(headHex) },
        uTailColor: { value: new THREE.Color(tailHex) },
        uOpacity: { value: 0 },
      },
    });

    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    pts.onBeforeRender = (renderer) => syncWinterGrid(renderer, this.grid);
    this.group.add(pts);
    this.growthComets.push({ points: pts, material: mat, angleOffset });
  }

  public setMorphDirection(dir: 1 | -1): void {
    this.particleMaterial.uniforms.uMorphDir.value = dir;
  }

  public setPixelRatio(pr: number): void {
    this.particleMaterial.uniforms.uPixelRatio.value = pr;
    this.growthComets.forEach((c) => {
      c.material.uniforms.uPixelRatio.value = pr;
    });
  }

  public update(
    elapsedTime: number,
    delta: number,
    camera: THREE.Camera,
    audio: AudioMetrics,
    growTime: number,
    giftMorph: number,
    heartMorph: number,
    lidOpen: number,
    starHovered: boolean,
    giftHovered: boolean
  ): void {
    const u = this.particleMaterial.uniforms;
    u.uTime.value = elapsedTime;
    u.uGrowTime.value = growTime;
    u.uGiftMorph.value = giftMorph;
    u.uHeartMorph.value = heartMorph;
    u.uRibbonUntie.value = lidOpen;
    this.parcel.visible = growTime > 0.01 && giftMorph > 0.67 && heartMorph < 0.38;
    const prevGiftHover = u.uGiftHover.value as number;
    u.uGiftHover.value = prevGiftHover + ((giftHovered ? 1 : 0) - prevGiftHover) * 0.12;
    u.uBass.value = audio.bass;
    u.uMid.value = audio.mid;
    u.uTreble.value = audio.treble;
    u.uBeatPulse.value = audio.beatPulse;

    // Dignified turntable rotation (gentle in Tree, stately in Gift Box, poised in Heart)
    const rotSpeed = heartMorph > 0.5 ? 0.11 : giftMorph > 0.5 ? 0.085 : 0.064;
    this.group.rotation.y += delta * rotSpeed;

    // Heartbeat-synchronized bottom floor ripple halo (smoothly blooms when Heart reveals!)
    const rippleAlpha = THREE.MathUtils.smoothstep(heartMorph, 0.35, 0.92);
    this.floorRippleMesh.visible = rippleAlpha > 0.004;
    if (this.floorRippleMesh.visible) {
      this.floorRippleMat.uniforms.uTime.value = elapsedTime;
      this.floorRippleMat.uniforms.uHeartAlpha.value = rippleAlpha;
      this.floorRippleMat.uniforms.uBass.value = audio.bass;
    }

    // Single serene ascending starlight thread guiding upward tree illumination
    const cometProgress = THREE.MathUtils.smoothstep(growTime, 0.02, 0.66);
    const cometFadeIn = THREE.MathUtils.smoothstep(growTime, 0.01, 0.08);
    const cometFadeOut = 1.0 - THREE.MathUtils.smoothstep(growTime, 0.6, 0.72);
    const cometOpacity = cometFadeIn * cometFadeOut * 0.85;

    for (const comet of this.growthComets) {
      comet.material.uniforms.uOpacity.value = cometOpacity;
      comet.points.visible = cometOpacity > 0.005;
      if (!comet.points.visible) continue;

      const posAttr = comet.points.geometry.getAttribute('position') as THREE.BufferAttribute;
      const trailLen = 0.24;
      const n = posAttr.count;
      for (let i = 0; i < n; i++) {
        const frac = i / (n - 1);
        const t = Math.max(0, cometProgress - (1 - frac) * trailLen);
        const y = 0.45 + t * 9.1;
        const radius = 3.65 * Math.pow(1.0 - t * 0.96, 0.9) * (0.25 + 0.75 * Math.min(1, t * 5));
        const angle = t * Math.PI * 2 * 3.8 + comet.angleOffset;
        const spread = (1 - frac) * 0.14;
        posAttr.setXYZ(
          i,
          Math.cos(angle) * radius + Math.sin(i * 1.7 + elapsedTime * 10) * spread,
          y + Math.cos(i * 1.3) * spread * 0.5,
          Math.sin(angle) * radius + Math.cos(i * 1.9 + elapsedTime * 10) * spread
        );
      }
      posAttr.needsUpdate = true;
    }

    // Bethlehem North Star fades gracefully as Tree morphs into Giant Gift Box or Heart
    const anyMorph = Math.max(giftMorph, heartMorph);
    const starAppear = THREE.MathUtils.smoothstep(growTime, 0.61, 0.7);
    const starMorphFade = 1.0 - THREE.MathUtils.smoothstep(anyMorph, 0.0, 0.38);
    const starOpacity = starAppear * starMorphFade;
    this.starGroup.visible = starOpacity > 0.01;
    if (this.starGroup.visible) {
      this.starSculptureMesh.rotation.y = elapsedTime * 0.65;
      const hoverVal = this.starSculptureMat.uniforms.uHover.value as number;
      const nextHover = hoverVal + ((starHovered ? 1 : 0) - hoverVal) * 0.12;
      this.starSculptureMat.uniforms.uHover.value = nextHover;
      this.starSculptureMat.uniforms.uTime.value = elapsedTime;
      this.starSculptureMat.uniforms.uOpacity.value = starOpacity;

      const popScale = 0.65 + 0.35 * THREE.MathUtils.smoothstep(growTime, 0.61, 0.74);
      const s = popScale * (1.0 + nextHover * 0.22) * (0.98 + 0.03 * Math.sin(elapsedTime * 2.5));
      this.starGroup.scale.setScalar(s);

      this.starFlareMaterial.uniforms.uTime.value = elapsedTime;
      this.starFlareMaterial.uniforms.uOpacity.value = starOpacity * 0.82;
      this.starFlareMaterial.uniforms.uTreble.value = audio.treble;
      this.starFlareMaterial.uniforms.uHover.value = nextHover;

      const flare = this.starGroup.getObjectByName('starFlare');
      if (flare) flare.lookAt(camera.position);
    }
  }
}
