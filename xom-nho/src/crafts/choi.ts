// Mang món đồ bé vừa làm ra sân chơi: hình bé tô thành da của mô hình 3D, bạn trong xóm chơi cùng.
import { BufferGeometry, CanvasTexture, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, SRGBColorSpace, Vector3, type Object3D } from 'three';
import { INK, type Ctx } from '../art/figures.ts';
import { chanChay, phat, sfx } from '../audio.ts';
import { Clay, toon, type V3 } from '../stories/clay.ts';
import type { DienVien } from '../stories/dien-vien.ts';
import { docChuyen } from '../stories/kich-ban.ts';
import type { Kit } from '../stories/kit.ts';
import { sanKhau, type SanKhau, type Them } from '../stories/san-khau.ts';
import { BIEN, TAU, an, giay, to, tron, tua, type Bai, type XY } from './do-nghe.ts';
import { PL, canhCC, cau, loThung, matSao, quayBia, thanhPham, veTranh } from './mon.ts';
import { CHOI_TET } from './choi-tet.ts';
import { canChuyen } from '../stories/nguoi-chuyen.ts';
import { sanNguoi } from '../nguoi/san.ts';
import { taiThu } from '../thu/kho-thu.ts';
import type { TenThu } from '../thu/thu.ts';

const { PI, sin, cos, abs, max, min, hypot, sqrt, floor, exp } = Math;
const VAI = `loai: Chơi
vai be = Bé | be ao:#e8a530 quan:#5a4a3a toc:ngan
vai ban = Bạn | be nu ao:#f3a9bd quan:#7a4a5a toc:bim
vai ong = Ông | gia ao:#8a6a48 raubac
`;
const TRE = '#d2a94e';

/* ---- Dựng hình từ tấm vẽ ---- */
export type Ba = [XY, XY, XY];
/** Lưới vuông phủ một phần tấm vẽ. */
export const o = (n = 10, x0 = -BIEN, y0 = -BIEN, x1 = BIEN, y1 = BIEN): Ba[] => Array.from({ length: n * n }, (_, i) => { const a = i % n, b = floor(i / n), X = (k: number) => x0 + ((x1 - x0) * k) / n, Y = (k: number) => y0 + ((y1 - y0) * k) / n; return [[[X(a), Y(b)], [X(a), Y(b + 1)], [X(a + 1), Y(b + 1)]], [[X(a), Y(b)], [X(a + 1), Y(b + 1)], [X(a + 1), Y(b)]]] as Ba[]; }).flat();
const uv = (x: number, y: number): XY => [(x + BIEN) / (2 * BIEN), 1 - (y + BIEN) / (2 * BIEN)];
/** Biến các tam giác trên tấm vẽ thành mặt 3D theo hàm `f`. */
export function mat(ba: Ba[], f: (x: number, y: number) => V3) { const g = new BufferGeometry(), p: number[] = [], u: number[] = []; for (const t of ba) for (const [x, y] of t) { p.push(...f(x, y)); u.push(...uv(x, y)); } g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return g; }
export const phang = (z: (x: number, y: number) => number = () => 0) => (x: number, y: number): V3 => [x, -y, z(x, y)];
/** Quấn mặt trước của lon quanh một ống tròn. */
export function ong(r: number, tren: number, duoi: number) { const g = new BufferGeometry(), p: number[] = [], u: number[] = [], n = 30, d = (i: number, y: number) => { const a = (i / n) * TAU; p.push(sin(a) * r, -y, cos(a) * r); u.push(...uv(sin(a) * 0.612, y + 0.15 * abs(cos(a)))); }; for (let i = 0; i < n; i++) { d(i, tren); d(i, duoi); d(i + 1, duoi); d(i, tren); d(i + 1, duoi); d(i + 1, tren); } g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return g; }
/** Mặt tròn nằm ngang; `ax`, `ay` là cỡ hình trên tấm vẽ, `lom` là độ trũng ở giữa. */
export function dia(r: number, ax: number, ay: number, lom = 0) { const g = new BufferGeometry(), p: number[] = [], u: number[] = [], n = 32, v = 4, d = (i: number, j: number) => { const a = (i / n) * TAU, k = j / v; p.push(sin(a) * k * r, -lom * (1 - k * k), cos(a) * k * r); u.push(...uv(sin(a) * k * ax, cos(a) * k * ay)); }; for (let j = 0; j < v; j++) for (let i = 0; i < n; i++) { d(i, j); d(i, j + 1); d(i + 1, j + 1); d(i, j); d(i + 1, j + 1); d(i + 1, j); } g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return g; }

