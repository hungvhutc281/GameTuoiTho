// Con vật trong chuyện: vai biết nói, con để cưỡi, con thả rông trong cảnh.
import { Group, Vector3 } from 'three';
import { coThu } from '../thu/kho-thu.ts';
import { ThuSong, TuDo, type ViecThu } from '../thu/song.ts';
import type { TenThu } from '../thu/thu.ts';
import { CAO_CON } from './con-giap.ts';
import type { DienVien, Net, Thu, Vai } from './dien-vien.ts';
import type { Chuyen } from './kich-ban.ts';
import type { Kit } from './kit.ts';
import type { V3 } from './clay.ts';

const { sin, cos, atan2, max, min, PI } = Math;
const CAO: Record<Thu, number> = { ...CAO_CON, ngua: 1.36, voi: 1.8, trau: 1.08, ho: 0.96, rong: 1.1, rua: 0.72, chim: 0.72, ca: 0.42, chuot: 0.55, meo: 0.62, ga: 0.7, cho: 0.76, de: 0.96, lon: 0.72, khi: 0.76, ran: 0.8 };
/** Lưng cao bao nhiêu so với đỉnh đầu, để người ngồi lên vừa khít. */
const LUNG: Partial<Record<Thu, number>> = { ngua: 1.055 / 1.5, voi: 1.56 / 1.95, trau: 0.95 / 1.12, ho: 0.72 / 0.98, rong: 0.52 / 0.95, rua: 0.3 / 0.42, chim: 0.5 / 0.75, ca: 0.28 / 0.34 };
const TO = new Set<Thu>(['trau', 'ngua', 'voi', 'ho', 'rong', 'de']), BAY = new Set<Thu>(['chim', 'chimvang']);

