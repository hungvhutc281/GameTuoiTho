// Đồ chơi, đồ dùng thật dựng 3D: lon nước dán nhãn chụp từ lon thật, dép tổ ong, con quay gỗ, viên ngói, niêu đất, quả bưởi non, que tre.
// Dùng khi nhân vật cầm trên tay, khi bày trong trò 3D, và để in tờ hình public/vat/vat.webp (xem cong-cu/vat). Kích thước tính bằng mét như ngoài đời.
import { BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, type Material, Mesh, MeshLambertMaterial, MeshPhongMaterial, RepeatWrapping, Shape, SphereGeometry, SplineCurve, SRGBColorSpace, Texture, TorusGeometry, Vector2 } from 'three';

const { PI, sin, cos, abs, max, min } = Math, TAU = PI * 2;
export type TenVat = 'coca' | 'bohuc' | 'dep' | 'quay' | 'ngoi' | 'nieu' | 'buoi' | 'que' | 'cuon';
/** Bọc chất liệu, để cảnh 3D uốn cong đường chân trời dùng lại được. */
export type Boc = <T extends Material>(m: T) => T;

/* ---- Ảnh chất liệu ---- */
const anh = new Map<string, Promise<HTMLImageElement>>(), co = new Map<string, HTMLImageElement>(), texs = new Map<string, Texture>();
const lay = (ten: string) => { let p = anh.get(ten); if (!p) { p = new Promise<HTMLImageElement>((ok, hong) => { const a = new Image(); a.onload = () => { co.set(ten, a); ok(a); }; a.onerror = () => hong(new Error(ten)); a.src = `./vat/${ten}.webp`; }); anh.set(ten, p); p.catch(() => anh.delete(ten)); } return p; };
const CAN: Partial<Record<TenVat, string[]>> = { coca: ['coca'], bohuc: ['bohuc'], quay: ['go'], ngoi: ['dat'], nieu: ['dat'], cuon: ['go'] };
/** Tải ảnh chất liệu cho các món sắp dùng. Hỏng thì thôi, món đó có màu trơn. */
export const taiVat = (ds: Iterable<TenVat>) => Promise.all([...new Set([...ds].flatMap((t) => CAN[t] ?? []))].map((t) => lay(t).catch(() => null)));
export const coVat = (t: TenVat) => (CAN[t] ?? []).every((x) => co.has(x));
function tex(ten: string, lapX = 1, lapY = 1) { const k = `${ten}${lapX}${lapY}`; let t = texs.get(k); if (t) return t; const a = co.get(ten); if (!a) return null; t = new Texture(a); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(lapX, lapY); t.needsUpdate = true; texs.set(k, t); return t; }
/** Tranh tự vẽ làm chất liệu. */
function ve(k: string, w: number, h: number, f: (c: CanvasRenderingContext2D) => void) { let t = texs.get(k); if (t) return t; const el = document.createElement('canvas'); el.width = w; el.height = h; f(el.getContext('2d')!); t = new CanvasTexture(el); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; texs.set(k, t); return t; }
const ngau = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---- Lon nước ---- */
/** Thành lon từ dưới lên: [cao, bán kính], tính bằng phần của bán kính to nhất và chiều cao. `n0`, `n1`: khoảng có nhãn. */
interface Lon { R: number; H: number; vien: [number, number][]; n0: number; n1: number }
const LON: Record<'coca' | 'bohuc', Lon> = {
  coca: { R: 0.033, H: 0.12, n0: 0.045, n1: 0.925, vien: [[0.045, 0.94], [0.075, 1], [0.79, 1], [0.835, 0.975], [0.885, 0.9], [0.925, 0.83]] },
  bohuc: { R: 0.033, H: 0.092, n0: 0.05, n1: 0.93, vien: [[0.05, 0.95], [0.09, 1], [0.795, 1], [0.86, 0.94], [0.93, 0.835]] },
};
const nap = () => ve('nap', 128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); for (const [k, m] of [[0, '#b9bec2'], [0.62, '#c9ced1'], [0.7, '#8f969b'], [0.76, '#e9edef'], [0.88, '#aeb5b9'], [1, '#f4f6f7']] as const) g.addColorStop(k, m); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  c.fillStyle = '#26292b'; c.beginPath(); c.ellipse(64, 38, 19, 13, 0, 0, TAU); c.fill(); c.strokeStyle = '#e4e8ea'; c.lineWidth = 2.5; c.stroke(); // miệng lon đã mở
  c.fillStyle = '#d6dbde'; c.strokeStyle = '#757c81'; c.lineWidth = 2; c.beginPath(); c.ellipse(64, 74, 13, 22, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#8d9499'; c.beginPath(); c.ellipse(64, 83, 7, 8, 0, 0, TAU); c.fill(); c.stroke();
});
function lon(k: 'coca' | 'bohuc', boc: Boc, n: number) {
  const L = LON[k], g = new Group(), nhom = tex(k), bac = boc(new MeshPhongMaterial({ color: '#c9ced1', specular: '#ffffff', shininess: 60, side: DoubleSide })), v = (x: number, y: number) => new Vector2(x * L.R, y * L.H);
  const than = new LatheGeometry(L.vien.map(([y, r]) => v(r, y)), n), uv = than.attributes.uv, p = than.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + 0.25, (p.getY(i) / L.H - L.n0) / (L.n1 - L.n0));
  g.add(new Mesh(than, boc(new MeshPhongMaterial({ map: nhom, color: nhom ? '#ffffff' : k === 'coca' ? '#cf2219' : '#e2a81c', specular: '#8a8a8a', shininess: 42 }))));
  const r1 = L.vien.at(-1)![1], r0 = L.vien[0][1]; g.add(new Mesh(new LatheGeometry([v(0.01, 0.03), v(r0 * 0.7, 0.03), v(r0 * 0.78, 0), v(r0 * 0.86, 0.004), v(r0, L.vien[0][0])], n), bac));
  g.add(new Mesh(new LatheGeometry([v(r1, L.vien.at(-1)![0]), v(r1 * 0.985, 0.95), v(r1 * 1.03, 0.975), v(r1 * 1.03, 0.995), v(r1 * 0.98, 1), v(r1 * 0.94, 0.985), v(r1 * 0.92, 0.955)], n), bac));
  const mat = new CylinderGeometry(L.R * r1 * 0.93, L.R * r1 * 0.93, 0.0004, n), nm = boc(new MeshPhongMaterial({ map: nap(), specular: '#ffffff', shininess: 50 })), m = new Mesh(mat, nm); m.position.y = L.H * 0.955; g.add(m); return g;
}

