// Bộ dáng của mười lăm bạn trong xóm và cô Bống. Trang phẳng, trò trốn tìm 3D đều lấy từ đây nên bạn nào ở đâu cũng một mặt.
import { DoubleSide, Group, Mesh, SphereGeometry } from 'three';
import type { KidLook } from '../art/figures.ts';
import type { Lod, TenToc } from './kho.ts';
import { doiMu } from './mu.ts';
import type { NguoiThat, Ve } from './that.ts';

export const bam = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
const TOC_GAI: TenToc[] = ['bim', 'bob', 'duoi'], TOC_TRAI: TenToc[] = ['ngan', 'day'];
/** Từ nét vẽ của một bạn sang người thật. */
export function veBan(l: KidLook, lod: Lod): Ve {
  if (l.hat === 'khan') return { dang: 'ong', toc: 'day', cao: 1.7, da: l.skin, mauToc: '#d9d4ca', rau: '#e8e3d8', lod, giay: '#2b2320', do: { ao: l.shirt, quan: l.shorts, tay: 'thung', ong: 'dui', vat: 0.88, vien: '#1d2238', khuy: '#c9b27a' } };
  const h = bam(l.shirt + l.skin), nu = !!l.bow; return { dang: nu ? 'begai' : 'betrai', toc: nu ? TOC_GAI[h % 3] : TOC_TRAI[h % 2], cao: 1.28, da: l.skin, lod, do: { ao: l.shirt, quan: l.shorts, tay: l.tank ? 'khong' : 'coc', ong: nu ? 'lung' : 'dui', in: l.star ? '#ffd23f' : undefined, hoa: nu ? '#fff3ea' : undefined, vien: l.tank ? '#cfc8b8' : undefined } };
}
/** Nơ đỏ cài lệch bên mái tóc. */
export function noDo(n: NguoiThat, mau = '#d3262f') {
  const s = n.so_(), g = new Group(), q = new SphereGeometry(1, 10, 8), vl = n.chat({ color: mau, side: DoubleSide }); n.nho(q); for (const [x, sx, r] of [[-0.3, 0.3, 0.5], [0.3, 0.3, -0.5], [0, 0.11, 0]]) { const o = new Mesh(q, vl); o.scale.set(s.r * sx, s.r * (sx > 0.2 ? 0.2 : 0.13), s.r * 0.1); o.position.set(s.r * x, 0, 0); o.rotation.z = r; o.frustumCulled = false; g.add(o); }
  g.position.set(s.x * 0.62, s.y - s.r * 0.2, s.z + s.r * 0.35); g.rotation.set(-0.3, 0.25, -0.5); n.deo('dau', g);
}
/** Cô Bống: áo cánh hồng sen, yếm đào, váy lĩnh, thắt lưng hoa lý, tóc búi cài hoa. */
export const veCoBong = (cao: number, lod: Lod): Ve => ({ dang: 'nu', toc: 'duoi', bui: 'thap', cao, da: '#f0c9a4', lod, giay: '#7a2a2a', do: { ao: '#e0567a', quan: '#3a2a4d', tay: 'dai', ong: 'dui', vat: 0.93, vatMau: '#4a3568', xoe: 0.55, lung: '#8fbf4d', yem: '#c23a24', vien: '#ffd9e2' } });
export const hoaBong = (n: NguoiThat) => { doiMu(n, 'hoa'); };
