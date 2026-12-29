// Máy chủ sổ khách, chạy trên Cloudflare Workers.
//   POST /ghi                      app gửi khi có người mở link, nhập tên hoặc mở một món (src/so-khach.ts)
//   GET  /                         trang quản lý
//   POST /dang-nhap, /dang-xuat    vào, ra bằng mật khẩu MAT_KHAU
//   GET  /so-lieu, /khach?id=      số liệu cho trang quản lý, phải đăng nhập
//   POST /xoa                      xóa một khách, phải đăng nhập
import { DANH_MUC, KHU, PARTS } from '../src/content.ts';
import TRANG from './trang.html';

interface Lenh { bind(...v: unknown[]): Lenh; all<T>(): Promise<{ results: T[] }> }
interface Env {
  DB: { prepare(sql: string): Lenh; batch(ds: Lenh[]): Promise<{ results: unknown[] }[]> };
  HAN_GHI: Han; HAN_VAO: Han; NGUON: string; MAT_KHAU: string;
}
interface Han { limit(o: { key: string }): Promise<{ success: boolean }> }

const NGHI = 30 * 60_000; // nghỉ quá nửa tiếng rồi mở lại mới tính là một lần vào mới
const NHO = 30 * 86_400; // nhớ đăng nhập 30 ngày, tính bằng giây
const SAI = 8, KHOA = 15 * 60_000; // nhập sai chừng này lần thì mạng đó phải đợi hết 15 phút
const TOI_DA = 3000; // trang quản lý hiện nhiều nhất chừng này khách
const LA_ID = /^[0-9a-f]{32}$/;
const TEN_MON: Record<string, [ten: string, loai: string]> = Object.fromEntries(PARTS.flatMap((p) => DANH_MUC[p].map((m) => [`${p}/${m.id}`, [m.ten, KHU[p].loai]])));

