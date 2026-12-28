// Người thật cử động: khớp mượt, chân bám đất, thở, chớp mắt, đảo mắt, nắm tay, nói theo từng tiếng.
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, Group, type Material, Mesh, MeshLambertMaterial, type MeshLambertMaterialParameters, Quaternion, SphereGeometry, SRGBColorSpace, Vector3, Matrix4, Euler, type Bone } from 'three';
import { coNguoi, diem, layDang, luoiDa, luoiToc, nhaChung, tex, type Lod, type TenDang, type TenToc } from './kho.ts';
import { Than, type Net } from './than.ts';
import { luoiAo, texAo, type Do } from './ao.ts';

const { PI, sin, cos, abs, min, max, acos, hypot, random } = Math, TAU = PI * 2;
const kep = (x: number, a = 0, b = 1) => min(b, max(a, x)), tron = (a: number, b: number, k: number) => a + (b - a) * k, em = (x: number) => { x = kep(x); return x * x * (3 - 2 * x); };
export type Ben = 'T' | 'P'; const HAI: readonly Ben[] = ['T', 'P'];

// ---------- Tư thế: một dãy số, trộn được với nhau ----------
export const HONG = 0, XHONG = 3, LUNG = 6, DAU = 9, TAY = { T: 12, P: 20 } as const, CHAN = { T: 28, P: 33 } as const, SO = 38;
export type The = Float32Array;
/** Một tay: bắp (x âm là đưa ra trước, z dương là dang sang trái), khuỷu gập, xoay cẳng, cổ tay ngửa, cổ tay nghiêng, nắm. */
export type Tay = [bx?: number, by?: number, bz?: number, khuyu?: number, xoan?: number, cox?: number, coz?: number, nam?: number];
export type Chan = [dx?: number, dy?: number, dz?: number, goi?: number, ban?: number];
export interface MauThe { hong?: [number, number, number]; xhong?: [number, number, number]; lung?: [number, number, number]; dau?: [number, number, number]; tay?: Tay; T?: Tay; P?: Tay; chan?: Chan; cT?: Chan; cP?: Chan }
const TAY0: Required<Tay> = [0.06, 0, 0.13, 0.24, 0.35, 0, 0, 0.32] as Required<Tay>;
/** Dựng tư thế từ mẫu. `tay`, `chan` là chung hai bên, bên phải tự soi gương. */
export function the(m: MauThe = {}, o: The = new Float32Array(SO)): The {
  o.fill(0); const dat = (i: number, a?: readonly (number | undefined)[]) => a?.forEach((x, k) => { if (x !== undefined) o[i + k] = x; });
  dat(HONG, m.hong); dat(XHONG, m.xhong); dat(LUNG, m.lung); dat(DAU, m.dau);
  for (const s of HAI) { const g = s === 'T' ? 1 : -1, a = m[s] ?? m.tay ?? [], b = m[s === 'T' ? 'cT' : 'cP'] ?? m.chan ?? [], q = TAY0.map((x, i) => a[i] ?? x); q[1] *= g; q[2] *= g; q[6] *= g; dat(TAY[s], q); dat(CHAN[s], [b[0] ?? 0, (b[1] ?? 0.12) * g, (b[2] ?? 0.05) * g, b[3] ?? 0.03, b[4] ?? 0]); }
  return o;
}

