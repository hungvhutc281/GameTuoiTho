// Chó ta: tai dựng, đuôi cuộn trên lưng, ngực nở bụng thon, lông ngắn. Khớp trùng với khung cũ nên chạy, gầm, ngồi, gãi tai đều dùng lại được.
import { ConeGeometry, DoubleSide, Group, Mesh, SphereGeometry, TorusGeometry, type Material } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BonChan, loang, pha, rgb, vanhTai, type Giong, type RGB } from './bon-chan.ts';
import { nan, thanhLuoi, toLong, type P3 } from './nan.ts';

const { min, max, sin, PI } = Math, kep = (x: number) => min(1, max(0, x));
const HAM: P3 = [0, 0.843, 0.632], CO: P3 = [0, 0.708, 0.43];
export const CHO: Giong = {
  than: [0, 0.52, 0], dau: [0, 0.88, 0.58], ham: HAM, duoi: [0, 0.61, -0.44], duoi2: [0, 0.79, -0.545], tai: [0.056, 0.962, 0.556],
  dui: [[0.1, 0.48, 0.32], [0.1, 0.48, -0.33]], goi: [[0.1, 0.26, 0.3], [0.1, 0.26, -0.3]], co: [[0.095, 0.08, 0.3], [0.098, 0.165, -0.388]], buoc: 0.0155, mem: 0.0115, day: 5.5,
  mat: { p: [0.04, 0.92, 0.636], r: 0.0165, mau: '#4a2a12', ngang: 0.5 },
  khoi: [
    { a: [0, 0.535, 0.21], r: [0.11, 0.16, 0.19], x: 'than' }, { a: [0, 0.485, 0.335], r: [0.064, 0.088, 0.074], x: 'than', m: 1 }, { a: [0, 0.55, 0.02], r: [0.104, 0.13, 0.2], x: 'than' }, { a: [0, 0.575, -0.15], r: [0.082, 0.092, 0.17], x: 'than' }, { a: [0, 0.57, -0.33], r: [0.09, 0.108, 0.12], x: 'than' }, { a: [0, 0.655, 0.25], r: [0.045, 0.045, 0.12], x: 'than' },
    { a: [0, 0.6, 0.33], b: [0, 0.73, 0.45], r: 0.092, r2: 0.08, x: 'than' }, { a: [0, 0.73, 0.45], b: [0, 0.875, 0.545], r: 0.078, r2: 0.07, x: 'dau' },
    { a: [0, 0.908, 0.572], r: [0.079, 0.072, 0.09], x: 'dau' }, { a: [0.04, 0.873, 0.61], r: [0.042, 0.042, 0.055], x: 'dau', doi: true }, { a: [0.03, 0.94, 0.625], r: 0.026, x: 'dau', doi: true }, { a: [0, 0.887, 0.655], b: [0, 0.877, 0.772], r: 0.04, r2: 0.0235, x: 'dau', m: 2 }, { a: [0.019, 0.864, 0.67], b: [0.012, 0.863, 0.768], r: 0.0225, r2: 0.0165, x: 'dau', m: 2, doi: true },
    { a: [0, 0.6, -0.42], b: [0, 0.69, -0.515], r: 0.03, r2: 0.027, x: 'duoi' }, { a: [0, 0.69, -0.515], b: [0, 0.785, -0.535], r: 0.027, r2: 0.028, x: 'duoi' }, { a: [0, 0.785, -0.535], b: [0.01, 0.855, -0.475], r: 0.028, r2: 0.027, x: 'duoi2' }, { a: [0.01, 0.855, -0.475], b: [0.026, 0.85, -0.39], r: 0.027, r2: 0.022, x: 'duoi2', m: 4 }, { a: [0.026, 0.85, -0.39], b: [0.034, 0.795, -0.36], r: 0.022, r2: 0.012, x: 'duoi2', m: 4 },
    { a: [0.08, 0.575, 0.29], r: [0.043, 0.1, 0.072], x: 'than', doi: true }, { a: [0.09, 0.5, 0.31], b: [0.097, 0.27, 0.3], r: 0.045, r2: 0.028, x: 'dui0', doi: true }, { a: [0.093, 0.475, 0.265], r: 0.024, x: 'dui0', doi: true }, { a: [0.097, 0.27, 0.3], b: [0.095, 0.075, 0.302], r: 0.0275, r2: 0.0225, x: 'goi0', m: 5, doi: true }, { a: [0.095, 0.03, 0.332], r: [0.034, 0.028, 0.05], x: 'co0', m: 5, doi: true },
    { a: [0.076, 0.49, -0.325], r: [0.048, 0.12, 0.092], x: 'dui1', doi: true }, { a: [0.086, 0.44, -0.3], b: [0.1, 0.295, -0.245], r: 0.06, r2: 0.036, x: 'dui1', doi: true }, { a: [0.1, 0.295, -0.25], b: [0.098, 0.17, -0.385], r: 0.034, r2: 0.0205, x: 'goi1', doi: true }, { a: [0.098, 0.17, -0.388], b: [0.098, 0.06, -0.362], r: 0.0205, r2: 0.0225, x: 'co1', m: 5, doi: true }, { a: [0.098, 0.029, -0.335], r: [0.032, 0.027, 0.047], x: 'co1', m: 5, doi: true },
  ],
};
export interface MauCho { mau: string; bung?: string; dom?: string; vong?: string }
export class ChoThat extends BonChan {
  private luoi: Mesh; private vongCo = new Group();
  constructor(o: MauCho, boc?: <T extends Material>(m: T) => T, nhe = false) {
    const nen = rgb(o.mau), sam = pha(nen, rgb('#1c120c'), 0.42), bung = rgb(o.bung ?? '#f0d3a4'), dom = o.dom ? rgb(o.dom) : null, mom = pha(nen, dom ? bung : rgb('#241812'), dom ? 0.8 : 0.72), do_ = rgb('#5d211d'), den = o.mau < '#5';
    super('cho', CHO, (x, y, z, m, ny) => {
      const n = loang(x, y, z); let c: RGB = nen; if (dom) c = pha(nen, dom, kep((loang(x * 0.62 + 0.4, y * 0.7, z * 0.55) - 0.32) * 9)); c = pha(c, sam, kep((ny - 0.15) * 0.55) * (dom ? 0.3 : 0.8) * kep((y - 0.45) * 4));
      c = pha(c, bung, kep((-ny + 0.02) * 1.15) * kep((0.66 - y) * 8) * kep((y - 0.24) * 9) * (den ? 0.35 : 0.85)); c = pha(c, bung, m(1) * 0.75 + m(4) * 0.3 + m(5) * kep((0.2 - y) * 6) * 0.7); c = pha(c, mom, m(2) * kep((z - 0.65) * 12)); if (y > 0.8 && y < 0.88) c = pha(c, do_, kep((-ny - 0.72) * 6) * kep((z - 0.625) * 60)); const k = 1.06 + n * 0.05; return [c[0] * k, c[1] * k, c[2] * k];
    }, boc, pha3(pha(nen, sam, 0.35)), nhe);
    // Hàm dưới rời ra để há miệng được, có răng và lưỡi
    const h = nan([{ a: [0, 0.832, 0.64], b: [0, 0.842, 0.762], r: 0.022, r2: 0.0135, x: 0 }, { a: [0.014, 0.836, 0.645], b: [0.006, 0.845, 0.75], r: 0.0145, r2: 0.009, x: 0 }, { a: [-0.014, 0.836, 0.645], b: [-0.006, 0.845, 0.75], r: 0.0145, r2: 0.009, x: 0 }], 0.0076, 0.006), hh = thanhLuoi(h, (_x, _y, _z, _m, ny) => (ny > 0.55 ? do_ : pha(mom, bung, 0.25)), 3.4), long = this.chat({ map: toLong(), vertexColors: true }); hh.deleteAttribute('skinIndex'); hh.deleteAttribute('skinWeight'); this.gan(this.ham, HAM, hh, long, [0, 0, 0]);
    const trang = this.chat({ color: '#f6efdc', emissive: '#2a2622' }), hong = this.chat({ color: '#e2747a', emissive: '#3a1216' }), bo = { dau: [] as ConeGeometry[], ham: [] as ConeGeometry[] }, rang = (cha: 'dau' | 'ham', x: number, y: number, z: number, r: number, c: number, len: boolean) => { const g = new ConeGeometry(r, c, 6), o = cha === 'dau' ? CHO.dau : HAM; if (!len) g.rotateX(PI); g.translate(x - o[0], y - o[1], z - o[2]); bo[cha].push(g); };
    { const m = new SphereGeometry(1, 14, 10); m.scale(0.0195, 0.0145, 0.0135); this.gan(this.dau, CHO.dau, m, this.chat({ color: '#17110f', emissive: '#0c0908' }), [0, 0.886, 0.795]).castShadow = false; for (const s of [-1, 1]) { const l = new SphereGeometry(1, 8, 6); l.scale(0.0052, 0.0045, 0.004); this.gan(this.dau, CHO.dau, l, this.chat({ color: '#000000' }), [s * 0.0085, 0.884, 0.8075]).castShadow = false; } }
    for (const s of [-1, 1]) { rang('dau', s * 0.0145, 0.848, 0.768, 0.0052, 0.024, false); rang('ham', s * 0.0095, 0.86, 0.756, 0.0044, 0.018, true); for (let i = 0; i < 4; i++) { rang('dau', s * (0.0185 + i * 0.0022), 0.849, 0.746 - i * 0.021, 0.0044, 0.011, false); rang('ham', s * (0.0115 + i * 0.0022), 0.856, 0.734 - i * 0.021, 0.0036, 0.006, true); } }
    for (const cha of ['dau', 'ham'] as const) { this.gan(this[cha], cha === 'dau' ? CHO.dau : HAM, mergeGeometries(bo[cha]), trang).castShadow = false; for (const g of bo[cha]) g.dispose(); } // cả hàm răng là một lượt vẽ, tách từng chiếc thì ba con chó tốn hơn trăm lượt
    const l = new SphereGeometry(1, 12, 8); l.scale(0.0135, 0.0048, 0.055); this.luoi = this.gan(this.ham, HAM, l, hong, [0, 0.8565, 0.705]); this.luoi.castShadow = false;
    const tai = this.chat({ map: toLong(), color: pha3(sam), side: DoubleSide }), trongTai = this.chat({ color: '#c98a78', side: DoubleSide }); this.tai.forEach((g, i) => { const s = i ? 1 : -1, v = vanhTai(0.037, 0.105, 0.62, 0.06), m = this.vao(new Mesh(v, [trongTai, tai])); m.rotation.set(-0.12, s * 0.35, -s * 0.1); m.position.y = -0.012; g.add(m); this.nho(v); });
    this.dau.scale.setScalar(1.1);
    if (o.vong) { const t = new TorusGeometry(0.0915, 0.0115, 8, 28), v = this.chat({ color: o.vong }); t.rotateX(-0.91); this.than.add(this.vongCo); this.gan(this.vongCo, CO, t, v); const c = new SphereGeometry(0.017, 10, 8); this.gan(this.vongCo, CO, c, this.chat({ color: '#e9b93c', emissive: '#3a2a08' }), [0, 0.622, 0.513]); }
  }
  /** Khớp cổ chân, chót đuôi, lưỡi tự đi theo các khớp chính. */
  theo(ha: number, t: number) {
    for (let i = 0; i < 4; i++) { const g = this.cang[i].rotation.x, d = this.dui[i].rotation.x; this.co[i].rotation.x = i > 1 ? -kep3(g * 0.62 - 0.05, -0.5, 1.5) : kep3(g * 0.55 - Math.min(0, d) * 0.12, -0.35, 1.2); }
    { const d = this.dau, v = this.vongCo; v.position.set(0, CO[1] - CHO.than[1] + (d.position.y - 0.36) * 0.42, CO[2] + (d.position.y - 0.36) * -0.1); v.rotation.set(d.rotation.x * 0.45 + (0.36 - d.position.y) * 1.3, d.rotation.y * 0.4, d.rotation.z * 0.4); }
    this.duoi2.rotation.set(this.duoi.rotation.x * 0.2, 0, this.duoi.rotation.z * 0.75); const th = kep((ha - 0.28) * 2.2); this.luoi.scale.z = 1 + th * 0.55 + th * sin(t * 13) * 0.06; this.luoi.position.z = 0.705 - HAM[2] + th * 0.026; this.luoi.rotation.x = th * 0.24;
  }
}
const kep3 = (x: number, a: number, b: number) => min(b, max(a, x)), pha3 = (c: RGB) => `#${c.map((x) => Math.round(255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055)).toString(16).padStart(2, '0')).join('')}`;
