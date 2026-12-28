// Dựng năm nơi thả diều bằng 3D thật kỹ (cỏ, lúa, lá tre từng chiếc, nước soi bóng, nắng đổ bóng) rồi chụp thành ảnh nền trong suốt phần trời.
// Mở /cong-cu/dieu/canh.html?ds=de,dong&xem=1 để xem thử. Chụp hẳn: node cong-cu/dieu/canh.mjs
import { ACESFilmicToneMapping, BackSide, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, DoubleSide, Euler, Fog, Group, HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NoBlending, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Quaternion, RepeatWrapping, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer, type Material } from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { CHAN, NOI, type NoiTha } from '../../src/games/canh-dieu.ts';
import { MON } from '../../src/games/tron-tim-xom/mon.ts';
import { Clay } from '../../src/stories/clay.ts';
import * as M from '../../src/stories/models.ts';
import { taiThu } from '../../src/thu/kho-thu.ts';

const { PI, sin, cos, abs, sqrt, floor, min, max, exp, hypot } = Math, TAU = PI * 2, q_ = new URLSearchParams(location.search);
type V3 = [number, number, number]; type R = () => number;
const hat = (a: number): R => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const tron = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Nhiễu mượt hai chiều, từ -1 tới 1. */
const nhieu = (() => { const r = hat(77), b = Array.from({ length: 4096 }, () => r() * 2 - 1); return (x: number, y: number) => { const i = floor(x), j = floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), o = (a: number, c: number) => b[(((a & 63) * 64 + (c & 63)) & 4095)]; return lerp(lerp(o(i, j), o(i + 1, j), u), lerp(o(i, j + 1), o(i + 1, j + 1), u), v); }; })();
const fbm = (x: number, y: number) => nhieu(x, y) * 0.55 + nhieu(x * 2.1 + 9, y * 2.1) * 0.28 + nhieu(x * 4.3, y * 4.3 + 5) * 0.17;

await taiThu(['trau', 'vit', 'gamai', 'cho'] as never).catch(() => {});
const hinh = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: true }); hinh.setClearColor(0, 0); hinh.toneMapping = ACESFilmicToneMapping; hinh.toneMappingExposure = 1.12; hinh.shadowMap.enabled = true; hinh.shadowMap.type = PCFShadowMap;

/** Lưới gom đỉnh có màu, để dựng thân cây, mặt đất. */
class Luoi {
  p: number[] = []; c: number[] = []; i: number[] = []; private t = new Color();
  dinh(x: number, y: number, z: number, m: string | Color) { this.p.push(x, y, z); this.t.set(m as string); this.c.push(this.t.r, this.t.g, this.t.b); return this.p.length / 3 - 1; }
  /** Ống cong thuôn dần đi qua các điểm. */
  ong(ds: V3[], r0: number, r1: number, m0: string, m1 = m0, n = 7) { const a = new Color(m0), b = new Color(m1), t = new Color(), goc = this.p.length / 3; ds.forEach((d, k) => { const s = ds[max(0, k - 1)], e = ds[min(ds.length - 1, k + 1)], h = new Vector3(e[0] - s[0], e[1] - s[1], e[2] - s[2]).normalize(), u = new Vector3(0, 0, 1).cross(h); if (u.lengthSq() < 1e-4) u.set(1, 0, 0); u.normalize(); const v = h.clone().cross(u), f = k / (ds.length - 1), r = lerp(r0, r1, f); t.copy(a).lerp(b, f); for (let j = 0; j < n; j++) { const g = (j / n) * TAU; this.dinh(d[0] + (u.x * cos(g) + v.x * sin(g)) * r, d[1] + (u.y * cos(g) + v.y * sin(g)) * r, d[2] + (u.z * cos(g) + v.z * sin(g)) * r, t); if (k) { const o = goc + (k - 1) * n, j2 = (j + 1) % n; this.i.push(o + j, o + j2, o + n + j, o + j2, o + n + j2, o + n + j); } } }); }
  luoi(nhan = true, thap = 0.92, m?: Material) { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(this.c), 3)); g.setIndex(this.i); g.computeVertexNormals(); const o = new Mesh(g, m ?? new MeshStandardMaterial({ vertexColors: true, roughness: thap, side: DoubleSide })); o.castShadow = true; o.receiveShadow = nhan; return o; }
}
/** Nhiều bản sao của một chiếc lá, ngọn cỏ. */
class Rai {
  m: number[] = []; c: number[] = []; private d = new Matrix4(); private e = new Euler(); private s = new Vector3(); private q = new Quaternion(); private v = new Vector3(); private t = new Color(); n = 0;
  them(x: number, y: number, z: number, rx: number, ry: number, rz: number, sx: number, sy: number, sz: number, mau: Color | string) { this.d.compose(this.v.set(x, y, z), this.q.setFromEuler(this.e.set(rx, ry, rz, 'YXZ')), this.s.set(sx, sy, sz)); this.m.push(...this.d.elements); this.t.set(mau as string); this.c.push(this.t.r, this.t.g, this.t.b); this.n++; }
  luoi(g: BufferGeometry, m: Material, bong = true) { const o = new InstancedMesh(g, m, this.n); (o.instanceMatrix.array as Float32Array).set(this.m); o.instanceColor = new BufferAttribute(new Float32Array(this.c), 3) as never; o.castShadow = bong; o.receiveShadow = true; o.frustumCulled = false; return o; }
}
/** Chất lá: pháp tuyến hướng lên hoặc hướng ra ngoài tán, nắng lọt qua mặt sau. */
const chatLa = (sang = 0.16) => new MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: DoubleSide, emissive: '#5d7a2c', emissiveIntensity: sang });
/** Một nhánh cỏ: vài ngọn cong, gốc sẫm ngọn sáng. */
function hinhCo(n: number, xoe: number, cong: number, rong: number, goc = 0.42) { const p: number[] = [], c: number[] = [], i: number[] = [], nn: number[] = [], r = hat(5); for (let k = 0; k < n; k++) { const a = (k / n) * TAU + r(), l = 0.72 + r() * 0.28, x0 = cos(a) * xoe * 0.25, z0 = sin(a) * xoe * 0.25, w = rong * (0.7 + r() * 0.5), b = p.length / 3; for (let j = 0; j <= 3; j++) { const u = j / 3, y = l * u * (1 - cong * 0.3 * u), d = xoe * u * u * (0.6 + cong), h = w * (1 - u ** 1.7), s = goc + (1 - goc) * u; for (const e of j < 3 ? [-1, 1] : [0]) { p.push(x0 + cos(a) * d - sin(a) * h * e, y, z0 + sin(a) * d + cos(a) * h * e); nn.push(cos(a) * 0.25, 1, sin(a) * 0.25); c.push(s, s, s * 0.92); } if (j) { const o = b + (j - 1) * 2; if (j < 3) i.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); else i.push(o, o + 1, o + 2); } } } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(nn), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(c), 3)); g.setIndex(i); return g; }
/** Lá đơn dài 1 theo trục z, `r` là nửa bề rộng, `ru` là rủ xuống. */
function hinhLa(r: number, ru: number) { const p: number[] = [], c: number[] = [], n: number[] = [], i: number[] = [], N = 4; for (let j = 0; j <= N; j++) { const u = j / N, w = r * sin(PI * min(1, 0.12 + u * 0.88)) ** 0.8; for (const e of [-1, 0, 1]) { p.push(w * e, -ru * u * u - abs(e) * w * -0.35, u); const s = 0.82 + 0.18 * u + (e ? 0 : 0.08); c.push(s, s, s); n.push(e * 0.35, 1, 0); } if (j) { const b = (j - 1) * 3; for (const k of [0, 1]) i.push(b + k, b + k + 1, b + k + 3, b + k + 1, b + k + 4, b + k + 3); } } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(c), 3)); g.setIndex(i); return g; }
const CO1 = hinhCo(9, 0.5, 0.8, 0.034, 0.62), LUA = hinhCo(11, 0.34, 0.55, 0.026, 0.46), CO_XA = hinhCo(6, 0.46, 0.7, 0.055, 0.55), LA_TRE = hinhLa(0.075, 0.28), LA_CAY = hinhLa(0.3, 0.22), LA_CHUOI = hinhLa(0.17, 0.42);

