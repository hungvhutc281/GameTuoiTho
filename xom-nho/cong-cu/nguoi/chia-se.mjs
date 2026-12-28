// Vẽ lại ảnh hiện khi gửi đường dẫn app cho người khác: public/img/chia-se.jpg
import { writeFileSync } from 'node:fs'; import { tep, trang } from './trinh-duyet.mjs';
await trang('chiase', async (ev) => { const b = tep(await ev('window.kq')); writeFileSync(new URL('../../public/img/chia-se.jpg', import.meta.url), b); console.log((b.length / 1024) | 0, 'KB'); });
