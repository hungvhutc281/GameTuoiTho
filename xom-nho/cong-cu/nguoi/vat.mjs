// In tờ hình đồ vật: public/vat/vat.webp và vat.json. Ảnh chụp đã tách nền để ở cong-cu/vat/anh, mô hình 3D ở src/nguoi/vat-3d.ts
import { writeFileSync } from 'node:fs'; import { tep, trang } from './trinh-duyet.mjs'; const RA = new URL('../../public/vat/', import.meta.url);
await trang('vat', async (ev) => { const b = tep(await ev('kq.webp')); writeFileSync(new URL('vat.json', RA), await ev('kq.json')); writeFileSync(new URL('vat.webp', RA), b); console.log(await ev('kq.n'), 'hình', (b.length / 1024) | 0, 'KB'); });