// ---------- Dáng đi: góc khớp đo theo từng phần mười của một chu kì bước ----------
const DI = { hong: [30, 25, 16, 6, -4, -10, -5, 12, 26, 31], goi: [4, 16, 18, 10, 5, 10, 35, 60, 50, 15], ban: [0, -5, 4, 8, 10, 5, -16, -8, 1, 2] }, CHAY = { hong: [42, 36, 22, 4, -12, -14, 8, 36, 52, 50], goi: [22, 40, 40, 26, 18, 36, 84, 106, 80, 34], ban: [4, 14, 20, 6, -20, -24, -10, 0, 4, 5] };
const doc = (a: number[], p: number) => { p = (((p % 1) + 1) % 1) * 10; const i = Math.floor(p), k = p - i, w = (j: number) => a[(i + j + 10) % 10], [a0, a1, a2, a3] = [w(-1), w(0), w(1), w(2)]; return ((a1 + 0.5 * k * (a2 - a0 + k * (2 * a0 - 5 * a1 + 4 * a2 - a3 + k * (3 * (a1 - a2) + a3 - a0)))) * PI) / 180; };
/** Bước đi hay chạy. `p` là số chu kì đã bước, `v` mét mỗi giây, `H` chiều cao. Chân tự bám đất khi ghi ra xương. */
export function buocDi(o: The, p: number, v: number, H: number, len = 0) {
  const r = em((v / Math.sqrt(H * 9.8) - 0.42) / 0.3), m = r > 0 ? 1 : kep(0.35 + v / (H * 0.75), 0, 1), k = (a: 'hong' | 'goi' | 'ban', q: number) => tron(doc(DI[a], q) * m, doc(CHAY[a], q) * kep(0.72 + v * 0.05, 0.7, 1.08), r), s = sin(p * TAU), c = cos(p * TAU);
  the({ lung: [tron(0.04, 0.17 + min(0.12, v * 0.014), r), -c * tron(0.09, 0.2, r) * m, 0], dau: [tron(-0.02, -0.12, r), c * tron(0.05, 0.12, r) * m, 0] }, o);
  o[XHONG + 1] = c * tron(0.07, 0.12, r) * m; o[XHONG + 2] = s * 0.035 * m; o[XHONG] = r * 0.07; o[HONG] = s * tron(0.022, 0.012, r) * m; o[HONG + 1] = -tron(0.004, 0.03, r) + r * 0.055 * max(0, cos((p * 2 + 0.05) * TAU) * -1);
  for (const S of HAI) { const g = S === 'T' ? 1 : -1, q = p + (g > 0 ? 0 : 0.5), a = TAY[S], b = CHAN[S], w = cos(q * TAU + 0.35); o[b] = -k('hong', q); o[b + 1] = 0.07 * g; o[b + 2] = 0.03 * g; o[b + 3] = k('goi', q); o[b + 4] = -k('ban', q);
    o[a] = tron(0.05 + w * 0.36 * m, 0.22 + w * 0.82 * kep(v / 5, 0.6, 1.1), r); o[a + 1] = tron(0, -0.28, r) * g; o[a + 2] = tron(0.12, 0.2, r) * g; o[a + 3] = tron(0.3 - w * 0.16 * m, 1.55 - w * 0.22, r); o[a + 4] = tron(0.4, 0.15, r); o[a + 5] = 0; o[a + 6] = 0; o[a + 7] = tron(0.35, 0.78, r); }
  void len; return o;
}
/** Bước dài bao nhiêu mét trong một chu kì, để chân không trượt trên mặt đất. */
export const daiBuoc = (v: number, H: number) => { const r = em((v / Math.sqrt(H * 9.8) - 0.42) / 0.3); return tron(H * kep(0.42 + v * 0.34, 0.45, 0.86), H * kep(0.95 + v * 0.13, 0.9, 1.75), r); };

// ---------- Nét mặt ----------
type Mat = Partial<Record<Net, number>>;
export const VE_MAT: Record<string, Mat> = { vui: { cuoi: 0.92, ha: 0.14, maylen: 0.15 }, cuoi: { cuoi: 1.15, ha: 0.72, nheo: 0.3, maylen: 0.3 }, binh: { cuoi: 0.28, maylen: 0.08 }, buon: { buon: 0.8, maybuon: 0.9 }, lo: { maybuon: 0.9, ha: 0.12, momat: 0.25 }, gian: { maycau: 1, be: 0.35, buon: 0.35 }, ngac: { momat: 0.95, maylen: 1, ha: 0.55, tron: 0.25 }, quyet: { maycau: 0.6, be: 0.45 }, ngu: { nham: 1, ha: 0.06 }, khoc: { buon: 1, nham: 0.72, maybuon: 1, ha: 0.32 },
  // Người hiện nhỏ trên màn hình thì nét mặt phải rõ hơn ngoài đời một chút
  vui2: { cuoi: 1.05, ha: 0.28, maylen: 0.25 }, cuoi2: { cuoi: 1.2, ha: 0.85, nheo: 0.28, maylen: 0.35 }, lo2: { maybuon: 1.2, ha: 0.42, tron: 0.35, momat: 0.7, maylen: 0.5 } };
// Tiếng Việt mỗi tiếng một nhịp miệng: phụ âm môi thì mím, nguyên âm tròn thì chúm, còn lại thì há.
const DAUTHANH = /[̣̀́̃̉]/g; interface Tieng { moi: boolean; ha: number; tron: number; be: number; cuoi: number; dai: number }
const bangTieng = new Map<string, Tieng>();
function tieng(w: string): Tieng { let t = bangTieng.get(w); if (t) return t; const s = w.toLowerCase().normalize('NFD').replace(DAUTHANH, '').normalize('NFC').replace(/[^\p{L}]/gu, ''), v = /[aăâeêioôơuưy]+/.exec(s)?.[0] ?? 'ơ', cuoi = s.at(-1) ?? ''; const tr = /[oôuư]/.test(v[0]) && !/^o[ae]/.test(v) ? (v[0] === 'ư' ? 0.25 : v[0] === 'o' ? 0.6 : 0.95) : /[ou]$/.test(v) && v.length > 1 ? 0.5 : 0, mo = /a|ă/.test(v) ? 0.85 : /[oâơ]/.test(v) ? 0.6 : /[eêô]/.test(v) ? 0.45 : 0.28; t = { moi: /^(b|m|p|v|ph)/.test(s), ha: mo, tron: tr, be: 0, cuoi: /[eêiy]/.test(v) && !tr ? 0.35 : 0, dai: /[mp]$/.test(cuoi) ? 0.8 : 1 }; bangTieng.set(w, t); return t; }

