// Nung một con vật thành lưới đứng yên tô màu từng đỉnh, để đặt chung vào cảnh cho nhẹ máy.
import { Group } from 'three';
import { nung, type Nung } from '../nguoi/nung.ts';
import { coThu } from './kho-thu.ts';
import { ThuSong, type ViecThu } from './song.ts';
import type { TenThu } from './thu.ts';
export interface DangThu { cao: number; viec?: ViecThu; mau?: string; net?: string; mieng?: number; pha?: number; yen?: boolean; gio?: number }
const luu = new Map<string, Nung>();
/** Trả về null khi con này chưa tải xong, chỗ gọi tự vẽ kiểu cũ. */
export function nungThu(ten: TenThu, o: DangThu): Nung | null {
  if (!coThu(ten)) return null; const k = ten + JSON.stringify(o); let r = luu.get(k); if (r) return r;
  const s = new ThuSong(ten, { cao: o.cao, mau: o.mau, nhe: true, yen: o.yen, pha: o.pha ?? 0.3 }), g = new Group(); s.viec = o.viec ?? 'dung'; s.net = o.net ?? 'binh'; s.mieng = o.mieng ?? 0; s.gio = o.gio ?? 0; s.v = o.viec === 'chay' ? 4 : 1; g.add(s.root); s.tick(0, 0); s.tick(0, 0); g.updateMatrixWorld(true); r = nung({ root: g }); s.don(); luu.set(k, r); if (luu.size > 60) luu.delete(luu.keys().next().value!); return r;
}