/* ---- Dép tổ ong ---- */
/** Nửa bề rộng đế ở chỗ `z`, từ gót (-1) tới mũi (1). */
const deRong = (z: number) => 0.041 * (0.93 + 0.13 * sin(z * 1.5));
const MAU_DEP = '#e6b04a';
const loTo = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + cos((i * TAU) / 6 + PI / 6) * r, y + sin((i * TAU) / 6 + PI / 6) * r); c.closePath(); };
function xop(c: CanvasRenderingContext2D, w: number, h: number, mau: string) { c.fillStyle = mau; c.fillRect(0, 0, w, h); const r = ngau(41); for (let i = 0; i < w * h * 0.05; i++) { c.fillStyle = r() < 0.5 ? 'rgba(120,72,10,.10)' : 'rgba(255,240,190,.12)'; c.fillRect(r() * w, r() * h, 1.6, 1.6); } }
/** Mặt đế: lõm hàng hàng lớp lớp lỗ sáu cạnh như tổ ong. */
const texDe = () => ve('dep-de', 256, 640, (c) => { xop(c, 256, 640, '#e0a63e'); const s = 25; for (let j = 0, y = 18; y < 640; y += s * 0.87, j++) for (let x = (j % 2) * s * 0.5; x < 262; x += s) { loTo(c, x, y, 9.6); c.fillStyle = '#a8701f'; c.fill(); c.save(); c.clip(); c.translate(2.2, 3); loTo(c, x, y, 9.6); c.fillStyle = '#c98f33'; c.fill(); c.restore(); loTo(c, x, y, 9.6); c.strokeStyle = 'rgba(255,232,170,.5)'; c.lineWidth = 1.2; c.stroke(); } });
/** Quai: lỗ thủng thật, nhìn xuyên thấy bàn chân. */
const texQuai = () => ve('dep-quai', 512, 256, (c) => { xop(c, 512, 256, MAU_DEP); const s = 42; for (let j = 0, y = 40; y < 226; y += s * 0.86, j++) for (let x = 74 + (j % 2) * s * 0.5; x < 446; x += s) { loTo(c, x, y, 15.5); c.strokeStyle = 'rgba(122,76,14,.55)'; c.lineWidth = 6; c.stroke(); c.save(); loTo(c, x, y, 14); c.clip(); c.clearRect(0, 0, 512, 256); c.restore(); } c.strokeStyle = 'rgba(255,236,180,.55)'; c.lineWidth = 7; c.strokeRect(0, 5, 512, 246); });
function dep(boc: Boc, tho: boolean) {
  const g = new Group(), D = 0.116, s = new Shape(), n = tho ? 14 : 26, bien: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const a = (i / n) * PI, z = -cos(a), tron = Math.sqrt(max(0, 1 - abs(z) ** (z > 0 ? 4 : 5))); bien.push([deRong(z) * tron, z * D]); }
  bien.forEach(([x, z], i) => (i ? s.lineTo(x + 0.004 * max(0, z / D), z) : s.moveTo(x, z))); for (let i = n - 1; i > 0; i--) s.lineTo(-bien[i][0] + 0.004 * max(0, bien[i][1] / D), bien[i][1]);
  const day = 0.021, de = new ExtrudeGeometry(s, { depth: day - 0.006, bevelEnabled: !tho, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 1 }); de.rotateX(PI / 2); de.translate(0, day - 0.003, 0);
  { const p = de.attributes.position, uv = de.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 0.1 + 0.5, p.getZ(i) / 0.25 + 0.5); }
  const mat = boc(new MeshLambertMaterial({ map: texDe(), emissive: '#2a1804' })), vach = boc(new MeshLambertMaterial({ color: '#d79b34', emissive: '#2a1804' })); g.add(new Mesh(de, [mat, vach]));
  // Quai: bản rộng ôm mu bàn chân, mép trước cong ra
  const P: number[] = [], U: number[] = [], I: number[] = [], nu = tho ? 10 : 20, nv = 5, z0 = -0.004, dai = 0.074; for (let lop = 0; lop < 2; lop++) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, a = PI * u, e = lop ? 0.0045 : 0, z = z0 + v * dai + 0.012 * sin(a) * (v * 1.5 - 0.7), r = deRong(z / D) + 0.0045 - e, cao = 0.05 - v * 0.012 - e; P.push(-cos(a) * r * (1 - 0.06 * sin(a)) + 0.004 * max(0, z / D), 0.006 + sin(a) ** 0.72 * cao, z); U.push(u, 1 - v); if (i < nu && j < nv) { const q = lop * (nu + 1) * (nv + 1) + j * (nu + 1) + i; I.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); } }
  const q = new BufferGeometry(); q.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); q.setAttribute('uv', new BufferAttribute(new Float32Array(U), 2)); q.setIndex(I); q.computeVertexNormals(); g.add(new Mesh(q, boc(new MeshLambertMaterial({ map: texQuai(), alphaTest: 0.5, side: DoubleSide, emissive: '#2a1804' })))); return g;
}

