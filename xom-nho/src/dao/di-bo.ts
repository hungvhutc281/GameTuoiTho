// Đi bộ quanh làng: gặp bạn bè dọc đường, rủ nhau cùng đi, đưa từng bạn tới chỗ bạn ấy ước được xem, hát đồng dao, đố vui, đua nhau, ngồi nghỉ.
// Đường đi, máy quay, sự kiện ven đường dùng chung với phần Mang đi khắp làng (dao.ts, trang.ts). Ở đây chỉ có luật chơi, bảng chọn và chuyện trò giữa các bạn.
import { themGoi } from '../am/thoai.ts';
import { phat, sfx, unlockAudio } from '../audio.ts';
import { thoai } from '../am/thoai.ts';
import { INK } from '../art/figures.ts';
import { KHU, MUC } from '../content.ts';
import { moChiDan } from '../engine/chi-dan.ts';
import { hatChu } from '../engine/dong-dao.ts';
import { showEnding } from '../engine/ending.ts';
import { mayYeu } from '../engine/loop.ts';
import { clamp, pick } from '../engine/util.ts';
import { persist, save } from '../store.ts';
import { hinhNet } from '../ui.ts';
import { CANH_LANG } from './canh-dao.ts';
import type { Ban, Dao } from './dao.ts';
import { coDich, depDut, doCam, metQua } from './di-bo-do.ts';
import * as L from './di-bo-loi.ts';
import { MUC_DI, XEM_DU, duongNgan, gioVan, xepVan } from './di-bo-luat.ts';
import { TAM_TAY, nenDat, type Cam, type Loai, type Mon } from './do-cam.ts';
import type { ChoSuKien } from './su-kien.ts';
import { trangLang, type Tro, type UiLang } from './trang.ts';
import './di-bo.css';

const { abs, min, max, round, floor, hypot, sin, cos, random, sign, ceil } = Math, ID = 'di-bo', TEN = 'Đi bộ quanh làng';
const HOI = ['#e5382c', '#f6c343', '#2f9e6a', '#2f6fd0', '#e86aa6'];
const H_GOI = hinhNet('<path d="M4 10v4h3l6 4.500V5.500L7 10z"/><path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'), H_TAY = hinhNet('<circle cx="6.500" cy="6" r="2.200"/><circle cx="17.500" cy="6" r="2.200"/><path d="M6.500 9v6m0 0-2 5m2-5 2 5M17.500 9v6m0 0-2 5m2-5 2 5M6.500 10.500 12 13.500l5.500-3"/>'), H_NGHI = hinhNet('<path d="M5 19.500h14M7 19.500V13h10v6.500M12 13V9"/><path d="M4.500 9C5 5.500 8 4 12 4s7 1.500 7.500 5z"/>');
const MUI = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3l7.500 9.500H15V21H9v-8.500H4.500z" fill="#c23a24" stroke="#2a1a12" stroke-width="1.800" stroke-linejoin="round"/></svg>';
/** Kiểu chơi, mức và số bạn chọn lần trước. */
const chon = { kieu: 0, muc: 0, so: 3 };
const KIEU = [{ ten: 'Rủ cả xóm', loi: 'Gặp từng bạn, đưa bạn nào cũng tới đúng chỗ bạn ấy ước được xem.' }, { ten: 'Đi dạo thong thả', loi: 'Không tính giờ. Đi hết một vòng làng, thích đâu dừng đấy, hát hò, đố vui.' }];
const LOI_MUC = ['Có bản đồ chỉ chỗ, không tính giờ.', 'Có giờ: nhớ xong trước lúc mẹ gọi. Chạy nhiều thì các bạn mỏi chân.', 'Bạn ra câu đố mới chịu đi, chỗ muốn xem thì phải đoán.', 'Ít giờ, bạn mau mỏi, gọi thì mới biết bạn ở đâu.'];

interface Uoc { b: Ban; c: ChoSuKien; s: number; biet: boolean; xong: boolean; gan: Set<string> }
interface Dua { z: number; huong: number; t: number; ban: Ban[]; xong: boolean; hen: number }

