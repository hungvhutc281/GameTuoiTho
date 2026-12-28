// Gom mọi chữ app đọc lên thành một danh sách: [tên tệp, chữ trên màn hình, chữ để đọc, loại, giọng].
// Chạy: node cong-cu/giong/gom-chu.mjs   (ở thư mục xom-nho). Kết quả: cong-cu/giong/ra/chu.json
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { moApp } from './nap.mjs';

const app = await moApp(), nap = app.nap;
const L = await nap('/src/am/loi.ts'), C = await nap('/src/content.ts'), KB = await nap('/src/stories/kich-ban.ts'), { CACH } = await nap('/src/games/cach-choi.ts');
const { TOYS } = await nap('/src/crafts/toys.ts'), { MON } = await nap('/src/crafts/mon.ts'), { BIEN_TAU } = await nap('/src/crafts/bien-tau.ts'), T = await nap('/src/math/topics.ts'), { NGUOI } = await nap('/src/engine/nguoi.ts');

/** Chữ viết tắt, ký hiệu và tiếng nước ngoài thành cách đọc. */
const doc = (s) => s
  .replace(/(\d)\s*[−-]\s*(\d)/g, '$1 trừ $2').replace(/(\d)\s*\+\s*(\d)/g, '$1 cộng $2').replace(/(\d)\s*×\s*(\d)/g, '$1 nhân $2').replace(/(\d) : (\d)/g, '$1 chia $2').replace(/=\s*\?/g, 'bằng mấy?').replace(/\s*=\s*/g, ' bằng ')
  .replace(/(\d)đ(?!\p{L})/gu, '$1 đồng').replace(/(\d)\.(\d{3})/g, '$1$2').replace(/[“”"«»]/g, '').replace(/…/g, '...').replace(/\s*[()]\s*/g, ', ').replace(/,\s*([.,!?])/g, '$1')
  .replace(/(\d) ?cm\b/g, '$1 xăng ti mét').replace(/ki-lô-gam/g, 'ki lô gam').replace(/ki-lô-mét/g, 'ki lô mét').replace(/\btennis\b/g, 'ten nít').replace(/\b3D\b/g, 'ba đê').replace(/\b9x\b/g, 'chín ích').replace(/\b2k\b/g, 'hai ca').replace(/UNESCO/g, 'U nét xcô').replace(/\bSpace\b/g, 'phím cách').replace(/\bCtrl\b/g, 'phím con trôn').replace(/\bShift\b/g, 'phím síp').replace(/\s+/g, ' ').trim();

/** Mỗi khu một giọng nữ Bắc. Chào hỏi, khen và tên món là cô chủ nhà Ngọc Linh; trò trong khu Đường làng thì là Trúc Ly. Chuyện kể có bộ thu riêng, xem cong-cu/giong-doc. */
const GIONG = { cach: 'Ngọc Huyền', that: 'Ngọc Huyền', nhac: 'Ngọc Huyền', lam: 'Quỳnh Anh', ban: 'Quỳnh Anh', toan: 'Đoan Trang', hoi: 'Mai Anh', ungho: 'Phạm Tuyên' }, laDuongLang = (id) => C.THO.some((m) => m.id === id);
let khu = '';
const ds = new Map(), them = (loai, ...cau) => { for (const c of cau.flat()) { const s = (c ?? '').normalize('NFC').replace(/\s+/g, ' ').trim(); if (!s || !/\p{L}|\d/u.test(s) || /[←→↑↓]/.test(s)) continue; const k = L.maGiong(s), cu = ds.get(k); if (cu && cu[0] !== s) throw new Error(`Trùng tên tệp: ${s} / ${cu[0]}`); if (!cu) ds.set(k, [s, doc(s), loai, (khu === 'tho' && 'Trúc Ly') || GIONG[loai] || 'Ngọc Linh']); } };

them('chao', Object.values(L.CHAO), L.THU_GIONG); them('khen', L.KHEN, L.DONG_VIEN, L.DUNG, L.SAI, L.HET_CHUYEN, L.SO, 'Đẹp rồi!');
them('ungho', L.UNG_HO); them('nhac', L.LOI_DIEU); them('luot', L.LUOT_CHUNG, L.HOI_TEN); for (const p of NGUOI) them('luot', L.LUOT(p.ten, true), L.LUOT(p.ten, false));
for (const p of C.PARTS) for (const m of C.DANH_MUC[p]) them('ten', L.loiMoi(p, m), p === 'choi' || p === 'tho' ? m.cau : undefined);
for (const m of C.CHUYEN) { const c = KB.docChuyen(readFileSync(`src/stories/truyen/${m.id}.txt`, 'utf8')); for (const t of c.trang) { them('chuyen', t.ke, t.noi.map((l) => l.loi)); for (const h of t.hoi) them('hoi', h[0], h[3]); } }
for (const [id, g] of Object.entries(CACH)) { khu = laDuongLang(id) ? 'tho' : ''; them('cach', g.buoc.map((b) => b.chu)); const t = g.that; them('that', `Cần có: ${t.can}`, `Mấy bạn: ${t.nguoi}`, t.luat, t.nho, t.meo ? [`${t.meoTen ?? 'Búng bi cho trúng'}:`, ...t.meo] : []); if (g.dong) them('that', g.dong); }
khu = '';
for (const t of TOYS) them('lam', t.steps.map((s) => s.say), `Cần có: ${t.need}`, t.how, `An toàn: ${t.safe}`, `Vì sao được vậy? ${t.why}`, BIEN_TAU[t.id]);
for (const m of Object.values(MON)) them('ban', m.buoc.map((b) => b.loi), m.xong);
for (const f of ['choi', 'choi-tet']) { const s = readFileSync(`src/crafts/${f}.ts`, 'utf8'); for (const m of s.matchAll(/'((?:Bé|Ông|Bạn)?:? ?[^'\\<>{}#=]{6,120}[!?.])'/g)) if (/\p{Lu}/u.test(m[1][0]) && / /.test(m[1])) them('ban', m[1]); }
// Toán: mức Dễ đọc hết; mức Trung bình đọc những câu có lời văn
const chuDe = [...Object.values(T).find((x) => Array.isArray(x) && x[0]?.one), ...(await nap('/src/math/de-moi.ts')).DE_1, ...(await nap('/src/math/de-moi-2.ts')).DE_2];
for (const x of chuDe) for (const l of [0, 1]) for (let i = 0; i < (x.id === 'di-cho' || x.id === 'keo-gau' ? 30000 : 9000); i++) { const q = x.one(l); if (l && !/\p{L}{2}/u.test(q.ask)) continue; them('toan', q.ask, q.why); }
// Lời nhắc trong trò, đọc lên ở ván chơi thử
const tep = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? tep(`${d}/${f.name}`) : f.name.endsWith('.ts') ? [`${d}/${f.name}`] : []));
for (const f of tep('src/games')) {
  const s = readFileSync(f, 'utf8'); khu = f.includes('/duong-lang/') ? 'tho' : '';
  /* Đi từ `i` tới dấu đóng khớp với `mo`, lấy mọi chuỗi có từ hai chữ trở lên. Game 9x nhắc qua nhacNho(...) và hai hàm loiNhac, nenLam. */
  const lay = (i, mo, dong) => { let sau = 1, chuoi = '', q = ''; for (let j = i; j < s.length && sau > 0; j++) { const k = s[j]; if (q) { if (k === '\\') { chuoi += s[++j]; continue; } if (k === q) { if (!/\$\{/.test(chuoi) && /\p{L} /u.test(chuoi) && !/^(mũi tên|cần tròn)$/.test(chuoi)) them('nhac', chuoi); q = ''; } else chuoi += k; } else if (k === "'" || k === '`') { q = k; chuoi = ''; } else if (k === mo) sau++; else if (k === dong) sau--; } };
  for (const m of s.matchAll(/(?:prompt|nhacNho)\(/g)) lay(m.index + m[0].length, '(', ')');
  for (const m of s.matchAll(/(?:loiNhac|nenLam) = [^\n]*?=> \{/g)) lay(m.index + m[0].length, '{', '}');
}
mkdirSync('cong-cu/giong/ra', { recursive: true });
writeFileSync('cong-cu/giong/ra/chu.json', JSON.stringify([...ds].map(([k, x]) => [k, ...x]), null, 0));
const dem = {}; for (const [, d, loai, g] of ds.values()) { const l = `${loai}, ${g}`; dem[l] ??= [0, 0]; dem[l][0]++; dem[l][1] += d.length; } console.table(dem);
const tong = [...ds.values()].reduce((a, x) => a + x[1].length, 0); console.log(ds.size, 'câu,', tong, 'chữ, khoảng', Math.round(tong / 17.5 / 60), 'phút tiếng');
await app.dong(); process.exit(0);
