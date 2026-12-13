import * as THREE from 'three';
import { winterSurface } from './SnowEnvironment';
import { syncWinterGrid, winterGLSL } from './AuroraSky';

// Faces stay flat. Bake each parcel pivot into one shared indexed buffer.
// aPiece: 0 paper, 1 lid, 2 anchored sash, 3 lid sash / knot / loops.
export class WinterBlocks {
  private readonly xyz: number[] = [];
  private readonly normal: number[] = [];
  private readonly tint: number[] = [];
  private readonly piece: number[] = [];
  private readonly index: number[] = [];
  private readonly cube = new THREE.BoxGeometry();
  private readonly p = new THREE.Vector3();
  private readonly color = new THREE.Color();
  readonly frame = new THREE.Matrix4();

  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    hex: string,
    part = 0,
    yaw = 0
  ): void {
    const start = this.piece.length;
    const { position, normal } = this.cube.attributes;
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    this.color.set(hex).convertLinearToSRGB();
    const p = this.p;
    for (let i = 0; i < position.count; i++) {
      const a = position.getX(i) * w,
        b = position.getZ(i) * d;
      p.set(x + a * c + b * s, y + position.getY(i) * h, z + b * c - a * s).applyMatrix4(this.frame);
      this.xyz.push(p.x, p.y, p.z);
      const nx = normal.getX(i),
        nz = normal.getZ(i);
      p.set(nx * c + nz * s, normal.getY(i), nz * c - nx * s).transformDirection(this.frame);
      this.normal.push(p.x, p.y, p.z);
      this.tint.push(this.color.r, this.color.g, this.color.b);
      this.piece.push(part);
    }
    for (const k of this.cube.index!.array) this.index.push(start + k);
  }

  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    for (const [name, data, size] of [
      ['position', this.xyz, 3],
      ['normal', this.normal, 3],
      ['aTint', this.tint, 3],
      ['aPiece', this.piece, 1],
    ] as const)
      g.setAttribute(name, new THREE.Float32BufferAttribute(data, size));
    g.setIndex(this.index);
    g.computeBoundingSphere();
    this.cube.dispose();
    return g;
  }
}

// Four hollow, stair-stepped folds. The same cut is used on the giant parcel.
export function tieWinterBow(
  b: WinterBlocks,
  y: number,
  unit: number,
  gold: string,
  light: string,
  shade: string
): void {
  const steps = [
    [2, 1, 3],
    [5, 1, 3],
    [7, 2, 2],
    [8, 3, 1],
    [8, 4, 1],
    [7, 5, 2],
    [5, 5, 2],
    [3, 4, 2],
    [2, 3, 1],
    [1, 2, 1],
  ];
  for (let k = 0; k < 4; k++) {
    const angle = (k * Math.PI) / 2 + 0.16;
    for (const [x, h, n] of steps) {
      const r = x * unit;
      b.box(
        Math.cos(angle) * r,
        y + h * unit,
        Math.sin(angle) * r,
        n * unit,
        unit,
        2.5 * unit,
        h >= 5 ? light : h === 1 ? shade : gold,
        3,
        -angle
      );
    }
    if (k % 2 === 0) {
      const a = angle + 0.62;
      b.box(
        Math.cos(a) * unit * 5,
        y + unit * 0.22,
        Math.sin(a) * unit * 5,
        unit * 9,
        unit * 0.44,
        unit * 2,
        gold,
        3,
        -a
      );
    }
  }
  b.box(0, y + unit * 1.65, 0, unit * 3.6, unit * 3.3, unit * 3.6, gold, 3);
  b.box(0, y + unit * 3.48, 0, unit * 2.7, unit * 0.42, unit * 2.7, light, 3);
}

const wrapVertex = /* glsl */ `
  ${winterSurface.vertex}
  uniform float uTime,uToy;
  attribute vec3 aTint;
  attribute float aPiece;
  varying vec3 vPigment;
  varying vec3 vPos;
  void main(){
    vec3 n=normalMatrix*normal;
    float light=dot(n,vec3(-.48,.72,.50));
    float level=.71+.12*step(-.33,light)+.15*step(.17,light)+.105*smoothstep(.54,.67,light);
    vPigment=aTint*level+step(1.5,aPiece)*smoothstep(.46,.58,light)*vec3(.044,.032,.019);
    vec3 local=position;
    if(uToy>.5) {
      if(aPiece>4.5) local.x+=.043*sin(7.4*uTime)*smoothstep(-.27,.03,local.y);
      if(abs(aPiece-4.)<.1) vPigment*=1.12+.29*sin(uTime*4.7+local.x*5.);
    }
    placeLight(local,normal);
    vPos=local;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(local,1.);
  }
`;
const wrapFragment = /* glsl */ `
  ${winterSurface.fragment}
  uniform float uOpacity,uGlass,uToy;
  varying vec3 vPigment;
  varying vec3 vPos;
  ${winterGLSL.bayer}
  void main(){
    float d=bayer4(floor(gl_FragCoord.xy*.5));
    vec3 p=floor(vPos*27.);
    float stitch=step(6.5,mod(p.x+p.z+2.*p.y,8.));
    vec3 col=vPigment*(.99+.065*stitch+.033*d);
    // Compress only the bright end; keep the fifteen original colours.
    float lum=dot(col,vec3(.2126,.7152,.0722));
    float bright=max(0.,lum-.61);
    col*=min(1.,(.61+bright/(1.+4.3*bright))/max(.001,lum));
    if(uToy>.5)col=mix(col,min(vPigment,vec3(.94)),.17);
    // Glass inherits the tint but not the full bounce of an opaque ribbon.
    col=frostLight(col,mix(1.,.35,uGlass));
    gl_FragColor=vec4(col,uOpacity*mix(1.,.24,uGlass));
  }
`;

interface GiftSpec {
  x: number;
  y: number;
  z: number;
  rotY: number;
  shape: 'box' | 'hatbox';
  w: number;
  h: number;
  d: number;
  bodyColor: string;
  ribbonColor: string;
  sheenColor: string;
}