interface Canh { s: Scene; may: PerspectiveCamera; r: R; cao: (x: number, z: number) => number; n: NoiTha; nuoc: Water[] }
const pha = (a: string, b: string, k: number) => new Color(a).lerp(new Color(b), min(1, max(0, k)));

/** Mặt đất uốn theo hàm cao độ, màu theo hàm màu. Lưới dày ở gần, thưa ở xa. */
function dat(o: Canh, mau: (x: number, z: number, y: number) => Color, rong = 150, sau = 260) {
  const L = new Luoi(), nx = 220, nz = 240; for (let j = 0; j <= nz; j++) { const kz = j / nz, z = 4 - (sau + 4) * kz ** 2.6; for (let i = 0; i <= nx; i++) { const kx = (i / nx) * 2 - 1, x = Math.sign(kx) * abs(kx) ** 1.9 * rong * (0.12 + 0.88 * kz ** 0.8), y = o.cao(x, z); L.dinh(x, y, z, mau(x, z, y)); if (i && j) { const a = (j - 1) * (nx + 1) + i - 1, b = a + nx + 1; L.i.push(a, a + 1, b, a + 1, b + 1, b); } } }
  const m = L.luoi(true, 1); m.castShadow = true; const uv = new Float32Array((L.p.length / 3) * 2); for (let i = 0; i < uv.length / 2; i++) { uv[i * 2] = L.p[i * 3] / 2.7; uv[i * 2 + 1] = L.p[i * 3 + 2] / 2.7; } m.geometry.setAttribute('uv', new BufferAttribute(uv, 2)); (m.material as MeshStandardMaterial).map = hatDat(); o.s.add(m);
}
/** Hạt đất, sỏi nhỏ, vết nứt: nhân lên màu của mặt đất. */
let hat_: CanvasTexture | null = null;
function hatDat() {
  if (hat_) return hat_; const S = 1024, el = document.createElement('canvas'); el.width = el.height = S; const c = el.getContext('2d')!, r = hat(19), a = c.createImageData(S, S), v = (x: number, y: number, n: number) => { const i = floor(x * n), j = floor(y * n), f = x * n - i, g = y * n - j, u = f * f * (3 - 2 * f), w = g * g * (3 - 2 * g), o = (p: number, q: number) => { const h = sin((((p % n) + n) % n) * 127.1 + (((q % n) + n) % n) * 311.7 + n) * 43758.5453; return h - floor(h); }; return lerp(lerp(o(i, j), o(i + 1, j), u), lerp(o(i, j + 1), o(i + 1, j + 1), u), w); };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const q = v(x / S, y / S, 6) * 0.3 + v(x / S, y / S, 23) * 0.26 + v(x / S, y / S, 90) * 0.24 + v(x / S, y / S, 300) * 0.2, k = 178 + q * 100, i = (y * S + x) * 4; a.data[i] = k; a.data[i + 1] = k * 0.985; a.data[i + 2] = k * 0.96; a.data[i + 3] = 255; } c.putImageData(a, 0, 0);
  for (let i = 0; i < 1500; i++) { const x = r() * S, y = r() * S, d = 1 + r() ** 5 * 7; c.fillStyle = 'rgba(40,24,10,.35)'; c.beginPath(); c.ellipse(x + d * 0.4, y + d * 0.5, d, d * 0.75, r() * 3, 0, TAU); c.fill(); c.fillStyle = r() < 0.5 ? 'rgba(250,240,222,.8)' : 'rgba(170,150,128,.85)'; c.beginPath(); c.ellipse(x, y, d, d * 0.75, r() * 3, 0, TAU); c.fill(); }
  hat_ = new CanvasTexture(el); hat_.colorSpace = SRGBColorSpace; hat_.wrapS = hat_.wrapT = RepeatWrapping; hat_.anisotropy = 16; return hat_;
}
/** Rải cỏ: `mat` trả về độ dày 0 tới 1 và chiều cao, `mau` là màu ngọn. */
function co(o: Canh, n: number, z0: number, z1: number, ho: (x: number, z: number) => [number, number], mau: (x: number, z: number, r: R) => Color | string, g = CO1, bong = true) {
  const R1 = new Rai(), r = o.r; for (let k = 0; k < n; k++) { const u = r(), z = -exp(lerp(Math.log(z0), Math.log(z1), u)), x = (r() * 2 - 1) * (abs(z) * 1.75 + 2.5), [d, h] = ho(x, z); if (r() > d) continue; const s = h * (0.7 + r() * 0.6), w = s * (0.95 + abs(z) * 0.045); R1.them(x, o.cao(x, z) - 0.01, z, (r() - 0.5) * 0.3, r() * TAU, (r() - 0.5) * 0.3, w, s, w, mau(x, z, r)); }
  const m = R1.luoi(g, chatLa(0.1), bong); o.s.add(m); return R1.n;
}
const chatDat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.86 });
/** Đặt mô hình có sẵn của app. */
const nan = (o: Canh, x: number, z: number, g: number, s: number, f: (c: Clay) => void, y = o.cao(x, z)) => { const c = new Clay(); c.soft(() => f(c)); const m = c.mesh(chatDat as never); m.position.set(x, y, z); m.rotation.y = g; m.scale.setScalar(s); o.s.add(m); return m; };