// ---------- Khớp hai đốt ----------
const A = new Vector3(), B = new Vector3(), N = new Vector3(), Pp = new Vector3(), E = new Vector3(), Y = new Vector3(), Z = new Vector3(), X = new Vector3(), Mt = new Matrix4(), Q1 = new Quaternion(), Q2 = new Quaternion(), Eu = new Euler();
/** Đặt đốt trên từ `S` với tới `T`, khuỷu hay gối chỉ về phía `p`. Trả góc gập. */
function haiDot(S: Vector3, T: Vector3, a: number, b: number, p: Vector3, tay: boolean, ra: Quaternion) {
  N.copy(T).sub(S); const l = N.length() || 1e-4, L = kep(l, abs(a - b) + 0.05, (a + b) * 0.998); N.divideScalar(l); Pp.copy(p).addScaledVector(N, -p.dot(N)); if (Pp.lengthSq() < 1e-6) Pp.set(0, 0, 1).addScaledVector(N, -N.z); Pp.normalize();
  const cA = kep((a * a + L * L - b * b) / (2 * a * L), -1, 1); E.copy(N).multiplyScalar(cA).addScaledVector(Pp, Math.sqrt(1 - cA * cA)); Y.copy(E).negate(); Z.copy(Pp).addScaledVector(E, -Pp.dot(E)).normalize(); if (tay) Z.negate(); X.copy(Y).cross(Z); ra.setFromRotationMatrix(Mt.makeBasis(X, Y, Z)); return PI - acos(kep((a * a + b * b - L * L) / (2 * a * b), -1, 1));
}

export interface Ve { dang: TenDang; cao: number; do: Do; toc?: TenToc; mauToc?: string; da?: string; /** Có đuôi tóc xoã sau lưng (kiểu cột đuôi gà). */ duoi?: boolean; bui?: 'thap' | 'cao'; rau?: string; /** Màu giày hài; bỏ trống thì đi chân đất. */ giay?: string; lod?: Lod; boc?: <T extends Material>(m: T) => T; tran?: boolean }
const DA_GOC: Record<TenDang, string> = { betrai: '#e2b492', begai: '#e6ba9a', nam: '#d9a984', nu: '#e6bb9d', ong: '#c08562', ba: '#cf9d7a' };
const mauDa = (d: TenDang, da?: string) => { const c = new Color('#ffffff'); if (!da) return c; const a = new Color(da), b = new Color(DA_GOC[d]); c.setRGB(kep(a.r / b.r, 0.45, 1.12), kep(a.g / b.g, 0.42, 1.12), kep(a.b / b.b, 0.4, 1.12)); return c.lerp(new Color('#ffffff'), 0.25); };
let soiToc: CanvasTexture | null = null;
/** Sợi tóc cho búi và râu: vệt dọc đậm nhạt, thưa dần về ngọn. */
function toSoi() { if (soiToc) return soiToc; const el = document.createElement('canvas'); el.width = 128; el.height = 128; const c = el.getContext('2d')!; for (let i = 0; i < 260; i++) { const x = random() * 128, g = 120 + random() * 135, d = 60 + random() * 68; c.strokeStyle = `rgb(${g},${g},${g})`; c.lineWidth = 0.8 + random() * 1.3; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + random() * 8 - 4, d * 0.6, 64 + (x - 64) * (0.95 - random() * 0.12), d); c.stroke(); } soiToc = new CanvasTexture(el); soiToc.colorSpace = SRGBColorSpace; nhaChung.add(soiToc); return soiToc; }
/** Lưới tròn xoay lệch: dùng cho búi tóc. */
function qua(rx: number, ry: number, rz: number, n = 14, m = 9) { const p: number[] = [], u: number[] = [], I: number[] = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, b = (j / m) * PI, r = sin(b) * (1 + 0.05 * sin(a * 3 + b * 5)); p.push(cos(a) * r * rx, cos(b) * ry, sin(a) * r * rz); u.push(i / n + 0.4 * (j / m), 0.1 + 0.35 * (j / m)); if (i < n && j < m) { const q = j * (n + 1) + i; I.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); } } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(u), 2)); g.setIndex(I); g.computeVertexNormals(); return g; }