const keepsakes = [
  '奶油像素小猫',
  '暖棕像素小狗',
  '金色银杏叶',
  '柠檬气泡水',
  '北京初雪冰晶',
  '红围巾小雪人',
  '微笑姜饼人',
  '糖果圣诞袜',
  '金色圣诞双铃',
  '薄荷拐杖糖',
  '暖棕泰迪熊',
  '玻璃罩玫瑰',
  '丝绒盒星钻戒指',
  '极光宝石皇冠',
  '爱心气球八音盒',
] as const;

const cream = '#ffe9c7',
  white = '#fff5e6',
  honey = '#eaa555',
  gold = '#ffce65',
  ochre = '#c27839';
const rose = '#ff89a7',
  red = '#dd3657',
  berry = '#98284e',
  pine = '#21857e',
  mint = '#63e5c7';
const ink = '#38243b',
  blue = '#739bea',
  ice = '#abeaf5',
  lilac = '#bf91f2';
const sides = [-1, 1];

// Build in small, integer toy coordinates. One solid mesh per keepsake,
// with a separate depth-tested translucent shell for glass.
function carve(index: number) {
  const solid = new WinterBlocks(),
    pane = new WinterBlocks();
  const box = solid.box.bind(solid);
  const dot = (x: number, y: number, z: number, c: string, w = 1, part = 0) => box(x, y, z, w, w, w, c, part);
  const glint = (x: number, y: number, z: number, c = white) => {
    box(x, y, z, 0.58, 2.8, 0.56, c, 4);
    box(x, y, z, 2.18, 0.58, 0.56, c, 4);
  };
  function eyes(x: number, y: number, z: number) {
    for (const s of sides) {
      box(s * x, y, z, 1.12, 1.55, 0.54, ink);
      box(s * x - 0.21, y + 0.45, z + 0.32, 0.49, 0.48, 0.18, white);
      box(s * (x + 0.64), y - 1.12, z - 0.12, 1.37, 0.56, 0.57, rose);
    }
  }
  function bow(x: number, y: number, z: number) {
    for (const s of sides) {
      box(x + s * 1.7, y + 0.35, z, 2, 2.1, 1.1, red);
      box(x + s * 2.6, y + 0.43, z, 1, 2.9, 1.35, berry);
      box(x + s * 1.8, y + 0.98, z + 0.6, 1.65, 0.52, 0.35, rose);
      box(x + s * 1.15, y - 1.12, z - 0.28, 1.24, 1.75, 0.85, red);
    }
    dot(x, y, z + 0.55, gold, 1.66);
  }
  function gem(x: number, y: number, z: number, c: string) {
    box(x, y, z, 2.6, 1.24, 2.2, c);
    box(x, y + 0.9, z, 1.53, 0.7, 1.5, ice);
    box(x, y - 0.93, z, 1.28, 0.8, 1.17, blue);
    dot(x - 0.5, y + 0.24, z + 1.12, white, 0.7, 4);
  }
  function heart(y: number, z: number) {
    const widths = [1, 3, 5, 7, 9, 11, 11, 11, 9];
    widths.forEach((w, i) => {
      const depth = i < 2 ? 2 : i > 7 ? 3 : 4;
      if (i >= 7) {
        for (const s of sides) box(s * 3, y + i, z, w === 9 ? 3 : 5, 1, depth, i === 8 ? rose : red);
      } else box(0, y + i, z, w, 1, depth, i < 3 ? berry : red);
    });
    box(0, y + 5, z, 7, 3, 5, '#f64670');
    box(-3, y + 6, z + 2.55, 1, 1, 0.5, white, 4);
    box(-2, y + 6.9, z + 2, 1.5, 0.72, 0.66, rose);
  }
  switch (index) {
    case 0:
    case 1:
    case 10: {
      const cat = index === 0,
        bear = index === 10;
      const fur = cat ? '#edc99a' : bear ? '#be7446' : '#d98b50';
      const shade = cat ? '#efa46a' : bear ? '#8e4b35' : '#8f482e';
      // A rounded stepped head, seated paws, embroidered bib and muzzle.
      box(0, 3.9, -0.68, 6.6, 6, 5.6, fur);
      box(0, 3.6, 2, 4, 4, 0.88, cat ? white : cream);
      box(0, 9.95, 0.1, 9, 6.2, 6.8, fur);
      box(0, 10, 0.08, 7.15, 7.75, 5.7, fur);
      for (const s of sides) {
        box(s * 2.55, 1.3, 1.25, 3, 2.6, 4, fur);
        box(s * 2.55, 1.1, 3.05, 2.52, 1.73, 0.86, bear ? shade : cream);
        box(s * 3.21, 4.6, 1, 1.77, 3.25, 2.7, fur);
        if (cat) {
          box(s * 3.04, 13.6, 0, 2.8, 2.9, 3.4, fur);
          box(s * 3.93, 15.4, 0, 1.05, 1.15, 3, fur);
          box(s * 3.27, 13.98, 1.73, 1.42, 1.81, 0.32, rose);
          box(s * 1.22, 13.22, 3.12, 0.81, 1.85, 0.98, shade);
          for (const k of [0, 1]) box(s * 4.44, 8.5 + k * 0.87, 3.86, 2.5, 0.27, 0.35, '#99626a');
        } else if (bear) {
          box(s * 4.23, 12.84, 0, 3.24, 3.05, 2.8, fur);
          box(s * 4.23, 12.84, 0, 2.22, 4.27, 2.61, fur);
          box(s * 4.23, 12.84, 1.52, 2, 2, 0.5, shade);
        } else {
          box(s * 4.55, 10.3, 0.45, 2.24, 5.66, 4.64, shade);
          box(s * 5.22, 8.18, 0.65, 2, 2.85, 3.87, shade);
          box(s * 4, 12.48, 0, 2.5, 2, 4.7, shade);
        }
      }
      // The trinkets turn all the way round. Carry the markings onto the back.
      if (cat) {
        for (const k of [-1, 0, 1]) box(1.81 * k, 12.36, -3.33, 1.04, k === 0 ? 2.88 : 1.9, 0.42, shade);
        for (let k = 0; k < 3; k++) box(-1.82, 2.65 + 1.23 * k, -3.45, 2.54 - 0.38 * k, 0.58, 0.45, shade);
      } else if (bear) {
        for (let k = 0; k < 5; k++) box(0, 7.78 + 1.18 * k, -3.39, 0.24, 0.67, 0.26, shade);
        box(0, 6.68, -0.53, 7.1, 0.95, 6.3, berry);
        dot(0, 2.12, -3.87, fur, 2.35);
      } else {
        box(-1.96, 11.79, -3.28, 3.62, 2.35, 0.55, shade);
        box(-2.14, 10.38, -3.28, 1.86, 0.92, 0.56, shade);
        box(0, 6.56, -2.79, 6.7, 0.91, 1.85, red);
        box(1.62, 3.54, -3.42, 2.45, 2.74, 0.54, shade);
      }
      if (!bear) {
        // Part 5 is the articulated tip. Its root stays inside the haunch.
        box(3.8, 2.44, -2, 3.1, 1.6, 1.7, fur);
        box(5.6, 3.96, -2, 1.7, 4.52, 1.7, cat ? cream : fur, 5);
        box(6.44, 6.22, -2, 2.25, 2.12, 1.65, cat ? shade : cream, 5);
        if (cat) box(5.71, 7.45, -2, 2.82, 1.1, 1.62, cream, 5);
        else box(7.46, 7.04, -2, 1.32, 1.36, 1.69, cream, 5);
      }
      if (index === 1) box(0, 12.1, 3.26, 1.54, 2.48, 0.67, cream);
      eyes(2.34, 10.2, 3.55);
      box(0, 8.56, 3.55, 3.4, 1.79, 1.69, cat ? white : cream);
      box(0, 9.12, 4.52, 1.44, 0.88, 0.6, cat ? rose : ink);
      box(0, 8.37, 4.47, 0.38, 0.77, 0.28, ink);
      if (index === 1) box(0, 7.78, 4.01, 1.05, 1.26, 1.17, '#f46b83');
      if (bear) bow(0, 6.41, 3.39);
      else {
        box(0, 6.52, 0.14, 7.1, 1, 5.97, cat ? mint : red);
        dot(0, 5.88, 3.1, gold, 1.42);
      }
      break;
    }
    case 2: {
      // Ginkgo lobes: radial pleats and a cleft through the rolled rim.
      for (let i = 0; i < 6; i++) dot(Math.round(0.32 * i) - 2, i, 0, ochre, 1.1);
      for (let x = -9; x <= 9; x++) {
        const i = Math.abs(x);
        const low = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4][i];
        const high = [6, 9, 10, 10, 10, 9, 9, 8, 7, 6][i];
        for (let y = low; y <= high; y++) {
          const rib = Math.round(15 * Math.atan2(x, y + 1));
          const shade = Math.cos(rib * 0.94);
          box(
            x,
            y + 5,
            0.44 * shade + 0.015 * x * x,
            1,
            1,
            1.68,
            y === high ? '#fff1a1' : y < 2 ? ochre : shade < -0.45 ? honey : gold
          );
        }
      }
      break;
    }
    case 3: {
      for (const s of sides) {
        box(0, 7, s * 3.09, 7, 0.58, 0.55, ice);
        box(0, 13, s * 3.15, 7.5, 0.6, 0.71, white);
        box(s * 3.28, 7, 2.92, 0.54, 12, 0.54, ice);
        box(s * 3.28, 7, -2.92, 0.54, 12, 0.54, ice);
        pane.box(s * 3.25, 7, 0, 0.28, 12, 5.95, ice);
        pane.box(0, 7, s * 3.13, 6.7, 11.8, 0.26, '#98ebfa');
      }
      box(0, 1, 0, 7.2, 1.16, 6.8, ice);
      box(0, 4.46, 0, 5.98, 5.75, 5.94, '#43bdd0');
      box(0, 7.9, 0, 5.93, 1.42, 5.95, mint);
      box(-1.5, 9, 0, 2.6, 2.55, 2.75, white, 0, 0.41);
      box(1.4, 9.14, 1, 2.3, 1.89, 2.72, ice, 0, -0.32);
      box(-2, 12, -1, 0.72, 8, 0.72, red);
      box(-2.93, 16, -1, 2.6, 0.68, 0.72, rose);
      for (let x = -3; x <= 3; x++)
        for (let y = -3; y <= 3; y++) {
          const r = x * x + y * y;
          if (r <= 11)
            box(3 + x, 13 + y, 3.29, 1, 1, 1, r >= 8 ? '#ffc52d' : x * y === 0 ? white : '#ffe565');
        }
      for (let i = 0; i < 7; i++) dot(((i * 3) % 5) - 2, 3 + 1.39 * i, 3.36, white, i % 2 ? 0.54 : 0.88, 4);
      break;
    }
    case 4: {
      const drawn = new Set<string>();
      const crystal = (x: number, y: number, c: string) => {
        const a = Math.round(x),
          b = Math.round(y),
          key = a + ',' + b;
        if (!drawn.has(key)) {
          drawn.add(key);
          box(a, b, 0, 1.17, 1.17, 1.74, c);
        }
      };
      for (let i = 0; i < 6; i++) {
        const t = (i * Math.PI) / 3,
          dx = Math.sin(t),
          dy = Math.cos(t);
        for (let j = 0; j <= 20; j++) crystal(dx * j * 0.5, dy * j * 0.5, j >= 19 ? white : ice);
        for (const s of sides)
          for (const k of [3, 6])
            for (let j = 0.33; j <= 2.25; j += 0.33)
              crystal(dx * (k + j) + dy * s * j, dy * (k + j) - dx * s * j, k === 3 ? blue : white);
      }
      gem(0, 0, 0.35, lilac);
      glint(0, 0, 1.92);
      break;
    }
    case 5: {
      box(0, 4, 0, 9, 6, 7, '#ccdeef');
      box(0, 4, 0, 7, 8, 8, '#e5f4fc');
      box(0, 10, 0, 7, 5.7, 6, '#e4f1fe');
      box(0, 10, 0, 5.7, 6.5, 5, white);
      eyes(1.85, 10.5, 3.1);
      box(0, 9.8, 4.07, 1.4, 1.34, 2.47, '#ff8021');
      box(0.41, 9.8, 5.69, 1, 1, 1.17, '#f07129');
      box(0, 7.3, 0, 8.2, 1.39, 8.33, red);
      box(-2, 5.99, -4.24, 1.4, 3.37, 0.76, berry);
      box(2.12, 5.6, 3.88, 1.76, 4, 1.2, red);
      box(2.12, 4, 4, 1.8, 0.46, 1.27, cream);
      for (const y of [2, 4, 6]) dot(0, y, 4, ink, 0.86);
      box(0, 13, 0, 9, 0.95, 7, ink);
      box(0, 15.33, 0, 6, 4.2, 5.4, ink);
      box(0, 14.27, 0, 6.15, 0.96, 5.6, pine);
      dot(2, 14.48, 2.88, red, 1.17);
      break;
    }
    case 6: {
      const cake = '#c87940';
      box(0, 10, 0, 8, 6, 3.7, cake);
      box(0, 10, 0, 6, 8, 3.4, cake);
      box(0, 4.7, 0, 5, 5.9, 3, cake);
      for (const s of sides) {
        box(3.88 * s, 5.9, 0, 3.4, 2.68, 2.48, cake);
        box(5.82 * s, 6.52, 0, 1.48, 2.64, 2.32, cake);
        box(4.69 * s, 6.08, 0, 0.74, 2.55, 2.65, white);
        box(1.92 * s, 1.14, 0, 2.6, 3.26, 2.75, cake);
        box(2.57 * s, 0.24, 0, 2.56, 2, 2.84, cake);
        box(2.16 * s, 0.88, 1.48, 2.7, 0.61, 0.27, white);
        dot(s * 1.69, 11, 1.86, ink, 1.07);
        dot(s * 1.38, 9.12, 1.9, white, 0.68);
      }
      box(0, 8.56, 1.96, 2.32, 0.65, 0.41, white);
      for (const y of [3.28, 4.92]) dot(0, y, 1.59, white, 1);
      bow(0, 6.87, 1.93);
      break;
    }
    case 7: {
      box(1, 7, 0, 6, 8, 5, red);
      box(-0.74, 2.56, 0, 9.5, 4.8, 5.06, red);
      box(-5.14, 2.34, 0, 2.72, 3.85, 5.15, white);
      box(2.65, 1.48, 0, 2.9, 3, 5.19, white);
      for (let i = 0; i < 5; i++) box(-1, 10 + i, 0, 1, 1, 1, i % 2 ? red : white);
      box(-2, 14, 0, 3, 1.1, 1.1, white);
      dot(-3, 13, 0, red);
      dot(2, 12, -0.4, mint, 3.27);
      dot(4.2, 11.7, 1.05, gold, 2.35);
      box(1, 10, 0, 7.6, 2.66, 6, white);
      glint(0.97, 6.43, 2.76, gold);
      bow(3.2, 9, 3);
      break;
    }
    case 8: {
      for (const s of sides) {
        const x = 3.75 * s;
        box(x, 7, 0, 2, 4.5, 2, honey);
        box(x, 5.5, 0, 4, 4, 4, gold);
        box(x, 4, 0, 5, 4, 5, gold);
        box(x, 2, 0, 6.6, 1.6, 6.4, honey);
        box(x, 2.54, 0, 6.72, 0.65, 6.51, '#ffec97');
        box(x, 1, 0, 5.74, 0.7, 5.6, ochre);
        dot(x, 0.18, 0, gold, 2);
        box(x - 0.86, 4.63, 2.55, 0.83, 2.9, 0.47, cream);
      }
      solid.frame.makeScale(1.48, 1.45, 1.28);
      bow(0, 6.43, 1.6);
      break;
    }
    case 9: {
      const hook = [
        '  RWWRRW  ',
        ' RRWWRRWW ',
        'RRRWWRRWWW',
        'WW      RR',
        'WW      RR',
        'RR      WW',
        'RR      WW',
        '        RR',
        '        RR',
        '        WW',
        '        WW',
        '        RR',
        '        RR',
        '        WW',
        '        WW',
        '        RR',
        '        RR',
      ];
      hook.forEach((row, j) =>
        [...row].forEach((col, k) => {
          if (col !== ' ') box(k - 4.5, 16 - j, 0, 1, 1, 2.33, col === 'R' ? red : white);
        })
      );
      bow(4, 6, 1.62);
      break;
    }
    case 11: {
      box(0, 0, 0, 11, 1.5, 9, ink);
      box(0, 0.72, 0, 10.67, 0.65, 8.6, gold);
      box(0, 1.36, 0, 9.7, 0.8, 8.17, berry);
      box(0, 5, 0, 0.86, 7, 1, pine);
      for (const s of sides) {
        box(1.48 * s, 4.8 + s, 0, 2.92, 1.39, 1.1, pine);
        box(2.69 * s, 5.63 + s, 0, 1.68, 1, 1.15, mint);
      }
      box(0, 9, 0, 5, 4, 4, berry);
      box(-0.8, 9.89, 0.61, 4, 3.55, 4, red);
      box(1.56, 9.49, 1.26, 2.21, 3.53, 2.53, '#f54367');
      box(-0.04, 9.41, 2.8, 2.92, 1.82, 0.72, berry);
      box(-0.66, 11.6, 0.02, 2.86, 0.9, 3.27, rose);
      for (const s of sides) {
        box(s * 4.54, 6.6, 0, 0.53, 11, 6, ice);
        box(s * 3.75, 12.81, 0, 1.58, 1.7, 6.22, ice);
        pane.box(0, 6.89, s * 3.47, 9, 11, 0.27, '#a5e4ff');
        pane.box(s * 4.56, 6.89, 0, 0.42, 11, 6.9, '#94c6ff');
      }
      box(0, 13.82, 0, 6.28, 0.82, 6.16, ice);
      dot(0, 14.97, 0, gold, 1.68);
      box(-3.44, 9.3, 3.71, 0.45, 4, 0.46, white);
      glint(3.51, 6.5, 3.74);
      break;
    }
    case 12: {
      box(0, 1.36, 0, 12, 2.72, 9, berry);
      box(0, 2.37, 0, 12.13, 0.49, 9.14, gold);
      box(0, 2.95, 0, 10.9, 0.81, 8.06, '#702a56');
      box(0, 3.38, 0, 9.46, 0.57, 7.4, ink);
      box(0, 6, -4, 11, 6, 1, berry);
      box(0, 6, -3.43, 9.7, 5.1, 0.38, '#4f2350');
      for (let i = 0; i < 28; i++)
        dot(
          Math.round(3 * Math.cos((i * Math.PI) / 14)),
          6 + Math.round(3 * Math.sin((i * Math.PI) / 14)),
          0.76,
          gold,
          1.09
        );
      box(0, 9.57, 0.78, 4.4, 0.81, 2.96, honey);
      gem(0, 11, 0.76, ice);
      glint(0.68, 11.96, 2.16);
      dot(0, 1.48, 4.48, gold, 1.53);
      break;
    }
    case 13: {
      for (let j = 0; j < 8; j++) {
        const a = (Math.PI * j) / 4;
        solid.frame.makeRotationY(a);
        box(0, 1, 5, 4.29, 2, 1.41, ochre);
        box(0, 2.07, 5, 4.34, 0.75, 1.72, gold);
        box(0, 3.4, 5, 3.77, 2.34, 1.14, gold);
        box(0, 5, 5, 2.15, 2, 1.14, gold);
        const y = j % 2 ? 6 : 7.82;
        box(0, y - 1.04, 5, 1.38, 2.57, 1.3, honey);
        gem(0, y, 5, j % 2 ? lilac : mint);
        dot(0, 1, 5.86, j % 2 ? rose : ice, 0.84);
      }
      break;
    }
    case 14: {
      box(0, 1, 0, 8, 2, 6, '#3e326a');
      box(0, 2.14, 0, 8.3, 0.64, 6.3, gold);
      box(0, 1, 0.22, 6.72, 1.42, 5.93, lilac);
      dot(0, 1, 3.3, gold, 1.05);
      box(0, 4, 0, 0.49, 3.54, 0.49, honey);
      box(0, 5, 0, 2.15, 1, 0.95, rose);
      heart(6, 0);
      glint(4, 13, 2.37);
      break;
    }
  }
  const body = solid.geometry(),
    glass = index === 3 || index === 11 ? pane.geometry() : null;
  body.computeBoundingBox();
  const bounds = body.boundingBox!;
  if (glass) {
    glass.computeBoundingBox();
    bounds.union(glass.boundingBox!);
  }
  const center = bounds.getCenter(new THREE.Vector3());
  const extent = bounds.getSize(new THREE.Vector3());
  // Bound the complete turning silhouette, including its corners.
  const scale = Math.min(0.93 / extent.y, 0.82 / Math.hypot(extent.x, extent.z));
  for (const g of [body, glass])
    if (g) {
      g.translate(-center.x, -center.y, -center.z);
      g.scale(scale, scale, scale);
    }
  return { body, glass, height: extent.y * scale };
}
// A burst is a fixed pool. Animate its initial velocities in the shader,
// so simultaneous opens never allocate a new geometry or run a timer.
const burstVertex = /*glsl*/ `
  uniform vec2 uGrid;
  uniform float uAge,uCount;
  attribute vec3 aTint;
  attribute float aSeed;
  varying vec3 vTint;
  varying float vCross,vFade;
  ${winterGLSL.grid}
  void main(){
    float t=uAge;
    float life=.60+.39*fract(aSeed*.7213);
    float glow=1.-smoothstep(life*.44,life,t);
    vFade=step(aSeed+.5,uCount)*ceil(5.*glow)/5.;
    vec3 p=position*t;
    p.y-=2.55*t*t;
    p.x+=.098*sin(7.*t+aSeed)*t;
    vTint=aTint*1.13;
    vCross=1.-step(.5,mod(aSeed,4.));
    vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,1.);
    float cells=mix(2.-step(.5,mod(aSeed,3.))*step(.5,mod(aSeed,2.)),3.,vCross);
    gl_PointSize=2.*cells;
    gl_Position=alignPolarPoint(clip,uGrid,cells);
  }
`;
const burstFragment = /*glsl*/ `
  uniform float uOpacity;
  varying vec3 vTint;
  varying float vCross,vFade;
  void main(){
    vec2 d=abs(gl_PointCoord-.5);
    if(vFade<=0.||(vCross>.5&&min(d.x,d.y)>.167)) discard;
    gl_FragColor=vec4(vTint,uOpacity*vFade);
  }
`;

