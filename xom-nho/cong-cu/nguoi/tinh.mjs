// Chụp sẵn người và con vật đứng yên trong ảnh bìa, hình nhỏ thành hai tờ lớn: public/nguoi/bia.* và bieu-tuong.*
import { writeFileSync } from 'node:fs'; import { tep, trang } from './trinh-duyet.mjs'; const RA = new URL('../../public/nguoi/', import.meta.url);
await trang('tinh', async (ev) => { for (const i of [0, 1]) { const k = await ev(`kq[${i}]`), b = tep(k.webp); writeFileSync(new URL(k.ten + '.json', RA), k.json); writeFileSync(new URL(k.ten + '.webp', RA), b); console.log(k.ten, k.n, 'hình', (b.length / 1024) | 0, 'KB'); } });