export class NguoiThat {
  readonly t: Than; readonly root: Group; readonly ve: Ve; readonly H: number; readonly L: number;
  /** Tư thế muốn tới và tư thế đang đứng. */
  readonly dich = the(); readonly nay = the(); nhanh = 12;
  /** Bàn chân ghim ở đâu (thân đứng ở gốc, đơn vị phần của chân), `ghim` 0 là buông theo khớp. */
  readonly cho: Record<Ben, Vector3> = { T: new Vector3(0.13, 0, 0), P: new Vector3(-0.13, 0, 0) }; ghim = 0; private g = 0;
  /** Bám đất: hông tự hạ hay nâng để bàn chân thấp nhất chạm đất. */ bam = 1;
  /** Tay với tới một điểm theo toạ độ của `root` cha (mét, trước khi phóng), kèm hướng khuỷu và mức. */
  readonly voi: Record<Ben, { p: Vector3; khuyu: Vector3; k: number; kNay: number; ngua?: number }> = { T: { p: new Vector3(), khuyu: new Vector3(0.6, -0.8, -0.35), k: 0, kNay: 0 }, P: { p: new Vector3(), khuyu: new Vector3(-0.6, -0.8, -0.35), k: 0, kNay: 0 } };
  /** Nhìn về một điểm trong toạ độ thế giới. */ nhinToi: Vector3 | null = null; readonly liec = { x: 0, y: 0 }; private lx = 0; private ly = 0; private dn = 0; private dg = 0;
  /** Ngón trỏ duỗi ra để chỉ, 0 tới 1. */ readonly tro: Record<Ben, number> = { T: 0, P: 0 };
  mat: Mat = {}; private matNay: Record<string, number> = {}; mo = 1; private chop = 1 + random() * 3; private lieu = random() * 100; tho = 1; private so = 0; private loi: { ds: Tieng[]; t: number; nhip: number; song?: Float32Array; don?: Float32Array } | null = null; noi = false; private mau: Tieng[] = 'xin chào cả nhà mình cùng nghe câu chuyện này nhé ở đây vui lắm bạn ơi'.split(' ').map(tieng);
  readonly chat: (o: MeshLambertMaterialParameters) => MeshLambertMaterial; readonly vlDa: MeshLambertMaterial; private rieng: { dispose(): void }[] = []; private viDon: Record<Ben, Vector3>;
  constructor(v: Ve) {
    this.ve = v; this.H = v.cao; const lod = v.lod ?? 0, boc = v.boc ?? (<T extends Material>(m: T) => m), d = v.do; this.t = new Than(v.dang, v.cao); this.root = this.t.root; const K = this.t.k; this.L = K.chan[0] + K.chan[1];
    const chat = (this.chat = (o: MeshLambertMaterialParameters) => { const m = boc(new MeshLambertMaterial(o)); this.rieng.push(m); return m; });
    const tay = d.tay ?? 'dai', ong = d.ong ?? 'dai', V = ['dau', 'co', 'bantay', 'banchan', 'mat', 'rang', 'cang', 'cangtay']; if (d.tran) V.push('than', 'duitren'); if (v.giay) V.splice(V.indexOf('banchan'), 1); if (d.tran || tay === 'coc' || tay === 'khong') V.push('baptay'); if (ong === 'dui' || ong === 'lung') V.push('duiduoi');
    this.vlDa = chat({ map: tex('da-' + v.dang), color: mauDa(v.dang, v.da), emissive: '#1a0f0a' }); this.t.mac(luoiDa(v.dang, V, lod), this.vlDa, true); this.t.mac(luoiAo(v.dang, d, lod), chat({ map: texAo(d, lod ? 256 : 512), side: DoubleSide }));
    const k = layDang(v.dang).h.khop, mt = v.mauToc ?? '#1d1613', dinh = k.dinh[1], dau = k.dau, R = (dinh - dau[1]) * 0.5;
    if (v.toc) for (const p of v.toc === 'duoi' && v.duoi !== false && !v.bui ? (['I', 'D'] as const) : (['I'] as const)) { const m = new Mesh(luoiToc(v.toc, v.dang, lod, p), chat({ map: tex('toc-' + v.toc), color: mt, alphaTest: 0.4, side: DoubleSide })); m.castShadow = true; m.frustumCulled = false; this.t.gan('dau', m); }
    if (v.bui) { const g = qua(R * (v.bui === 'cao' ? 0.34 : 0.5), R * (v.bui === 'cao' ? 0.36 : 0.42), R * (v.bui === 'cao' ? 0.34 : 0.4)), m = new Mesh(g, chat({ map: toSoi(), color: mt })); this.rieng.push(g); m.frustumCulled = false; m.castShadow = true; if (v.bui === 'cao') m.position.set(0, dinh + R * 0.12, dau[2] - R * 0.1); else m.position.set(0, dau[1] + R * 0.95, dau[2] - R * 1.12); this.t.gan('dau', m); }
    if (v.rau) this.rauDai(v.rau, k.dau as [number, number, number], R, chat);
    if (v.giay) { const c = this.moc(), L = c.mui[2] - c.chan[2] + 0.05 * v.cao, g = new SphereGeometry(1, 12, 8), m = chat({ color: v.giay }); this.rieng.push(g); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) < -0.45) p.setY(i, -0.45); if (p.getZ(i) > 0.4 && p.getY(i) > 0) p.setY(i, p.getY(i) * 0.55); } g.computeVertexNormals(); } for (const s of [-1, 1]) { const o = new Mesh(g, m); o.castShadow = true; o.frustumCulled = false; o.scale.set(L * 0.23, L * 0.34, L * 0.56); o.position.set(s * (c.chan[0] * 0.5 + c.mui[0] * 0.5), L * 0.145, (c.chan[2] + c.mui[2]) / 2 - L * 0.02); this.deo(s > 0 ? 'chanT' : 'chanP', o); } }
    this.viDon = { T: this.t.x.bapT.position.clone(), P: this.t.x.bapP.position.clone() }; this.nay.set(this.dich); this.nhip(0);
  }
  /** Râu dài: hai lớp sợi rủ từ cằm. */
  private rauDai(mau: string, dau: [number, number, number], R: number, chat: (o: MeshLambertMaterialParameters) => Material) {
    const w = R * 0.62, l = R * (mau === '#2a1d19' ? 0.8 : 1.6), P: number[] = [], U: number[] = [], I: number[] = [], n = 8, m = 5; for (let c = 0; c < 2; c++) for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = (i / n - 0.5) * 2, k = j / m, r = w * (1 - 0.62 * k * k) * (1 - c * 0.25); P.push(a * r, -k * l * (1 - 0.3 * a * a), (1 - a * a) * R * 0.2 * (1 - 0.4 * k) - c * R * 0.07 + sin(k * 2.4) * R * 0.09); U.push(i / n, k * 0.98); if (i < n && j < m) { const q = c * (n + 1) * (m + 1) + j * (n + 1) + i; I.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); } }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(U), 2)); g.setIndex(I); g.computeVertexNormals(); this.rieng.push(g); const o = new Mesh(g, chat({ map: toSoi(), color: mau, alphaTest: 0.35, side: DoubleSide })); o.frustumCulled = false; o.position.set(0, dau[1] + R * 0.2, dau[2] + R * 0.95); this.t.gan('dau', o);
  }
  /** Thứ cần dọn cùng người này. */
  nho(...o: { dispose(): void }[]) { this.rieng.push(...o); }
  /** Khuôn sọ kể cả tóc, tính bằng mét: tâm z, nửa rộng, nửa sâu, đỉnh. */
  so_() { const p = diem(this.ve.dang), k = layDang(this.ve.dang).h.khop, s = this.t.root.scale.x; let x1 = 0, z0 = 9, z1 = -9; for (let i = 0; i < p.length; i += 3) if (p[i + 1] > k.dinh[1] - 0.95) { x1 = max(x1, p[i]); z0 = min(z0, p[i + 2]); z1 = max(z1, p[i + 2]); } return { z: ((z0 + z1) / 2) * s, x: x1 * s, r: ((z1 - z0) / 2) * s, y: (k.dinh[1] - this.t.k.day) * s }; }
  /** Đỉnh đầu cao hơn khớp cổ bao nhiêu, tính theo phần chiều cao. */
  get so_1() { const k = layDang(this.ve.dang).h.khop; return (k.dinh[1] - k.dau[1]) / (k.dinh[1] - k.day[1]); }
  /** Gắn đồ vào xương theo toạ độ của người đang đứng thẳng, tính bằng mét, chân ở 0. */
  deo(xuong: string, o: Group | Mesh) { const s = this.t.root.scale.x; o.scale.multiplyScalar(1 / s); o.position.divideScalar(s); o.position.y += this.t.k.day; this.t.gan(xuong, o); }
  /** Các mốc trên người đứng thẳng, tính bằng mét. */
  moc() { const k = layDang(this.ve.dang).h.khop, s = this.t.root.scale.x, y = (a: number) => (a - this.t.k.day) * s; return { dinh: y(k.dinh[1]), dau: y(k.dau[1]), dauZ: k.dau[2] * s, co: y(k.co[1]), vai: y(k.bapT[1]), vaiX: k.bapT[0] * s, hong: y(k.duiT[1]), goi: y(k.goiT[1]), chan: [k.chanT[0] * s, y(k.chanT[1]), k.chanT[2] * s] as [number, number, number], mui: [k.muiT[0] * s, 0, k.muiT[2] * s] as [number, number, number], R: ((k.dinh[1] - k.dau[1]) / 2) * s }; }
  /** Nói một câu: miệng chạy theo từng tiếng trong `giay` giây. */
  doc(chu: string, giay?: number, song?: Float32Array) {
    const ds = chu.split(/\s+/).filter((x) => /\p{L}/u.test(x)).map(tieng); if (!ds.length) return; let don: Float32Array | undefined;
    if (song) { don = new Float32Array(song.length); let s = 0; for (let i = 0; i < song.length; i++) don[i] = s += song[i] > 0.12 ? 1 : 0; if (s) for (let i = 0; i < don.length; i++) don[i] /= s; else don = undefined; }
    this.loi = { ds, t: 0, nhip: giay ? kep(giay / ds.length, 0.12, 0.5) : 0.235, song: don && song, don };
  }
  get dangNoi() { return !!this.loi; }
  get dangChop() { return this.chop < 0; }
  im() { this.loi = null; this.noi = false; }
  /** Chỗ lòng bàn tay, theo toạ độ thế giới. */
  long(s: Ben, ra = new Vector3()) { const b = this.t.x['tay' + s]; return ra.set((s === 'T' ? -1 : 1) * 0.16, -this.t.k.tay[1] * 0.36, 0.05).applyMatrix4(b.matrixWorld); }
  /** Một nhịp: trôi về tư thế muốn, thêm hơi thở, ánh mắt, rồi ghi ra xương. */
  nhip(dt: number) {
    const a = this.nay, d = this.dich, k = dt <= 0 ? 1 : 1 - Math.exp(-dt * this.nhanh); for (let i = 0; i < SO; i++) a[i] += (d[i] - a[i]) * k; this.g += ((this.ghim ? 1 : 0) - this.g) * k; this.so += dt; this.xuong(dt); this.nets(dt);
  }
  private xuong(dt: number) {
    const x = this.t.x, a = this.nay, L = this.L, t = this.so + this.lieu, tho = sin(t * 1.75) * this.tho, q = (b: Bone, X: number, Y_: number, Z_: number) => b.quaternion.setFromEuler(Eu.set(X, Y_, Z_));
    // Người đứng yên vẫn đung đưa rất nhẹ
    const yen = this.g * 0.5 * kep(this.tho), la = sin(t * 0.55) * 0.018 * yen, lb = sin(t * 0.37 + 1) * 0.012 * yen;
    x.hong.position.set((a[HONG] + la) * L, this.t.hongY + a[HONG + 1] * L, (a[HONG + 2] + lb) * L); q(x.hong, a[XHONG], a[XHONG + 1], a[XHONG + 2] - la * 1.2); const l0 = a[LUNG], l1 = a[LUNG + 1], l2 = a[LUNG + 2] + la * 1.4;
    q(x.lung, l0 * 0.34, l1 * 0.3, l2 * 0.34); q(x.bung, l0 * 0.36, l1 * 0.35, l2 * 0.36); q(x.nguc, l0 * 0.3 - tho * 0.011, l1 * 0.35, l2 * 0.3);
    // Nhìn theo: đầu xoay trước, mắt liếc phần còn lại
    let hx = 0, hy = 0; if (this.nhinToi) { this.t.root.updateWorldMatrix(true, false); x.nguc.updateWorldMatrix(true, false); x.co.updateWorldMatrix(false, false); A.copy(this.nhinToi); x.nguc.worldToLocal(A); A.y -= x.co.position.y + 0.8; hy = kep(Math.atan2(A.x, max(0.01, A.z)), -1.15, 1.15); if (A.z < 0) hy = (A.x > 0 ? 1 : -1) * 1.15; hx = kep(-Math.atan2(A.y, hypot(A.x, A.z)), -0.5, 0.6); }
    const kk = dt <= 0 ? 1 : 1 - Math.exp(-dt * 5); this.dg += (hy * 0.72 - this.dg) * kk; this.dn += (hx * 0.7 - this.dn) * kk; const noi = this.loi || this.noi ? 1 : 0, d0 = a[DAU] + this.dn + (noi ? sin(t * 5.1) * 0.035 + sin(t * 2.3) * 0.03 : sin(t * 0.9) * 0.012) + tho * 0.006, d1 = a[DAU + 1] + this.dg + sin(t * 0.43) * 0.05 * this.tho * (this.nhinToi ? 0.3 : 1), d2 = a[DAU + 2] + sin(t * 0.61) * 0.02 + noi * sin(t * 3.1) * 0.03; q(x.co, d0 * 0.4, d1 * 0.4, d2 * 0.4); q(x.dau, d0 * 0.6, d1 * 0.6, d2 * 0.6);
    // Chân
    let thap = 1e9; for (const s of HAI) { const b = CHAN[s], g = s === 'T' ? 1 : -1; Q1.setFromEuler(Eu.set(a[b], a[b + 1], a[b + 2])); x['dui' + s].quaternion.copy(x.hong.quaternion).invert().multiply(Q1); let goi = a[b + 3], ban = a[b + 4];
      if (this.g > 0.01) { A.copy(x['dui' + s].position).applyQuaternion(x.hong.quaternion).add(x.hong.position); B.copy(this.cho[s]).multiplyScalar(L); B.y += this.goiChan; const p = new Vector3(g * 0.28 * (1 + max(0, -a[HONG + 1]) * 1.2), 0, 1), f = haiDot(A, B, this.t.k.chan[0], this.t.k.chan[1], p, false, Q2); Q1.slerp(Q2, this.g); x['dui' + s].quaternion.copy(x.hong.quaternion).invert().multiply(Q1); goi = tron(goi, f, this.g); }
      q(x['goi' + s], goi, 0, 0); Q2.setFromEuler(Eu.set(goi, 0, 0)); Q2.premultiply(Q1); // cẳng chân trong toạ độ gốc
      const c = x['chan' + s].quaternion; if (this.g > 0.01) { c.copy(Q2).invert().multiply(new Quaternion().setFromEuler(Eu.set(0, g * 0.22, 0))); Q1.setFromEuler(Eu.set(ban, 0, 0)); c.slerpQuaternions(Q1, c.clone(), this.g); } else c.setFromEuler(Eu.set(ban, 0, 0));
      if (this.bam && this.g < 0.99) { for (const [py, pz] of [[-this.goiChan, -0.35], [-this.goiChan, 1.15]]) { A.set(0, py, pz).applyQuaternion(c).add(x['chan' + s].position).applyQuaternion(x['goi' + s].quaternion).add(x['goi' + s].position).applyQuaternion(x['dui' + s].quaternion).add(x['dui' + s].position).applyQuaternion(x.hong.quaternion).add(x.hong.position); thap = min(thap, A.y); } } }
    if (this.bam && this.g < 0.99) x.hong.position.y -= (thap - max(0, a[HONG + 1]) * L) * this.bam * (1 - this.g);
    // Vai và tay
    for (const s of HAI) { const b = TAY[s], g = s === 'T' ? 1 : -1, V = this.voi[s]; V.kNay += (V.k - V.kNay) * kk; Q1.setFromEuler(Eu.set(a[b], a[b + 1], a[b + 2])); const tr = kep(acos(kep(Y.set(0, 1, 0).applyQuaternion(Q1).y, -1, 1)) / PI), nang = em((tr - 0.35) / 0.6); let khuyu = a[b + 3];
      const don = x['don' + s]; q(don, 0, -g * em(tr * 1.6) * 0.12 * (a[b] < 0 ? 1 : -0.6), g * (-0.2 + nang * 0.62 + tho * 0.012)); const bap = x['bap' + s]; bap.position.copy(this.viDon[s]).multiplyScalar(0.92);
      Q2.copy(don.quaternion).invert(); if (V.kNay > 0.01) { this.t.root.updateWorldMatrix(false, false); don.updateWorldMatrix(true, false); const w = this.t.root; Mt.copy(w.matrix).invert(); A.copy(V.p).applyMatrix4(Mt); const ns = new Matrix4().copy(w.matrixWorld).invert().multiply(don.matrixWorld); B.copy(bap.position).applyMatrix4(ns); const qd = new Quaternion().setFromRotationMatrix(ns), qk = new Quaternion(), f = haiDot(B.clone(), A.clone(), this.t.k.tay[0], this.t.k.tay[1] * 1.32, V.khuyu, true, qk); qk.premultiply(qd.invert()); bap.quaternion.copy(Q2).multiply(Q1).slerp(qk, V.kNay); khuyu = tron(khuyu, f, V.kNay); } else bap.quaternion.copy(Q2).multiply(Q1);
      const xo = a[b + 4]; q(x['khuyu' + s], -khuyu, 0, 0); x['khuyu' + s].quaternion.multiply(Q1.setFromEuler(Eu.set(0, xo * g * 0.5, 0))); q(x['tay' + s], a[b + 5], xo * g * 0.5, a[b + 6]);
      const nam = a[b + 7] + sin(t * 0.8 + g) * 0.025; for (const [n, m1, m2] of [['tro', 1.25, 1.75], ['ngon', 1.45, 1.8]] as const) { const w = n === 'tro' ? nam * (1 - this.tro[s] * 0.94) : nam; q(x[n + '1' + s], 0, 0, -g * w * m1); q(x[n + '2' + s], 0, 0, -g * w * m2); } q(x['cai1' + s], 0, -g * nam * 0.5, -g * nam * 0.35); q(x['cai2' + s], 0, 0, -g * nam * 0.7); }
  }
  /** Cổ chân cao hơn đất bao nhiêu trên lưới gốc. */
  private get goiChan() { const k = layDang(this.ve.dang).h.khop; return k.chanT[1] - k.day[1]; }
  private nets(dt: number) {
    this.chop -= dt; let nham = 0; if (this.chop < 0) { nham = this.chop > -0.07 ? -this.chop / 0.07 : max(0, 1 + (this.chop + 0.07) / 0.1); if (this.chop < -0.17) this.chop = random() < 0.18 ? 0.12 : 1.6 + random() * 3.6; }
    // Mắt đảo từng cái nhanh rồi dừng, như người thật
    if (random() < dt * 0.7) { this.lx = (random() - 0.5) * 0.34; this.ly = (random() - 0.5) * 0.16; } if (random() < dt * 0.9) this.lx = this.ly = 0; const e = dt <= 0 ? 1 : 1 - Math.exp(-dt * 26); this.liec.x += (this.lx + this.dg * 0.32 - this.liec.x) * e; this.liec.y += (this.ly - this.dn * 0.32 - this.liec.y) * e; this.t.nhin(kep(this.liec.x, -0.5, 0.5), kep(this.liec.y, -0.3, 0.3));
    const m: Record<string, number> = {}; for (const [k, v] of Object.entries(this.mat)) m[k] = v!; let L = this.loi; if (!L && this.noi) L = this.loi = { ds: this.mau, t: random() * 2, nhip: 0.24 };
    if (L) { L.t += dt; const o = L.t * 40, oi = Math.floor(o), het = L.don && oi >= L.don.length, p = L.don ? (het ? 1e9 : L.don[oi] * L.ds.length * 0.9999) : L.t / L.nhip, i = Math.floor(p), f = p - i, to = L.song && !het ? kep(L.song[oi] * 1.25) : 1; if (i >= L.ds.length) { if (this.noi) L.t = 0; else this.loi = null; } else { const w = L.ds[i], mo = to * (w.moi && f < 0.24 ? 0 : L.song ? 0.45 + 0.55 * sin(kep(f) * PI) : sin(kep((f - (w.moi ? 0.12 : 0)) / 0.95) * PI) ** 0.7); m.ha = max((m.ha ?? 0) * 0.35, w.ha * mo * 0.62); m.tron = w.tron * mo * 0.9; m.be = w.moi && f < 0.24 ? 0.85 : 0; m.cuoi = (m.cuoi ?? 0) * (w.tron ? 0.45 : 0.8) + w.cuoi * mo * 0.5; m.maylen = max(m.maylen ?? 0, i % 5 === 0 ? 0.45 * sin(f * PI) : 0); } if (!this.noi && this.loi && this.loi.ds === this.mau) this.loi = null; }
    const g = dt <= 0 ? 1 : 1 - Math.exp(-dt * 22), n: Record<string, number> = {}; for (const k of new Set([...Object.keys(m), ...Object.keys(this.matNay)])) { const v = (this.matNay[k] ?? 0) + ((m[k] ?? 0) - (this.matNay[k] ?? 0)) * g; if (v > 0.004 || m[k]) this.matNay[k] = v; else delete this.matNay[k]; n[k] = v; } n.nham = max(n.nham ?? 0, nham); this.t.mat(n);
  }
  don() { this.t.don(); for (const r of this.rieng) r.dispose(); }
}
/** Thả hai tay khỏi chỗ đang với tới. */
export const thaTayTu = (n: NguoiThat) => { for (const s of HAI) { n.voi[s].k = 0; n.tro[s] = 0; } };
export const sanSang = (v: Pick<Ve, 'dang' | 'toc'>) => coNguoi(v.dang, v.toc);