const ngayVN = (t: number) => new Date(t + 7 * 3_600_000).toISOString().slice(0, 10);
const json = (d: unknown, ma = 200, them: Record<string, string> = {}) => new Response(JSON.stringify(d), { status: ma, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...them } });
const mang = (r: Request) => r.headers.get('CF-Connecting-IP') ?? 'may-nha';
/** Cùng luật với sachTen trong src/ho-ten.ts. */
const sachTen = (s: unknown) => (typeof s === 'string' ? [...s.slice(0, 60).normalize('NFC').replace(/[^\p{L}\p{M}\p{N} -]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 12).join('').trim() : '');
const loaiMay = (ua: string) => (/iPad|Tablet|Android(?!.*Mobile)/i.test(ua) ? 'Máy tính bảng' : /iPhone|iPod/i.test(ua) ? 'iPhone' : /Android/i.test(ua) ? 'Điện thoại Android' : 'Máy tính');

/** Đọc thân thư nhỏ dạng JSON, hỏng thì trả về undefined. */
async function doc(r: Request): Promise<Record<string, unknown> | undefined> {
  try { const s = await r.text(), d: unknown = s.length > 1000 ? null : JSON.parse(s); return d && typeof d === 'object' ? (d as Record<string, unknown>) : undefined; } catch { return undefined; }
}

async function ghi(r: Request, env: Env) {
  const nguon = r.headers.get('Origin') ?? '';
  if (!env.NGUON.split(',').includes(nguon)) return new Response(null, { status: 403 });
  const cho = { 'Access-Control-Allow-Origin': nguon, Vary: 'Origin' };
  if (!(await env.HAN_GHI.limit({ key: mang(r) })).success) return new Response(null, { status: 429, headers: cho });
  const d = await doc(r), id = d?.id;
  if (!d || typeof id !== 'string' || !LA_ID.test(id)) return new Response(null, { status: 400, headers: cho });
  const luc = Date.now(), ten = sachTen(d.ten), tuoi = Number(d.tuoi), du = !!ten && Number.isInteger(tuoi) && tuoi > 0 && tuoi < 100;
  const viec = [
    env.DB.prepare(`INSERT INTO khach (id, ten, tuoi, may, lan, dau, cuoi, tao) VALUES (?1, ?2, ?3, ?4, 1, ?5, ?5, ?6)
      ON CONFLICT (id) DO UPDATE SET ten = COALESCE(excluded.ten, ten), tuoi = COALESCE(excluded.tuoi, tuoi), may = excluded.may,
      lan = lan + (excluded.cuoi - cuoi > ${NGHI}), cuoi = excluded.cuoi, tao = COALESCE(tao, excluded.tao)`).bind(id, du ? ten : null, du ? tuoi : null, loaiMay(r.headers.get('User-Agent') ?? ''), luc, du ? luc : null),
    env.DB.prepare('INSERT INTO ngay (ngay, khach) VALUES (?1, ?2) ON CONFLICT DO NOTHING').bind(ngayVN(luc), id),
  ];
  // Món mới thêm vào app mà máy chủ chưa đưa lên lại thì vẫn ghi, trang quản lý tạm hiện mã món
  if (typeof d.mon === 'string' && /^(choi|tho|lam|chuyen|toan)\/[a-z0-9-]{1,40}$/.test(d.mon)) viec.push(
    env.DB.prepare('INSERT INTO choi (khach, mon, lan, cuoi) VALUES (?1, ?2, 1, ?3) ON CONFLICT DO UPDATE SET lan = lan + 1, cuoi = excluded.cuoi').bind(id, d.mon, luc),
    env.DB.prepare('INSERT INTO mon (mon, lan) VALUES (?1, 1) ON CONFLICT DO UPDATE SET lan = lan + 1').bind(d.mon));
  await env.DB.batch(viec);
  return new Response(null, { status: 204, headers: cho });
}

const chu = new TextEncoder();
async function ky(env: Env, s: string) {
  const k = await crypto.subtle.importKey('raw', chu.encode(env.MAT_KHAU), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, chu.encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
}
/** So hai chữ ký dài bằng nhau mà không dừng sớm ở chỗ khác đầu tiên. */
const giong = (a: string, b: string) => { let k = a.length ^ b.length; for (let i = 0; i < a.length; i++) k |= a.charCodeAt(i) ^ b.charCodeAt(i); return k === 0; };
const banh = (v: string, giay: number) => ({ 'Set-Cookie': `so=${v}; Path=/; Max-Age=${giay}; HttpOnly; Secure; SameSite=Strict` });

/** Địa chỉ mạng đã băm, để đếm lần nhập sai mà không lưu địa chỉ thật. IPv6 lấy nửa đầu vì một nhà có cả dải nửa sau. */
const maMang = (r: Request, env: Env) => { const m = mang(r); return ky(env, `mang:${m.includes(':') ? m.split(':').slice(0, 4).join(':') : m}`); };

async function dangNhap(r: Request, env: Env) {
  if (!(await env.HAN_VAO.limit({ key: mang(r) })).success) return json({ loi: 'Thử nhiều lần quá. Đợi một phút rồi nhập lại.' }, 429);
  // Bộ đếm sẵn của Cloudflare đếm lỏng, nên đếm thêm trong cơ sở dữ liệu. Cộng trước rồi mới so mật khẩu, gửi dồn cùng lúc cũng không lọt
  const ai = await maMang(r, env), luc = Date.now();
  const [, dem] = await env.DB.batch([
    env.DB.prepare('DELETE FROM sai WHERE luc < ?1').bind(luc - KHOA),
    env.DB.prepare('INSERT INTO sai (mang, luc, n) VALUES (?1, ?2, 1) ON CONFLICT DO UPDATE SET n = n + 1 RETURNING n').bind(ai, luc),
  ]);
  if ((dem.results[0] as { n: number }).n > SAI) return json({ loi: 'Nhập sai nhiều lần quá. Đợi 15 phút rồi thử lại.' }, 429);
  const mk = (await doc(r))?.matKhau;
  if (typeof mk !== 'string' || !giong(await ky(env, `mk:${mk.trim()}`), await ky(env, `mk:${env.MAT_KHAU}`))) return json({ loi: 'Mật khẩu chưa đúng.' }, 401);
  await env.DB.prepare('DELETE FROM sai WHERE mang = ?1').bind(ai).all();
  const han = String(Math.floor(Date.now() / 1000) + NHO);
  return json({ ok: true }, 200, banh(`${han}.${await ky(env, `so:${han}`)}`, NHO));
}
async function daVao(r: Request, env: Env) {
  const [, han, ck] = /(?:^|; )so=(\d+)\.([0-9a-f]{64})/.exec(r.headers.get('Cookie') ?? '') ?? [];
  return !!han && Number(han) > Date.now() / 1000 && giong(ck, await ky(env, `so:${han}`));
}

async function soLieu(env: Env) {
  const luc = Date.now(), ngay = Array.from({ length: 14 }, (_, i) => ngayVN(luc - (13 - i) * 86_400_000));
  const [tong, khach, theoNgay, mon] = await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) AS khach, COUNT(tao) AS coTen, COALESCE(SUM(lan), 0) AS lan FROM khach'),
    env.DB.prepare(`SELECT * FROM khach ORDER BY cuoi DESC LIMIT ${TOI_DA}`),
    env.DB.prepare('SELECT ngay, COUNT(*) AS n FROM ngay WHERE ngay >= ?1 GROUP BY ngay').bind(ngay[0]),
    env.DB.prepare('SELECT mon, lan FROM mon ORDER BY lan DESC LIMIT 10'),
  ]);
  const dem = new Map((theoNgay.results as { ngay: string; n: number }[]).map((d) => [d.ngay, d.n]));
  return json({ luc, tong: tong.results[0], khach: khach.results, ngay: ngay.map((d) => ({ ngay: d, n: dem.get(d) ?? 0 })), mon: (mon.results as { mon: string }[]).map(coTenMon) });
}
const coTenMon = <T extends { mon: string }>(m: T) => ({ ...m, ten: TEN_MON[m.mon]?.[0] ?? m.mon, loai: TEN_MON[m.mon]?.[1] ?? '' });

