// Đồ thật dùng trong cảnh 3D 9x, 2k: dép tổ ong, lon Coca, lon bò húc. Dựng một lần rồi nhân bản, uốn cong theo con đường như mọi thứ khác.
import type { Group, Object3D } from 'three';
import { mayYeu } from '../../engine/loop.ts';
import { dungVat, taiVat, type TenVat } from '../../nguoi/vat-3d.ts';
import type { KhungDuong } from './khung-duong.ts';
import { uon } from './vat-lieu.ts';

const goc = new Map<TenVat, Group>();
/** Một món phóng to `to` lần so với ngoài đời, gốc ở đáy. */
export function vatThat(ten: TenVat, to = 1): Group {
  let g = goc.get(ten); if (!g) { g = dungVat(ten, { boc: uon, tho: mayYeu() }); goc.set(ten, g); }
  const o = g.clone(); o.scale.setScalar(to); return o;
}
/** Dép tổ ong dài `dai` mét. */
export const depThat = (dai: number) => vatThat('dep', dai / 0.238);
/** Đặt thẳng vào cảnh, thay cho `K.bay` của khối nặn. */
export function baySan(K: KhungDuong, o: Object3D, x = 0, y = 0, z = 0) { o.position.set(x, y, z); K.scene.add(o); return o; }
export { taiVat };