export function mount(root: HTMLElement): () => void {
  const toiDa = mayYeu() ? 4 : 5; chon.so = min(chon.so, toiDa);
  let D: Dao | null = null, ui: UiLang | null = null, monBe: Mon | null = null, met: Ban | null = null, dua: Dua | null = null, dep: { b: Ban; giup: number } | null = null, uoc: Uoc[] = [];
  let kieu = 0, muc = 0, canhSo = 0, T = 0, tong = 0, het = 0, thang = false, suc = 1, hen = 12, soHat = 0, soDo = 0, soXem = 0, dangXem = '', dem = false, bao = 0, goiT = 0, chonDich = -1, lauDich = 0, nhip = 0, dangBe = 0, dangTen: [string, string] = ['dung', 'huyt'], nghiT = 0, daChup = false, veAnh: HTMLCanvasElement | null = null, baiDo = -1, moMan = 0;
  let hat: { bai: number; cau: number; t: number } | null = null, hang: { ai: Cam; chu: string }[] = [], hangT = 0, chuyenCu: number[] = []; const doCu: number[] = [], keuKia = new Set<string>(), saiO = new Set<string>();
  let met_: ReturnType<typeof metQua> | null = null, co: ReturnType<typeof coDich> | null = null, dut: ReturnType<typeof depDut> | null = null;
  let dv: { ai: Cam; dung: number; t: number; tong: number; xong: (dung: boolean) => void; khoa: boolean; ban: Ban | null } | null = null, hop: HTMLElement | null = null, the: HTMLElement | null = null, gio: HTMLElement | null = null;

  /* ---- Nói năng ---- */
  const dai = (s: string) => clamp(1.05 + s.length * 0.043, 1.6, 3.6);
  /** Nói ngay, bỏ chuyện đang kể dở. */ const noi = (ai: Cam, chu: string, tiep: { ai: Cam; chu: string }[] = []) => { hang = tiep; hangT = dai(chu); D!.loi.noi(ai.ng, chu, hangT); };
  const nhipNoi = (dt: number) => { hangT = max(0, hangT - dt); if (!hangT && hang.length) { const x = hang.shift()!; hangT = dai(x.chu); D!.loi.noi(x.ai.ng, x.chu, hangT); } };
  const theo = () => D!.ban.filter((b) => b.theo), gan = (b: Ban) => hypot(b.c.x - D!.be.x, b.c.z - D!.be.z), nguoiNoi = () => { const ds = theo().filter((b) => !b.toi); return ds.length ? pick(ds).c : D!.be; };
  const ranh = () => !!D && !het && !dv && !dua && !dep && !D.xemGi && !D.nghi && !D.kit.khoa;

  /* ---- Việc của nút đỏ, đổi theo chỗ đang đứng ---- */
  const banGan = () => D!.ban.filter((b) => !b.theo && !b.reo && gan(b) < 6.5).sort((a, b) => gan(a) - gan(b))[0];
  const du = () => kieu === 1 && D!.soTheo === D!.ban.length && D!.be.di > D!.dai * 0.95;
  const viec = (): string => { if (!D) return L0.nut; if (dua && !dua.xong) return 'Chạy nhanh!'; if (dep && gan(dep.b) < 3) return 'Giúp bạn'; if (D.nghi) return 'Đi tiếp'; if (banGan()) return 'Rủ đi cùng'; if (du()) return 'Chụp ảnh chung'; return D.soTheo ? 'Hát đồng dao' : 'Gọi bạn'; };
  const bam = () => {
    if (!D || het) return; const v = viec();
    if (v === 'Chạy nhanh!') { D.kit.nhanh = max(D.kit.nhanh, 0.5); phat('buoc', { to: 0.4, cao: 5 }); }
    else if (v === 'Giúp bạn') giup(); else if (v === 'Đi tiếp') { D.nghi = null; sfx.tap(); } else if (v === 'Rủ đi cùng') ruBan(banGan()!); else if (v === 'Chụp ảnh chung') ket(true); else if (v === 'Hát đồng dao') hatTiep(); else goiBan();
  };
  const phu = (i: number, nhan: boolean) => { if (!nhan || !D || het) return; if (i === 0) { if (D.soTheo === D.ban.length) { if (ranh()) doVui(); } else goiBan(); } else if (i === 1) namTay(); else ngoiNghi(); };
  const doDang = (ten: string, tay: string, giay: number) => { dangTen = [ten, tay]; dangBe = giay; };

  /* ---- Gọi, rủ ---- */
  function goiBan() {
    if (goiT > 9) return; const cu = D!.ban.filter((b) => !b.theo && !b.reo).map((b) => ({ b, xa: xaVong(b.s) })).sort((a, b) => abs(a.xa) - abs(b.xa))[0]; doDang('dung', 'huyt', 1.3); goiT = 12; chonDich = -1; noi(D!.be, pick(L.GOI_BAN), cu ? [{ ai: cu.b.c, chu: pick(L.THUA_GOI) }] : []); if (!cu) return;
    setTimeout(() => { if (D && !het) ui!.nhan(abs(cu.xa) < 14 ? `${cu.b.c.ten} ở ngay gần đây!` : `Tiếng ${cu.b.c.ten} vọng lại từ phía ${cu.xa > 0 ? 'trước' : 'sau'}, chừng ${round(abs(cu.xa) / 10) * 10} mét.`, 3.6, true); }, 1500);
  }
  function ruBan(b: Ban) {
    if (dv) return; const doi = kieu === 0 && MUC_DI[muc].do; phat('trong', { to: 0.35 }); if (!doi) { noi(D!.be, pick(L.RU)); setTimeout(() => { if (D && !het && !b.theo) nhanLoi(b); }, 1100); return; }
    noi(b.c, pick(L.DO_TRUOC)); setTimeout(() => { if (D && !het && !b.theo && !dv && gan(b) < 9) doVui(b); }, 900);
  }
  function nhanLoi(b: Ban) { const g = L.GAP[b.c.ten]; noi(b.c, (dem && g?.diDem) || g?.di || 'Đi luôn!'); D!.ru(b); suc = min(1, suc + 0.2); }
  /** Bạn vừa vào đoàn thì nói điều ước. */
  function nhapDoan() { for (const u of uoc) if (u.b.theo && !u.gan.size) { u.gan = khoanh(u); hang.push({ ai: u.b.c, chu: L.UOC[u.c.e.id] }); chonDich = -1; toBanDo(); } }

  /* ---- Hát đối, nắm tay, ngồi nghỉ ---- */
  function hatTiep() {
    if (hat && hat.t > 0) return; const bai = L.DONG_DAO; if (!hat) hat = { bai: floor(random() * bai.length), cau: 0, t: 0 }; const b = bai[hat.bai], a = b[hat.cau], e = b[hat.cau + 1], ds = [a, e].filter(Boolean) as string[]; let t = 0; const hen: (() => void)[] = [];
    ds.forEach((cau, i) => { const chu = cau.replace(/[,.!?]/g, '').split(' '); chu.forEach((s, k) => hatChu(s, i ? 'sao' : 'tranh', { to: 0.34, tre: t + k * 0.27 })); for (let k = 0; k < chu.length; k += 2) phat('phach', { to: 0.2, tre: t + k * 0.27 }); const t0 = t; hen.push(() => setTimeout(() => { if (D && !het) D.loi.noi((i ? nguoiNoi() : D.be).ng, cau, chu.length * 0.27 + 0.5); }, t0 * 1000)); t += chu.length * 0.27 + 0.35; });
    hang = []; hangT = t; for (const f of hen) f(); hat.t = t; hat.cau += 2; suc = min(1, suc + 0.1); if (D!.be.v < 0.5) D!.kit.nhun = max(D!.kit.nhun, 0.9); if (hat.cau >= b.length) { soHat++; hat = { bai: (hat.bai + 1 + floor(random() * (bai.length - 1))) % bai.length, cau: 0, t }; setTimeout(() => { if (D && !het) { sfx.clap(); D.kit.nhun = 0.9; } }, t * 1000); }
  }
  function buongTay() { if (!D || !D.hangTay) return; D.hangTay = false; D.vMax = 9; D.kit.le = 2.3; }
  function namTay() {
    if (!D) return; if (D.hangTay) { buongTay(); sfx.tap(); return; } if (!D.soTheo) { ui!.nhan('Rủ được bạn rồi mới có tay để nắm!', 2.4); return; } if (D.nghi || D.xemGi || dua) return; if (abs(D.be.x) > 2.75) { ui!.nhan('Ra giữa đường rồi hãy dàn hàng nhé!', 2.4); return; }
    D.hangTay = true; D.vMax = 3; D.kit.le = max(0.15, 2.4 - TAM_TAY * ceil(D.soTheo / 2)); phat('votay', { to: 0.4 }); noi(nguoiNoi(), pick(L.NAM_TAY)); if (kieu === 0 && muc) ui!.nhan('Nắm tay thì đi chậm hơn, nhưng không ai mỏi chân.', 3);
  }
  function ngoiNghi() {
    if (!D) return; if (D.nghi) { D.nghi = null; sfx.tap(); return; } if (D.xemGi || dua || dep || dv) return; buongTay(); D.ngoiXuong(); const n = (D as Dao).nghi; if (!n) return; nghiT = 0; phat('gap', { to: 0.35 }); met_!.position.set(n.x, nenDat(n.x) + 0.02, n.z); met_!.rotation.y = random() * 6; noi(nguoiNoi(), pick(L.NGHI));
  }

  /* ---- Đố vui ---- */
  function doVui(ban: Ban | null = null) {
    const ds = L.CAU_DO; do baiDo = floor(random() * ds.length); while (doCu.includes(baiDo) || !L.cuaCanh(baiDo, canhSo)); doCu.push(baiDo); if (doCu.length > 8) doCu.shift(); const q = ds[baiDo], ai = ban?.c ?? nguoiNoi(), xep = [1, 2, 3].sort(() => random() - 0.5);
    const giay = ban ? 22 : 18; dv = { ai, dung: xep.indexOf(1), t: giay, tong: giay, khoa: false, ban, xong: (dung) => { if (ban) { if (dung) nhanLoi(ban); else setTimeout(() => { if (D && !het && !dv && !ban.theo && gan(ban) < 9) doVui(ban); }, 1500); } else if (dung) { suc = min(1, suc + 0.35); if (T) { T += 8; tong += 8; ui!.nhan('Đáp đúng, được thêm 8 giây!', 2.2, true); } } } };
    hop!.innerHTML = `<small>${ai.ten} đố:</small><p>${q[0]}</p><div>${xep.map((k, i) => `<button data-dap="${i}">${q[k]}</button>`).join('')}</div><i class="gio-do"><i></i></i>`; hop!.classList.add('mo'); root.querySelector('.stage')!.classList.add('dang-do'); noi(ai, q[0]); phat('phach', { to: 0.4 });
  }
  function dongDo() { dv = null; hop?.classList.remove('mo'); root.querySelector('.stage')?.classList.remove('dang-do'); }
  function dap(i: number) {
    if (!dv || dv.khoa || !D) return; const q = dv, dung = i === q.dung; q.khoa = true; hop!.querySelectorAll('[data-dap]').forEach((b, k) => { b.classList.toggle('dung', k === q.dung); b.classList.toggle('sai', k === i && !dung); }); if (dung) { soDo++; sfx.right(); D.kit.nhun = 0.8; } else phat('sai', { to: 0.5 });
    noi(q.ai, pick(dung ? L.DO_DUNG : L.DO_SAI)); setTimeout(() => { if (dv === q) { dongDo(); q.xong(dung); } }, dung ? 900 : 1500);
  }

  /* ---- Đua tới cờ ---- */
  function moDua() {
    const { be, ban } = D!, h = -sign(be.v > 0.3 ? cos(be.h) * -1 : 1) || -1; dua = { z: be.z + h * 46, huong: h, t: -2.4, ban: ban.filter((b) => b.theo && !b.toi && b !== met).slice(0, 4), xong: false, hen: 0 }; buongTay(); co!.position.set(0, 0, dua.z); co!.visible = true; const a = dua.ban[0]; noi(a.c, pick(L.DUA.moi), [{ ai: a.c, chu: L.DUA.bat }]); ui!.nhan('Chạy tới chỗ cắm cờ! Bấm nút đỏ liên tục để chạy nhanh.', 3.4, true);
  }
  function nhipDua(dt: number) {
    const d = dua!, { be } = D!; d.t += dt; if (d.t < 0) return; if (d.t - dt < 0) { phat('coi', { to: 0.4 }); d.ban.forEach((b, i) => { b.toi = [[1.5, -1.5, 0.75, -0.75][i], d.z + d.huong * 1.6]; b.cham = 4.15 + random() * 0.95 + i * 0.05; }); }
    if (!d.xong) { const ta = (d.z - be.z) * d.huong <= 0, no = d.ban.find((b) => (d.z - b.c.z) * d.huong <= 0); if (ta || no) { d.xong = true; d.hen = 2.4; for (const s of [-1, 1]) D!.kit.giay({ x: s * 2.2, y: 1.6, z: d.z } as never, HOI, 18); if (ta) { sfx.close(); sfx.clap(); D!.kit.nhun = 1.4; suc = min(1, suc + 0.3); noi((no ?? d.ban[0]).c, pick(L.DUA.thang)); } else { sfx.reo(); noi(no!.c, pick(L.DUA.thua)); } } else if (d.t > 22 || (be.z - d.z) * -d.huong > 62) { d.xong = true; d.hen = 0; } }
    else if ((d.hen -= dt) <= 0) { for (const b of d.ban) { b.toi = null; b.cham = undefined; } co!.visible = false; dua = null; }
  }

  /* ---- Đứt quai dép ---- */
  function moDep() { const b = pick(theo().filter((x) => !x.toi && x !== met)); if (!b) return; buongTay(); dep = { b, giup: 0 }; b.toi = [b.c.x, b.c.z]; b.dangCho = 'chum'; phat('dut', { to: 0.4 }); noi(b.c, pick(L.DEP.keu)); ui!.nhan(`Quay lại giúp ${b.c.ten} buộc dép nhé!`, 3, true); }
  function giup() { if (!dep || dep.giup) return; dep.giup = 1.9; D!.kit.khoa = 1.9; doDang('quy', 'bung', 1.9); const { be } = D!; be.h = Math.atan2(dep.b.c.x - be.x, dep.b.c.z - be.z); phat('gap', { to: 0.4 }); noi(be, pick(L.DEP.giup)); }
  function nhipDep(dt: number) { const d = dep!; dut!.visible = true; const b = d.b.c; dut!.position.set(b.x + sin(b.h) * 0.42, nenDat(b.x) + 0.02, b.z + cos(b.h) * 0.42); dut!.rotation.y = b.h + 0.6; if (d.giup && (d.giup -= dt) <= 0) { d.b.toi = null; d.b.dangCho = undefined; dep = null; dut!.visible = false; suc = min(1, suc + 0.15); sfx.right(); noi(b, pick(L.DEP.xong)); return; } if (!d.giup && gan(d.b) > 15 && !hang.length && !hangT) { noi(b, pick(L.LAC)); hangT += 3; } }

  /* ---- Chuyện dọc đường ---- */
  function chuyenTro() {
    const ds = theo().filter((b) => !b.toi), ten = ds.map((b) => b.c.ten), ung = L.CHUYEN.map((c, i) => ({ c, i })).filter(({ c, i }) => !chuyenCu.includes(i) && L.cuaCanh(i, canhSo) && (!c.khi || (c.khi === 'dem') === dem) && (!c.ai || c.ai.some((a) => ten.includes(a)))); if (!ung.length) { chuyenCu = []; return; }
    const { c, i } = pick(ung), a = (c.ai && ds.find((b) => c.ai!.includes(b.c.ten))) || pick(ds), khac = ds.filter((b) => b !== a), b2 = khac.length ? pick(khac).c : a.c, vai = [D!.be, a.c, b2], [q, ...con] = c.l.map(([v, chu]) => ({ ai: vai[v], chu })); chuyenCu.push(i); noi(q.ai, q.chu, con);
  }
  function chuyenMoi() {
    hen = 9 + random() * 9 + (kieu === 0 ? muc * 3 : 0); const n = theo().filter((b) => !b.toi).length; if (!n) return; const r = random(), duong = abs(D!.be.x) < 2.6 && !D!.hoi.gan;
    if (r < 0.13 && duong && D!.be.v > 1 && !met) moDua(); else if (r < 0.25 && duong && n > 1 && !met) moDep(); else if (r < 0.45) doVui(); else chuyenTro();
  }

  /* ---- Sức cả bọn, ai mỏi thì tụt lại ---- */
  function nhipSuc(dt: number) {
    const m = MUC_DI[muc]; if (kieu || !m.nhanh || !D!.soTheo) { suc = 1; return; } const v = D!.be.v; if (dua) { /* đua thì ai cũng hăng */ } else if (D!.nghi) suc = min(1, suc + dt / 3); else if (v > 3.05) suc -= dt / m.nhanh; else if (v < 2.75 || D!.hangTay) suc = min(1, suc + dt / (v < 0.4 ? 9 : 15));
    if (suc <= 0 && !met) { suc = 0; const ds = theo().filter((b) => !b.toi); met = ds.find((b) => /Tí|Bống/.test(b.c.ten)) ?? ds[ds.length - 1] ?? null; if (met) { met.cham = 1.3; noi(met.c, pick(L.MET)); ui!.nhan(`${met.c.ten} mỏi chân rồi. Đi chậm lại, hoặc ngồi nghỉ một lát!`, 3.2, true); } }
    if (!met) return; if (met.toi) { if (gan(met) < 3.2) { met.toi = null; met.dangCho = undefined; suc = max(suc, 0.4); noi(met.c, pick(L.DON)); } } else if (gan(met) > 11) { met.toi = [met.c.x, met.c.z]; met.dangCho = 'ngoi'; noi(met.c, pick(L.LAC)); ui!.nhan(`${met.c.ten} bị tụt lại rồi, quay lại đón nhé!`, 3.4, true); chonDich = -1; } if (suc >= 0.4 && !met.toi) { met.cham = undefined; met = null; }
  }

  /* ---- Điều ước ---- */
  const met0 = (c: ChoSuKien) => D!.hoi.phan(c) * D!.dai;
  /** Còn bao nhiêu mét theo vòng làng: dương là phía trước. */ const xaVong = (s: number) => { const d = (((s - D!.s) % D!.dai) + D!.dai) % D!.dai; return d > D!.dai / 2 ? d - D!.dai : d; };
  /** Những sự kiện khoanh trên bản đồ: dễ thì đúng một chỗ, khó thì cả một khúc đường. */
  const khoanh = (u: Uoc) => { const k = MUC_DI[muc].quanh, ds = [...D!.hoi.ds].sort((a, b) => met0(a) - met0(b)), i = ds.indexOf(u.c), l = k ? round((random() * 2 - 1) * k * 0.8) : 0, ra = new Set<string>(); for (let j = -k; j <= k; j++) ra.add(ds[(i + j + l + ds.length * 2) % ds.length].e.id); ra.add(u.c.e.id); return ra; };
  const toBanDo = () => { const on = new Set<string>(), dung = new Set<string>(); for (const u of uoc) if (u.b.theo && !u.xong) for (const id of u.gan) (u.biet ? (id === u.c.e.id ? dung : null) : on)?.add(id); root.querySelectorAll('[data-sk-id]').forEach((x) => { const id = (x as SVGElement).dataset.skId!; x.classList.toggle('dich', dung.has(id)); x.classList.toggle('nghi', on.has(id) && !dung.has(id)); }); };
  function nhipUoc() {
    const q = D!.xemGi, id = q?.d.e.id ?? ''; if (id !== dangXem) { dangXem = id; if (id) { soXem++; buongTay(); if (dv && !dv.ban) dongDo(); } }
    for (const u of uoc) if (!u.xong && u.b.theo && !u.biet && muc < 3 && hypot(...tru(u.c)) < 16) { u.biet = true; toBanDo(); }
    if (!q?.toi || q.t < XEM_DU || het) return; const u = uoc.find((x) => !x.xong && x.b.theo && x.c.e.id === id);
    if (u) { if (u.b.toi || gan(u.b) > 9) { if (!bao) { bao = 4; ui!.nhan(`${u.b.c.ten} chưa tới, đợi bạn với!`, 2.6, true); } return; } u.xong = true; u.biet = true; chonDich = -1; toBanDo(); sfx.right(); sfx.reo(); const c = D!.hoi.cho(u.c, D!.s); D!.kit.giay({ x: (u.b.c.x + c[0]) / 2, y: 1.7, z: (u.b.c.z + c[1]) / 2 } as never, HOI, 30); D!.kit.nhun = max(D!.kit.nhun, 0.01); const n = uoc.filter((x) => x.xong).length; noi(u.b.c, pick(L.DUNG_CHO)); D!.khiBan(D!.soTheo); if (n === uoc.length) ket(true); else setTimeout(() => { if (D && !het) ui!.nhan(`Xong điều ước của ${u.b.c.ten}! Còn ${uoc.length - n} điều nữa.`, 3, true); }, 300); }
    else if (MUC_DI[muc].do && !saiO.has(id) && !hang.length) { const x = uoc.find((y) => !y.xong && y.b.theo && !y.biet); if (x) { saiO.add(id); noi(x.b.c, pick(L.SAI_CHO), [{ ai: x.b.c, chu: L.UOC[x.c.e.id] }]); } }
  }
  const tru = (c: ChoSuKien): [number, number] => { const [x, z] = D!.hoi.cho(c, D!.s); return [x - D!.be.x, z - D!.be.z]; };

  /* ---- Thẻ chỉ đường ---- */
  interface Dich { ten: string; loi: string; xa: number | null; goc: number; mau: string; hoi?: boolean }
  const dich = (): Dich[] => {
    if (!D) return []; const ra: Dich[] = [], goc = (s: number, x: number) => { const d = xaVong(s); return abs(d) > 24 ? D!.huongToi(D!.be.x * 0.4, D!.be.z - sign(d) * 20) : D!.huongToi(x, D!.be.z - d); };
    if (dep) ra.push({ ten: 'Quay lại giúp', loi: dep.b.c.ten, xa: gan(dep.b), goc: D.huongToi(dep.b.c.x, dep.b.c.z), mau: dep.b.c.ng.d.ao }); if (met?.toi) ra.push({ ten: 'Đón bạn bị tụt lại', loi: met.c.ten, xa: gan(met), goc: D.huongToi(met.c.x, met.c.z), mau: met.c.ng.d.ao }); if (ra.length) return ra;
    for (const u of uoc) if (u.b.theo && !u.xong) { const [x] = D.hoi.cho(u.c, D.s); ra.push(u.biet ? { ten: `${u.b.c.ten} muốn xem`, loi: u.c.e.ten, xa: hypot(...tru(u.c)) < 24 ? hypot(...tru(u.c)) : abs(xaVong(u.s)), goc: goc(u.s, x), mau: u.b.c.ng.d.ao } : { ten: `${u.b.c.ten} đố chỗ nào`, loi: L.UOC[u.c.e.id], xa: null, goc: 0, mau: u.b.c.ng.d.ao, hoi: true }); }
    if (kieu === 1 || muc < 2 || goiT > 0) for (const b of D.ban) if (!b.theo) ra.push({ ten: 'Tới rủ bạn', loi: b.c.ten, xa: max(gan(b) < 24 ? gan(b) : 0, abs(xaVong(b.s))), goc: goc(b.s, b.ben * 1.95), mau: b.c.ng.d.ao });
    if (kieu === 1 && D.soTheo === D.ban.length) ra.unshift(du() ? { ten: 'Đủ một vòng làng rồi', loi: 'Bấm nút đỏ để chụp ảnh', xa: null, goc: 0, mau: '#e5382c' } : { ten: 'Đi trọn một vòng làng', loi: `${round(D.be.di)} trên ${round(D.dai * 0.95)} mét`, xa: null, goc: 0, mau: '#e5382c' });
    return ra;
  };
  let dsDich: Dich[] = [], theCu = '';
  const veThe = () => {
    dsDich = dich(); if (!the) return; if (!dsDich.length) { const s = D!.soTheo < D!.ban.length ? 'Bấm Gọi bạn để biết các bạn ở đâu' : ''; if (theCu !== s) { theCu = s; the.classList.toggle('mo', !!s); the.innerHTML = s ? `<i style="--m:#ffd23f"></i><span><small>Còn ${D!.ban.length - D!.soTheo} bạn chưa gặp</small><b>${s}</b></span>` : ''; } veSuc(); return; }
    let k = chonDich >= 0 && chonDich < dsDich.length ? chonDich : -1; if (k < 0) { let tot = 1e9; dsDich.forEach((d, i) => { const x = d.xa ?? 400; if (x < tot) { tot = x; k = i; } }); } const d = dsDich[k], xa = d.xa === null ? '' : d.xa < 12 ? 'Gần' : `${round(d.xa / 5) * 5} m`, khoa = `${d.ten}|${d.loi}|${d.mau}|${dsDich.length}|${k}`;
    if (theCu !== khoa) { theCu = khoa; the.classList.add('mo'); the.classList.toggle('hoi', !!d.hoi); the.innerHTML = `<i style="--m:${d.mau}"></i><span><small>${d.ten}${dsDich.length > 1 ? ` <u>${k + 1}/${dsDich.length}</u>` : ''}</small><b>${d.loi}</b></span>${d.xa === null ? '' : `<em>${MUI}<s></s></em>`}`; }
    const m = the.querySelector<SVGElement>('em svg'); if (m) { m.style.transform = `rotate(${(d.goc * 180) / Math.PI}deg)`; the.querySelector('s')!.textContent = xa; } veSuc();
  };
  const veSuc = () => { if (!the) return; const on = kieu === 0 && !!MUC_DI[muc].nhanh && !!D?.soTheo; the.classList.toggle('co-suc', on); the.style.setProperty('--suc', `${round(suc * 100)}%`); the.classList.toggle('duoi-suc', suc < 0.3); };
  const veGio = () => { if (!gio) return; if (kieu || !tong) { gio.textContent = ''; return; } const t = max(0, ceil(T)); gio.textContent = `${floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; gio.classList.toggle('gap', T < 45); };

  /* ---- Hết ván ---- */
  function ket(ok: boolean) { if (het || !D) return; thang = ok; het = 0.001; daChup = false; dongDo(); buongTay(); D.nghi = null; hang = []; if (dua) { for (const b of dua.ban) { b.toi = null; b.cham = undefined; } co!.visible = false; dua = null; } if (dep) { dep.b.toi = null; dep.b.dangCho = undefined; dut!.visible = false; dep = null; } if (ok) { setTimeout(() => { if (D && het) noi(nguoiNoi(), pick(L.CHUP)); }, 1500); } else { const c = L.VE[dem ? 'dem' : 'ngay']; thoai(c, 'me', { ben: 0.4 }); ui!.nhan(`Mẹ gọi: ${c}`, 4, true); phat('trongcon', { to: 0.4 }); } }
  function nhipKet(dt: number) {
    const D_ = D!, t0 = het; het += dt; if (thang && t0 < 1.4 && het >= 1.4) { if (!D_.tuDo && abs(D_.be.x) < 2.75) D_.keoXoay(-1, 0, 400); D_.chup = true; D_.kit.lui = 0.16; } if (het < (thang ? 4.6 : 3)) return; const cv = document.createElement('canvas'), W = 900, r = D_.K.canvas.height / D_.K.canvas.width; cv.width = W; cv.height = round(W * min(r, 0.66)); const g = cv.getContext('2d')!, H = W * r; if (thang) { sfx.pickup(); g.translate(0, -(H - cv.height) * 0.52); } D_.K.chup(g, W, H); g.setTransform(1, 0, 0, 1, 0, 0); veAnh = cv; het = 0; daChup = true; hienKet();
  }
  function hienKet() {
    const D_ = D!, xong = uoc.filter((u) => u.xong).length, ke = [`đi được ${round(D_.be.di)} mét`, soXem ? `xem ${soXem} chuyện ven đường` : '', soHat ? `hát ${soHat} bài` : '', soDo ? `giải ${soDo} câu đố` : ''].filter(Boolean).join(', '); ui!.dung(); const n = uoc.length, gc = dem ? 'giờ ngủ' : 'giờ cơm';
    showEnding(ui!.over, { part: 'tho', id: ID, level: kieu ? 4 : muc, won: thang, value: kieu ? D_.soTheo + 1 : xong, unit: kieu ? 'bạn đi trọn một vòng' : `trên ${n} điều ước`, lead: kieu ? 'Cả xóm đi bộ quanh làng' : 'Đưa bạn đi quanh làng được', title: kieu ? 'Tấm ảnh chung của cả bọn' : thang ? 'Ai cũng được xem chỗ mình thích!' : dem ? 'Mẹ gọi về ngủ mất rồi!' : 'Mẹ gọi về ăn cơm mất rồi!', goal: `gặp đủ ${n} bạn, xong ${n} điều ước${tong ? ` trước ${gc}` : ''}`, sub: ke, kieu: 0 }, veAnh!, (m) => { if (m > 3) kieu = chon.kieu = 1; else { kieu = chon.kieu = 0; muc = chon.muc = m; } ui!.vao(); }, () => ui!.moBang());
    if (thang) { const p = ui!.over.querySelector('.panel'), a = document.createElement('img'); a.className = 'anh-chung'; a.alt = 'Ảnh chụp chung cả bọn'; a.src = veAnh!.toDataURL('image/jpeg', 0.86); p?.querySelector('.rank')?.before(a); }
  }

  /* ---- Món cầm tay và bảng chọn ---- */
  const L0: Loai = { nut: 'Gọi bạn', hinh: 'tay', moi: 'Đi dọc đường làng, gặp bạn nào thì rủ bạn ấy đi cùng!', chung: true, phu: [{ ten: 'Gọi bạn', hinh: H_GOI }, { ten: 'Nắm tay', hinh: H_TAY }, { ten: 'Nghỉ chân', hinh: H_NGHI }], soBan: 3,
    tao: (d) => { met_ = metQua(d); co = coDich(d); dut = depDut(d); return (c) => { const m = doCam(d, () => D, c, c.chinh ? { kich: () => bam(), phu: (i, nhan) => phu(i, nhan) } : {}); if (c.chinh) monBe = m; return m; }; } };
  const khung = () => { const st = root.querySelector<HTMLElement>('.stage')!; if (st.querySelector('.uoc')) return; the = document.createElement('button'); the.className = 'uoc'; the.setAttribute('aria-label', 'Chỉ đường, bấm để đổi chỗ muốn tới'); new ResizeObserver(() => { const c = st.querySelector<HTMLElement>('.uoc')?.offsetHeight; if (c) st.style.setProperty('--the-cao', c + 'px'); }).observe(the); the.onclick = () => { unlockAudio(); if (dsDich.length < 2) return; sfx.tap(); let k = chonDich; if (k < 0) k = Number(theCu.split('|').pop()) || 0; chonDich = (k + 1) % dsDich.length; lauDich = 14; veThe(); }; hop = document.createElement('div'); hop.className = 'do-vui'; hop.addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-dap]'); if (b) { unlockAudio(); dap(Number(b.dataset.dap)); } }); gio = document.createElement('em'); gio.className = 'gio'; root.querySelector('.dao .tally')!.append(gio); st.querySelector('.the-sk')!.after(the, hop); };
  const cachChoi = (u: UiLang) => { save.xem[`cach/${ID}`] = true; persist(); moChiDan(u.over, '', ID, TEN, { thu: () => { chon.kieu = 0; chon.muc = 0; chon.so = 2; u.vao(); }, choi: () => u.moBang(), nut: 'Chọn cảnh rồi đi', nhom: [['2 bạn', 'Vòng ngắn, hợp với bé mới chơi: gặp hai bạn, đưa hai bạn tới hai chỗ.'], ['3, 4 bạn', 'Đông vui hơn, đường dài hơn, phải tính xem đưa ai đi trước.'], ['5 bạn', 'Cả xóm cùng đi. Nắm tay nhau là dàn kín mặt đường.']] }); };

  const tro: Tro = {
    bang: () => `<div class="di-bo-chon"><div class="db-kieu" role="group" aria-label="Kiểu chơi">${KIEU.map((k, i) => `<button data-kieu-di="${i}" aria-pressed="${i === chon.kieu}">${k.ten}</button>`).join('')}</div>
      <div class="db-muc" role="group" aria-label="Mức khó" ${chon.kieu ? 'hidden' : ''}>${MUC.map((m, i) => `<button class="muc${i}" data-muc-di="${i}" aria-pressed="${i === chon.muc}">${m}${save.wins[`tho/${ID}`]?.[i] ? ' <i aria-label="đã thắng">★</i>' : ''}</button>`).join('')}</div>
      <p class="db-loi">${chon.kieu ? KIEU[1].loi : `${KIEU[0].loi} ${LOI_MUC[chon.muc]}`}</p>
      <div class="db-ban"><div class="so-ban" role="group" aria-label="Rủ mấy bạn"><button data-bot-di aria-label="Bớt một bạn" ${chon.so <= 2 ? 'disabled' : ''}>−</button><b aria-live="polite">Rủ ${chon.so} bạn</b><button data-them-di aria-label="Thêm một bạn" ${chon.so >= toiDa ? 'disabled' : ''}>+</button></div><button class="btn" data-cach-di>Cách chơi</button></div></div>`,
    gan(over, u) {
      ui = u; khung(); if (!save.xem[`cach/${ID}`]) setTimeout(() => { if (root.isConnected && over.querySelector('.di-bo-chon')) cachChoi(u); }, 0);
      const lai = () => { const cu = over.querySelector('.di-bo-chon'); if (!cu) return; const t = document.createElement('div'); t.innerHTML = tro.bang(); cu.replaceWith(t.firstElementChild!); noiNut(); };
      const bamV = (s: string, f: (b: HTMLButtonElement) => void) => over.querySelectorAll<HTMLButtonElement>(s).forEach((b) => { b.onclick = () => { unlockAudio(); sfx.tap(); f(b); }; });
      const noiNut = () => { bamV('[data-kieu-di]', (b) => { chon.kieu = Number(b.dataset.kieuDi); lai(); }); bamV('[data-muc-di]', (b) => { chon.muc = Number(b.dataset.mucDi); chon.so = min(toiDa, MUC_DI[chon.muc].ban); lai(); }); bamV('[data-bot-di]', () => { chon.so = max(2, chon.so - 1); lai(); }); bamV('[data-them-di]', () => { chon.so = min(toiDa, chon.so + 1); lai(); }); bamV('[data-cach-di]', () => cachChoi(u)); }; noiNut();
    },
    truoc() { L0.soBan = chon.so; kieu = chon.kieu; muc = kieu ? 0 : chon.muc; D = null; },
    vao(d, u) {
      D = d; ui = u; canhSo = CANH_LANG.findIndex((c) => c.id === d.canh.id); dem = CANH_LANG[canhSo].troi === 3; void themGoi(`di-bo-${d.canh.id}`); uoc = []; hang = []; hangT = 0; hat = null; dua = null; dep = null; met = null; het = 0; suc = 1; hen = 16; soHat = soDo = soXem = 0; dangXem = ''; bao = 0; goiT = 0; chonDich = -1; dangBe = 0; T = tong = 0; keuKia.clear(); saiO.clear(); theCu = ''; dongDo(); moMan = 0; d.khiRu = () => false; const n = d.ban.length;
      const ds = d.hoi.ds, cho = xepVan(d.dai, ds.map(met0), muc, n, random); if (kieu) cho.forEach((q, k) => { q.b = 34 + ((k + 0.35) / n) * (d.dai - 70); });
      cho.forEach((q, k) => { const b = d.ban[k], g = L.GAP[b.c.ten]; b.s = q.b; b.dangCho = g?.viec ?? 'ngoi'; b.chaoRieng = g ? (dem ? g.dem : g.ngay) : undefined; if (!kieu) uoc.push({ b, c: ds[q.i], s: q.u, biet: muc < 2, xong: false, gan: new Set() }); });
      if (!kieu) T = tong = gioVan(muc, duongNgan(d.dai, d.s, cho), n); root.querySelector('.ban-do')!.classList.toggle('giau-ban', kieu === 0 && muc === 3); d.khiDu = () => { ui!.nhan(kieu ? 'Đủ cả bọn rồi! Đi trọn một vòng làng rồi chụp chung tấm ảnh nhé.' : 'Đủ cả bọn rồi! Đưa từng bạn tới chỗ bạn ấy ước nhé.', 4, true); }; veGio(); veThe();
    },
    mo() { toBanDo(); veThe(); setTimeout(() => { if (D && !het && tong && ui!.over.hidden) ui!.nhan(`Có ${floor(tong / 60)} phút ${tong % 60 ? `${tong % 60} giây ` : ''}trước ${dem ? 'giờ ngủ' : 'giờ cơm'}. Đi thôi!`, 4, true); }, 5200); },
    dem: (n, t) => (kieu ? `${n}/${t}` : `${n}/${t}${uoc.length ? ` ★${uoc.filter((u) => u.xong).length}` : ''}`),
    nhip(dt) {
      if (!D || daChup) { daChup = false; return; } moMan += dt; if (het) { nhipNoi(dt); nhipKet(dt); return; }
      bao = max(0, bao - dt); goiT = max(0, goiT - dt); if (lauDich > 0 && (lauDich -= dt) <= 0) chonDich = -1; if (hat) { hat.t = max(0, hat.t - dt); } dangBe = max(0, dangBe - dt); if (monBe) monBe.di = dangBe > 0 && D.be.v < 0.4 && !D.xemGi && !D.nghi ? (c) => { c.ng.cuChi(dt, D!.kit.t, dangTen[0], dangTen[1]); } : undefined;
      nhipNoi(dt); nhapDoan(); nhipSuc(dt); nhipUoc(); if (het) return; if (dua) nhipDua(dt); if (dep) nhipDep(dt); met_!.visible = !!D.nghi; if (D.nghi) { nghiT += dt; if (nghiT > 4.2 && !hangT) { nghiT = 0; if (random() < 0.5) noi(nguoiNoi(), pick(L.NGHI)); else if (D.soTheo) chuyenTro(); } } if (D.hangTay && (D.xemGi || D.nghi)) buongTay();
      if (dv && !dv.khoa) { dv.t -= dt; hop!.querySelector<HTMLElement>('.gio-do i')!.style.width = `${max(0, (dv.t / dv.tong) * 100)}%`; if (dv.t <= 0 || (dv.ban && gan(dv.ban) > 10)) { const q = L.CAU_DO[baiDo], v = dv, het_ = v.t <= 0; dongDo(); if (het_ && !v.ban) noi(v.ai, L.DO_HET, [{ ai: v.ai, chu: `${q[1]}!` }]); } }
      if (ranh() && D.be.v > 0.7 && !hang.length && !hangT && (hen -= dt) <= 0) chuyenMoi();
      const g = D.hoi.gan; if (g && D.soTheo && !hang.length && !hangT && !D.xemGi && !dua && !dep && !keuKia.has(g.e.id) && g.xa < 7 && (kieu === 1 || uoc.some((u) => u.b.theo && !u.xong && u.c.e.id === g.e.id && u.biet))) { keuKia.add(g.e.id); const u = uoc.find((x) => x.c.e.id === g.e.id && x.b.theo); if (u || random() < 0.45) noi(u?.b.c ?? nguoiNoi(), pick(L.KIA)); }
      if (tong) { const t0 = T; T = max(0, T - dt); if (t0 > 45 && T <= 45) { const c = L.SAP_VE[dem ? 'dem' : 'ngay']; thoai(c, 'me', { ben: 0.4 }); ui!.nhan(`Tiếng mẹ gọi: ${c}`, 3.2, true); } if (T < 10 && ceil(t0) !== ceil(T)) phat('phach', { to: 0.3 }); if (T <= 0) { ket(false); return; } }
      if (++nhip % 6 === 0) { veThe(); veGio(); const v = viec(), b = root.querySelector('[data-bam] b')!; if (b.textContent !== v) b.textContent = v; const p = root.querySelectorAll('[data-phu] button b'), a = [D.soTheo === D.ban.length ? 'Đố vui' : 'Gọi bạn', D.hangTay ? 'Buông tay' : 'Nắm tay', D.nghi ? 'Đứng dậy' : 'Nghỉ chân']; p.forEach((x, i) => { if (x.textContent !== a[i]) x.textContent = a[i]; }); root.querySelector('.ban-do')!.classList.toggle('dang-goi', goiT > 0); }
    },
    /** Ngôi sao nảy trên chỗ cần tới, khi đã lọt vào tầm nhìn. */
    ve(c, w, h) {
      if (!D || het || D.xemGi) return; const sao = (x: number, y: number, z: number, mau: string) => { const [px, py, ok] = D!.K.chieu(x, y, z); if (!ok || px < 24 || px > w - 24) return; const q = clamp(py - 10 + sin(D!.kit.t * 5) * 4, h * 0.2, h * 0.62); c.save(); c.translate(px, q); c.lineJoin = 'round'; c.fillStyle = mau; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-7, 12, -15, 7, -15, -3); c.arc(0, -3, 15, Math.PI, 0); c.bezierCurveTo(15, 7, 7, 12, 0, 22); c.fill(); c.stroke(); c.fillStyle = '#fffdf6'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 3.8 : 9; c.lineTo(Math.cos(a) * r, -3 + sin(a) * r); } c.closePath(); c.fill(); c.restore(); };
      for (const u of uoc) if (u.b.theo && !u.xong && u.biet) { const [x, z] = tru(u.c), d = hypot(x, z); if (d < 42 && d > 4) sao(x + D.be.x, 3.1, z + D.be.z, '#e5382c'); } if (met?.toi) sao(met.c.x, 1.9, met.c.z, '#2f6fd0'); if (dep && gan(dep.b) > 2) sao(dep.b.c.x, 1.9, dep.b.c.z, '#2f6fd0');
    },
  };
  chon.so = min(toiDa, chon.so); L0.soBan = chon.so;
  const don = trangLang(root, { id: ID, ten: TEN, ve: KHU.tho.link, tieuDe: TEN, hoi: 'Hôm nay đi ở đâu?', L0, lay: async () => L0, tro, rieng: 'dung-dang', canChup: 'Đi bộ cùng cả bọn' });
  if (import.meta.env.DEV) Object.assign(window, { __dibo: () => ({ uoc, moDua, moDep, doVui, chuyenTro, dv, dua, dep, met, het, T, tong, suc, hang, dat: (o: { suc?: number; T?: number; hen?: number }) => { suc = o.suc ?? suc; T = o.T ?? T; hen = o.hen ?? hen; } }) });
  return () => { D = null; het = 0; dv = null; don(); };
}