export interface Canh { kich: string; them: Them; nhan(): string }
export interface Nghe {
  b: Bai; id: string; sk(): SanKhau; bao(s: string): void;
  anh(ve: (c: Ctx) => void): CanvasTexture;
  da(t: CanvasTexture, sang?: boolean): MeshBasicMaterial;
}
/** Nhóm đồ có thể di chuyển: phần nặn đất cộng với phần mang hình bé vẽ. */
export function nhom(k: Kit, x: number, y: number, z: number, s: number, dat: ((c: Clay) => void) | null, ...them: Object3D[]) { const g = new Group(); if (dat) { const c = new Clay(); dat(c); g.add(c.mesh()); } if (them.length) g.add(...them); g.position.set(x, y, z); g.scale.setScalar(s); g.traverse((m) => { m.castShadow = true; }); k.root.add(g); return g; }
export const luoi = (g: BufferGeometry, m: MeshBasicMaterial) => { const q = new Mesh(g, m); q.castShadow = true; return q; };
export const tay = (a: DienVien, v = new Vector3()) => { const h = a.tay!; a.root.updateWorldMatrix(true, true); return v.set(...h.p).applyMatrix4(h.g.matrixWorld); };
/** Sợi dây hoặc que nối hai điểm đang động. */
const len = new Vector3(0, 1, 0), dv = new Vector3();
export function soi(k: Kit, mau: string, r: number) { const c = new Clay(); c.bar(mau, [0, -0.5, 0], [0, 0.5, 0], 1); const m = c.mesh(); m.frustumCulled = false; m.children.forEach((q) => m.remove(q)); m.castShadow = false; k.root.add(m); return (a: Vector3, z: Vector3) => { dv.copy(z).sub(a); const l = max(dv.length(), 1e-4); m.position.copy(a).addScaledVector(dv, 0.5); m.quaternion.setFromUnitVectors(len, dv.normalize()); m.scale.set(r, l, r); }; }
export const nhip = (k: Kit, g: Object3D, f: (t: number, dt: number) => void) => { k.ticks.push({ o: g, f: (_o, t, _b, dt) => f(t, dt) }); };
export const lan = (ds: string[]) => { let i = -1; return () => ds[(i = (i + 1) % ds.length)]; };