function makeBurstGeometry() {
  const p = [],
    c = [],
    seed = [];
  const confetti = [cream, rose, mint, gold, ice, lilac, '#f67595'];
  for (let i = 0; i < 28; i++) {
    const t = i * 2.39996,
      r = 0.65 + ((i * 13) % 17) * 0.061;
    p.push(Math.cos(t) * r, 1.54 + ((i * 7) % 19) * 0.139, Math.sin(t) * r);
    c.push(...new THREE.Color(confetti[i % 7]).convertLinearToSRGB().toArray());
    seed.push(i);
  }
  return new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
    .setAttribute('aTint', new THREE.Float32BufferAttribute(c, 3))
    .setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
}

const smooth = THREE.MathUtils.smoothstep;
const tau = Math.PI * 2;
const lidHeight = (s: GiftSpec) => Math.min(0.115, s.h * 0.24);

function parcelGeometry(s: GiftSpec, stackBase: boolean) {
  const body = new WinterBlocks(),
    cap = new WinterBlocks();
  const { w, h, d, ribbonColor: gold } = s;
  const tint = (t: number) =>
    '#' + new THREE.Color(s.bodyColor).lerp(new THREE.Color(s.sheenColor), t).getHexString();
  const lid = lidHeight(s),
    waist = h - lid,
    r = Math.min(w, d) * 0.135;
  const wall = 0.034;
  const steps = s.shape === 'box' ? [1] : [0.54, 0.86, 1, 0.86, 0.54];
  // Open hollow shells; stepped hatboxes have returns at each change of width.
  for (let i = 0; i < steps.length; i++) {
    const width = steps[i] * w,
      dz = d / steps.length,
      z = -d / 2 + dz * (i + 0.5);
    body.box(0, 0.022, z, width, 0.044, dz, tint(0.08));
    for (const sign of sides) {
      const x = (sign * (width - wall)) / 2;
      body.box(x, waist / 2, z, wall, waist, dz, tint(0.075));
      body.box(x, waist - 0.016, z, wall + 0.009, 0.032, dz, s.bodyColor);
      body.box(x, 0.03, z, wall + 0.008, 0.03, dz, tint(0.26));
      if (i === 0 || i === steps.length - 1) {
        const zz = (sign * (d - wall)) / 2;
        if (i === (sign < 0 ? 0 : steps.length - 1)) {
          body.box(0, waist / 2, zz, width - 2 * wall, waist, wall, tint(0.075));
          body.box(0, waist - 0.016, zz, width - 2 * wall, 0.032, wall + 0.009, s.bodyColor);
          body.box(0, 0.03, zz, width - 2 * wall, 0.03, wall + 0.008, tint(0.26));
        }
      }
      for (const side of sides) {
        const other = steps[i + side];
        if (other && other < steps[i]) {
          const length = (width - other * w) / 2;
          body.box(
            sign * ((width - wall) / 2 - length / 2),
            waist / 2,
            z + (side * (dz - wall)) / 2,
            length,
            waist,
            wall,
            tint(0.075)
          );
        }
      }
    }
    const strip = (cy: number, height: number, e: number, color: string) => {
      const sl = (d + e) / steps.length;
      cap.box(0, cy, (i - (steps.length - 1) * 0.5) * sl, (w + e) * steps[i], height, sl, color, 1);
    };
    strip(lid * 0.5 - 0.002, lid - 0.004, 0.04, tint(0.3));
    strip(0.016, 0.02, 0.044, gold);
    strip(lid - 0.009, 0.018, 0.043, tint(0.58));
  }
  for (const sign of sides) {
    body.box((sign * w) / 2, waist / 2, 0, 0.016, waist, r, gold, 2);
    body.box(0, waist / 2, (sign * d) / 2, r, waist, 0.016, gold, 2);
  }
  // The ribbons only cover the outer edges; the inside is empty.
  cap.box(0, lid * 0.5 + 0.005, 0, w + 0.055, lid + 0.014, r, gold, 3);
  for (const sign of sides)
    cap.box(0, lid * 0.5 + 0.005, (sign * (d + 0.055 + r)) / 4, r, lid + 0.014, (d + 0.055 - r) / 2, gold, 3);
  if (stackBase) cap.box(0, lid + 0.016, 0, r * 1.4, 0.008, r * 1.4, gold, 3);
  else tieWinterBow(cap, lid + 0.013, Math.min(w, d) * 0.034, gold, '#fff2d5', '#b97760');
  return { base: body.geometry(), lid: cap.geometry().translate(0, 0, (d + 0.055) / 2) };
}

