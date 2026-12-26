// Con chó trong sân: tự đi lại, đánh hơi, gãi tai; thấy người thì gầm, sủa, lao tới hết dây xích; được thả thì rượt khắp sân.
import { Color, InstancedMesh, Matrix4, Quaternion, TorusGeometry, Vector3, type MeshToonMaterial } from 'three';
import { TAU, clamp, pick, rand } from '../../engine/util.ts';
import type { KhungDuong } from './khung-duong.ts';
import type { Cho } from './nguoi3d.ts';
import { toonUon } from './vat-lieu.ts';

const { PI, sin, cos, min, max, hypot, atan2, abs, random } = Math;
export const gocGan = (a: number) => a - TAU * Math.round(a / TAU);
/**
 * di: đi thơ thẩn; hit: cúi đầu đánh hơi; gai: gãi tai; vuon: vươn vai; nhin: ngẩng lên nghe ngóng; gu: gầm gừ; men: đi qua đi lại theo vòng xích;
 * sua: sủa; lao: lao tới; chom: hết dây, chồm lên; ne: nhảy né; dau: lãnh đạn; toi: chạy tới món đồ; gam: nằm gặm; duoi: rượt; vong: chạy quanh dưới chân ụ rơm;
 * luc: lục tìm chỗ vừa mất dấu; ve: bị gọi về; keo: ngoạm được ống quần.
 */
export type The = 'di' | 'hit' | 'gai' | 'vuon' | 'nhin' | 'gu' | 'men' | 'sua' | 'lao' | 'chom' | 'ne' | 'dau' | 'toi' | 'gam' | 'duoi' | 'vong' | 'luc' | 've' | 'keo';
/** Người đang quấy con chó: ở đâu, đi nhanh không, có đang nấp hay đứng trên cao không. */
export interface Khach { x: number; z: number; v: number; nup: boolean; cao: boolean }
export interface Tru { x: number; z: number; r: number }
export interface Moi { x: number; z: number; giay: number; /** Gặm xong thì gọi. */ xong: () => void; ngam?: () => void }
/** v: rượt nhanh mấy mét mỗi giây; ne: né giỏi cỡ nào, 0 tới 1; tai: thính cỡ nào; quay: xoay người lẹ cỡ nào. */
export interface Tinh { v: number; ne: number; tai: number; quay: number }
export type SuCho = 'hay' | 'gu' | 'sua' | 'cang' | 'tom' | 'toi' | 'an' | 'buoc' | 'mat';
export interface San { x0: number; x1: number; z0: number; z1: number }

/** Đẩy một điểm ra khỏi mấy vật tròn và giữ nó trong sân. */
export function dayRa(p: { x: number; z: number }, r: number, tru: Tru[], san: San) { for (const t of tru) { const dx = p.x - t.x, dz = p.z - t.z, d = hypot(dx, dz) || 0.01, R = t.r + r; if (d < R) { p.x = t.x + (dx / d) * R; p.z = t.z + (dz / d) * R; } } p.x = clamp(p.x, san.x0 + r, san.x1 - r); p.z = clamp(p.z, san.z0 + r, san.z1 - r); }