const CHOI: Record<string, (n: Nghe) => Canh> = {
  'dieu-giay'(n) {
    let u = 9, cao = 0; const loi = lan(['Diều lượn một vòng!', 'Lên cao nữa nào!', 'Gió to rồi, nhả dây ra!', 'Diều của bé bay cao nhất xóm!']);
    return {
      kich: '== dong sang\n@ be -0.75 0.45 cuoi gio; ban 0.7 0.5 cuoi reo\n+ trau 1.75 -3.1 -60 1; dan-chim 0 -5.5 0 0.9\n',
      them(k, ai) {
        const t0 = n.anh((c) => thanhPham(n.id, c, n.b)), g = nhom(k, 0, 1.8, -0.4, 0.68, null, luoi(mat(o(12), phang((x, y) => -abs(x) * 0.22 - max(0, y - 0.6) * 0.2)), n.da(t0))), day = soi(k, '#fffdf6', 0.006), A = new Vector3(), Z = new Vector3();
        nhip(k, g, (t, dt) => { u += dt / 1.3; const v = u < 1 ? u : 0, e = v * TAU; g.position.set(0.25 + sin(t * 0.7) * 0.3 + sin(e) * 0.35, 1.72 + cao + sin(t * 1.1) * 0.08 + (1 - cos(e)) * 0.16, -0.35); g.rotation.set(-0.12, sin(t * 0.9) * 0.24, -cos(t * 0.7) * 0.16 - e); day(tay(ai[0], A), Z.set(0, 0.2, 0.02).applyMatrix4(g.matrixWorld)); });
        return { rong: 2.35, cao: 2.05, y: 1.28 };
      },
      nhan() { u = 0; cao = min(0.22, cao + 0.05); if (!phat('vut', { cao: -5 })) sfx.whoosh(); phat('co', { to: 0.7, tre: 0.15 }); return loi(); },
    };
  },
  'den-ong-sao'(n) {
    let quay = 0; const loi = lan(['Đèn xoay, sao sáng khắp sân!', 'Tùng dinh dinh, rước đèn đi các bạn ơi!', 'Bé tặng bạn một chiếc giống hệt!']);
    return {
      kich: '== dinh dem domdom\n@ be -0.62 0.35 cuoi dua; ban 0.62 0.3 cuoi dua\n* tre 6 0 -1.3 3.2\n',
      them(k, ai) {
        const S = Array.from({ length: 10 }, (_, i) => { const a = -PI / 2 + (i / 10) * TAU, r = i % 2 ? 0.37 : 0.94; return [cos(a) * r, sin(a) * r] as XY; }), t0 = n.anh((c) => { matSao(c, n.b); tua(c, -0.55, 0.76, '#e5382c'); tua(c, 0.55, 0.76, '#f6c343'); }), da = n.da(t0, true), ba = S.map((p, i) => [[0, 0], p, S[(i + 1) % 10]] as Ba);
        ai.slice(0, 2).forEach((a, i) => {
          const g = nhom(k, 0, 0, 0, 0.36, null, luoi(mat(ba, phang((x, y) => (hypot(x, y) < 0.01 ? 0.3 : 0.02))), da), luoi(mat(ba, phang((x, y) => (hypot(x, y) < 0.01 ? -0.3 : -0.02))), da), luoi(mat(o(8), phang()), da)), can = soi(k, TRE, 0.012), A = new Vector3(), Z = new Vector3(), sang = k.glow(0, 0, 0, 0.5, '#ffcf6a', 0); let goc = 0;
          nhip(k, g, (t, dt) => { quay *= exp(-dt * 0.9); goc += quay * dt; tay(a, A); g.position.set(A.x + (i ? 0.02 : -0.02), A.y + 0.62, A.z + 0.1); g.rotation.y = sin(t * 0.9 + i) * 0.4 + goc * (i ? -1 : 1); g.rotation.z = sin(t * 1.4 + i) * 0.05; sang.position.copy(g.position); sang.position.z -= 0.14; can(A, Z.copy(g.position).setY(g.position.y - 0.12)); });
        });
        k.glow(0, 1.2, 0.5, 0.01, '#ffb95e', 2.4); return { rong: 2.1, cao: 1.62, y: 0.78 };
      },
      nhan() { quay = 13; sfx.home(); phat('trongcon', { to: 0.6 }); phat('trongcon', { to: 0.7, tre: 0.4 }); phat('chum', { to: 0.3, tre: 0.8 }); return loi(); },
    };
  },
  'den-lon'(n) {
    let dich = 0.3; const loi = lan(['Đèn lăn, hoa nắng chạy theo!', 'Bạn đẩy lại cho bé này!', `Đếm thử xem: ${n.b.lo.length} đốm sáng của ${n.b.lo.length} cái lỗ!`]);
    return {
      kich: '== san dem\n@ be -0.95 0.1 cuoi dua q:50; ban 0.95 0.1 ngac dua q:-50\n',
      them(k) {
        const s = 0.44, t0 = n.anh((c) => { to(c, PL, giay(c, n.b.o.boc)); c.save(); c.clip(PL); an(c, n.b, 'mat'); c.restore(); loThung(c, n.b, 1); });
        const g = nhom(k, 0, 0.97 * s, 0.45, s, (c) => { c.ring('#c9d2d4', 0.6, 0.035, 0, 0.62, 0); c.ring('#c9d2d4', 0.6, 0.035, 0, -0.62, 0); c.cyl('#fff0a8', 0.09, 0.09, 0.4, 0, -0.5, 0); c.cone('#ffb52e', 0.08, 0.26, 0, -0.1, 0); c.rope('#9aa3a8', Array.from({ length: 9 }, (_, i): V3 => [cos((i / 8) * PI) * 0.6, 0.62 + sin((i / 8) * PI) * 0.6, 0]), 0.03); c.cyl('#aeb7ba', 0.6, 0.6, 0.03, 0, -0.64, 0, 20); }, luoi(ong(0.62, -0.62, 0.62), n.da(t0, true)));
        const banh = [-0.36, 0.36].flatMap((x) => [-0.5, 0.5].map((z) => { const c = new Clay(); c.bar('#a9713a', [0, 0, -0.06], [0, 0, 0.06], 0.2, 0.2, 12); c.box('#fbe3a0', 0.3, 0.05, 0.14, 0, -0.025); const m = c.mesh(); m.position.set(x, -0.78, z); g.add(m); return m; }));
        const dom = k.dust(max(1, n.b.lo.length * 2), 0.2, '#ffe08a', (i) => { const l = n.b.lo[floor(i / 2)] ?? [0, 0], a = Math.asin(max(-1, min(1, l[0] / 0.62))) + (i % 2 ? PI : 0), d = 0.42 + (0.6 - l[1]) * 0.62; return [sin(a) * d * 1.25, 0.03, cos(a) * d]; }, undefined, true); dom.position.z = 0.45;
        const sang = k.glow(0, 0.5, 0.3, 0.5, '#ffcf6a', 2.6); let x = -0.3;
        nhip(k, g, (t, dt) => { const v = (dich - x) * (1 - exp(-dt * 2)); x += v; g.position.x = x; g.rotation.z = sin(t * 9) * min(0.03, abs(v) * 2); banh.forEach((m) => { m.rotation.z -= v / 0.09; }); dom.position.x = x; dom.rotation.y = sin(t * 0.8) * 0.05; sang.position.x = x; });
        return { rong: 2.6, cao: 1.35, y: 0.42 };
      },
      nhan() { dich = dich > 0 ? -0.32 : 0.32; if (!phat('cuakeo', { to: 0.3 })) sfx.creak(); phat('bupbe', { to: 0.35 }); return loi(); },
    };
  },
  'trong-lon'(n) {
    const go = [9, 9]; let i = 0, dem = 0;
    return {
      kich: '== dinh sang\n@ be -0.72 0.15 cuoi danh; ban 0.74 0.1 cuoi reo\n+ cho 1.45 -0.55 -40 1\n',
      them(k, ai) {
        const s = 0.46, than = n.anh((c) => { to(c, PL, giay(c, n.b.o.boc)); c.save(); c.clip(PL); an(c, n.b, 'mat'); c.restore(); }), mt = n.anh((c) => { const p = tron(0, 0, 0.92); to(c, p, giay(c, n.b.o.da)); an(c, n.b, 'da'); to(c, p, null, 0.03); });
        const g = nhom(k, 0, 0.42, 0.5, s, (c) => { for (let r = 0; r < 3; r++) c.ring('#c23a24', 0.63, 0.028, 0, 0.56 - r * 0.07, 0); c.ring('#aeb7ba', 0.61, 0.035, 0, -0.62, 0); }, luoi(ong(0.62, -0.62, 0.62), n.da(than)), luoi(dia(0.62, 0.91, 0.91).translate(0, 0.64, 0), n.da(mt))); g.rotation.x = 0.55;
        k.put(0, 0.42, 0, 1, (c) => { for (const x of [-0.3, 0.3]) { c.bar('#7a4a2c', [x, 0, -0.1], [x, 0.4, 0.2], 0.03); c.bar('#7a4a2c', [x, 0, 0.4], [x, 0.4, 0], 0.03); } });
        const dui = [-1, 1].map((d) => { const q = nhom(k, d * 0.34, 0.86, 0.98, 1, (c) => { c.bar(TRE, [0, 0, 0], [-d * 0.2, -0.06, -0.26], 0.018); c.ball('#e5382c', -d * 0.21, -0.063, -0.27, 0.04); }); return q; });
        nhip(k, g, (_t, dt) => { go.forEach((_, j) => { go[j] += dt; const v = max(0, 1 - go[j] / 0.22), d = j ? 1 : -1; dui[j].rotation.x = 0.35 - sin(v * PI) * 0.6; dui[j].position.y = 0.86; dui[j].rotation.y = d * 0.1; }); const v = max(0, 1 - min(go[0], go[1]) / 0.3); g.scale.setScalar(s * (1 + sin(v * 18) * 0.03 * v)); for (const a of ai) a.root.position.y = sin(v * PI) * 0.06; });
        return { rong: 2.15, cao: 1.3, y: 0.5 };
      },
      nhan() { i = 1 - i; go[i] = 0; dem++; sfx.drum(1); return ['Tùng!', 'Tùng tùng!', 'Cắc tùng tùng!', 'Tùng dinh dinh cắc!'][dem % 4]; },
    };
  },
  'con-quay-bia'(n) {
    let w = 26, tu = 0; const loi = lan(['Nhìn kìa, các màu trộn vào nhau!', 'Quay tít, thành màu khác rồi!', 'Bé đoán xem ra màu gì?']);
    return {
      kich: '== san sang\n@ be -0.95 -0.15 cuoi dua; ban 0.95 -0.15 ngac chi\n+ ga 1.5 -0.85 -40 1; cho -1.5 -0.95 50 1\n',
      them(k) {
        const net = n.anh((c) => quayBia(c, n.b)), mo = n.anh((c) => { for (let i = 0; i < 60; i++) { c.save(); c.globalAlpha = 1 / (i + 1); c.rotate((i / 60) * TAU); c.drawImage(net.image as HTMLCanvasElement, -BIEN, -BIEN, BIEN * 2, BIEN * 2); c.restore(); } });
        const m2 = new MeshBasicMaterial({ map: mo, transparent: true, side: DoubleSide, depthWrite: false }), tren = luoi(dia(0.5, 0.88, 0.88).translate(0, 0.006, 0), m2), g = nhom(k, 0, 0, 0.5, 1, (c) => { c.bar(TRE, [0, -0.34, 0], [0, 0.34, 0], 0.012, 0.03); c.ball(TRE, 0, 0.35, 0, 0.034); }, luoi(dia(0.5, 0.88, 0.88), n.da(net)), tren); tren.renderOrder = 3; let goc = 0;
        nhip(k, g, (t, dt) => { w = max(0, w - dt * 2.1); goc += w * dt; tu = min(1, tu + dt); const yeu = max(0, 1 - w / 9), ng = 0.42 + yeu * 0.42, a = t * (1.2 + yeu * 3) * min(1, w), la = sin(a) * (0.05 + yeu * 0.22) * min(1, w); g.rotation.set(ng, 0, la); g.rotateY(-goc); g.position.y = 0.36 - yeu * 0.06; m2.opacity = max(0, min(1, (w - 7) / 8)) * 0.94; });
        return { rong: 2.4, cao: 1.35, y: 0.42 };
      },
      nhan() { w = 27; if (!phat('quay')) sfx.whoosh(); phat('got', { to: 0.4 }); return loi(); },
    };
  },
  'chong-chong'(n) {
    let w = 3; const loi = lan(['Chạy nhanh, chong chóng quay tít!', 'Gió đồng thổi mát quá!', 'Bạn ơi, đua với tớ nào!']);
    return {
      kich: '== dong trua\n@ be -0.5 0.45 cuoi gio q:14; ban 0.72 0.3 cuoi chay q:-14\n+ trau -1.55 -2.9 60 1\n',
      them(k, ai) {
        const da = n.da(n.anh((c) => { canhCC(c, n.b, () => 1); to(c, tron(0, 0, 0.09), '#f6c343'); })), g = nhom(k, 0, 1.2, 0.5, 0.4, (c) => c.ball('#f6c343', 0, 0, 0.09, 0.08), luoi(mat(o(10, -0.9, -0.9, 0.9, 0.9), phang((x, y) => 0.1 * sin(abs(x * y) * 4))), da)), can = soi(k, TRE, 0.014), A = new Vector3(), Z = new Vector3(); let goc = 0;
        nhip(k, g, (t, dt) => { w += (3 - w) * (1 - exp(-dt * 0.5)); goc -= w * dt; tay(ai[0], A); g.position.set(A.x + 0.1, A.y + 0.46, A.z + 0.06); g.rotation.set(0, 0.12, goc); can(A, Z.copy(g.position).setZ(g.position.z - 0.03)); const chay = max(0, (w - 4) / 14); ai[0].root.position.x = -0.5 + sin(t * 1.4) * 0.16 * chay; ai[0].root.position.y = abs(sin(t * 9)) * 0.07 * chay; });
        k.dust(26, 0.08, '#fffdf6', (i) => [sin(i * 7) * 3, 0.4 + ((i * 0.37) % 1.8), cos(i * 5) * 1.2], (p, i, t, dt) => { p[i] += dt * (0.4 + w * 0.12); p[i + 1] += sin(t * 2 + i) * dt * 0.1; if (p[i] > 3) p[i] = -3; });
        return { rong: 2.3, cao: 1.55, y: 0.74 };
      },
      nhan() { w = 19; if (!phat('xoay')) sfx.whoosh(); return loi(); },
    };
  },
  'qua-cau-giay'(n) {
    let y = 0.16, v = 0, dem = 0, ky = 0;
    return {
      kich: '== dinh sang\n@ be -0.55 0.2 cuoi chong; ban 0.8 0.05 cuoi reo\n',
      them(k, ai) {
        const da = n.da(n.anh((c) => cau(c, n.b, 1))), g = nhom(k, -0.02, y, 0.55, 0.32, (c) => { for (const q of [0, 0.1]) c.cyl('#e0b04c', 0.27, 0.27, 0.07, 0, -0.68 + q, 0, 18); }, ...[0, 1, 2].map((i) => { const m = luoi(mat(o(4, -1, -0.8, 1, 0.55), phang()), da); m.rotation.y = (i / 3) * PI; return m; }));
        nhip(k, g, (_t, dt) => { v -= 5.2 * dt; y += v * dt; if (y < 0.23) { y = 0.23; if (v < -1 && dem) { n.bao(dem > 1 ? `Bé tâng được ${dem} quả! Chơi lại nhé!` : 'Cầu chạm đất rồi, tâng lại nào!'); dem = 0; sfx.step(); } v = 0; } g.position.y = y; g.rotation.y += dt * 5; g.rotation.x = v ? sin(y * 5) * 0.1 : 0; ky = max(0, ky - dt * 4); ai[0].root.position.y = sin(ky * PI) * 0.09; ai[0].root.rotation.z = -sin(ky * PI) * 0.16; });
        return { rong: 2.2, cao: 1.6, y: 0.72 };
      },
      nhan() { if (y > 0.86) return 'Đợi cầu rơi xuống gần chân nhé!'; dem++; v = 3.05; ky = 1; if (!phat('cau')) sfx.slap(0.5); return dem === 1 ? 'Tâng nữa đi, đừng để cầu rơi!' : `${dem} quả rồi!`; },
    };
  },
  'thuyen-giay'(n) {
    let dich = -0.35, gio = 0; const loi = lan(['Phù! Thuyền lướt sóng!', 'Bạn ếch hoa tiêu giỏi quá!', 'Thuyền về bến bên này rồi!']);
    return {
      kich: '== ho sang cao\n@ be -0.88 -0.75 cuoi dua q:24; ban 0.88 -0.75 cuoi chi q:-24\n+ vit -1.5 -3.1 50 1.1; vit 1.9 -3.6 -70 1\n',
      them(k) {
        const da = n.da(n.anh((c) => thanhPham(n.id, c, n.b))), rong = (x: number, y: number) => 0.34 * max(0, 1 - (x / 0.98) ** 2) * (1 - (0.45 * max(0, y)) / 0.52), P: XY[] = [[-0.98, 0], [-0.66, 0.065], [-0.3, 0.14], [0, 0.14], [0.3, 0.14], [0.66, 0.065], [0.98, 0]], Q: XY[] = [[-0.6, 0.52], [-0.45, 0.52], [-0.22, 0.52], [0, 0.52], [0.22, 0.52], [0.45, 0.52], [0.6, 0.52]], man: Ba[] = P.slice(1).flatMap((p, i) => [[P[i], Q[i], Q[i + 1]], [P[i], Q[i + 1], p]] as Ba[]);
        const g = nhom(k, -0.35, 0, -2.1, 0.7, null, luoi(mat(man, phang(rong)), da), luoi(mat(man, phang((x, y) => -rong(x, y))), da), luoi(mat(o(8, -0.9, -1.1, 0.9, 0.2), phang()), da)); let x = -0.35;
        const song = [0, 1, 2].map((i) => { const c = new Clay(); c.soft(() => c.rope('#e4f7f2', Array.from({ length: 9 }, (_, j): V3 => [-0.6 + j * 0.15, 0, sin(j) * 0.05]), 0.016)); const m = c.mesh(); k.root.add(m); m.position.set(0, -0.07, -1.35 - i * 0.45); return m; });
        nhip(k, g, (t, dt) => { gio *= exp(-dt * 1.2); const q = (dich - x) * (1 - exp(-dt * 1.1)); x += q; g.position.set(x, 0.2 + sin(t * 2) * 0.02, -2.1); g.rotation.set(sin(t * 1.3) * 0.05, sin(t * 0.6) * 0.14, sin(t * 1.9) * 0.05 - q * 2); song.forEach((m, i) => { m.position.x = x + sin(t * 0.8 + i * 2) * 0.3; }); });
        return { rong: 2.7, cao: 1.35, y: 0.3, z: -1.2 };
      },
      nhan() { dich = dich > 0 ? -0.4 : 0.4; gio = 1; sfx.whoosh(); sfx.splash(); return loi(); },
    };
  },
  'dien-thoai-ong-bo'(n) {
    let u = 9, chieu = 1; const NOI: [string, string][] = [['be', 'A lô, bạn nghe rõ không?'], ['ban', 'Nghe rõ! Tớ ở tận bên này cơ!'], ['be', 'Chiều nay ra đồng thả diều nhé!'], ['ban', 'Ừ, nhớ rủ cả bạn Tèo nữa!'], ['be', 'Bí mật nhé: ông vừa cho tớ quả ổi!'], ['ban', 'Chia tớ một nửa với!']]; let i = -1;
    return {
      kich: '== san chieu\n@ be -1.12 0.2 vui nghi q:38; ban 1.12 0.2 vui nghi q:-38\n',
      them(k, ai) {
        const ongs = [0, 1].map((j) => { const g = nhom(k, 0, 0, 0, 0.21, (c) => { c.ring('#c9d2d4', 0.61, 0.04, 0, 0.62, 0); c.cyl('#aeb7ba', 0.6, 0.6, 0.03, 0, -0.62, 0, 18); c.cyl('#5d646a', 0.56, 0.56, 0.02, 0, 0.5, 0, 18); }, luoi(ong(0.62, -0.62, 0.62), n.da(n.anh((c) => { const l = j ? 'l2' : 'l1'; to(c, PL, giay(c, n.b.o[j ? 'g2' : 'g1'])); c.save(); c.clip(PL); an(c, n.b, l); c.restore(); })))); g.rotation.z = j ? -PI / 2 : PI / 2; return g; });
        const doan = Array.from({ length: 18 }, () => soi(k, n.b.o.day ?? '#c23a24', 0.011)), A = new Vector3(), B = new Vector3(), D = new Vector3(), Z = new Vector3();
        nhip(k, ongs[0], (_t, dt) => { u += dt / 0.9; ai.slice(0, 2).forEach((a, j) => { const d = j ? -1 : 1; ongs[j].position.set(a.root.position.x + d * 0.3, 0.52, a.root.position.z + 0.16); }); A.copy(ongs[0].position).setX(ongs[0].position.x + 0.13); D.copy(ongs[1].position).setX(ongs[1].position.x - 0.13); doan.forEach((f, j) => { const p = (q: number, v: Vector3) => { v.lerpVectors(A, D, q); const c = chieu > 0 ? u : 1 - u; if (u < 1) v.y += sin((q - c) * 26) * 0.09 * exp(-(((q - c) * 6) ** 2)); return v; }; f(p(j / 18, B), p((j + 1) / 18, Z)); }); });
        return { rong: 3.25, cao: 1.3, y: 0.46 };
      },
      nhan() { i = (i + 1) % NOI.length; const [ai, s] = NOI[i]; u = 0; chieu = ai === 'be' ? 1 : -1; n.sk().noi(ai, 'cuoi'); setTimeout(() => n.sk().noi(null), 1700); sfx.pickup(); return `${ai === 'be' ? 'Bé' : 'Bạn'}: ${s}`; },
    };
  },
  'phao-dat'(n) {
    let u = 9, no = 0; const loi = lan(['BÙM! Nổ to nhất sân!', 'ĐÙNG! Gà chạy hết rồi!', 'ĐOÀNG! Vỡ một lỗ to ghê!']);
    return {
      kich: '== dinh trua\n@ be -0.85 0.15 cuoi dua; ban 0.85 0.1 cuoi che\n+ ga 1.42 -0.35 -30 1.2\n',
      them(k, ai) {
        const da = n.da(n.anh((c) => thanhPham(n.id, c, n.b))), m = n.b.o.dat, g = nhom(k, 0, 0.3, 0.5, 0.42, (c) => { c.sheet(m, 20, 5, (a, q): V3 => { const r = 1 - q * q * 0.45, f = a * TAU; return [cos(f) * r, -q * 0.42, sin(f) * r]; }, true); c.cyl(m, 0.55, 0.55, 0.02, 0, -0.42, 0, 20); c.ring(m, 0.98, 0.07, 0, 0, 0); }, luoi(dia(0.97, 0.76, 0.55, 0.3), da)), N = 46, vt = Array.from({ length: N }, (_, i) => [cos(i * 2.4) * (0.8 + (i % 5) * 0.35), 1.4 + (i % 7) * 0.32, sin(i * 2.4) * (0.6 + (i % 4) * 0.3)]);
        const lo = nhom(k, 0, 0.012, 0.5, 1, (c) => c.soft(() => { for (let i = 0; i < 9; i++) c.ball(i % 2 ? '#d9a877' : '#e8c48a', cos(i * 0.7) * 0.5, 0, sin(i * 0.7) * 0.4, 0.13, 0.01, 0.1); })); lo.visible = false;
        const bui = k.dust(N, 0.16, m, () => [0, -1, 0.5], (p, i, _t, _dt) => { const j = i / 3, e = u - 0.62; if (e < 0 || e > 1.1) { p[i + 1] = -1; return; } p[i] = vt[j][0] * e; p[i + 1] = max(0.03, 0.12 + vt[j][1] * e - 3.4 * e * e); p[i + 2] = 0.5 + vt[j][2] * e; }); void bui;
        nhip(k, g, (_t, dt) => { u += dt; const len2 = min(1, u / 0.36), roi = max(0, min(1, (u - 0.4) / 0.22)); if (u < 2.1) { g.position.y = u < 0.4 ? 0.3 + sin((len2 * PI) / 2) * 0.95 : 1.25 - roi * roi * 1.2; g.rotation.x = u < 0.4 ? 0.55 + len2 * (PI - 0.55) : PI; } else { const e = min(1, (u - 2.1) / 0.4); g.position.y = 0.05 + e * 0.25; g.rotation.x = PI + (0.55 - PI) * e; } if (u > 0.62 && no) { no = 0; if (!phat('no', { cao: 5 })) sfx.smash(); sfx.drum(1); sfx.reo(); } const rung = u > 0.62 && u < 0.95 ? 1 - (u - 0.62) / 0.33 : 0; lo.visible = u > 0.62 && u < 1.5; lo.scale.setScalar(0.5 + min(1, (u - 0.62) * 5)); for (const a of ai) a.root.position.y = sin(rung * PI) * 0.12; });
        return { rong: 2.35, cao: 1.6, y: 0.62 };
      },
      nhan() { if (u < 1.6) return ''; u = 0; no = 1; sfx.whoosh(); return loi(); },
    };
  },
  'trau-la'(n) {
    let dich = 0.3; const loi = lan(['Họ họ, trâu đi cày!', 'Trâu của bé ăn cỏ no rồi!', 'Hai con đua nhau về chuồng!']);
    return {
      kich: '== dong chieu\n@ be -1.0 0.05 cuoi chi q:20; ban 1.05 0.05 cuoi reo\n+ trau -1.5 -3 60 1\n',
      them(k) {
        const da = n.da(n.anh((c) => thanhPham(n.id, c, n.b))), hinh = mat(o(8), phang());
        [0, 1].forEach((i) => { const s = i ? 0.3 : 0.46, g = nhom(k, 0, 0, i ? 0.95 : 0.4, s, null, ...[-2, -1, 0, 1, 2].map((z) => { const m = luoi(hinh, da); m.position.z = z * 0.035; return m; })); let x = 0; nhip(k, g, (t, dt) => { const d = i ? -dich * 0.9 + 0.1 : dich, q = (d - x) * (1 - exp(-dt * 1.5)); x += q; const di = min(1, abs(q) * 90); g.position.set(x, 0.7 * s + abs(sin(t * 10)) * 0.04 * di, i ? 0.95 : 0.4); g.rotation.set(0, d > x + 0.02 ? PI - 0.3 : 0.3, sin(t * 10) * 0.06 * di); }); });
        return { rong: 2.8, cao: 1.35, y: 0.42 };
      },
      nhan() { dich = -dich; phat('trau', { to: 0.7 }); sfx.step(); setTimeout(() => sfx.step(), 160); setTimeout(() => sfx.step(), 320); return loi(); },
    };
  },
  'mat-na'(n) {
    let u = 9; const ten: Record<string, string[]> = { teu: ['Tễu tôi chào bà con!', 'Hi hi, đố ai biết tớ là ai?'], tho: ['Thỏ ngọc xuống trần chơi đây!', 'Cho thỏ củ cà rốt với!'], ho: ['Gầm gừ! Hổ con đây!', 'Hù! Có sợ không?'], meo: ['Meo meo! Chuột đâu rồi?', 'Mèo mướp múa cho xem này!'], trau: ['Ò ọ! Trâu đi hội làng!', 'Ai muốn cưỡi trâu nào?'] }, loi = lan(ten[n.b.o.na] ?? ten.teu);
    return {
      kich: '== dinh chieu hoa\n@ be 0 0.55 cuoi reo; ban 0.82 -0.1 cuoi chi; ong -0.86 -0.25 cuoi\n',
      them(k, ai) {
        const da = n.da(n.anh((c) => thanhPham(n.id, c, n.b))), g = new Group(), m = luoi(mat(o(16), phang((x, y) => 0.62 * sqrt(max(0.03, 1 - min(1, hypot(x, y - 0.08) / 0.98) ** 2)))), da); m.castShadow = false; g.add(m); g.position.set(0, 0.2, 0.055); g.scale.setScalar(0.3); ai[0].nhomDau!.add(g);
        nhip(k, g, (_t, dt) => { u += dt / 0.9; const e = min(1, u); ai[0].root.rotation.y = e * TAU; ai[0].root.position.y = abs(sin(e * PI * 2)) * 0.16; });
        return { rong: 2.2, cao: 1.12, y: 0.52 };
      },
      nhan() { u = 0; sfx.pickup(); sfx.clap(); return loi(); },
    };
  },
  'tranh-dong-ho'(n) {
    const Y: Record<string, string[]> = { lon: ['Ông: Tranh lợn chúc nhà mình no đủ, đông vui.', 'Ông: Hai xoáy tròn trên mình lợn là xoáy âm dương.'], ga: ['Ông: Gà gáy gọi mặt trời, chúc ngày mới tốt lành.', 'Ông: Tranh gà hay được treo vào dịp Tết.'], ca: ['Ông: Cá chép trông trăng, mong các cháu học giỏi.', 'Ông: Cá đang ngắm bóng trăng dưới nước đấy.'] }, loi = lan([...(Y[n.b.o.tranh] ?? Y.lon), 'Bé: Tranh cháu tự in, tự tô đấy ông ạ!']); let u = 9;
    return {
      kich: '== nha\n@ be -1.0 0.25 cuoi chi q:20; ban 1.05 0.2 ngac; ong 1.65 -0.35 vui q:-20\n',
      them(k) {
        const da = n.da(n.anh((c) => veTranh(c, n.b, 1)), true), g = nhom(k, 0, 1.0, -0.35, 0.72, (c) => { for (const x of [-1, 1]) c.box('#8f2a1a', 0.1, 2.16, 0.1, x * 1.0, -1.08, -0.02); for (const y of [-1.08, 0.98]) c.box('#8f2a1a', 2.1, 0.1, 0.1, 0, y, -0.02); c.box('#5a2a1a', 1.9, 1.96, 0.03, 0, -0.98, -0.05); for (const x of [-1, 1]) c.ball('#f2c14a', x, -1.04, 0.04, 0.06), c.ball('#f2c14a', x, 1.04, 0.04, 0.06); }, luoi(mat([[[-0.94, -0.98], [-0.94, 0.98], [0.94, 0.98]], [[-0.94, -0.98], [0.94, 0.98], [0.94, -0.98]]], phang()), da));
        k.put(0, -0.45, 0, 1, (c) => { for (const x of [-0.5, 0.5]) c.bar('#7a4a2c', [x, 0, 0], [x * 0.7, 1.2, -0.04], 0.03); c.bar('#7a4a2c', [0, 0, -0.5], [0, 1.4, -0.05], 0.03); });
        nhip(k, g, (_t, dt) => { u += dt; const e = max(0, 1 - u / 0.7); g.rotation.z = sin(u * 16) * 0.03 * e; g.scale.setScalar(0.72 * (1 + sin(min(1, u / 0.5) * PI) * 0.05)); }); return { rong: 3.1, cao: 1.8, x: 0.2, y: 0.86 };
      },
      nhan() { u = 0; sfx.right(); const s = loi(), ai = s.startsWith('Ông') ? 'ong' : 'be'; n.sk().noi(ai, 'cuoi'); setTimeout(() => n.sk().noi(null), 2600); return s; },
    };
  },
  'to-he'(n) {
    let quay = 0; const loi = lan(['Nặn khéo như nghệ nhân!', 'Xoay một vòng cho mọi người ngắm!', 'Bạn: Cho tớ xin một con với!']);
    return {
      kich: '== cho sang\n@ be -0.85 0.1 cuoi dua; ban 0.85 0.05 ngac reo\n',
      them(k) {
        const g = nhom(k, 0, 0.98, 0.45, 0.56, (c) => { c.bar(TRE, [0, -1.45, 0], [0, -0.1, 0], 0.03); n.b.nan.forEach((q, i) => { const z = (i % 5) * 0.012, a: V3 = [q.a[0], -q.a[1], z], b: V3 = [q.b[0], -q.b[1], z]; c.ball(q.mau, ...a, q.r, q.r, q.r * 0.9, 2); if (q.a !== q.b) { c.bar(q.mau, a, b, q.r, q.r, 12); c.ball(q.mau, ...b, q.r, q.r, q.r * 0.9, 2); } }); });
        k.put(0, 0.45, 0, 1, (c) => { c.cyl('#d9b04f', 0.2, 0.26, 0.26, 0, 0, 0, 14); c.ring('#8a5a2c', 0.24, 0.025, 0, 0.12, 0); }); let goc = 0;
        nhip(k, g, (t, dt) => { quay *= exp(-dt * 0.9); goc += quay * dt; g.rotation.y = sin(t * 0.7) * 0.35 + goc; }); return { rong: 2.1, cao: 1.62, y: 0.76 };
      },
      nhan() { quay = 5.65; sfx.right(); return loi(); },
    };
  },
};