interface Parcel {
  spec: GiftSpec;
  root: THREE.Group;
  body: THREE.Mesh;
  lid: THREE.Mesh;
  toy: THREE.Group;
  burst: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  height: number;
  openAt: number;
  hopAt: number;
  hover: number;
  facing: number;
}

// Index pairs [0,1], [5,6] and [10,11] use the same horizontal exit lane
// at different world coordinates. No GSAP timers outlive the scene.
export class GiftCluster {
  public readonly group = new THREE.Group();
  private readonly parcels: Parcel[] = [];
  private readonly hits: THREE.Mesh[] = [];
  private readonly shards = makeBurstGeometry();
  private readonly opacity = { value: 0 };
  private readonly clock = { value: 0 };
  private readonly paper = this.makeMaterial('WinterParcels', false, false);
  private readonly enamel = this.makeMaterial('Keepsake', true, false);
  private readonly glass = this.makeMaterial('FrostGlass', true, true);
  private focus: number | null = null;
  private makeMaterial(name: string, toy: boolean, glass: boolean) {
    return new THREE.ShaderMaterial({
      name,
      vertexShader: wrapVertex,
      fragmentShader: wrapFragment,
      depthWrite: false,
      depthTest: true,
      transparent: true,
      uniforms: {
        uOpacity: this.opacity,
        uTime: this.clock,
        uToy: { value: toy ? 1 : 0 },
        uGlass: { value: glass ? 1 : 0 },
      },
    });
  }