/* ---- Con quay gỗ tiện, đinh sắt, quấn dây gai ---- */
function quay(boc: Boc, n: number, mau: [string, string] | null, day: boolean) {
  const g = new Group(), go = boc(new MeshPhongMaterial({ map: tex('go', 2, 1), color: '#ffe7c6', specular: '#6b5238', shininess: 38 })), v = (x: number, y: number) => new Vector2(x, y);
  g.add(new Mesh(new LatheGeometry([v(0.0035, 0.012), v(0.008, 0.016), v(0.018, 0.027), v(0.027, 0.042), v(0.0305, 0.054), v(0.0295, 0.062), v(0.024, 0.0675), v(0.013, 0.0695), v(0.0085, 0.0715), v(0.0075, 0.079), v(0.009, 0.084), v(0.0065, 0.088), v(0.0005, 0.0885)], n), go));
  if (mau) for (const [y, r, m, b] of [[0.0585, 0.0304, mau[0], 0.0024], [0.0485, 0.0292, mau[1], 0.0017], [0.044, 0.0279, mau[0], 0.0013]] as const) { const o = new Mesh(new TorusGeometry(r - b * 0.45, b, 6, n), boc(new MeshPhongMaterial({ color: m, specular: '#555555', shininess: 30 }))); o.rotation.x = PI / 2; o.position.y = y; g.add(o); }
  const dinh = new Mesh(new CylinderGeometry(0.0026, 0.0007, 0.014, 8), boc(new MeshPhongMaterial({ color: '#9aa0a4', specular: '#ffffff', shininess: 80 }))); dinh.position.y = 0.007; g.add(dinh);
  if (day) { const gai = boc(new MeshLambertMaterial({ color: '#d9c193' })); for (let i = 0; i < 8; i++) { const y = 0.018 + i * 0.0036, r = 0.0095 + i * 0.0025, o = new Mesh(new TorusGeometry(r + 0.0006, 0.0019, 5, n), gai); o.rotation.set(PI / 2 + 0.05, 0, 0); o.position.y = y; g.add(o); } }
  return g;
}
/** Mảnh ngói mũi hài vỡ. */
function ngoi(boc: Boc) { const s = new Shape(); ([[-0.03, -0.024], [0.012, -0.03], [0.034, -0.012], [0.029, 0.018], [0.004, 0.031], [-0.026, 0.022], [-0.035, 0]] as const).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const e = new ExtrudeGeometry(s, { depth: 0.007, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1 }); e.rotateX(-PI / 2); const g = new Group(), t = tex('dat', 14, 14); g.add(new Mesh(e, [boc(new MeshLambertMaterial({ map: t, color: '#ff9a72' })), boc(new MeshLambertMaterial({ map: t, color: '#d9754e' }))])); return g; }
/** Niêu đất ám khói bếp. */
function nieu(boc: Boc, n: number) {
  const g = new Group(), v = (x: number, y: number) => new Vector2(x, y), ho = new SplineCurve([v(0.002, 0), v(0.05, 0.003), v(0.082, 0.02), v(0.1, 0.052), v(0.101, 0.08), v(0.088, 0.108), v(0.068, 0.124), v(0.066, 0.13), v(0.079, 0.142), v(0.081, 0.146), v(0.075, 0.147), v(0.062, 0.132), v(0.06, 0.12), v(0.07, 0.1)]).getPoints(n > 20 ? 60 : 26), h = new LatheGeometry(ho, n > 20 ? 56 : n), p = h.attributes.position, m: number[] = [];
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getX(i), p.getZ(i)), k = min(1, max(0, (0.062 + 0.018 * sin(a * 3) + 0.01 * sin(a * 7 + 1) - y) / 0.06)) * 0.72; m.push(1 - k * 0.82, 1 - k * 0.9, 1 - k * 0.94); } h.setAttribute('color', new BufferAttribute(new Float32Array(m), 3));
  g.add(new Mesh(h, boc(new MeshPhongMaterial({ map: tex('dat', 4, 2), color: '#ff9d72', vertexColors: true, side: DoubleSide, specular: '#3a2a20', shininess: 14 })))); return g;
}
/** Quả bưởi non trẻ con hay dùng làm bóng chuyền. */
function buoi(boc: Boc, n: number) { const g = new Group(), q = new SphereGeometry(0.034, n, Math.round(n * 0.7)); q.scale(1, 0.96, 1); const t = ve('buoi', 256, 128, (c) => { c.fillStyle = '#7fa83a'; c.fillRect(0, 0, 256, 128); const r = ngau(7); for (let i = 0; i < 40; i++) { c.fillStyle = r() < 0.5 ? 'rgba(196,205,90,.16)' : 'rgba(46,92,24,.16)'; c.beginPath(); c.ellipse(r() * 256, r() * 128, 10 + r() * 30, 6 + r() * 14, 0, 0, TAU); c.fill(); } for (let i = 0; i < 2600; i++) { const x = r() * 256, y = r() * 128; c.fillStyle = 'rgba(40,78,18,.42)'; c.fillRect(x, y, 1.2, 1.2); c.fillStyle = 'rgba(226,236,150,.3)'; c.fillRect(x + 1, y + 1, 1, 1); } }); g.add(new Mesh(q, boc(new MeshPhongMaterial({ map: t, specular: '#6d7a4a', shininess: 26 })))); const cu = new Mesh(new CylinderGeometry(0.0022, 0.003, 0.006, 6), boc(new MeshLambertMaterial({ color: '#6b5a2c' }))); cu.position.y = 0.0345; g.add(cu); return g; }
/** Que chuyền vót từ tre, dài hơn gang tay. */
function que(boc: Boc) { const g = new Group(), m = new Mesh(new CylinderGeometry(0.0034, 0.0034, 0.19, 7), boc(new MeshLambertMaterial({ map: ve('que', 32, 128, (c) => { c.fillStyle = '#dcb768'; c.fillRect(0, 0, 32, 128); const r = ngau(5); for (let i = 0; i < 60; i++) { c.fillStyle = r() < 0.5 ? 'rgba(130,86,24,.28)' : 'rgba(255,240,190,.3)'; c.fillRect(r() * 32, 0, 1.2, 128); } c.fillStyle = 'rgba(110,70,20,.55)'; c.fillRect(0, 60, 32, 3); }) }))); g.add(m); return g; }
/** Lõi gỗ quấn dây diều. */
function cuon(boc: Boc, n: number) { const g = new Group(), go = boc(new MeshLambertMaterial({ map: tex('go', 1, 1), color: '#ffd9ae' })), chi = boc(new MeshLambertMaterial({ map: ve('chi', 16, 64, (c) => { c.fillStyle = '#f3ead2'; c.fillRect(0, 0, 16, 64); c.fillStyle = 'rgba(120,96,50,.45)'; for (let y = 0; y < 64; y += 4) c.fillRect(0, y, 16, 1.2); }) })); const c = new Mesh(new CylinderGeometry(0.02, 0.02, 0.05, n), chi), t = new Mesh(new CylinderGeometry(0.007, 0.007, 0.15, 8), go); g.add(c, t); for (const y of [-1, 1]) { const d = new Mesh(new CylinderGeometry(0.027, 0.027, 0.006, n), go); d.position.y = y * 0.028; g.add(d); } return g; }

/** Dựng một món. `tho` là bản ít mặt cho máy yếu. */
export function dungVat(ten: TenVat, o: { boc?: Boc; tho?: boolean; mau?: [string, string]; day?: boolean } = {}): Group {
  const boc = o.boc ?? ((m) => m), n = o.tho ? 14 : 32;
  const g = ten === 'coca' || ten === 'bohuc' ? lon(ten, boc, n) : ten === 'dep' ? dep(boc, !!o.tho) : ten === 'quay' ? quay(boc, n, o.mau ?? null, !!o.day) : ten === 'ngoi' ? ngoi(boc) : ten === 'nieu' ? nieu(boc, n) : ten === 'buoi' ? buoi(boc, n) : ten === 'que' ? que(boc) : cuon(boc, n);
  g.traverse((x) => { if (x instanceof Mesh) { x.frustumCulled = false; x.castShadow = true; } }); return g;
}
