// bia-chuyen.mjs [id chuyện...]: chụp ảnh bìa chuyện vào public/img/chuyen/. Chụp trang nào của chuyện thì ghi ở trang/bia.json (số trang đếm từ 0).
import { writeFileSync } from 'node:fs'; import { tep, trang } from './trinh-duyet.mjs'; const RA = new URL('../../public/img/chuyen/', import.meta.url);
await trang('bia', async (ev) => { const ds = process.argv.length > 2 ? process.argv.slice(2) : await ev('ids'); for (const id of ds) writeFileSync(new URL(id + '.webp', RA), tep(await ev(`bia(${JSON.stringify(id)})`))); console.log('đã chụp', ds.length, 'bìa'); }, 600);