export function thuChuyen(id: string, v: Vai, net: Net, dang: string[]): DienVien | null {
  const ten = v.thu as TenThu; if (!coThu(ten)) return null; const k = v.h ?? 1, cao = CAO[v.thu!] * k, s = new ThuSong(ten, { cao, mau: v.ao }), root = new Group(); root.add(s.root); let theoLoi = false;
  const o: DienVien = {
    root, id, ten: v.ten, net, noi: false, be: TO.has(v.thu!) ? 0.8 : 0.42, cao, dau: new Vector3(), nhin(p) { s.nhin = p; }, doc(chu, giay, song) { theoLoi = true; s.doc(chu, giay, song); }, don() { s.don(); },
    tick(t, dt) {
      if (theoLoi && !o.noi) { theoLoi = false; s.im(); } if (o.noi && !theoLoi) s.mieng = max(0, sin(t * 11)) * (0.6 + 0.4 * sin(t * 3.7)); else if (!theoLoi) s.mieng = 0;
      s.net = o.net; s.viec = dang.includes('chay') ? 'chay' : dang.includes('nam') || o.net === 'ngu' ? 'nam' : dang.includes('ngoi') ? 'ngoi' : v.thu === 'ca' ? 'boi' : BAY.has(v.thu!) && root.position.y > 0.3 ? 'bay' : 'dung'; s.v = 2.4; if (v.thu === 'voi') s.gio += ((o.noi && (o.net === 'vui' || o.net === 'cuoi') ? 1 : 0) - s.gio) * min(1, dt * 3); s.tick(t, dt); root.updateMatrixWorld(true); s.dinh(o.dau);
    },
  };
  o.tick(0, 0); return o;
}
/** Thả một con sống vào cảnh. `rong` lớn hơn 0 thì nó tự đi lại quanh đó. */
export function tha(k: Kit, ten: TenThu, x: number, y: number, z: number, ry: number, o: { cao: number; viec?: ViecThu[]; mau?: string; rong?: number; yen?: boolean; nhe?: boolean; net?: string; f?: (s: ThuSong, t: number, beat: number, dt: number) => void }) {
  const s = new ThuSong(ten, { cao: o.cao, mau: o.mau, yen: o.yen, nhe: o.nhe }), v = o.viec ?? ['dung']; s.root.position.set(x, y, z); s.root.rotation.y = ry; s.viec = v[0]; if (o.net) s.net = o.net; k.root.add(s.root); k.don.push(() => s.don()); const tu = o.f ? null : new TuDo(s, { r: o.rong ?? 0, viec: v }); k.ticks.push({ o: s.root, f: (_o, t, b, dt) => { if (tu) tu.tick(t, dt); else { o.f!(s, t, b, dt); s.tick(t, dt); } } }); return s;
}
/** Con vật để cưỡi. Trả về độ cao chỗ ngồi, hoặc null nếu chưa có con thật. */
export function conCuoi(k: Kit, thu: Thu, x: number, y: number, z: number, ry: number, chay: boolean, mau?: string): number | null { const ten = thu as TenThu; if (!coThu(ten)) return null; const cao = CAO[thu] * (thu === 'ngua' ? 1.06 : 1.12); tha(k, ten, x, y, z, ry, { cao, viec: [chay ? 'chay' : thu === 'ca' ? 'boi' : 'dung'], mau, yen: thu === 'ngua' || thu === 'voi' || thu === 'trau', f: (s) => { s.v = 5; } }); return cao * (LUNG[thu] ?? 0.7) - 0.25; }
/** Rồng thật bay theo một đường cong khép kín. */
export function rongBay(k: Kit, dai: number, path: (u: number) => V3, speed: number, khuc: number, show: (beat: number) => boolean, mau?: string): boolean {
  if (!coThu('rong')) return false; const V = new Vector3(), huong = (u: number) => { const a = path(u), b = path(u + 0.03); return atan2(b[0] - a[0], b[2] - a[2]); };
  tha(k, 'rong', 0, 0, 0, 0, { cao: (dai / 2.7) * 0.95, mau, f: (s, t, b) => { const u = t * speed, p = path(u), q = path(u + 0.03), o = s.root; o.visible = show(b); o.position.set(p[0], p[1] - 0.45 * s.tl, p[2]); V.set(q[0], q[1] - 0.45 * s.tl, q[2]); o.lookAt(V); let g = huong(u) - huong(u - khuc); g -= Math.round(g / (2 * PI)) * 2 * PI; s.uon = max(-2.2, min(2.2, g)); } }); return true;
}
type Dat = (k: Kit, x: number, z: number, quay: number, s: number, y: number) => boolean;
const mot = (ten: TenThu, cao: number, o: Partial<Parameters<typeof tha>[6]> = {}): Dat => (k, x, z, q, s, y) => { if (!coThu(ten)) return false; tha(k, ten, x, y, z, q, { ...o, cao: cao * s }); return true; };
/** Những món đồ trong cảnh vốn là con vật: tên món, con cần tải, cách thả. */
export const DO_SONG: Record<string, [TenThu[], Dat]> = {
  trau: [['trau'], mot('trau', 1.08, { viec: ['an', 'an', 'dung'], rong: 0.35 })], ngua: [['ngua'], mot('ngua', 1.36, { viec: ['dung', 'an', 'dung'], rong: 0.3 })], 'ngua-sat': [['ngua'], mot('ngua', 1.46, { mau: '#6d7a84' })], voi: [['voi'], mot('voi', 1.85, { viec: ['dung', 'an'] })], cho: [['cho'], mot('cho', 0.62, { viec: ['dung', 'ngoi', 'dung', 'nam'], rong: 0.5 })], vit: [['vit'], (k, x, z, q, s, y) => mot('vit', 0.62, { viec: ['boi'], rong: 0.5 })(k, x, z, q, s, max(y, -0.1))], ga: [['gamai'], mot('gamai', 0.46, { viec: ['an', 'dung', 'an'], rong: 0.6 })], ho: [['ho'], mot('ho', 0.98, { viec: ['dung', 'ngoi', 'nam'] })], rong: [['rong'], mot('rong', 1.1)],
  chim: [['chim'], (k, x, z, q, s, y) => mot('chim', 0.72, { viec: [y > 0.3 ? 'bay' : 'dung', y > 0.3 ? 'bay' : 'an'], rong: y > 0.3 ? 0 : 0.4 })(k, x, z, q, s, y)],
  'dan-chim': [['chim'], (k, x, z, _q, s, y) => { if (!coThu('chim')) return false; for (let i = 0; i < 5; i++) tha(k, 'chim', x, y, z, PI / 2, { cao: 0.62 * s, nhe: true, f: (c, t) => { const u = ((t * 0.06 + i * 0.11) % 1) * 12 - 6, g = sin(u * 0.7 + i); c.root.position.set(x + u, y + 2.3 + g * 0.3 + i * 0.16, z - i * 0.3); c.root.rotation.set(0, PI / 2, cos(u * 0.7 + i) * 0.12); c.viec = cos(u * 0.7 + i) < -0.55 ? 'luon' : 'bay'; } }); return true; }],
  'rong-bay': [['rong'], (k, x, z, _q, s, y) => rongBay(k, 3.1 * s, (u) => [x + cos(u) * 2.1, y + 2.1 + sin(u * 2) * 0.35, z + sin(u) * 0.8], 0.5, 1.5, () => true)],
};
for (const ten of ['chuot', 'meo', 'ran', 'de', 'khi', 'ga', 'cho', 'lon', 'chimvang'] as const) DO_SONG['con-' + ten] = [[ten], mot(ten, CAO[ten], { viec: ten === 'cho' || ten === 'meo' ? ['ngoi', 'dung', 'dung'] : ['dung'], rong: 0 })];
/** Chuyện này cần tải những con vật nào. */
export function canThu(c: Chuyen, sa: boolean): TenThu[] { const r = new Set<TenThu>(sa ? ['trau', 'ngua', 'voi', 'rua', 'chim', 'rong'] : []); for (const v of Object.values(c.vai)) if (v.thu) r.add(v.thu as TenThu); for (const t of c.trang) { for (const a of t.ai) if (a.cuoi) r.add(a.cuoi as TenThu); for (const d of t.do) for (const x of DO_SONG[d.ten]?.[0] ?? []) r.add(x); } return [...r]; }