/** Bụi tre: thân cong ngả ra ngoài, đốt sáng, cành mảnh, lá nhọn rủ. */
function tre(o: Canh, x: number, z: number, cao: number, n = 14, day = 1) {
  const L = new Luoi(), la = new Rai(), r = o.r, y0 = o.cao(x, z);
  for (let k = 0; k < n; k++) {
    const a = r() * TAU, d = 0.12 + sqrt(r()) * 0.55, h = cao * (0.72 + r() * 0.3), nga = h * (0.1 + r() * 0.2), a2 = a + (r() - 0.5) * 0.9, P = (u: number): V3 => [x + cos(a) * d + cos(a2) * nga * u ** 2.4, y0 + h * (u - 0.1 * u ** 5), z + sin(a) * d + sin(a2) * nga * u ** 2.4], tuoi = r(), m0 = tuoi < 0.25 ? '#b59b4a' : tuoi < 0.6 ? '#6f9142' : '#5a7f3a';
    const ds: V3[] = []; for (let j = 0; j <= 16; j++) ds.push(P(j / 16)); L.ong(ds, 0.05, 0.012, m0, '#8fae52', 6); for (let j = 1; j < 11; j++) { const p = P(j / 14), q = P(j / 14 + 0.004); L.ong([p, q], 0.053 * (1 - j / 18), 0.053 * (1 - j / 18), '#d3cf9a', '#d3cf9a', 6); }
    for (let j = 0; j < 15 * day; j++) { const u = 0.28 + r() * 0.72, p = P(u), g = r() * TAU, dai = (0.5 + r() * 0.75) * (1.25 - u * 0.5), e: V3 = [p[0] + cos(g) * dai, p[1] + dai * (0.35 - r() * 0.5), p[2] + sin(g) * dai], md: V3 = [lerp(p[0], e[0], 0.5), lerp(p[1], e[1], 0.5) + dai * 0.13, lerp(p[2], e[2], 0.5)]; L.ong([p, md, e], 0.009, 0.003, '#7d9a48', '#8fae52', 3); for (let i = 0; i < 9; i++) { const f = 0.25 + r() * 0.8, t = min(1, f), px = lerp(p[0], e[0], t), py = lerp(p[1], e[1], t) + sin(t * PI) * dai * 0.13, pz = lerp(p[2], e[2], t), s = 0.3 + r() * 0.22; la.them(px, py, pz, 0.35 + r() * 0.9, -g + PI / 2 + (r() - 0.5) * 2, (r() - 0.5) * 0.8, s, s, s, pha('#4c7a2e', '#a3bf57', r() * 0.85 + u * 0.15)); } }
  }
  o.s.add(L.luoi(true, 0.6), la.luoi(LA_TRE, chatLa(0.2)));
}
/** Cây tán tròn: vài chùm tán, lá hướng ra ngoài. */
function cay(o: Canh, x: number, z: number, cao: number, kieu: [string, string] = ['#33602b', '#8fae4a'], day = 1) {
  const L = new Luoi(), r = o.r, y0 = o.cao(x, z), P: number[] = [], N: number[] = [], C: number[] = [], t = new Color(); const than = cao * 0.42; L.ong([[x, y0 - 0.1, z], [x + 0.04 * cao, y0 + than * 0.55, z], [x, y0 + than * 1.2, z]], cao * 0.035, cao * 0.02, '#5d4630', '#6f5a40', 9);
  const chum = Array.from({ length: 9 }, (_, k): [number, number, number, number] => { const a = k * 2.4 + r(), d = cao * (k ? 0.17 + r() * 0.1 : 0); return [x + cos(a) * d, y0 + than + cao * (0.2 + (k ? r() * 0.24 : 0.3)), z + sin(a) * d, cao * (0.15 + r() * 0.07)]; });
  for (const [a, b, c, R0] of chum) { L.ong([[x, y0 + than * 0.9, z], [lerp(x, a, 0.5), lerp(y0 + than, b, 0.6), lerp(z, c, 0.5)], [a, b, c]], cao * 0.014, cao * 0.005, '#5d4630', '#6f5a40', 5); const n = floor(1500 * day); for (let k = 0; k < n; k++) { const v = r() * 2 - 1, g = r() * TAU, s = sqrt(1 - v * v), nx = s * cos(g), ny = v, nz = s * sin(g), q = R0 * (0.72 + r() * 0.36) * (1 + 0.25 * nhieu(nx * 3 + a, nz * 3 + ny * 2)), px = a + nx * q, py = b + ny * q * 0.82, pz = c + nz * q, w = cao * (0.0135 + r() * 0.0095) / sqrt(max(0.3, day)) * (day < 0.3 ? 1.35 : 1), h = r() * TAU, ux = cos(h), uz = sin(h), sang = 0.3 + 0.5 * (ny * 0.5 + 0.5) + r() * 0.25; t.copy(pha(kieu[0], kieu[1], sang)); const dy = (r() - 0.6) * w * 1.3; for (const [e, f] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) { P.push(px + ux * w * e - uz * w * f * 0.45, py + dy * e + w * f * 0.55, pz + uz * w * e + ux * w * f * 0.45); N.push(nx, ny + 0.35, nz); C.push(t.r, t.g, t.b); } } }
  const g = new BufferGeometry(), I: number[] = []; for (let k = 0; k < P.length / 12; k++) I.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(C), 3)); g.setIndex(I); const m = new Mesh(g, chatLa(0.1)); m.castShadow = m.receiveShadow = true; o.s.add(L.luoi(), m);
}
/** Bụi rậm sát đất. */
function bui(o: Canh, x: number, z: number, cao: number, kieu: [string, string] = ['#33602b', '#8fae4a']) { const P: number[] = [], N: number[] = [], C: number[] = [], I: number[] = [], r = o.r, y0 = o.cao(x, z), t = new Color(); for (let c = 0; c < 4; c++) { const a = x + (r() - 0.5) * cao * 2.4, b = z + (r() - 0.5) * cao, R0 = cao * (0.55 + r() * 0.35); for (let k = 0; k < 260; k++) { const v = r(), g = r() * TAU, s = sqrt(1 - v * v), nx = s * cos(g), nz = s * sin(g), q = R0 * (0.75 + r() * 0.35), w = cao * (0.06 + r() * 0.05), h = r() * TAU, e = P.length / 3; t.copy(pha(kieu[0], kieu[1], 0.15 + v * 0.55 + r() * 0.25)); for (const [i, j] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) { P.push(a + nx * q * 1.2 + cos(h) * w * i, y0 + v * q + j * w * 0.6, b + nz * q + sin(h) * w * i); N.push(nx, v + 0.3, nz); C.push(t.r, t.g, t.b); } I.push(e, e + 1, e + 2, e, e + 2, e + 3); } } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(C), 3)); g.setIndex(I); const m = new Mesh(g, chatLa(0.1)); m.castShadow = m.receiveShadow = true; o.s.add(m); }
/** Cau, dừa: thân thẳng có ngấn, tàu lá xòe từng lá con. */
function cau(o: Canh, x: number, z: number, cao: number, lech = 0.3, tau = 13, to = 1) {
  const L = new Luoi(), la = new Rai(), r = o.r, y0 = o.cao(x, z), ds: V3[] = Array.from({ length: 9 }, (_, i): V3 => [x + lech * (i / 8) ** 2, y0 + (cao * i) / 8, z]); L.ong(ds, 0.1 * to, 0.065 * to, '#8d7f6a', '#a5977c', 9); for (let i = 1; i < 26; i++) { const u = i / 26, p: V3 = [x + lech * u * u, y0 + cao * u, z]; L.ong([p, [p[0], p[1] + 0.025, p[2]]], 0.106 * to * (1 - u * 0.33), 0.106 * to * (1 - u * 0.33), '#6f6352', '#6f6352', 9); } L.ong([[x + lech, y0 + cao, z], [x + lech, y0 + cao + 0.7 * to, z]], 0.085 * to, 0.05 * to, '#7f9f4a', '#93b558', 9);
  for (let k = 0; k < tau; k++) { const a = k * 2.4 + r() * 0.3, len = 0.1 + (k / tau) * 1.15, D = (1.75 + r() * 0.3) * to, T = (u: number): V3 => [x + lech + cos(a) * D * u * cos(len * 0.6), y0 + cao + 0.6 * to + D * (sin(PI * 0.5 - len) * u - u * u * (0.42 + len * 0.3)), z + sin(a) * D * u * cos(len * 0.6)]; L.ong([0, 0.25, 0.5, 0.75, 1].map(T), 0.016 * to, 0.004, '#8aa650', '#7f9f4a', 4); for (let j = 2; j < 26; j++) { const u = j / 26, p = T(u); for (const e of [-1, 1]) { const s = (0.62 * sin(PI * (0.12 + u * 0.8)) + 0.08) * to; la.them(p[0], p[1], p[2], 0.45 + u * 0.25 + r() * 0.2, -a + PI / 2 + e * (1.15 - u * 0.5), 0, s * 0.75, s, s, pha('#2f5f2a', '#86ad48', 0.25 + r() * 0.5 + u * 0.15)); } } }
  o.s.add(L.luoi(), la.luoi(LA_TRE, chatLa(0.1)));
}
function chuoi(o: Canh, x: number, z: number, cao: number) { const L = new Luoi(), la = new Rai(), r = o.r, y0 = o.cao(x, z); for (let c = 0; c < 3; c++) { const a = c * 2.2 + r(), px = x + cos(a) * 0.4, pz = z + sin(a) * 0.4, h = cao * (0.4 + r() * 0.16); L.ong([[px, y0, pz], [px + 0.03, y0 + h, pz]], 0.1, 0.06, '#8fa05a', '#a9bf6a', 8); for (let k = 0; k < 8; k++) { const g = k * 2.4 + r(), s = cao * (0.5 + r() * 0.12); la.them(px, y0 + h * 0.97, pz, -1.15 + (k / 8) * 1.05, g, 0, s, s, s, pha('#4f8a34', '#a8c95e', 0.25 + r() * 0.65)); } } o.s.add(L.luoi(), la.luoi(LA_CHUOI, chatLa(0.2))); }
/** Dãy cây xa làm phông, chỉ thấy khối tán. */
function rangXa(o: Canh, z: number, x0: number, x1: number, cao: number, buoc: number, mau: [string, string] = ['#48744a', '#8dab66']) { for (let x = x0; x < x1; x += buoc * (0.7 + o.r() * 0.6)) { const k = o.r(); if (k < 0.62) cay(o, x, z + (o.r() - 0.5) * 8, cao * (0.65 + o.r() * 0.6), mau, 0.22); else if (k < 0.8) cau(o, x, z, cao * (0.9 + o.r() * 0.35), 0.4, 11, 1.6); else tre(o, x, z, cao * (0.9 + o.r() * 0.3), 9, 0.9); bui(o, x + (o.r() - 0.5) * buoc, z + 2 + o.r() * 3, cao * (0.22 + o.r() * 0.16), mau); if (o.r() < 0.6) bui(o, x + (o.r() - 0.5) * buoc * 1.6, z + 3, cao * (0.18 + o.r() * 0.14), mau); } }
/** Núi mờ phía chân trời. */
function nui(o: Canh, z: number, cao: number, mau: string, pha_: number, vuot = 1) { const L = new Luoi(), n = 240, W = abs(z) * 2.2; for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * 2 * W, y = cao * max(0.08, 0.5 + 0.8 * fbm(x * 0.0045 * vuot + pha_, pha_) + 0.18 * nhieu(x * 0.03 * vuot, pha_ * 3)); L.dinh(x, -14, z, mau); L.dinh(x, y, z, mau); if (i) { const a = (i - 1) * 2; L.i.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } const m = L.luoi(false, 1, new MeshBasicMaterial({ vertexColors: true, fog: false, side: DoubleSide, toneMapped: false })); m.castShadow = false; o.s.add(m); }
const nha = (o: Canh, x: number, z: number, g: number, w: number, la = false, tuong = '#efd08a') => { nan(o, x, z, g, 1, (c) => M.house(c, w, { la, tuong: la ? undefined : tuong })); };
/** Con trâu có da thật của app. */
const trau = (o: Canh, x: number, z: number, g: number, s = 1.5) => nan(o, x, z, g, s, (c) => M.buffalo(c));