export class ChoSan {
  readonly cho: Cho; x: number; z: number; h: number; v = 0; the: The = 'di'; /** Đã ở thế này bao lâu, còn bao lâu nữa. */ t = 0; con = 1; /** Đã biết có người. */ hay = false; de = 0;
  /** Cọc buộc và dây dài mấy mét; `xich` là đang bị buộc. */ tam: { x: number; z: number }; R: number; xich = true; o: Tinh; private san: San; private tru: Tru[]; private bao: (e: SuCho, c: ChoSan) => void; private dx = 0; private dz = 0; private quen = 0; private keu = 0; private hx = 0; private hz = 0; private ben = 1; moi: Moi | null = null; private neCho = -1; /** Chủ đã gọi: lãnh đạn xong vẫn phải về cọc. */ private biGoi = false; /** Chó thả sẵn trong sân thì rượt một lát lại chán. */ readonly rong: boolean; private chan = 0; /** Đang rượt thì còn mấy giây; hết giờ có người gọi về. */ private vt = [0, 0];
  constructor(cho: Cho, tam: { x: number; z: number }, R: number, o: Tinh, san: San, tru: Tru[], bao: (e: SuCho, c: ChoSan) => void, rong = false) { this.cho = cho; this.tam = tam; this.R = R; this.o = o; this.san = san; this.tru = tru; this.bao = bao; this.rong = rong; this.xich = !rong; this.x = tam.x + rand(-1, 1); this.z = tam.z + rand(-1, 1); this.h = rand(2, 4); this.chonDich(); this.con = rand(1, 2); }
  /** Vận tốc hiện giờ, để người ném biết mà ngắm đón đầu. */
  get van(): [number, number] { return [this.vt[0], this.vt[1]]; }
  vao(k: The, con: number) { this.the = k; this.t = 0; this.con = con; }
  private chonDich() { if (this.xich || !this.rong) { const a = random() * TAU, d = Math.sqrt(random()) * this.R * 0.85; this.dx = this.tam.x + cos(a) * d; this.dz = this.tam.z + sin(a) * d; } else { this.dx = rand(this.san.x0 + 1, this.san.x1 - 1); this.dz = rand(this.san.z0 + 2.5, this.san.z1 - 1); } }
  /** Đi tới một chỗ, xoay người có hạn nên quẹo gấp là nó trượt đà. Trả về còn cách mấy mét. */
  private toi(x: number, z: number, v: number, dt: number, quay = this.o.quay) { const dx = x - this.x, dz = z - this.z, d = hypot(dx, dz), g = d > 0.03 ? gocGan(atan2(dx, dz) - this.h) : 0; this.h += clamp(g, -quay * dt, quay * dt); const muon = d < 0.06 ? 0 : v * clamp(0.25 + cos(g) * 0.85, 0.12, 1); this.v += (muon - this.v) * min(1, dt * 9); this.x += sin(this.h) * this.v * dt; this.z += cos(this.h) * this.v * dt; return d; }
  private ngoanh(g: number, dt: number, q = 6) { this.h += clamp(gocGan(g - this.h), -q * dt, q * dt); this.v = max(0, this.v - dt * 14); }
  private xich_() { if (!this.xich) return 0; const dx = this.x - this.tam.x, dz = this.z - this.tam.z, d = hypot(dx, dz); if (d > this.R) { this.x = this.tam.x + (dx / d) * this.R; this.z = this.tam.z + (dz / d) * this.R; } return d / this.R; }
  private rayRut() { if (this.biGoi) { this.vao('ve', 9); return; } if (this.moi) { this.vao('toi', 4); return; } if (this.hay) { this.giuCho(); return; } const k = random(); this.chonDich(); if (k < 0.42) this.vao('hit', rand(1.6, 3)); else if (k < 0.8) this.vao('di', rand(1.4, 2.8)); else if (k < 0.92) this.vao('gai', 1.5); else this.vao('vuon', 0.9); }
  /** Đang biết có người: chọn cách dọa tiếp theo. */
  private giuCho() { if (!this.xich) { this.vao('duoi', 9); return; } const k = random(); if (k < 0.36) this.vao('lao', 1.3); else if (k < 0.68) { this.vao('men', rand(1.1, 2)); this.ben = random() < 0.5 ? -1 : 1; } else if (k < 0.9) this.vao('sua', rand(0.8, 1.5)); else { this.vao('gu', rand(0.5, 0.9)); this.bao('gu', this); } }
  /** Hết hứng rượt: con chó thả rông bỏ đi chỗ khác, một lúc sau mới để ý lại. */
  nguoi_() { this.hay = false; this.de = -2.2; this.chan = 0; this.quen = 0; }
  /** Có tiếng động ở chỗ `x`, `z`. */
  nghe(x: number, z: number, to: number) { if (this.hay || this.moi || this.the === 've') return; this.de += to; this.dx = x; this.dz = z; if (this.de >= 1) this.biet(); else this.vao('nhin', 0.9); }
  biet() { if (this.hay) return; this.hay = true; this.de = 1; this.quen = 0; this.bao('hay', this); if (this.the !== 'dau' && this.the !== 'keo' && this.the !== 've') this.vao('gu', 0.6); }
  /** Lãnh một phát, bật ra theo hướng món đồ bay tới. */
  trung(vx: number, vz: number, choang: number) { const d = hypot(vx, vz) || 1; this.hx = vx / d; this.hz = vz / d; this.vao('dau', choang); if (this.moi) { this.moi = null; } if (this.rong && random() < 0.45) this.nguoi_(); else { this.hay = true; this.de = 1; } }
  /** Thấy cục đất sắp tới trong `T` giây, rơi ở `x`, `z`. */
  thayBay(x: number, z: number, T: number) { if (!this.hay || T < 0.22 || hypot(x - this.x, z - this.z) > 1 || random() > this.o.ne || !['sua', 'men', 'gu', 'duoi', 'vong', 'nhin'].includes(this.the)) return; this.neCho = max(0.02, T - 0.3); }
  /** Thấy đồ ăn hay chiếc dép thì chạy tới. */
  thich(m: Moi) { if (this.moi || this.the === 'keo' || this.the === 've') return; if (this.xich && hypot(m.x - this.tam.x, m.z - this.tam.z) > this.R + 0.25) return; this.moi = m; this.vao('toi', 5); }
  tha() { this.biGoi = false; this.xich = false; this.hay = true; this.quen = 0; if (this.the !== 'dau' && this.the !== 'gam' && this.the !== 'toi') this.vao('duoi', 9); }
  /** Chủ huýt sáo gọi về cọc. */
  goi() { this.moi = null; this.biGoi = true; if (this.the !== 'dau') this.vao('ve', 9); }
  /** Xoay người về một chỗ, dùng lúc đang diễn cảnh. */
  ngoanh_(dt: number, x: number, z: number) { this.ngoanh(atan2(x - this.x, z - this.z), dt, 9); }
  buoc(dt: number, T: number, k: Khach) {
    this.t += dt; this.con -= dt; this.keu -= dt; const x0 = this.x, z0 = this.z, dx = k.x - this.x, dz = k.z - this.z, d = hypot(dx, dz), hk = atan2(dx, dz), g = gocGan(hk - this.h), het = this.con <= 0;
    if (this.the !== 've' && this.the !== 'keo') {
      if (!this.hay) { if (!k.nup && !k.cao) { const gan = this.rong ? (d < 1.9 ? 1.7 : d < 3.6 ? 0.5 : 0) : d < 2.4 ? 2.6 : d < 4.6 ? 0.8 : d < 7.5 ? 0.3 : 0.05; this.de += dt * gan * (0.3 + k.v * 0.32) * (abs(g) < 1.1 ? 1.5 : 0.55) * this.o.tai; if (this.de >= 1) this.biet(); } this.de = max(0, this.de - dt * 0.07); }
      else if (!this.xich && this.rong && this.the === 'duoi' && (this.chan += dt) > 5.5) { this.chan = 0; this.hay = false; this.de = -0.8; this.bao('mat', this); this.rayRut(); }
      else if (k.nup || (d > 11 && this.xich)) { if ((this.quen += dt) > (this.xich ? 3 : 1)) { this.quen = 0; if (this.xich || this.rong) { this.hay = false; this.de = 0.35; this.bao('mat', this); this.rayRut(); } else if (this.the === 'duoi') this.vao('luc', 2); } } else this.quen = 0;
    }
    if (this.neCho >= 0 && (this.neCho -= dt) < 0) { this.ben = random() < 0.5 ? -1 : 1; this.vao('ne', 0.36); }
    const sua = (nhip: number) => { if (this.keu <= 0) { this.keu = nhip * rand(0.85, 1.3); this.bao('sua', this); } };
    switch (this.the) {
      case 'di': if (this.toi(this.dx, this.dz, 1.15, dt, 3.4) < 0.3 || het) this.rayRut(); break;
      case 'hit': if (this.toi(this.dx + sin(T * 1.7) * 0.7, this.dz + cos(T * 1.3) * 0.7, 0.62, dt, 2.6) < 0.4 || het) this.rayRut(); break;
      case 'gai': case 'vuon': this.v = 0; if (het) this.rayRut(); break;
      case 'nhin': this.ngoanh(atan2(this.dx - this.x, this.dz - this.z), dt, 5); if (het) this.rayRut(); break;
      case 'gu': this.ngoanh(hk, dt); if (het) this.giuCho(); break;
      case 'sua': this.ngoanh(hk, dt); sua(0.36); { const b = sin(this.t * 15) * dt * 1.5; this.x += sin(this.h) * b; this.z += cos(this.h) * b; } if (het) this.giuCho(); break;
      case 'men': { const a = atan2(k.x - this.tam.x, k.z - this.tam.z) + this.ben * 0.75, q = this.R * 0.93, c = this.toi(this.tam.x + sin(a) * q, this.tam.z + cos(a) * q, 2.7, dt, 7); if (c < 0.35) this.ben *= -1; if (het) this.giuCho(); break; }
      case 'lao': this.toi(k.x, k.z, 7.4, dt, 5); if (d < 0.85 && !k.cao) { this.bao('tom', this); break; } if (this.xich_() >= 1) { this.vao('chom', rand(0.7, 1.25)); this.v = 0; this.bao('cang', this); } else if (het) this.giuCho(); break;
      case 'chom': this.ngoanh(hk, dt, 9); sua(0.3); if (d < 0.8 && !k.cao) this.bao('tom', this); else if (het) this.giuCho(); break;
      case 'ne': { const a = this.h + (this.ben * PI) / 2; this.x += sin(a) * 5.4 * dt; this.z += cos(a) * 5.4 * dt; this.v = 0; if (het) this.giuCho(); break; }
      case 'dau': { const e = max(0, 1 - this.t * 2.6) * 4.4; this.x += this.hx * e * dt; this.z += this.hz * e * dt; this.v = 0; if (het) this.rayRut(); break; }
      case 'toi': { const m = this.moi; if (!m) { this.rayRut(); break; } if (this.toi(m.x, m.z, this.xich ? 3.4 : 4.6, dt, 8) < 0.42) { this.vao('gam', m.giay); m.ngam?.(); this.bao('toi', this); } else if (het) { this.moi = null; this.rayRut(); } break; }
      case 'gam': this.v = 0; if (this.keu <= 0) { this.keu = 0.45; this.bao('an', this); } if (het) { const m = this.moi; this.moi = null; m?.xong(); if (this.hay && (k.nup || d > 6)) { this.hay = false; this.de = 0.2; } this.rayRut(); } break;
      case 'duoi': if (k.cao) { this.vao('vong', 9); break; } sua(0.62); this.toi(k.x, k.z, this.o.v * min(1, 0.55 + this.t * 0.9), dt); if (d < 0.72) this.bao('tom', this); break;
      case 'vong': { if (!k.cao) { this.vao('duoi', 9); break; } sua(0.42); const a = atan2(this.x - k.x, this.z - k.z) + 0.75 * this.ben; if (sin(this.t * 1.9) > 0.55) { this.ngoanh(hk, dt, 8); } else this.toi(k.x + sin(a) * 1.75, k.z + cos(a) * 1.75, 3, dt, 7); if (this.t > 2.6) { this.t = 0; this.ben *= -1; } break; }
      case 'luc': if (!k.nup && d < 6) { this.vao('duoi', 9); break; } if (this.toi(k.x + sin(T * 0.9) * 2.2, k.z + cos(T * 1.1) * 2.2, 1.3, dt, 4) < 0.5 || het) { if (d < 1.7) this.vao('duoi', 9); else this.vao('luc', 2); } break;
      case 've': if (this.toi(this.tam.x, this.tam.z, 3.8, dt, 7) < 0.7 || het) { this.xich = true; this.biGoi = false; this.hay = false; this.de = 0; this.bao('buoc', this); this.rayRut(); } break;
      case 'keo': this.ngoanh(hk, dt, 10); break;
    }
    this.xich_(); if (this.the !== 'keo') { const p = { x: this.x, z: this.z }; dayRa(p, 0.34, this.tru, this.san); this.x = p.x; this.z = p.z; this.xich_(); } if (dt > 0) { const e = min(1, dt * 8); this.vt[0] += ((this.x - x0) / dt - this.vt[0]) * e; this.vt[1] += ((this.z - z0) / dt - this.vt[1]) * e; } this.dien(dt, T, g);
  }
  private dien(dt: number, T: number, g: number) {
    const c = this.cho, nh = max(0, sin(T * 17)); let y = 0, liec = 0; const nhin = () => { liec = g; };
    switch (this.the) {
      case 'di': c.di(dt, this.v, T); break; case 'hit': c.di(dt, this.v, T, 1); break; case 'gai': c.gai(dt, T); break; case 'nhin': c.di(dt, 0, T); break;
      case 'vuon': c.gu(dt, T); c.mat(-0.3, 0.7, 1, T); break; case 'gu': c.gu(dt, T); break; case 'men': c.di(dt, this.v, T, 0, 1); nhin(); break;
      case 'sua': c.sua(dt, T, nh); y = max(0, sin(this.t * 15)) * 0.05; nhin(); break; case 'lao': c.phi(dt, 8.5, T, 0.8); break; case 'chom': c.chom(dt, T, nh); break;
      case 'ne': c.phi(dt, 6, T); y = sin(clamp(this.t / 0.36, 0, 1) * PI) * 0.34; break; case 'dau': if (this.t < 0.22) { c.truot(dt, T); y = sin((this.t / 0.22) * PI) * 0.2; } else c.lac(dt, T); break;
      case 'toi': if (this.v > 2) c.phi(dt, this.v, T); else c.di(dt, this.v, T); break; case 'gam': c.gam(dt, T); break; case 'duoi': c.phi(dt, max(3, this.v * 1.2), T, nh); break;
      case 'vong': if (this.v > 1) c.phi(dt, 4, T, nh); else { c.chom(dt, T, nh); y = abs(sin(this.t * 6)) * 0.16; } break; case 'luc': c.di(dt, this.v, T, 1); break; case 've': c.phi(dt, 4, T); c.mat(-0.2, 0.4, 0, T); break; case 'keo': c.keo(dt, T); break;
    }
    if (this.the !== 'gai') c.liec(liec, dt); c.dat(this.x, y, this.z, this.h, 1, 99);
  }
}