const CO_THU: Record<string, TenThu[]> = { 'dieu-giay': ['trau', 'chim'], 'chong-chong': ['trau'], 'trau-la': ['trau'], 'thuyen-giay': ['vit'], 'con-quay-bia': ['gamai', 'cho'], 'trong-lon': ['cho'], 'phao-dat': ['gamai'] };
/** Tải sẵn bé, bạn và ông trước khi mở màn; ba cảnh có người đi hội, đi chợ thì tải thêm dân làng. */
export const sanChoi = (id: string) => Promise.all([taiThu(CO_THU[id] ?? []), sanNguoi(canChuyen(docChuyen(VAI), ['den-ong-sao', 'dau-lan', 'to-he'].includes(id)))]).then(() => {});

/** Dựng cảnh chơi cho món đồ. `bao` đổi dòng chữ phía trên khi có chuyện vui xảy ra. */
export function choi3d(canvas: HTMLCanvasElement, id: string, b: Bai, bao: (s: string) => void) {
  const anh: CanvasTexture[] = [], sk = sanKhau(canvas);
  const canh = (CHOI[id] ?? CHOI_TET[id])({ // tra lúc chạy, vì choi-tet.ts nhập ngược lại tệp này
    b, id, sk: () => sk, bao,
    anh(ve) { const S = 640, el = document.createElement('canvas'); el.width = el.height = S; const c = el.getContext('2d')!; c.setTransform(S / 2 / BIEN, 0, 0, S / 2 / BIEN, S / 2, S / 2); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; ve(c); const t = new CanvasTexture(el); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; anh.push(t); return t; },
    da: (map, sang = false) => (sang ? new MeshBasicMaterial({ map, transparent: true, alphaTest: 0.35, side: DoubleSide }) : (toon({ map, transparent: true, alphaTest: 0.35, side: DoubleSide }) as unknown as MeshBasicMaterial)),
  });
  // Bạn nào đang chạy thì nghe tiếng chân, chạy một lúc rồi nghỉ, bấm chơi lại thì chạy tiếp
  const chay = / chay\b/.test(canh.kich); const chan = chanChay(0.29, 0.3); let conChay = 6;
  sk.mo(Object.assign(docChuyen(VAI + canh.kich), { nam: 1990 }), 0, undefined, (k, ai) => { const f = canh.them(k, ai); if (chay) k.ticks.push({ o: k.root, f: (_o, _t, _b, dt) => { conChay -= dt; chan(dt, conChay > 0); } }); return f; });
  return { nhan: () => { conChay = 3; return canh.nhan(); }, vong: () => sk.vong(), goc: () => sk.goc, chup: (w: number, h: number, kieu?: string) => sk.chup(w, h, kieu), stop() { sk.stop(); anh.forEach((t) => t.dispose()); } };
}