/** Mặt nước soi bóng cảnh, gợn lăn tăn. */
function nuoc(o: Canh, w: number, d: number, x: number, y: number, z: number, mau: string, song = 1.6) {
  const el = document.createElement('canvas'); el.width = el.height = 256; const c = el.getContext('2d')!, a = c.createImageData(256, 256), h = (i: number, j: number) => { let v = 0; for (const [f, k, e] of [[4, 1, 1], [9, 0.5, 2.2], [17, 0.28, 4.4]]) v += k * sin(((i * f) / 256) * TAU + e * 3 * sin((j / 256) * TAU * 2)) * cos(((j * f * 1.6) / 256) * TAU + e * 2 * sin((i / 256) * TAU)); return v; };
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const nx = h(i + 1, j) - h(i - 1, j), ny = h(i, j + 1) - h(i, j - 1), k = (j * 256 + i) * 4; a.data[k] = 128 - nx * 170; a.data[k + 1] = 128 - ny * 170; a.data[k + 2] = 235; a.data[k + 3] = 255; } c.putImageData(a, 0, 0); const t = new CanvasTexture(el); t.wrapS = t.wrapT = RepeatWrapping;
  const g = new PlaneGeometry(w, d), W = new Water(g, { textureWidth: 2048, textureHeight: 2048, waterNormals: t, sunDirection: NANG.clone().normalize(), sunColor: 0xfff0d0, waterColor: new Color(mau).getHex(), distortionScale: song, fog: true, alpha: 1 }); (W.material as ShaderMaterial).uniforms.size.value = 3.2; (W.material as ShaderMaterial).uniforms.time.value = 4.2; W.rotation.x = -PI / 2; W.position.set(x, y, z); o.s.add(W); o.nuoc.push(W); return W;
}
const NANG = new Vector3(-9, 11, 7);