export default {
  async fetch(r: Request, env: Env): Promise<Response> {
    const u = new URL(r.url), viec = `${r.method} ${u.pathname}`;
    if (viec === 'POST /ghi') return ghi(r, env);
    if (viec === 'GET /') {
      const so = crypto.randomUUID();
      return new Response(TRANG.replace('<script>', `<script nonce="${so}">`), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${so}'; style-src 'unsafe-inline'; connect-src 'self'; img-src data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'` } });
    }
    if (!env.MAT_KHAU) return json({ loi: 'Máy chủ chưa đặt mật khẩu.' }, 503);
    if (r.method === 'POST' && r.headers.get('Origin') !== u.origin) return json({ loi: 'Không nhận.' }, 403);
    if (viec === 'POST /dang-nhap') return dangNhap(r, env);
    if (viec === 'POST /dang-xuat') return json({ ok: true }, 200, banh('', 0));
    if (!['GET /so-lieu', 'GET /khach', 'POST /xoa'].includes(viec)) return new Response('Không có trang này.', { status: 404 });
    if (!(await daVao(r, env))) return json({ loi: 'Chưa đăng nhập.' }, 401);
    if (viec === 'GET /so-lieu') return soLieu(env);
    const id = viec === 'POST /xoa' ? (await doc(r))?.id : u.searchParams.get('id');
    if (typeof id !== 'string' || !LA_ID.test(id)) return json({ loi: 'Sai mã khách.' }, 400);
    if (viec === 'GET /khach') return json({ mon: (await env.DB.prepare('SELECT mon, lan, cuoi FROM choi WHERE khach = ?1 ORDER BY cuoi DESC').bind(id).all<{ mon: string }>()).results.map(coTenMon) });
    await env.DB.batch(['DELETE FROM choi WHERE khach = ?1', 'DELETE FROM ngay WHERE khach = ?1', 'DELETE FROM khach WHERE id = ?1'].map((s) => env.DB.prepare(s).bind(id)));
    return json({ ok: true });
  },
};
