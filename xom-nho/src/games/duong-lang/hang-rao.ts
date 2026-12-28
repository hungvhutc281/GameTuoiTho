// Quây tre nứa quanh chỗ xích chó: từng cây nứa rung được, kéo que dọc rào thì kêu rẹt rẹt, chó húc nhiều thì gãy thành lỗ, sổng xích thì nó nhảy vọt qua.
import { BufferAttribute, Color, InstancedMesh, LatheGeometry, Matrix4, Quaternion, Vector2, Vector3, type MeshToonMaterial } from 'three';
import { phat } from '../../audio.ts';
import { TAU, clamp, lerp } from '../../engine/util.ts';
import { gocGan, type ChoSan } from './cho-san.ts';
import type { KhungDuong } from './khung-duong.ts';
import { toonUon } from './vat-lieu.ts';

const { PI, sin, cos, min, max, abs, hypot, atan2, floor, random } = Math;
const LUI = 0.17, KHUC = 12, CAY = 132, NEP = 6, RR = 0.032;
interface Nua { a: number; r: number; cao: number; ng: number; vn: number; lech: number; xo: number; vx: number; to: number; /** Đã gãy: 0 còn đứng, tăng dần tới 1 là nằm hẳn xuống đất. */ do_: number; bay: number; quay: number; cut: number }

/** Một cây nứa: có mấy đốt phồng, đầu vót nhọn. Cao 1, to 1. */
function hinhNua() {
  const p: Vector2[] = [new Vector2(0.96, 0)]; for (const y of [0.24, 0.52, 0.79]) p.push(new Vector2(0.98, y - 0.016), new Vector2(1.24, y), new Vector2(0.96, y + 0.018)); p.push(new Vector2(0.9, 0.95), new Vector2(0.12, 1)); const g = new LatheGeometry(p, 6), n = g.attributes.position, m = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) { const y = n.getY(i), dot = [0.24, 0.52, 0.79].some((q) => abs(y - q) < 0.004), k = dot ? 0.62 : y > 0.99 ? 1.18 : 0.88 + (i % 7) * 0.02; m[i * 3] = k; m[i * 3 + 1] = k; m[i * 3 + 2] = k * 0.96; } g.setAttribute('color', new BufferAttribute(m, 3)); return g;
}