/* ---- Từng nơi ---- */
const NEN: Record<string, { cao: (x: number, z: number) => number; dung: (o: Canh) => void; suong: [number, number]; nang: string; manh: number; goc?: V3; bau?: string }> = {
  // Đứng trên mặt đê: đường đất chạy hút về chân trời, bên trái là bãi sông, bên phải là làng
  de: {
    suong: [60, 330], nang: '#ffe2b0', manh: 3.4, goc: [-10, 8, 6],
    cao: (x, z) => { const u = x - tim(z), d = abs(u); return -4.6 * tron(2.6, 13, d) + (d > 2 ? 0.05 * fbm(x * 0.4, z * 0.4) : 0.015 * fbm(x * 2, z * 2)); },
    dung(o) {
      dat(o, (x, z, y) => { const d = abs(x - tim(z)), n = fbm(x * 0.5, z * 0.5); if (d < 1.75) { const v = min(abs(d - 0.8), 0.5) * 2; return pha('#a9835a', '#cfae80', 0.35 + n * 0.5 + v * 0.35).lerp(new Color('#8aa152'), tron(1.35, 1.75, d + n * 0.25) + (d < 0.35 ? 0.4 + n * 0.5 : 0)); } if (y < -4.2) return x < 0 ? pha('#9a8a55', '#6f9440', 0.5 + fbm(x * 0.12, z * 0.05)) : pha('#86a64a', '#a8bd5a', 0.5 + n); return pha('#6f9238', '#9bb552', 0.5 + n); });
      co(o, 80000, 3.7, 70, (x, z) => { const d = abs(x - tim(z)), n = fbm(x * 0.7, z * 0.7); return d < 1.2 ? [d < 0.3 ? 0.12 : 0, 0.05] : d > 15 ? [0, 0] : [tron(1.25, 1.9, d + n * 0.4), 0.1 + 0.14 * tron(1.5, 3, d) + n * 0.07]; }, (x, z, r) => pha('#5f8a30', r() < 0.12 ? '#d2c777' : '#a9c456', r() * 0.8 + 0.15 * nhieu(x * 0.3, z * 0.3)));
      co(o, 60000, 12, 110, (x, z) => { const u = x - tim(z); return u > 14 && u < 75 ? [floor((z + 400) / 14) % 2 ? 0.9 : 0.75, 0.75] : [0, 0]; }, (x, z, r) => pha('#7d9c34', floor((z + 400) / 14) % 2 ? '#d9c155' : '#a9c456', 0.3 + r() * 0.6), LUA, false);
      co(o, 34000, 12, 120, (x, z) => { const u = x - tim(z); return u < -14 && u > -46 ? [0.85, 0.95 + 0.3 * nhieu(x * 0.2, z)] : [0, 0]; }, (_x, _z, r) => pha('#4c7a2e', '#93b552', r()), CO_XA, false);
      nuoc(o, 180, 420, tim(-60) - 140, -4.55, -190, '#8a7a5a', 2.2);
      { const xa = new Mesh(new PlaneGeometry(1700, 400), new MeshStandardMaterial({ color: '#a4b458', roughness: 1 })); xa.rotation.x = -PI / 2; xa.position.set(0, -4.72, -250); o.s.add(xa); } // đồng xa, để dưới chân núi không hở trời
      const r = o.r; for (const [x, z, w, g, l] of [[21, -44, 6, -0.5, 0], [31, -50, 6.5, -0.2, 1], [26, -64, 7, 0.1, 0], [40, -62, 6, -0.4, 0], [18, -82, 6.5, -0.2, 0], [34, -88, 7, 0.2, 1], [52, -80, 7, -0.3, 0], [24, -108, 7, 0, 0], [46, -112, 7, 0, 0]] as const) nha(o, x, z, g, w, !!l, ['#efd08a', '#e6dcc0', '#d9c49a'][floor(r() * 3)]);
      for (const [x, z, h] of [[16, -40, 5.5], [27, -45, 6.5], [37, -54, 7], [22, -57, 6], [45, -68, 7], [30, -74, 7], [15, -72, 6], [40, -98, 7.5], [58, -92, 8]] as const) cay(o, x, z, h, undefined, 0.6); for (const [x, z, h] of [[24, -48, 8], [34.5, -57, 8.5], [19, -62, 8], [28, -80, 9], [48, -74, 9]] as const) cau(o, x, z, h, 0.3, 13, 1.15); for (const [x, z] of [[17.5, -52], [42, -52], [33, -68], [20, -94]] as const) tre(o, x, z, 8.5, 12); chuoi(o, 23, -42, 3); chuoi(o, 29, -56, 3.2);
      cay(o, 7.6, -17, 4.6, ['#3a672c', '#a3b84e']); tre(o, -8.4, -26, 6.5, 14); cay(o, 5.6, -44, 6, undefined, 0.7); cay(o, 3.4, -86, 7, undefined, 0.5);
      trau(o, 5.6, -12.5, 1.15, 1.15); trau(o, 8.2, -15.5, -1.3, 0.95); nan(o, -62, -92, 1.25, 4.4, (c) => M.boat(c, { l: 3, sail: '#c98f5a' }), -4.55); nan(o, -74, -78, 1.4, 3, (c) => M.boat(c, { l: 3, cabin: true, crew: { ao: '#5a4a3c', mu: 'non' } }), -4.55); for (const x of [-9, 6.4, 9.6]) bui(o, x, -20 - x, 1.1);
      nan(o, 2.0 + tim(-7), -7, 0, 1, (c) => { c.box('#d9d3c4', 0.22, 0.5, 0.16); c.box('#b5382a', 0.225, 0.14, 0.165, 0, 0.36); });
      rangXa(o, -150, -40, 130, 10, 6); rangXa(o, -190, -190, -60, 9, 7); nui(o, -420, 46, '#b9cbc9', 1.3); nui(o, -400, 26, '#a5bdb4', 4.1);
    },
  },
  // Giữa cánh đồng lúa, đứng trên bờ ruộng cỏ
  dong: {
    suong: [70, 360], nang: '#fff3d6', manh: 3.5, goc: [-8, 12, 8],
    cao: (x, z) => { const b = bo(x, z); return -0.42 * tron(0, 0.75, b) + 0.02 * fbm(x, z); },
    dung(o) {
      const lua = (x: number, z: number) => { const i = floor((x + 200) / 17), j = floor((-z + 6) / 13); return ((i * 7 + j * 13) % 5 + 5) % 5; };
      dat(o, (x, z) => { const b = bo(x, z), n = fbm(x * 0.8, z * 0.8); return b < 0.55 ? pha('#a5845a', '#7f9c44', 0.45 + n) : pha('#6d7a34', '#8f8a48', 0.5 + n * 0.5).lerp(new Color('#b9b04e'), tron(20, 80, -z) * 0.55); });
      co(o, 40000, 3.7, 60, (x, z) => { const b = bo(x, z), l = abs(x + 0.7 + sin(-z * 0.11) * 0.7); return [b < 0.62 ? (l < 0.3 ? 0.25 : 0.95) : 0, 0.13 + 0.08 * fbm(x * 0.8, z * 0.8)]; }, (_x, _z, r) => pha('#5a8a2e', r() < 0.1 ? '#d6c878' : '#a5c652', r()));
      co(o, 170000, 3.6, 130, (x, z) => (bo(x, z) > 0.72 ? [lua(x, z) === 3 ? 0.5 : 1, lua(x, z) === 3 ? 0.35 : 0.62 + 0.08 * fbm(x * 0.2, z * 0.2)] : [0, 0]), (x, z, r) => { const k = lua(x, z), s = 0.25 + r() * 0.55 + 0.25 * fbm(x * 0.15, z * 0.15); return k === 0 || k === 4 ? pha('#a99a34', '#efd268', s) : k === 3 ? pha('#4f8a34', '#8fc552', s) : pha('#6d9430', '#c3cf5c', s); }, LUA, true);
      nan(o, 6.4, -13.6, -0.4, 1.35, (c) => MON.bunhin(c, o.r, 0)); for (const [x, z, s] of [[-11, -26, 1.5], [15, -34, 1.6], [18.5, -36, 1.3]] as const) nan(o, x, z, 0, s, (c) => MON.rom(c, o.r, 0));
      trau(o, -5.2, -17.5, 1.75, 1.2); nan(o, 11.5, -47, 0.5, 1.6, (c) => MON.leu(c, o.r, 0)); cay(o, -17, -44, 7, undefined, 0.8); cay(o, 27, -52, 8.5, undefined, 0.8); cau(o, 24, -56, 9, 0.4, 13, 1.2); cau(o, -20.5, -47, 8, -0.4, 13, 1.1);
      for (let i = 0; i < 7; i++) { const z = -24 - i * 20, x = 21 + i * 4.5; nan(o, x, z, 0, 1, (c) => { c.bar('#8d8374', [0, 0, 0], [0, 7.4, 0], 0.13, 0.09, 8); c.bar('#6f5a44', [-0.9, 6.9, 0], [0.9, 6.9, 0], 0.06); }); }
      for (const [x, z, w, l] of [[-34, -118, 8, 0], [-22, -124, 8, 1], [-46, -122, 9, 0], [40, -126, 9, 0], [54, -124, 8, 0], [30, -130, 8, 1]] as const) nha(o, x, z, (o.r() - 0.5) * 0.5, w, !!l); rangXa(o, -134, -130, 130, 10, 5.2); nui(o, -430, 74, '#b4d0dd', 2.2); nui(o, -410, 44, '#a0c0c6', 6.4);
    },
  },
  // Khoảng đất trống giữa mấy bụi tre cuối làng
  tre: {
    suong: [55, 260], nang: '#fff0c4', manh: 3.5, goc: [-7, 12, 5],
    cao: (x, z) => 0.05 * fbm(x * 0.5, z * 0.5) + 0.35 * tron(4, 9, abs(x - loi(z))) * tron(2, 8, -z),
    dung(o) {
      dat(o, (x, z) => { const d = abs(x - loi(z)), n = fbm(x * 0.6, z * 0.6); return pha('#a8835a', '#d0ae7e', 0.45 + n * 0.8).lerp(pha('#6d8d3a', '#94ad4c', 0.5 + n), tron(1.5, 2.9, d + n * 0.9)); });
      co(o, 90000, 3.7, 60, (x, z) => { const d = abs(x - loi(z)), n = fbm(x * 0.6, z * 0.6); return [tron(1.7, 3.1, d + n * 0.9), 0.12 + 0.1 * tron(2.4, 5, d) + 0.08 * n]; }, (_x, _z, r) => pha('#56842e', r() < 0.14 ? '#cdbf72' : '#a2c050', r()));
      { const la = new Rai(), r = o.r; for (let k = 0; k < 2600; k++) { const z = -2.2 - r() ** 1.4 * 24, x = (r() * 2 - 1) * (3 + abs(z) * 0.9), s = 0.13 + r() * 0.1; la.them(x, o.cao(x, z) + 0.012, z, (r() - 0.5) * 0.4, r() * TAU, (r() - 0.5) * 0.4, s, s, s, pha('#b98f45', '#e3cb86', r())); } o.s.add(la.luoi(LA_TRE, chatLa(0.02), false)); }
      for (const [x, z, h, n] of [[-6.2, -9.5, 8.4, 22], [7.2, -10.5, 8.8, 24], [-9.8, -13.5, 9.4, 22], [11.2, -14.5, 9.6, 22], [-8.4, -20, 9.5, 20], [8.8, -21.5, 9.8, 20], [-13.5, -20, 10, 18], [14.6, -21, 10, 18], [-18, -17, 10, 18], [19, -18, 10, 18], [-7.6, -31, 10, 16], [9.4, -33, 10, 16], [-24, -24, 11, 16], [25.5, -25, 11, 16], [-16, -33, 11, 14], [18, -35, 11, 14]] as const) tre(o, x, z, h, n, 1.15);
      nha(o, 3.6, -44, -0.25, 7, true); nan(o, -1.8, -40, 0, 1.3, (c) => MON.rom(c, o.r, 0)); chuoi(o, 9, -42, 3.4); chuoi(o, -5, -45, 3.6); cau(o, 8.2, -47, 8.5, 0.3, 13, 1.1); nan(o, -3.6, -15.5, 0.7, 1, (c) => MON.gamai?.(c, o.r, 0) ?? MON.ga(c, o.r, 0)); nan(o, 4.3, -12.4, -0.4, 1, (c) => { for (let i = 0; i < 4; i++) c.bar('#c9a455', [i * 0.12, 0.05 + (i % 2) * 0.09, -1.5], [i * 0.12, 0.05 + (i % 2) * 0.09, 1.5], 0.05, 0.045, 8); });
      rangXa(o, -70, -90, 90, 10, 4.6); nui(o, -420, 44, '#b3ccc4', 3.3);
    },
  },
  // Bãi cỏ ven sông lúc chiều tà
  song: {
    suong: [70, 420], nang: '#ffc78a', manh: 3.3, goc: [-11, 6.5, 2], bau: '#cfc3dc',
    cao: (x, z) => { const m = meps(x), d = -z - m; return -1.5 * tron(-2.6, 2.4, d) + 0.05 * fbm(x * 0.5, z * 0.5) + (z < -150 ? 2.2 * tron(150, 158, -z) : 0); },
    dung(o) {
      dat(o, (x, z, y) => { const n = fbm(x * 0.6, z * 0.6); if (z < -140) return pha('#5f7a3e', '#87955a', 0.5 + n); if (y < -0.55) return pha('#a8865c', '#c9a878', 0.5 + n); return pha('#c4a070', '#7d9242', tron(-0.6, -0.06, y + n * 0.2)); }, 420);
      nuoc(o, 700, 300, 0, -1.02, -150, '#5f6f78', 2.4);
      co(o, 80000, 3.7, 24, (x, z) => { const d = -z - meps(x), n = fbm(x * 0.7, z * 0.7); return [1 - tron(-2.6, -0.4, d + n * 1.6), 0.15 + 0.09 * n]; }, (_x, _z, r) => pha('#5f7f2e', r() < 0.2 ? '#e0c67a' : '#b5b850', r()));
      { const L = new Luoi(), la = new Rai(), b = new Rai(), r = o.r; for (let k = 0; k < 340; k++) { const s = r() < 0.5 ? -1 : 1, x = s * (3.4 + r() * 16), z = -meps(x) - 1.3 + (r() - 0.5) * 2.2, h = 1.25 + r() * 0.9, y = o.cao(x, z), g = (r() - 0.3) * 0.35; L.ong([[x, y, z], [x + g * 0.4, y + h * 0.6, z], [x + g, y + h, z]], 0.012, 0.005, '#8d8a4a', '#c9b87a', 4); for (let i = 0; i < 6; i++) la.them(x + g * 0.4 * (i / 6), y + h * (0.15 + i * 0.12), z, -0.5 + r() * 0.6, r() * TAU, 0, 0.6, 0.6, 0.6, pha('#6f8a3a', '#c3b862', r())); for (let i = 0; i < 9; i++) b.them(x + g + (r() - 0.5) * 0.05, y + h - 0.05 + i * 0.03, z, -0.9 + r() * 0.9, r() * TAU, 0, 0.3, 0.22, 0.26, pha('#e9d9b8', '#fff4e0', r())); } o.s.add(L.luoi(), la.luoi(LA_TRE, chatLa(0.1)), b.luoi(LA_TRE, chatLa(0.35))); }
      nan(o, 2.9, -12.6, 1.3, 1.6, (c) => M.boat(c, { l: 2.8, cabin: true }), -1.04); nan(o, -13, -44, 1.35, 2.3, (c) => M.boat(c, { l: 3, cabin: true, crew: { ao: '#5a4a3c', mu: 'non' } }), -1.05); nan(o, 26, -78, -1.4, 3, (c) => M.boat(c, { l: 3.4, sail: '#c98f5a' }), -1.05); nan(o, 2, -112, 1.5, 3, (c) => M.boat(c, { l: 3, sail: '#d9a066' }), -1.05);
      tre(o, -9.6, -7.2, 7.2, 20, 1.1); tre(o, -12.4, -9.4, 8, 18); trau(o, 6.9, -7.4, -1.25, 1.1);
      for (const [x, z, w, l] of [[-30, -168, 11, 0], [-14, -170, 10, 1], [22, -170, 11, 0], [44, -172, 12, 0], [-62, -172, 12, 0]] as const) nha(o, x, z, 0, w, !!l); rangXa(o, -166, -230, 230, 13, 5.4, ['#4f6e4a', '#a39a5e']); nui(o, -480, 92, '#dba7a0', 1.9, 0.8); nui(o, -450, 54, '#c4948f', 5.2, 0.8);
    },
  },
  // Bãi cỏ trước sân đình, cây đa
  dinh: {
    suong: [60, 300], nang: '#ffedc6', manh: 3.4, goc: [-8, 11, 8],
    cao: (x, z) => 0.045 * fbm(x * 0.5, z * 0.5) * tron(1, 4, abs(x) + abs(z + 22) * 0.1),
    dung(o) {
      const san = (x: number, z: number) => max(abs(x + 1) - 9.6, abs(z + 24) - 6.4);
      dat(o, (x, z) => { const n = fbm(x * 0.6, z * 0.6), s = san(x, z), d = abs(x + 1 + sin(z * 0.2) * 0.8) - 1.2; if (s < 0) { const k = (floor((x + 50) / 0.5) + floor((z + 100) / 0.5)) % 2; return pha('#b56a4a', '#c97f5c', 0.35 + n * 0.5 + k * 0.4); } return pha('#6d9238', '#9ab450', 0.5 + n).lerp(pha('#b08c60', '#cfae80', 0.5 + n), z > -19 ? 1 - tron(-0.3, 0.9, d + n * 0.8) : 0); });
      co(o, 90000, 3.7, 60, (x, z) => { const s = san(x, z), n = fbm(x * 0.6, z * 0.6), d = abs(x + 1 + sin(z * 0.2) * 0.8) - 1.2; return s < 0.2 ? [0, 0] : [z > -18.5 ? tron(-0.2, 1.1, d + n * 0.8) : 1, 0.11 + 0.07 * n]; }, (_x, _z, r) => pha('#5a8a2e', r() < 0.08 ? '#d6c878' : '#a2c44e', r()));
      nan(o, -1, -29, 0, 1.55, (c) => MON.dinh(c, o.r, 0)); for (const s of [-1, 1]) { nan(o, -1 + s * 7.4, -17.6, 0, 1.15, (c) => MON.co(c, o.r, 0)); } nan(o, 4.4, -22, -0.5, 1.3, (c) => MON.trong(c, o.r, 0));
      { const x = 13.5, z = -20; const L = new Luoi(), m = ['#2b5527', '#7fa343'] as [string, string]; for (const [a, b, h, d] of [[0, 0, 12.5, 2], [-3.6, 0.8, 9.6, 1.2], [3.8, 0.4, 9.8, 1.2], [1.2, 2.2, 9.4, 1]] as const) cay(o, x + a, z + b, h, m, d);
        L.ong([[x, -0.1, z], [x - 0.15, 1.8, z], [x + 0.1, 3.8, z], [x, 6, z]], 1.05, 0.6, '#6a5a46', '#75644c', 14); for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU, d = 1.7 + o.r() * 0.9; L.ong([[x + cos(a) * 0.55, 1.5 + o.r() * 0.6, z + sin(a) * 0.55], [x + cos(a) * 1.05, 0.55, z + sin(a) * 1.05], [x + cos(a + 0.15) * d, -0.05, z + sin(a + 0.15) * d]], 0.3, 0.1, '#75644c', '#5d4d3a', 8); }
        for (let k = 0; k < 9; k++) { const a = k * 2.4, d = 1.5 + o.r() * 2.4; L.ong([[x + cos(a) * d * 0.9, 4.6 + o.r(), z + sin(a) * d], [x + cos(a) * d * 0.97, 2.3, z + sin(a) * d], [x + cos(a) * d, 0, z + sin(a) * d]], 0.03, 0.055 + o.r() * 0.05, '#7d6a50', '#6a5a44', 6); } o.s.add(L.luoi()); nan(o, x - 2.6, z + 3.2, 0.3, 1, (c) => MON.chum(c, o.r, 0)); }
      for (const [x, z, h] of [[-12.5, -25, 9], [-14, -30, 10], [-11.5, -33, 9.5], [9.5, -36, 10]] as const) cau(o, x, z, h, 0.3, 14, 1.15); tre(o, -18, -24, 9, 18); tre(o, -21, -30, 9.5, 16); chuoi(o, -15.4, -21, 3.4);
      nha(o, -26, -38, 0.5, 7.5); nha(o, 27, -40, -0.5, 7.5); cay(o, -31, -34, 8, undefined, 0.7); cay(o, 24, -34, 7.5, undefined, 0.7); rangXa(o, -60, -80, 80, 10, 4.8); nui(o, -420, 44, '#b7cdca', 2.7);
    },
  },
};
function tim(z: number) { return 0.9 - 0.9 + 3.4 * sin(-z * 0.02) * tron(6, 60, -z) - 0.0; }
function loi(z: number) { return 0.4 + sin(-z * 0.09) * 1.1 * tron(3, 16, -z); }
function meps(x: number) { return 8.2 + 0.9 * sin(x * 0.21 + 0.6) + 0.5 * sin(x * 0.53); }
/** Cách bờ ruộng gần nhất bao xa: bờ lớn chỗ bạn nhỏ đứng, các bờ nhỏ chia ô. */
function bo(x: number, z: number) { const chinh = max(0, abs(x + 0.7 + sin(-z * 0.11) * 0.7) - 0.85), ngang = abs(((-z + 6.5 + sin(x * 0.12) * 0.8) % 13 + 13) % 13 - 6.5), doc = abs(((x + 200 + sin(z * 0.13) * 0.9) % 17 + 17) % 17 - 8.5), khoang = (v: number, n: number) => abs(v - n); return min(chinh, z > -4.2 ? abs(z + 2) < 2.4 ? max(0, abs(x) - 3.4) + 0 : 9 : 9, max(0, khoang(ngang, 6.5) - 0.28), max(0, khoang(doc, 8.5) - 0.24)); }