  constructor(envMap: THREE.Texture) {
    void envMap; // Existing constructor contract. Shading uses the baked palette.
    // prettier-ignore
    const specs: GiftSpec[] = [
      // Cluster 1: Front-Left couture corner (framed cleanly left of the snowy clearing stage)
      { x: -3.46, y: 0.0, z: 1.09, rotY: 0.12, shape: 'box',    w: 0.88, h: 0.62, d: 0.82, bodyColor: '#3a142a', ribbonColor: '#ecd094', sheenColor: '#a84478' },
      { x: -3.46, y: 0.64, z: 1.09, rotY: 0.04, shape: 'box',   w: 0.52, h: 0.36, d: 0.50, bodyColor: '#bfb6ce', ribbonColor: '#c98ca7', sheenColor: '#f5eefc' },
      { x: -2.49, y: 0.0, z: 1.43, rotY: -0.21, shape: 'hatbox', w: 0.62, h: 0.44, d: 0.62, bodyColor: '#15203d', ribbonColor: '#f2d99f', sheenColor: '#4c75c4' },
      { x: -4.45, y: 0.0, z: -0.25, rotY: 0.24, shape: 'box',    w: 0.68, h: 0.78, d: 0.66, bodyColor: '#123a40', ribbonColor: '#e8d4a6', sheenColor: '#4bc0b8' },
      { x: -2.17, y: 0.0, z: -0.18, rotY: -0.12, shape: 'box',    w: 0.54, h: 0.32, d: 0.46, bodyColor: '#2d1c48', ribbonColor: '#e6e8f4', sheenColor: '#8d64d4' },

      // Cluster 2: Front-Right couture corner (widened outward so Boy, Girl & Reindeer have a wide unobstructed snow stage!)
      { x: 3.46, y: 0.0, z: 1.09, rotY: -0.12, shape: 'box',    w: 0.82, h: 0.56, d: 0.78, bodyColor: '#142340', ribbonColor: '#f0d49a', sheenColor: '#5688d6' },
      { x: 3.46, y: 0.58, z: 1.09, rotY: -0.04, shape: 'hatbox', w: 0.46, h: 0.32, d: 0.46, bodyColor: '#441630', ribbonColor: '#f5dfad', sheenColor: '#c45288' },
      { x: 2.49, y: 0.0, z: 1.43, rotY: 0.17, shape: 'box',     w: 0.58, h: 0.34, d: 0.54, bodyColor: '#bfb6ce', ribbonColor: '#d9b775', sheenColor: '#f5eefc' },
      { x: 4.45, y: 0.0, z: -0.25, rotY: -0.24, shape: 'box',    w: 0.64, h: 0.70, d: 0.60, bodyColor: '#2b1944', ribbonColor: '#ebd098', sheenColor: '#986ae0' },
      { x: 2.17, y: 0.0, z: -0.18, rotY: 0.1, shape: 'box',    w: 0.48, h: 0.30, d: 0.44, bodyColor: '#133d42', ribbonColor: '#f5b8d4', sheenColor: '#5eead4' },

      // Cluster 3: Rear couture corner (completes 360° luxury base silhouette)
      { x: 1.75, y: 0.0, z: -2.58, rotY: 0.1, shape: 'box',    w: 0.86, h: 0.60, d: 0.80, bodyColor: '#3f132c', ribbonColor: '#f2d99f', sheenColor: '#c44b86' },
      { x: 1.75, y: 0.62, z: -2.58, rotY: 0.04, shape: 'hatbox', w: 0.50, h: 0.36, d: 0.50, bodyColor: '#c2b9d1', ribbonColor: '#d4a668', sheenColor: '#f5eefc' },
      { x: 2.79, y: 0.0, z: -2.04, rotY: -0.27, shape: 'box',    w: 0.62, h: 0.76, d: 0.60, bodyColor: '#113b40', ribbonColor: '#f0d8a8', sheenColor: '#52c8be' },
      { x: -0.18, y: 0.0, z: -2.95, rotY: 0.1, shape: 'hatbox', w: 0.66, h: 0.46, d: 0.66, bodyColor: '#1a2548', ribbonColor: '#f5c2dc', sheenColor: '#6b94e0' },
      { x: -1.35, y: 0.0, z: -2.68, rotY: -0.35, shape: 'box',   w: 0.74, h: 0.52, d: 0.68, bodyColor: '#2e1a4a', ribbonColor: '#f0d49a', sheenColor: '#9d6ee6' },
    ];

    specs.forEach((s, i) => {
      const root = new THREE.Group();
      const shell = parcelGeometry(s, i % 5 === 0),
        carving = carve(i);
      const body = new THREE.Mesh(shell.base, this.paper);
      const lid = new THREE.Mesh(shell.lid, this.paper);
      const toy = new THREE.Group();
      const figure = new THREE.Mesh(carving.body, this.enamel);
      toy.add(figure);
      if (carving.glass) toy.add(new THREE.Mesh(carving.glass, this.glass));
      for (const m of [body, lid, figure]) {
        m.userData.parcel = i;
        this.hits.push(m);
      }
      const grid = new THREE.Vector2(1, 1);
      const burst = new THREE.Points(
        this.shards,
        new THREE.ShaderMaterial({
          name: 'WinterConfetti',
          vertexShader: burstVertex,
          fragmentShader: burstFragment,
          transparent: true,
          depthTest: true,
          depthWrite: false,
          uniforms: {
            uOpacity: this.opacity,
            uGrid: { value: grid },
            uAge: { value: 0 },
            uCount: { value: 28 },
          },
        })
      );
      burst.onBeforeRender = (renderer) => syncWinterGrid(renderer, grid);
      burst.frustumCulled = false;
      toy.visible = burst.visible = false;
      root.name = keepsakes[i];
      root.position.set(s.x, s.y, s.z);
      root.rotation.y = s.rotY;
      lid.position.set(0, s.h - lidHeight(s), -(s.d + 0.055) / 2);
      root.add(body, lid, toy, burst);
      this.group.add(root);
      this.parcels.push({
        spec: s,
        root,
        body,
        lid,
        toy,
        burst,
        height: carving.height,
        openAt: Infinity,
        hopAt: Infinity,
        hover: 0,
        facing: 0,
      });
    });
    this.group.visible = false;
  }