export class HangRao {
  readonly R: number; readonly tam: { x: number; z: number }; private K: KhungDuong; private m: InstancedMesh; private cay: Nua[] = []; private mau: number[]; private toi: number; private song = 2; private nghi = 0; private nhay_ = new Map<ChoSan, { trong: boolean; t: number; a: number; r0: number; r1: number }>();
  private mt = new Matrix4(); private p = new Vector3(); private q = new Quaternion(); private q2 = new Quaternion(); private k = new Vector3(); private truc = new Vector3(); private len = new Vector3(0, 1, 0);
  /** `mau`: mỗi khúc rào chịu được mấy cú húc. */
  constructor(K: KhungDuong, tam: { x: number; z: number }, R: number, mau: number) {
    this.K = K; this.tam = tam; this.R = R; this.toi = mau; this.mau = Array(KHUC).fill(mau);
    for (let i = 0; i < CAY; i++) { const u = (i + 0.5) / CAY; this.cay.push({ a: LUI + u * (TAU - LUI * 2), r: (i % 2 ? 0.028 : -0.028) + sin(i * 7.1) * 0.012, cao: 0.94 + sin(i * 12.9) * 0.07 + sin(i * 4.3) * 0.04, ng: 0, vn: 0, lech: sin(i * 5.7) * 0.05, xo: 0, vx: 0, to: RR * (0.86 + abs(sin(i * 3.1)) * 0.4), do_: 0, bay: 0, quay: sin(i * 9.7) * 1.4, cut: 0 }); }
    this.m = new InstancedMesh(hinhNua(), toonUon({ color: '#ffffff', vertexColors: true }), CAY + KHUC * NEP * 2); this.m.frustumCulled = false; this.m.castShadow = this.m.receiveShadow = true;
    const c = new Color(), M = ['#d9b45c', '#cfa64c', '#c3b45e', '#b9a04a', '#dcc074', '#a9a452']; for (let i = 0; i < this.m.count; i++) this.m.setColorAt(i, c.set(i < CAY ? M[floor(abs(sin(i * 17.3)) * 5.99)] : i % 2 ? '#b98f45' : '#c79d50')); K.scene.add(this.m); this.ve();
  }
  goc(x: number, z: number) { return atan2(x - this.tam.x, z - this.tam.z); }
  xa(x: number, z: number) { return hypot(x - this.tam.x, z - this.tam.z); }
  private khuc(a: number) { const u = (((a % TAU) + TAU) % TAU - LUI) / (TAU - LUI * 2); return u < 0 || u >= 1 ? -1 : floor(u * KHUC); }
  /** Khúc rào ở hướng `a` đã thủng chưa. */
  thung(a: number) { const k = this.khuc(a); return k >= 0 && this.mau[k] <= 0; }
  /** Còn mấy phần chắc chắn, 1 là nguyên lành. */
  chac(a: number) { const k = this.khuc(a); return k < 0 ? 1 : max(0, this.mau[k] / this.toi); }
  get lanhLan() { return this.mau.every((m) => m > 0); }
  /** Làm mấy cây quanh hướng `a` rung lên. `w` là rộng mấy mét, `v` dương là bật ra ngoài. */
  rung(a: number, w: number, v: number) { for (const c of this.cay) { const d = abs(gocGan(c.a - a)) * this.R; if (d < w && !c.do_) { const k = 1 - d / w; c.vn += v * k; c.vx += (random() - 0.5) * abs(v) * 0.5 * k; } } this.song = 2; }
  /** Đầu que gảy ngang qua cây nứa. Trả về số cây vừa gảy. */
  gay(a0: number, a1: number) { let n = 0; const d = gocGan(a1 - a0); if (!d || abs(d) > 1) return 0; for (const c of this.cay) { const e = gocGan(c.a - a0); if (!c.do_ && (d > 0 ? e > 0 && e <= d : e < 0 && e >= d)) { c.vx += Math.sign(d) * 2.6; c.vn -= 0.7; n++; } } if (n) this.song = 2; return n; }
  /** Chó húc vào rào. Trả về true nếu cú này làm thủng. */
  huc(a: number, manh = 1): boolean {
    this.rung(a, 0.95, 5.2 * manh); const [x, z] = this.diem(a); for (let i = 0; i < 7; i++) this.K.det.them(x, 0.4 + random() * 0.5, z, sin(a) * 1.5 + (random() - 0.5) * 2, 1 + random() * 2, cos(a) * 1.5 + (random() - 0.5) * 2, 0.05 + random() * 0.05, i % 2 ? '#d9b45c' : '#8aa64e', 0.8, 7); phat('tre', { to: 0.75, cao: -5 }); phat('ket', { to: 0.5, cao: -4 }); const k = this.khuc(a); if (k < 0 || this.mau[k] <= 0) return false; this.mau[k] -= manh; if (this.mau[k] > 0) return false; this.pha(a); return true;
  }
  diem(a: number, them = 0): [number, number] { return [this.tam.x + sin(a) * (this.R + them), this.tam.z + cos(a) * (this.R + them)]; }
  /** Vỡ toang khúc rào ở hướng `a`. */
  pha(a: number, manh = 1) {
    const k = this.khuc(a); if (k < 0) return; const cu = this.mau[k]; this.mau[k] = 0; let moi = false; this.cay.forEach((c, i) => { if (floor(((i + 0.5) / CAY) * KHUC) !== k || c.do_) return; moi = true; c.do_ = 0.001; c.bay = manh * (0.5 + random() * 0.9); c.cut = i % 4 === 1 ? 0.3 + random() * 0.25 : 0; c.vx = 0; }); if (!moi && cu <= 0) return; this.song = 3; phat('tre', { to: 1, cao: -8 }); phat('ket', { to: 0.9, cao: 2, tre: 0.03 }); const [x, z] = this.diem(a); for (let i = 0; i < 22; i++) this.K.det.them(x + (random() - 0.5) * 1.2, 0.3 + random() * 0.7, z + (random() - 0.5) * 1.2, sin(a) * 3 * manh + (random() - 0.5) * 3, 2 + random() * 3, cos(a) * 3 * manh + (random() - 0.5) * 3, 0.06 + random() * 0.08, ['#d9b45c', '#c3b45e', '#8f6b2f'][i % 3], 1.2, 8);
  }
  /** Chó đã tháo xích: ở bên nào rào thì bị chặn bên đó, muốn sang thì lấy đà nhảy qua. Trả về độ cao đang bay. */
  canCho(c: ChoSan, dt: number, ngoai: boolean): number {
    let n = this.nhay_.get(c); const d = this.xa(c.x, c.z), a = this.goc(c.x, c.z); if (!n) { n = { trong: d < this.R, t: 0, a: 0, r0: 0, r1: 0 }; this.nhay_.set(c, n); }
    if (c.xich) { n.trong = true; n.t = 0; return 0; }
    if (n.t > 0) { n.t -= dt; const k = clamp(1 - n.t / 0.5, 0, 1), r = lerp(n.r0, n.r1, k); c.x = this.tam.x + sin(n.a) * r; c.z = this.tam.z + cos(n.a) * r; if (n.t <= 0) { n.trong = !n.trong; phat('dap', { to: 0.8 }); this.K.rung(0.22); for (let i = 0; i < 9; i++) this.K.tron.them(c.x, 0.08, c.z, (random() - 0.5) * 3, 0.6 + random(), (random() - 0.5) * 3, 0.09, '#dcb98a', 0.5, 3); return 0; } c.h = n.r1 > n.r0 ? n.a : n.a + PI; return sin(k * PI) * 1.05; }
    const ho = this.thung(a); if (n.trong === ngoai) { if (ho && (n.trong ? d > this.R : d < this.R)) { n.trong = !n.trong; return 0; } if (!ho && abs(d - this.R) < 0.85) { n.t = 0.5; n.a = a; n.r0 = d; n.r1 = n.trong ? this.R + 0.85 : this.R - 0.85; phat('vut', { to: 0.6, cao: -6 }); if (this.khuc(a) >= 0) this.rung(a, 0.6, 1.6); return 0; } if (ho) return 0; }
    const r = n.trong ? min(d, this.R - 0.36) : max(d, this.R + 0.36); if (r !== d && !ho) { c.x = this.tam.x + sin(a) * r; c.z = this.tam.z + cos(a) * r; } return 0;
  }
  /** Con chó đang ở trong hay ngoài rào. */
  trongRao(c: ChoSan) { const n = this.nhay_.get(c); return c.xich || (n ? n.trong : this.xa(c.x, c.z) < this.R); }
  dangNhay(c: ChoSan) { return (this.nhay_.get(c)?.t ?? 0) > 0; }
  buoc(dt: number) {
    if (this.song <= 0) return; this.song -= dt; this.nghi += dt; const h = min(dt, 1 / 30);
    for (const c of this.cay) { if (c.do_) { if (c.do_ < 1) c.do_ = min(1, c.do_ + dt * (1.6 + c.bay)); continue; } c.vn += (-c.ng * 210 - c.vn * 9) * h; c.ng = clamp(c.ng + c.vn * h, -0.5, 0.5); c.vx += (-c.xo * 260 - c.vx * 10) * h; c.xo = clamp(c.xo + c.vx * h, -0.4, 0.4); }
    this.ve();
  }
  private ve() {
    const T = this.tam; let i = 0;
    for (const c of this.cay) { const s = sin(c.a), k = cos(c.a), r = this.R + c.r, yeu = c.do_ ? 0 : 1 - this.chac(c.a), do_ = c.do_ * c.do_ * (3 - 2 * c.do_), cao = c.cut && c.do_ ? c.cut : c.cao, nam = c.cut ? 0.25 : 1, out = c.do_ ? sin(c.do_ * PI * 0.5) * c.bay * nam : 0;
      this.p.set(T.x + s * (r + out), c.do_ && !c.cut ? 0.03 + sin(c.do_ * PI) * 0.5 * c.bay : 0, T.z + k * (r + out)); this.truc.set(k, 0, -s); this.q.setFromAxisAngle(this.truc, c.do_ ? do_ * nam * (PI / 2 - 0.05) : c.ng + yeu * sin(c.a * 40) * 0.12); this.truc.set(s, 0, k); this.q2.setFromAxisAngle(this.truc, c.lech + c.xo + (c.do_ ? c.quay * do_ * 0.3 : yeu * sin(c.a * 57) * 0.14)); this.q.multiply(this.q2); if (c.do_ && !c.cut) { this.q2.setFromAxisAngle(this.len, c.quay * do_); this.q.premultiply(this.q2); } this.m.setMatrixAt(i++, this.mt.compose(this.p, this.q, this.k.set(c.to, cao, c.to))); }
    // Hai hàng nẹp ngang buộc lạt, võng theo mấy cây nứa bên cạnh
    for (let g = 0; g < KHUC; g++) for (const [h, y] of [0.27, 0.72].entries()) for (let j = 0; j < NEP; j++) {
      const at = (u: number) => LUI + ((g + u / NEP) / KHUC) * (TAU - LUI * 2), a0 = at(j), a1 = at(j + 1), c = this.cay[min(CAY - 1, floor(((g + (j + 0.5) / NEP) / KHUC) * CAY))], vo = this.mau[g] <= 0, ra = this.R - 0.062 + sin(c.ng) * y, x0 = T.x + sin(a0) * ra, z0 = T.z + cos(a0) * ra, x1 = T.x + sin(a1) * ra, z1 = T.z + cos(a1) * ra;
      if (vo && j > 0 && j < NEP - 1) { this.m.setMatrixAt(i++, this.mt.makeScale(0, 0, 0)); continue; } this.p.set(x0, y + (vo ? (j ? 0 : 0) : 0) + sin(a0 * 9 + h) * 0.012, z0); this.truc.set(x1 - x0, vo ? (j ? 0.16 : -0.16) : sin(a1 * 9 + h) * 0.012 - sin(a0 * 9 + h) * 0.012, z1 - z0); const L = this.truc.length(); this.q.setFromUnitVectors(this.len, this.truc.divideScalar(L)); this.m.setMatrixAt(i++, this.mt.compose(this.p, this.q, this.k.set(0.027, L * 1.06, 0.027)));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
  don() { this.K.scene.remove(this.m); this.m.geometry.dispose(); (this.m.material as MeshToonMaterial).dispose(); this.m.dispose(); }
}