/** Vòm trời: chỉ hiện trong bóng nước và làm sáng cảnh, phần trời của ảnh để trong suốt. */
function vom(n: NoiTha, may: PerspectiveCamera) {
  const u = { an: { value: 0 }, m: { value: n.troi.map((t) => new Color(t[1]).convertLinearToSRGB()) }, k: { value: n.troi.map((t) => t[0]) } };
  const m = new Mesh(new SphereGeometry(900, 32, 24), new ShaderMaterial({ side: BackSide, depthWrite: false, blending: NoBlending, uniforms: u, vertexShader: 'varying float y; void main(){ y = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 m[4]; uniform float k[4]; uniform float an; varying float y; void main(){ float t = 1. - clamp(y * 1.5, 0., 1.); vec3 c = m[0]; for (int i = 1; i < 4; i++) c = mix(c, m[i], smoothstep(k[i-1], k[i], t)); c = pow(c, vec3(2.2)); gl_FragColor = vec4(c, 1.) * (1. - an); }' }));
  m.onBeforeRender = (_r, _s, c) => { u.an.value = c === may ? 1 : 0; (m.material as ShaderMaterial).uniformsNeedUpdate = true; }; m.renderOrder = -10; m.frustumCulled = false; return m;
}

/** Dựng một nơi rồi chụp cỡ W x H. */
export function chup(id: string, W: number, H: number): HTMLCanvasElement {
  const n = NOI.find((x) => x.id === id)!, N = NEN[id], s = new Scene(), CAO = 1.9, f = 1.224 / 1.35, may = new PerspectiveCamera(50, W / H, 0.4, 1200); const chan = n.troi.at(-1)![1];
  // Máy ảnh nhìn thẳng ngang, chỉ dời khung cho chân trời nằm đúng vạch CHAN: cột nhà, thân tre không bị ngả
  const t = 0.4; may.projectionMatrix.makePerspective((-W / H / 2 / f) * t, (W / H / 2 / f) * t, (CHAN / f) * t, (-(1 - CHAN) / f) * t, t, 1200); may.projectionMatrixInverse.copy(may.projectionMatrix).invert(); may.position.set(0, CAO + N.cao(0, 0), 0); may.updateMatrixWorld(true);
  s.fog = new Fog(chan, N.suong[0], N.suong[1]); const g = N.goc ?? [-9, 11, 7]; NANG.set(...g);
  const o: Canh = { s, may, r: hat(id.length * 971 + id.charCodeAt(0)), cao: N.cao, n, nuoc: [] };
  s.add(new HemisphereLight(N.bau ?? '#d6ebff', '#8a7a52', 1.75)); const d = new DirectionalLight(N.nang, N.manh); d.position.set(g[0] * 5, g[1] * 5, g[2] * 5 - 20); d.target.position.set(0, 0, -20); d.castShadow = true; d.shadow.mapSize.set(4096, 4096); Object.assign(d.shadow.camera, { left: -34, right: 34, top: 30, bottom: -26, near: 1, far: 190 }); d.shadow.bias = -0.0006; d.shadow.normalBias = 0.03; d.shadow.radius = 2.2; s.add(d, d.target);
  s.add(vom(n, may)); N.dung(o);
  hinh.setSize(W, H, false); hinh.render(s, may); const el = document.createElement('canvas'); el.width = W; el.height = H; el.getContext('2d')!.drawImage(hinh.domElement, 0, 0);
  s.traverse((x) => { const m = x as Mesh; m.geometry?.dispose?.(); }); return el;
}
/** Thu nhỏ từng nửa một cho mịn. */
function thu(a: HTMLCanvasElement, w: number, h: number) { while (a.width > w * 1.99) { const b = document.createElement('canvas'); b.width = max(w, a.width >> 1); b.height = max(h, a.height >> 1); const c = b.getContext('2d')!; c.imageSmoothingQuality = 'high'; c.drawImage(a, 0, 0, b.width, b.height); a = b; } return a; }
(window as never as Record<string, unknown>).anhCanh = (id: string, W: number, H: number, chat: number) => { const t0 = performance.now(), a = thu(chup(id, W * 2, H * 2), W, H), u = a.toDataURL('image/webp', chat); console.info(id, (performance.now() - t0) | 0, 'ms'); return u; };
if (q_.has('xem')) for (const id of (q_.get('ds') ?? 'de').split(',')) { const [W, H] = (q_.get('co') ?? '1500x640').split('x').map(Number), n = NOI.find((x) => x.id === id)!, a = chup(id, W, H), el = document.createElement('canvas'); el.width = W; el.height = H; el.style.display = 'block'; const c = el.getContext('2d')!, g = c.createLinearGradient(0, -H * 0.5, 0, H * CHAN); for (const [k, m] of n.troi) g.addColorStop(k, m); c.fillStyle = g; c.fillRect(0, 0, W, H); c.drawImage(a, 0, 0); document.body.append(el); await new Promise(requestAnimationFrame); }
document.title = 'xong';