  // Intersect actual moving solids in distance order. Points and transparent
  // glass are deliberately absent. Raycaster itself ignores ancestor visibility.
  public pick(ray: THREE.Raycaster): number | null {
    if (!this.group.visible || this.opacity.value < 0.985) return null;
    this.group.updateWorldMatrix(true, true);
    for (const hit of ray.intersectObjects(this.hits, false)) {
      if (hit.object.parent?.visible) return hit.object.userData.parcel as number;
    }
    return null;
  }
  public setHover(index: number | null): void {
    this.focus = index;
  }

  public unpack(i: number, viewer?: THREE.Vector3): { name: string; repeat: boolean } | null {
    const p = this.parcels[i],
      now = this.clock.value;
    if (!p || !this.group.visible || this.opacity.value < 0.985) return null;
    const repeat = Number.isFinite(p.openAt);
    if (!repeat) {
      p.openAt = now;
      if (viewer) p.facing = Math.atan2(viewer.x - p.root.position.x, viewer.z - p.root.position.z);
    } else {
      if (now - p.openAt < 0.88 || (Number.isFinite(p.hopAt) && now - p.hopAt < 0.66)) return null;
      p.hopAt = now;
    }
    return { name: keepsakes[i], repeat };
  }

  public update(delta: number, growTime: number, morph: number): void {
    const alpha = smooth(growTime, 0.7, 0.96) * (1 - smooth(morph, 0, 0.32));
    this.opacity.value = alpha;
    this.group.visible = alpha > 0.01;
    if (alpha < 0.985) this.focus = null;
    for (const mat of [this.paper, this.enamel]) {
      mat.opacity = alpha;
      const opaque = alpha >= 0.985;
      if (mat.depthWrite !== opaque) {
        mat.transparent = !opaque;
        mat.depthWrite = opaque;
        mat.needsUpdate = true;
      }
    }
    if (!this.group.visible) return;
    const now = (this.clock.value += delta);
    for (let i = 0; i < this.parcels.length; i++) {
      const p = this.parcels[i];
      const { root, spec: s, lid, toy, burst } = p;
      const t = now - p.openAt,
        hop = now - p.hopAt;
      const waist = s.h - lidHeight(s),
        edge = (s.d + 0.055) / 2;
      const upper = i % 5 === 1;
      const move = upper ? now - this.parcels[i - 1].openAt : -Infinity;
      // First lift clear, then travel one bay outwards. Only descend once
      // the full footprint (including an already opened lid) clears the rim.
      const travel = smooth(move, 0, 0.205);
      const drop = smooth(move, 0.21, 0.53);
      root.position.set(
        s.x + (i === 6 ? 0.94 : -0.96) * travel,
        s.y * (1 - drop) +
          0.32 * smooth(move, 0, 0.095) * (1 - drop) +
          0.045 * Math.sin(Math.PI * smooth(move, 0.53, 0.67)),
        s.z + 0.19 * travel
      );
      const press = t < 0 ? 0 : smooth(t, 0, 0.16) * (1 - smooth(t, 0.16, 0.29));
      root.scale.set(1 + 0.054 * press, 1 - 0.128 * press, 1 + 0.054 * press);
      p.hover = THREE.MathUtils.damp(p.hover, this.focus === i ? 1 : 0, 19, delta);
      const sway = p.hover * Math.sin(13.8 * now + 2 * i) * (1 - press);
      root.rotation.y = s.rotY + 0.115 * sway;
      // A pivot on the bottom avoids sinking a corner into the snow.
      root.position.x += 0.026 * sway;
      if (t < 0) continue;

      const open = smooth(t, 0.16, 0.55);
      const swing = smooth(t, 0.16, 0.385);
      lid.rotation.x = -1.73 * swing - 0.105 * Math.sin(Math.PI * open);
      lid.scale.setScalar(1 - 0.225 * open);
      lid.position.set(
        0,
        waist * (1 - open) + 0.046 * open + 0.35 * Math.sin(Math.PI * open),
        -edge - 0.052 * open
      );

      const age = t - 0.3;
      toy.visible = age > 0;
      if (toy.visible) {
        const rise = smooth(age, 0, 0.27);
        const settle = smooth(age, 0.27, 0.58);
        const up = rise - settle;
        const hover = smooth(age, 0.45, 0.69);
        const bob = 0.048 * hover * Math.sin(2.34 * age + i);
        const leap = hop >= 0 && hop < 0.66 ? Math.sin((Math.PI * hop) / 0.66) : 0;
        // Keep it small until the lowest voxel clears the rim.
        // The back row hovers one tier higher, above the nearer bows.
        const tier = i % 5 === 3 ? 0.32 : i % 5 === 4 ? 0.54 : 0;
        const y = waist - 0.082 + rise * (0.32 + tier + p.height * 0.5) + up * 0.209 + bob + 0.42 * leap;
        const size = smooth(age, 0, 0.118) * (0.32 + 0.68 * smooth(age, 0.134, 0.271)) + 0.065 * up;
        toy.position.y = y;
        toy.scale.setScalar(size);
        toy.rotation.y = p.facing - s.rotY - 0.21 + 0.61 * age + tau * smooth(hop, 0, 0.66);
      }
      const replay = hop >= 0;
      const dust = replay ? hop : t - 0.16;
      burst.visible = dust >= 0 && dust < (replay ? 0.66 : 1);
      if (burst.visible) {
        burst.material.uniforms.uAge.value = dust * (replay ? 1.52 : 1);
        burst.material.uniforms.uCount.value = replay ? 12 : 28;
        burst.position.y = waist + (replay ? 0.42 : 0);
        burst.scale.setScalar(replay ? 0.62 : 1);
      }
    }
  }

  public dispose(): void {
    this.group.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
    });
    for (const p of this.parcels) p.burst.material.dispose();
    this.shards.dispose();
    this.paper.dispose();
    this.enamel.dispose();
    this.glass.dispose();
    this.group.clear();
    this.hits.length = this.parcels.length = 0;
  }
}
