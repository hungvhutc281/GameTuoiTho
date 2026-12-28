// node cong-cu/dieu/giap.mjs: in tờ 12 con giáp vẽ trên diều vào public/vat/giap.webp. Cần npm run dev đang chạy, đổi cổng bằng CONG=...
// In lại thì tăng số BAN_GIAP trong src/art/dieu-ve.ts để máy đã vào trước đó tải ảnh mới.
import { writeFileSync } from 'node:fs'; import { tep, trang } from '../nguoi/trinh-duyet.mjs';
await trang('../../dieu/giap', async (ev) => { const b = tep(await ev('anh()')); writeFileSync(new URL('../../public/vat/giap.webp', import.meta.url), b); console.log('giap.webp', (b.length / 1024) | 0, 'KB'); }, 60);