/** Dây xích sắt nối cọc với vòng cổ: chùng thì nằm dưới đất, căng thì thẳng băng. */
export class DayXich {
  private m: InstancedMesh; private n: number; private a = new Vector3(); private b = new Vector3(); private p = new Vector3(); private q = new Quaternion(); private r = new Quaternion(); private mt = new Matrix4(); private k = new Vector3(1, 1, 1); private lan = new Vector3(1, 0, 0); private K: KhungDuong;
  constructor(K: KhungDuong, dai: number) { this.K = K; this.n = Math.ceil(dai / 0.115); this.m = new InstancedMesh(new TorusGeometry(0.052, 0.017, 5, 9), toonUon({ color: '#ffffff' }), this.n); this.m.frustumCulled = false; const c = new Color(); for (let i = 0; i < this.n; i++) this.m.setColorAt(i, c.set(i % 2 ? '#9aa1a8' : '#7d848c')); K.scene.add(this.m); }
  /** `dut` từ 0 tới 1: đã đứt, nửa dây văng theo con chó. */
  dat(coc: { x: number; z: number }, c: Cho, dai: number, T: number, dut = 0) {
    const g = c.root.rotation.y, s = c.root.scale.x, p = c.root.position, B = this.b.set(p.x + sin(g) * 0.42 * s, p.y + 0.62 * s, p.z + cos(g) * 0.42 * s), A = this.a.set(coc.x, 0.42, coc.z), L = A.distanceTo(B), chung = max(0, dai - L), n = this.n, truoc = this.p.copy(A).clone();
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; if (dut) { const v = i / n; if (v < 0.35) { this.p.set(coc.x + sin(i * 1.3) * 0.16 * v * 3, max(0.03, 0.4 - v * 2.4), coc.z + v * 1.4); } else { const w = 1 - v; this.p.set(B.x - sin(g) * w * 2.1 + sin(T * 18 + i) * 0.09 * w * 2, max(0.03, B.y - w * 2.4), B.z - cos(g) * w * 2.1); } }
      else { this.p.lerpVectors(A, B, u); const v = sin(u * PI); this.p.y = max(0.03, this.p.y - v * min(1.1, chung * 0.55 + 0.02) - (chung < 0.12 ? 0 : v * 0.12)); const lech = v * min(0.75, chung * 0.24); this.p.x += cos(g) * lech * sin(u * 5 + 1); this.p.z += sin(g) * lech * cos(u * 4); if (chung < 0.12) this.p.y += sin(T * 60 + i) * 0.012; }
      const h = this.k.copy(this.p).sub(truoc); if (h.lengthSq() > 1e-6) this.q.setFromUnitVectors(this.lan, h.normalize()); this.r.setFromAxisAngle(this.lan, i % 2 ? PI / 2 : 0.2); this.q.multiply(this.r); truoc.copy(this.p); this.k.set(1.35, 0.95, 1); this.m.setMatrixAt(i, this.mt.compose(this.p, this.q, this.k)); }
    this.m.instanceMatrix.needsUpdate = true;
  }
  hien(on: boolean) { this.m.visible = on; }
  don() { this.K.scene.remove(this.m); this.m.geometry.dispose(); (this.m.material as MeshToonMaterial).dispose(); this.m.dispose(); }
}
export const noiCho = { hay: ['Grừ…', 'Gừ gừ…', 'Gâu?'], sua: ['GÂU! GÂU!', 'Gâu gâu gâu!', 'Grừ… GÂU!'], dau: ['Ẳng!', 'Ẳng ẳng!', 'Ứ ử…'] };
export const cauCho = (k: keyof typeof noiCho) => pick(noiCho[k]);
