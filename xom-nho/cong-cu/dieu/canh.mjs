// node cong-cu/dieu/canh.mjs [may] [de dong tre song dinh]: in ảnh các nơi thả diều và tờ mây vào public/img/dieu. Cần npm run dev đang chạy, đổi cổng bằng CONG=...
// Đổi ảnh xong thì tăng số PHIEN_DIEU trong src/games/canh-dieu.ts để máy đã vào trước đó tải ảnh mới.
import { mkdirSync, writeFileSync } from 'node:fs'; import { tep, trang } from '../nguoi/trinh-duyet.mjs'; const RA = new URL('../../public/img/dieu/', import.meta.url); mkdirSync(RA, { recursive: true });
const a = process.argv.slice(2), ds = a.length ? a : ['may', 'de', 'dong', 'tre', 'song', 'dinh'], ghi = (t, u) => { const b = tep(u); writeFileSync(new URL(t, RA), b); console.log(t, (b.length / 1024) | 0, 'KB'); };
if (ds[0] === 'may') await trang('../../dieu/may', async (ev) => { ghi('may.webp', await ev('kq.webp')); console.log(await ev('kq.cho')); }, 60, ds.length > 1); const noi = ds.filter((x) => x !== 'may');
if (noi.length) await trang('../../dieu/canh', async (ev) => { for (const k of noi) { ghi(`${k}-rong.webp`, await ev(`anhCanh('${k}', 2000, 800, 0.74)`)); ghi(`${k}-doc.webp`, await ev(`anhCanh('${k}', 1000, 1000, 0.74)`)); } });
