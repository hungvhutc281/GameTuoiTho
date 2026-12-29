// Khung chung cho mọi trò: canvas, vòng lặp, điểm, mạng, tạm dừng, bảng kết quả.
import { INK, type Ctx } from '../art/figures.ts';
import { loiMoi } from '../am/loi.ts';
import { khiMon } from '../am/phoi.ts';
import { reoTheo, roiTro, vaoTro } from '../am/thoai.ts';
import { moAmLuong } from '../am-luong.ts';
import { dangDoc, sfx, unlockAudio, type TenNen } from '../audio.ts';
import { KHU, MUC, monOf, type Part } from '../content.ts';
import { coGiong, doc, thoiDoc } from '../giong.ts';
import { chuaDuTen, hoiNhom, hoiTen, tenNhom } from '../ho-ten.ts';
import { persist, save } from '../store.ts';
import { backIcon, pauseIcon, soundIcon } from '../ui.ts';
import { levelMenu, showEnding, showPractice } from './ending.ts';
import { datGhim, ghim } from './ghim.ts';
import { createLoop, khongCard, nacVe, netVe } from './loop.ts';
import { NGUOI, bangXep, coMat, moiLuot, type ThemXep } from './nguoi.ts';
import { Phong } from './phong.ts';
import { MAY, TAU } from './util.ts';
import { XoayTay } from './xoay.ts';
import { napNguoi } from '../art/nguoi-that.ts';
import type { CanhSan, San3D } from '../games/san/san-3d.ts';

export interface Stage {
  readonly w: number;
  readonly h: number;
  /** Người chơi mới, cần hướng dẫn kỹ hơn. */
  readonly fresh: boolean;
  /** Ván chơi thử: luật mức Dễ, đích ngắn, không ghi thua. */
  readonly practice: boolean;
  /** Mức đang chơi: 0 dễ, 1 trung bình, 2 hơi khó, 3 siêu khó. */
  readonly level: number;
  readonly goal: number;
  /** Kiểu chơi đang chọn, 0 nếu trò chỉ có một kiểu. */
  readonly kieu: number;
  /** Mấy người cùng chơi trên một sân. Thi lần lượt thì mỗi lượt vẫn là 1. */
  readonly nguoi: number;
  /** Tên người đang cầm máy: nhân vật chính, hoặc bạn tới lượt khi thi lần lượt. */
  readonly ten: string;
  /** Bản đồ đang chọn, và cả xóm đang chơi mấy bạn (tính cả bạn do máy đóng). */
  readonly canh: number;
  readonly soBan: number;
  /** Đang là lượt người thứ mấy khi thi lần lượt, đếm từ 0. */
  readonly luot: number;
  /** Chơi mấy phút, 0 nếu trò không cho chọn giờ. */
  readonly phut: number;
  /** Sân 3D đã dựng xong: trò có `san` thì thôi vẽ cảnh phẳng, chỉ còn vẽ nút và chữ trên màn. */
  readonly san: boolean;
  /** Vẽ sân 3D ngay lúc này, để nút và chữ vẽ sau nằm đè lên trên. Trả về false khi chưa có sân 3D: trò tự vẽ cảnh phẳng. */
  ve3(c: Ctx): boolean;
  /** Khung chứa hai tấm vẽ, để trò 3D đặt thêm tấm của mình vào giữa. */
  readonly khung: HTMLElement;
  /** Thua liền mấy ván thì máy nhường 0, 1 hoặc 2 nấc. Chỉ có ở mức Dễ và Trung bình. */
  readonly nhuong: number;
  prompt(text: string, strong?: boolean): void;
  /** Mép dưới của lời nhắc đang hiện, để thứ khác né chỗ; không có lời nhắc thì là 0. */
  readonly dayNhac: number;
  stat(i: 0 | 1, v: string | number): void;
  lives(n: number): void;
  float(text: string, x: number, y: number, color?: string, size?: number, life?: number): void;
  puff(x: number, y: number, n: number, size: number, color?: string): void;
  shake(s: number): void;
  /** Hết ván. Không truyền `won` thì tự so `value` với mục tiêu của mức. */
  finish(value: number, sub?: string, delay?: number, won?: boolean, nghi?: Nghi): void;
  /** Bảng điểm từng người, thay cho hai ô điểm. `toi` là người đang tới lượt. */
  bang(ds: { ten: string; mau: string; diem: number }[], toi: number): void;
  /** Hết ván nhiều người trên một sân: xếp hạng theo điểm. */
  tongKet(diem: number[], sub?: string, delay?: number, them?: ThemXep): void;
  /** Dừng sân để hiện một bảng riêng của trò; gọi `dong` để chơi tiếp. */
  moBang(ve: (el: HTMLElement, dong: () => void) => void): void;
  /** Vẽ sẵn một lớp hình để dùng lại nhiều khung. */
  layer(w: number, h: number, paint: (c: Ctx) => void): HTMLCanvasElement;
  /** Trò vẽ phẳng: phần đứng yên trên màn (nút bấm, thanh lực, bảng nhỏ) khi cảnh đang phóng to thì vẽ trong này. */
  tren(c: Ctx, ve: () => void): void;
  /** Đổi điểm chạm trong cảnh ra điểm trên màn, để dò những nút vẽ bằng `tren`. */
  man(x: number, y: number): readonly [number, number];
  /** Điểm trong cảnh đang nằm đâu trên màn hình, kể cả khi phóng to. `cao` là cách mặt sân mấy điểm, chỉ sân 3D mới cần. */
  raMan(x: number, y: number, cao?: number): readonly [number, number];
}

/** Tự xin dừng giữa chừng: không tính thắng thua, bảng kết quả ghi lời riêng. */
export interface Nghi { rank: string; title: string }

export interface Game {
  layout?(): void;
  /** Trò có sân 3D xoay được khắp bốn phía. Máy không có đồ hoạ 3D thì vẫn vẽ phẳng như cũ. */
  readonly san?: CanhSan;
  /** Vẽ nền, chỉ gọi khi đổi cỡ màn hình. */
  paint(c: Ctx, w: number, h: number): void;
  frame(dt: number, c: Ctx): void;
  /** Máy vẽ quá chậm: chạy luật thêm một bước mà không vẽ cảnh 3D, xem `chayBu`. Trò vẽ phẳng thì khung chung tự lo. */
  bu?(dt: number): void;
  /** Trả về false là chạm vào chỗ trống: ở sân 3D thì ngón ấy dùng để xoay máy quay. */
  down?(x: number, y: number, ngon: number): void | false;
  move?(x: number, y: number, ngon: number): void;
  /** `ok` là false khi hệ thống ngắt giữa chừng. */
  up?(x: number, y: number, ok: boolean, ngon: number): void;
  space?(down: boolean): void;
  /** Phím mũi tên hoặc WASD trên máy tính: hướng đang giữ, mỗi chiều -1, 0 hoặc 1. */
  phim?(x: number, y: number): void;
  /** Phím phụ: Shift giữ để chạy nhanh, Ctrl để cúi. */
  /** Shift, Ctrl, và phím E cho món đồ thêm. */ phu?(k: 'nhanh' | 'cui' | 'them', down: boolean): void;
  /** Phím V: sang góc nhìn kế tiếp. */ doiNhin?(): void;
  /** Hết ván: chép cảnh đang hiện vào tấm nền để làm ảnh khoe. Chỉ trò 3D cần. */
  chup?(c: Ctx, w: number, h: number): void;
  /** Máy vẽ không kịp, giảm bớt độ nét. */
  cham?(): void;
  /** Nút phóng to, thu nhỏ của trò 3D: `z` là 1 thì như thường, trò tự đưa máy quay lại gần hay ra xa. */
  phong?(z: number): void;
  /** Trò 3D tự có máy quay: nhận góc xoay quanh sân và góc ngửa máy (rađian), để cũng có nút xoay 360 độ. */
  xoay?(a: number, b: number): void;
  /** Nút phóng to của trò vẽ phẳng: khung chung phóng cả sân quanh điểm này, thường là chỗ nhân vật đang đứng. */
  tam?(): readonly [number, number];
  /** Cả trò chỉ bấm nút và kéo cần trên màn, không chạm vào vật trong cảnh: điểm chạm giữ nguyên theo màn hình khi phóng to. */
  readonly chamMan?: boolean;
  /** Trạng thái sân cho người chơi mô phỏng, chỉ dùng khi canh độ khó. */
  soi?(): Record<string, unknown>;
  /** Nhiều ngón cùng chạm một lúc: mỗi lần chạm gọi down, không gọi move và up. */
  nhieuTay?: boolean;
  /** Theo dõi từng ngón riêng, cho hai người cùng giữ cần: `ngon` là số thứ tự của ngón đó, luôn từ 1 trở lên. */
  nhieuNgon?: boolean;
}

export interface KieuChoi {
  ten: string;
  /** Luật tóm tắt, hiện ngay trong bảng chọn. */
  loi: string;
  hinh: (c: Ctx, w: number, h: number) => void;
  lead?: string; unit?: string; titles?: Info['titles'];
  /** Đích của từng mức, khi mỗi kiểu một khác. */
  dich?: (level: number, soBan: number) => string;
  /** Chữ trên hai ô điểm, khi kiểu này đếm thứ khác. */
  stats?: Info['stats'];
  /** Kiểu này không dùng mạng. */
  khongMang?: boolean;
  /** Những số người chơi chung một sân ở kiểu này, khi khác với các kiểu còn lại. */
  chung?: number[];
  /** Nhiều người thật chuyền máy: không ghi vào hộp thiếc. */
  chuyen?: boolean;
}

export interface Info {
  part?: Part; id: string;
  stats: [string, string?];
  lives?: number;
  /** Dùng ở bảng kết quả và khi khoe: "Tớ nhảy dây được 20 nhịp". */
  lead: string; unit: string;
  /** Danh hiệu: khi thua, rồi khi thắng từng mức. */
  titles: [string, string, string, string, string];
  goals: [number, number, number, number];
  goalText(goal: number, level: number, phut: number): string;
  /** Đích của ván chơi thử, mặc định bằng một phần ba đích mức Dễ. */
  thu?: number;
  /** Đạt mục tiêu là thắng ngay. Tắt khi phải chờ hết ván mới biết. */
  auto?: boolean;
  /** Số giây ngắm thành quả trước khi hiện bảng thắng. */
  cheer?: number;
  kieu?: KieuChoi[];
  /** Nhiều bản đồ để chọn. */
  canh?: string[];
  /** Chọn chơi mấy phút; số đầu là số chọn sẵn. */
  phut?: number[];
  /** Chọn cả xóm có mấy bạn cùng chơi, thay cho hàng chọn mấy người. */
  soBan?: { tu: number; den: number; dau: number; loi: (n: number, kieu: number) => string };
  /** Luật theo số người cho bảng Cách chơi, nếu khác lời chung. */
  loiNhom?: [string, string][];
  /** Những số người mà trò tự lo cả ván trên một sân. Số khác thì thi lần lượt, chuyền tay một máy. */
  chung?: number[];
  /** Chọn được mấy người, mặc định từ 1 đến 4. */
  nguoi?: number[];
  /** Lời ngắn dưới hàng chọn số người, khi chơi chung một sân. */
  luatChung?: (nguoi: number) => string;
  /** Luật khi chơi một mình, nếu khác với "đạt đích của mức là thắng". */
  luatMot?: string;
  /** Chữ nhỏ ở nút chọn mức khi có từ hai người. */
  mucNhom?: (level: number) => string;
  /** Chơi chung một sân thì không chia mức. */
  chungMotMuc?: boolean;
  /** Mỗi lượt thi dài nhất mấy giây; 0 là trò tự có giờ hoặc tự hết. */
  luotGiay?: number;
  /** Lời báo máy sẽ nhường, khi thua mấy ván liền. */
  nhuongText?: (level: number, kieu: number) => string;
  /** Tiếng nền theo bản đồ đang chọn, nếu khác tiếng nền chung của trò. */
  nen?: (canh: number) => TenNen;
  /** Phần tự tay làm đồ trước khi chơi, như làm diều: vào trò là mở, xong thì gọi `xong` kèm sân đã chọn. `nut` là chữ trên nút mở lại ở bảng chọn mức. */
  xuong?: { nut: string; nutBan: (ten: string) => string; mo: (el: HTMLElement, o: { luot: number; ten: string; canh: number; chonNoi: boolean }, xong: (canh: number) => void) => void };
  /** Nơi nút quay về dẫn tới, mặc định là trang của thể loại. */
  back?: string;
}

interface Float { text: string; x: number; y: number; t: number; life: number; size: number; color: string }
interface Dust { x: number; y: number; vx: number; vy: number; t: number; life: number; r: number; color: string }

/** Tấm nháp một chấm: lúc chạy bù thì hình vẽ vào đây, không hiện ra. */
const nhap = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!;
/** Số ván thua liền ở từng mức, để nới tay cho bé. Chỉ nhớ trong lần mở này. */
const thua = new Map<string, number>();
/** Số người và kiểu chơi đã chọn, giữ nguyên khi sang trò khác để cả nhóm khỏi chọn lại. */
let nhom = 1;
/** Vừa làm xong món đồ ở mục Làm đồ chơi thì vào thẳng sân, khỏi mở xưởng lần nữa. */
let thang = '';
export const vaoThang = (id: string, canh: number) => { thang = id; canhDaChon.set(id, canh); };
const kieuDaChon = new Map<string, number>(), canhDaChon = new Map<string, number>(), phutDaChon = new Map<string, number>(), banDaChon = new Map<string, number>();
const PHIM: Record<string, [number, number]> = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
const MUC_NHOM = ['Nhẹ nhàng, ai cũng theo được', 'Vừa sức cả nhà', 'Nhanh hơn, dễ lỡ hơn', 'Chỉ dành cho tay cừ'];

export function play(root: HTMLElement, info: Info, make: (s: Stage) => Game): () => void {
  const lives = info.lives ?? 0, part = info.part ?? 'choi', auto = info.auto !== false;
  root.innerHTML = `
    <div class="stage" data-tro="${info.id}" ${part === 'tho' ? 'data-tho' : ''}>
      <div class="scene"><canvas class="bg"></canvas><canvas class="fg"></canvas></div>
      <div class="hud">
        <a class="round" href="${info.back ?? KHU[part].link}" aria-label="Quay lại">${backIcon}</a>
        <div class="bang" data-bang hidden></div>
        <div class="tally"><b data-s0>0</b><span><span data-goal></span> <span data-t0>${info.stats[0]}</span></span></div>
        ${info.stats[1] ? `<div class="tally score"><b data-s1>0</b><span data-t1>${info.stats[1]}</span></div>` : ''}
        <div class="lives" data-lives role="img"></div>
        <div class="phong" data-phong hidden></div>
        <button class="round" data-nut></button>
      </div>
      <p class="prompt" data-prompt aria-live="polite"></p>
      <p class="dang-luot" data-luot hidden></p>
      <div class="over" data-over hidden></div>
    </div>`;
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s);
  const stageEl = $('.stage')!, scene = $('.scene')!, over = $('[data-over]')!, promptEl = $('[data-prompt]')!;
  const stats = [$('[data-s0]'), $('[data-s1]')], livesEl = $('[data-lives]')!, goalEl = $('[data-goal]')!, nutEl = $('[data-nut]')!, bangEl = $('[data-bang]')!, luotEl = $('[data-luot]')!;
  const bg = $<HTMLCanvasElement>('.bg')!, fg = $<HTMLCanvasElement>('.fg')!;
  const b = bg.getContext('2d', { alpha: false })!, c = fg.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const phong = new Phong($('[data-phong]')!, info.id);
  let san3: San3D | null = null, dangTaiSan = false, choVe = false, chamCu = [0, 0, 0, 0];
  const xoayTay = new XoayTay($('[data-phong]')!, (a, b) => (game?.xoay ? game.xoay(a, b) : san3?.xoay(a, b)));
  const sv = () => (game?.san ? san3 : null), xoayDuoc = () => !!sv() || !!game?.xoay;
  /** Dựng sân 3D lúc còn ở bảng chọn mức. Máy yếu quá hay mạng hỏng thì thôi, chơi trên tranh phẳng. */
  const taiSan = () => {
    if (san3 || dangTaiSan || khongCard()) return; dangTaiSan = true;
    void Promise.all([import('../games/san/san-3d.ts'), napNguoi()]).then(([m, ok]) => { if (!ok || !root.isConnected) return; san3 = new m.San3D(scene); if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__san = san3; if (sv()) { nhapPhong(); if (!loop.running) render(0); } }).catch((e) => console.warn('Chưa dựng được sân 3D', e));
  };
  const nhapPhong = () => { const d = sv(); phong.khoang(d ? [0.72, 2.8] : game.phong ? [0.62, 2.1] : game.tam ? [1, 2.2] : null); xoayTay.hien(xoayDuoc()); if (d) { bg.style.transform = ''; d.phong = phong.z; } else game.phong?.(phong.z); };
  let w = 0, h = 0, quality = 1, netNen = 1, yenLau = 0;
  /**
   * Ngón nào đang chạm: mã của trình duyệt đổi ra số thứ tự 1, 2, 3. Trò chơi chỉ được biết số thứ tự.
   * Chrome đếm mã từ 1, còn Safari trên iPhone cho số bất kỳ, mỗi lần chạm một số khác và có khi là số âm: trò nào coi số âm là "không có ngón" thì cần đi đứng im.
   */
  const ngon = new Map<number, number>();
  const coCham = 'ontouchstart' in window;
  let hen = 0, daMoi = false;
  const daNhac = new Set<string>();
  let soCham = 0, lucCham = 0, paused = false, shake = 0, menuOpen = false;
  interface Ket { value: number; sub?: string; won: boolean; nghi?: Nghi; diem?: number[]; them?: ThemXep }
  let done: Ket | null = null, wait = 0, level = 0, practice = false, so0 = 0, bangCu = '';
  const folk = part === 'choi' || part === 'tho', soNguoi = folk ? info.nguoi ?? [1, 2, 3, 4] : [1], giay = info.luotGiay ?? 60;
  let kieu = kieuDaChon.get(info.id) ?? 0, canh = canhDaChon.get(info.id) ?? 0, phut = phutDaChon.get(info.id) ?? info.phut?.[0] ?? 0, soBan = banDaChon.get(info.id) ?? info.soBan?.dau ?? 1, n = Math.max(...soNguoi.filter((x) => x <= nhom));
  /** Cuộc thi lần lượt: tới lượt thứ mấy, điểm từng người, còn bao nhiêu giây. */
  let thi: { luot: number; diem: number[]; con: number } | null = null;
  const K = () => info.kieu?.[kieu], chungDuoc = (x: number) => !!(K()?.chung ?? info.chung)?.includes(x), chung = () => n > 1 && chungDuoc(n);
  const ten = monOf(part, info.id)!.ten, khoa = (l: number) => `${part}/${info.id}/${kieu}/${l}`;
  const nhuong = (l: number) => (folk && l < 2 ? Math.min(2, Math.max(0, (thua.get(khoa(l)) ?? 0) - 1)) : 0);
  /** Thua từ hai ván liền ở mức Dễ hay Trung bình thì đích ngắn lại 20%, tối đa hai nấc. */
  const goalOf = (l: number) => Math.max(1, Math.ceil(info.goals[l] * (1 - 0.2 * nhuong(l))));
  const goal = () => (n > 1 && !practice ? Infinity : practice ? info.thu ?? Math.max(1, Math.ceil(info.goals[0] / 3)) : goalOf(level));
  const dich = (l: number, g = goalOf(l)) => K()?.dich?.(l, soBan) ?? info.goalText(g, l, phut);
  /** Mấy người thật ngồi trước máy. */
  const soThat = () => (practice ? 1 : K()?.chuyen ? soBan : n);
  let promptText = '', dayNhac = 0;
  /** Điện thoại xoay ngang: lời nhắc nằm chung hàng với các nút, nên đặt vào đúng khoảng còn trống giữa hai nhóm nút. */
  const choNhac = () => { promptEl.style.left = promptEl.style.maxWidth = promptEl.style.top = promptEl.style.bottom = ''; if (h > 479 || w < h || info.id === 'tha-dieu') return; const bg = root.querySelector('.bang')?.getBoundingClientRect(); if (bg?.width) { promptEl.style.top = `${bg.bottom + 6}px`; promptEl.style.bottom = 'auto'; return; } let a = 0, b = w; for (const e of $('.hud')!.children) { const r = e.getBoundingClientRect(); if (!r.width) continue; if (r.left + r.width / 2 < w / 2) a = Math.max(a, r.right); else b = Math.min(b, r.left); } if (b - a > 150) { promptEl.style.left = `${(a + b) / 2}px`; promptEl.style.maxWidth = `${Math.min(b - a - 14, w * 0.44)}px`; } };
  // Mảng cấp sẵn, dùng lại liên tục để trình duyệt không phải dọn bộ nhớ giữa ván.
  const floats: Float[] = Array.from({ length: 10 }, () => ({ text: '', x: 0, y: 0, t: 9, life: 1, size: 20, color: '#fff' }));
  const dust: Dust[] = Array.from({ length: 48 }, () => ({ x: 0, y: 0, vx: 0, vy: 0, t: 9, life: 1, r: 1, color: '' }));
  let nf = 0, nd = 0;

  const stage: Stage = {
    get w() { return w; },
    get h() { return h; },
    get fresh() { return practice || !(`${part}/${info.id}` in save.bests); },
    get practice() { return practice; },
    get level() { return level; },
    get goal() { return goal(); },
    get kieu() { return kieu; },
    get nguoi() { return practice || !chung() ? 1 : n; },
    get ten() { return NGUOI[thi?.luot ?? 0].ten; },
    get canh() { return canh; },
    get luot() { return thi?.luot ?? 0; },
    get phut() { return phut; },
    get soBan() { return practice ? Math.min(4, soBan) : soBan; },
    get san() { return !!sv(); },
    ve3(x) { const d = sv(); if (!d) return false; if (x === c && choVe) { choVe = false; d.dong(c); } return true; },
    get khung() { return scene; },
    get nhuong() { return n > 1 || practice ? 0 : nhuong(level); },
    get dayNhac() { return promptText ? dayNhac : 0; },
    prompt(text, strong = false) {
      if (text === promptText) return;
      promptText = text;
      if (text) { promptEl.textContent = text; choNhac(); dayNhac = promptEl.offsetTop + promptEl.offsetHeight; } // khi ẩn thì giữ chữ cũ cho mờ dần
      if (text && practice && !dangDoc() && !daNhac.has(text) && coGiong(text)) { daNhac.add(text); doc(text); } // ván chơi thử thì cô đọc lời nhắc, mỗi câu một lần
      promptEl.classList.toggle('strong', strong);
      promptEl.classList.toggle('show', text !== '');
    },
    stat(i, v) {
      const el = stats[i], s = String(v);
      if (el && el.textContent !== s) el.textContent = s;
      if (i === 0) so0 = Number(v) || 0;
      if (i === 0 && auto && Number(v) >= goal() && !done) { stage.float('Thắng rồi!', w / 2, h * 0.36, '#ffd23f', 44, 1.4); sfx.right(); stage.finish(goal(), undefined, info.cheer ?? 1.1); }
    },
    lives(n) {
      livesEl.innerHTML = Array.from({ length: lives }, (_, i) => `<i class="${i < n ? '' : 'gone'}"></i>`).join('');
      if (lives) livesEl.setAttribute('aria-label', `Còn ${n} mạng`);
    },
    float(text, x, y, color = '#fff', size = 24, life = 1.1) {
      const d = sv(); if (d && Math.abs(x - w / 2) > 0.5) [x, y] = d.choChu(x, y);
      // Chữ trước chưa kịp bay đi mà câu sau rơi đúng chỗ ấy thì câu sau xuống một hàng
      const cu = floats.find((q) => q.text === text && q.t < q.life && Math.abs(q.x - x) < 60 && Math.abs(q.y - y) < 90); if (cu) { cu.t = Math.min(cu.t, 0.12); return; }
      const troi = (q: Float) => q.y - (q.t / q.life) * 34;
      for (let i = 0; i < 4; i++) { const f = floats.find((q) => q.t < q.life * 0.75 && Math.abs(q.x - x) < Math.min(170, (q.text.length * q.size + text.length * size) * 0.26) && Math.abs(troi(q) - y) < (q.size + size) * 0.55); if (!f) break; y = troi(f) + (f.size + size) * 0.62; }
      Object.assign(floats[nf = (nf + 1) % floats.length], { text, x, y, t: 0, life, size, color }); reoTheo(text);
    },
    puff(x, y, n, size, color = '#ecc998') {
      const d = sv(); if (d) { d.bui(x, y, n, color); return; }
      for (let i = 0; i < n; i++) {
        const a = Math.PI + Math.random() * Math.PI, v = size * (2 + Math.random() * 7);
        Object.assign(dust[nd = (nd + 1) % dust.length], { x, y, t: 0, life: 0.35 + Math.random() * 0.4, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, r: size * (0.3 + Math.random() * 0.6), color });
      }
    },
    shake(s) { if (!calm) shake = Math.max(shake, s); },
    finish(value, sub, delay = 0.9, won = value >= goal(), nghi) { if (!done) { done = { value, sub, won, nghi }; wait = delay; } },
    bang(ds, toi) {
      const s = ds.map((d, i) => `<span class="${i === toi && ds.length > 1 ? 'on' : ''}" style="--m:${d.mau}"><small>${d.ten}</small><b>${d.diem}</b></span>`).join('');
      if (s === bangCu) return;
      bangCu = bangEl.innerHTML = s; const moi = bangEl.hidden; bangEl.hidden = false; stageEl.classList.add('co-bang'); if (moi && promptText) choNhac(); // lời nhắc hiện trước bảng điểm thì dời xuống dưới bảng
    },
    tongKet(diem, sub, delay = 1.2, them) { if (!done) { done = { value: 0, sub, won: true, diem, them }; wait = delay; } },
    moBang(ve) {
      menuOpen = true; buong();
      stageEl.classList.add('choosing'); setNut(); over.hidden = false;
      ve(over, () => { menuOpen = false; stageEl.classList.remove('choosing'); setNut(); over.hidden = true; over.innerHTML = ''; });
    },
    layer(lw, lh, paint) {
      const el = document.createElement('canvas');
      el.width = Math.ceil(lw * quality); el.height = Math.ceil(lh * quality);
      const lc = el.getContext('2d')!;
      lc.scale(quality, quality);
      paint(lc); lops.push(el);
      return el;
    },
    tren: ghim,
    raMan: (x, y, cao = 0) => { const d = sv(); if (d) { const q = d.man(d.P(x, y, cao)); return [q[0], q[1]]; } return raManPhang(x, y); },
    man: (x, y) => { const d = sv(); if (!d || game.chamMan) return manPhang(x, y); if (x === chamCu[0] && y === chamCu[1]) return [chamCu[2], chamCu[3]]; const q = d.man(d.P(x, y)); return [q[0], q[1]]; },
  };
  const raManPhang = (x: number, y: number): [number, number] => (game.tam ? [x * phong.z + phong.x, y * phong.z + phong.y] : [x, y]);
  const manPhang = (x: number, y: number): [number, number] => (game.tam && !game.chamMan ? [x * phong.z + phong.x, y * phong.z + phong.y] : [x, y]);

  let game: Game;
  let lops: HTMLCanvasElement[] = []; // tranh vẽ sẵn của ván: sang ván khác hay rời trò thì trả bộ nhớ
  const nhaLop = () => { for (const el of lops) el.width = el.height = 0; lops = []; };

  const resize = () => {
    const r = stageEl.getBoundingClientRect();
    if (!r.width || !r.height) return;
    w = r.width; h = r.height;
    quality = netVe(w, h);
    fg.width = Math.round(w * quality); fg.height = Math.round(h * quality);
    game.layout?.();
    veNen(quality);
    if (!loop.running) render(0);
  };

  /** Vẽ lại tấm nền với độ nét `q`. Phóng to rồi đứng yên thì vẽ lại cho nét, còn lúc đang trượt thì chỉ kéo giãn tấm cũ. */
  function veNen(q: number) { netNen = q; bg.width = Math.round(w * q); bg.height = Math.round(h * q); b.setTransform(q, 0, 0, q, 0, 0); if (!sv()) game.paint(b, w, h); }
  const chinhNen = (dt: number) => {
    const z = phong.z, to = z > 1.001; bg.style.transformOrigin = '0 0'; bg.style.transform = to ? `matrix(${z},0,0,${z},${phong.x},${phong.y})` : ''; yenLau = phong.yen ? yenLau + dt : 0;
    if (yenLau < 0.35 || nacVe()) return; const q = to ? Math.min(quality * z, Math.sqrt(5.5e6 / (w * h))) : quality; if (Math.abs(q / netNen - 1) > 0.12) veNen(q);
  };

  const render = (dt: number) => {
    const d3 = sv(), phang = d3 ? undefined : game.tam, z0 = phong.z; phong.nhip(dt, w, h, phang?.()); if (d3 || game.xoay) xoayTay.nhip(dt); if (d3) { d3.phong = phong.z; datGhim(null); d3.mo(game.san!, w, h, dt, game.tam?.()); choVe = true; }
    c.setTransform(quality, 0, 0, quality, 0, 0);
    c.clearRect(0, 0, w, h);
    if (phang) { chinhNen(dt); const q = quality * phong.z; c.setTransform(q, 0, 0, q, quality * phong.x, quality * phong.y); datGhim(phong.z > 1.001 ? c : null, quality); } else if (z0 !== phong.z) game.phong?.(phong.z);
    game.frame(dt, c); if (choVe) { choVe = false; d3?.dong(c); }
    for (const d of dust) {
      if (d.t >= d.life) continue;
      d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 70 * dt;
      c.globalAlpha = Math.max(0, 0.8 * (1 - d.t / d.life));
      c.fillStyle = d.color;
      c.beginPath(); c.arc(d.x, d.y, d.r * (1 + d.t * 1.6), 0, TAU); c.fill();
    }
    c.setTransform(quality, 0, 0, quality, 0, 0);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    for (const f of floats) {
      if (f.t >= f.life) continue;
      f.t += dt;
      const k = f.t / f.life, pop = Math.min(1, f.t / 0.12);
      c.globalAlpha = Math.max(0, k > 0.7 ? (1 - k) / 0.3 : 1);
      c.font = `400 ${f.size * (0.5 + 0.5 * pop)}px Bungee, "Be Vietnam Pro", sans-serif`;
      let half = c.measureText(f.text).width / 2 + 8, co = 1; if (half * 2 > w) { co = w / (half * 2); half = w / 2; c.font = `400 ${f.size * (0.5 + 0.5 * pop) * co}px Bungee, "Be Vietnam Pro", sans-serif`; } // chữ dài hơn màn hình thì thu nhỏ cho vừa
      const m = phang ? [f.x * phong.z + phong.x, f.y * phong.z + phong.y] : [f.x, f.y], x = Math.min(w - half, Math.max(half, m[0])), y = (phang && phong.z > 1.01 ? Math.min(h - 20, Math.max(84, m[1])) : m[1]) - k * 34;
      c.strokeStyle = INK; c.lineWidth = f.size * 0.26 * co; c.strokeText(f.text, x, y);
      c.fillStyle = f.color; c.fillText(f.text, x, y);
    }
    c.globalAlpha = 1;
  };

  /** Dưới 20 hình mỗi giây thì mỗi khung còn thiếu một khúc thời gian: tính bù khúc đó mà không vẽ, để bé kéo tới đâu nhân vật tới đó.
      Chính phần tính toán mà nặng thì thôi bù, kẻo càng bù càng chậm; nghỉ một lúc lại thử, vì có khi chỉ nặng ở mấy khung đầu. */
  let giaBu = 0;
  const chayBu = (thieu: number) => {
    if (giaBu >= 14) { giaBu *= 0.94; return; }
    for (let con = thieu; con > 0.004 && !done && !menuOpen && giaBu < 14; con -= 0.05) { const t = performance.now(), d = Math.min(con, 0.05); if (game.bu) game.bu(d); else game.frame(d, nhap); if (thi) thi.con -= d; giaBu += (Math.min(60, performance.now() - t) - giaBu) * 0.25; }
  };

  const frame = (dt: number, thieu: number) => {
    if (menuOpen) dt = 0; else if (thieu) chayBu(thieu);
    render(dt);
    if (shake > 0) {
      shake = Math.max(0, shake - dt);
      const a = shake * 34;
      scene.style.transform = shake ? `translate3d(${(Math.random() - 0.5) * a}px,${(Math.random() - 0.5) * a}px,0) scale(1.03)` : '';
    }
    if (thi && !done && !menuOpen && giay) { // mỗi lượt thi có giờ, để bạn khác không phải chờ lâu
      thi.con -= dt; paintLuot();
      if (thi.con <= 0) { stage.float('Hết giờ!', w / 2, h * 0.36, '#ffd23f', 40, 1.2); sfx.home(); stage.finish(so0, undefined, 0.7, true); }
    }
    if (done && !menuOpen && (wait -= dt) <= 0) { const r = done; done = null; showResult(r); }
  };

  const loop = createLoop(frame, () => {
    game.cham?.(); sv()?.cham3();
    if (netVe(w, h) !== quality) resize();
  });

  /** Ô nhỏ góc dưới: ai đang chơi, thi lần lượt thì còn mấy giây. */
  function paintLuot() {
    const s = thi ? `${NGUOI[thi.luot].ten}${giay ? `, còn ${Math.max(0, Math.ceil(thi.con))} giây` : ' đang chơi'}` : folk && soThat() < 2 ? NGUOI[0].ten : '';
    if (luotEl.textContent !== s) luotEl.textContent = s;
    luotEl.hidden = !s; luotEl.classList.toggle('mot', !thi); luotEl.style.setProperty('--m', NGUOI[thi?.luot ?? 0].mau);
  }

  function showResult(r: Ket) {
    loop.stop();
    scene.style.transform = '';
    stage.prompt('');
    if (sv()) san3!.chup(b, w, h); else game.chup?.(b, w, h);
    if (practice) {
      showPractice(over, ten, r.won, { vao: () => { practice = false; level = 0; restart(); }, lai: restart, cach: chiDan, lang: part === 'choi' ? `#/choi/${info.id}/lang` : undefined });
      return;
    }
    const don = K()?.unit ?? info.unit;
    if (thi) { thi.diem.push(r.value); if (++thi.luot < n) { moiChoi(); return; } r.diem = thi.diem; thi = null; paintLuot(); }
    if (r.diem) { bangXep(over, { part, id: info.id, diem: r.diem, don, muc: chung() && info.chungMotMuc ? '' : MUC[level].toLowerCase(), ...r.them }, bg, () => batDau(level), choose); return; }
    const cu = goal(), nhe = nhuong(level);
    if (r.won) thua.delete(khoa(level)); else if (!r.nghi) thua.set(khoa(level), (thua.get(khoa(level)) ?? 0) + 1);
    const moi = goal();
    showEnding(over, {
      noi: r.won ? undefined : moi < cu ? `Ván sau cả xóm nới tay cho bạn: ${dich(level, moi).toLowerCase()}.` : info.nhuongText && nhuong(level) > nhe ? `${info.nhuongText(level, kieu)}.` : undefined,
      part, id: info.id, level, won: r.won, nghi: r.nghi, value: r.value, sub: r.sub, unit: don, lead: K()?.lead ?? info.lead, kieu: info.kieu ? kieu : undefined,
      title: (K()?.titles ?? info.titles)[r.won ? level + 1 : 0], goal: dich(level, cu),
    }, bg, batDau, choose);
  }

  /** Vào ván mới: một người thì chơi luôn, thi lần lượt thì mời người đầu tiên. */
  function batDau(l: number) {
    level = l; practice = false;
    if (chuaDuTen(soThat())) { void hoiNhom(soThat()).then((ok) => { if (root.isConnected) { if (ok) batDau(l); else choose(true); } }); return; }
    if (n > 1 && !chung()) { thi = { luot: 0, diem: [], con: giay }; moiChoi(); } else { thi = null; restart(); }
  }

  const luatLuot = () => `Mỗi bạn một lượt${giay ? `, dài nhất ${giay} giây` : ''}, cùng một mức. Ai được nhiều ${(K()?.stats ?? info.stats)[0]} nhất thì thắng.`;

  const luatNhom = (x: number) => (chungDuoc(x) ? info.luatChung!(x) : luatLuot());

  /** Dừng sân, hiện bảng đưa máy cho người kế tiếp. */
  function moiChoi() {
    restart(); menuOpen = true;
    stageEl.classList.add('choosing'); setNut(); luotEl.hidden = true;
    moiLuot(over, { mon: ten, n, luot: thi!.luot, diem: thi!.diem, don: info.unit, luat: luatLuot() }, restart, choose, info.xuong && thi!.luot ? { nut: info.xuong.nutBan(NGUOI[thi!.luot].ten), mo: () => vaoXuong(thi!.luot, moiChoi) } : undefined);
  }

  /** Mở xưởng làm đồ cho người thứ `luot`, xong thì gọi `sau`. Sân phía sau nghỉ hẳn cho nhẹ máy. */
  function vaoXuong(luot: number, sau: () => void) {
    menuOpen = true; loop.stop(); stage.prompt(''); stageEl.classList.add('choosing'); setNut(); luotEl.hidden = true;
    info.xuong!.mo(over, { luot, ten: NGUOI[luot].ten, canh, chonNoi: !luot }, (c) => { if (!root.isConnected) return; canh = c; canhDaChon.set(info.id, c); sau(); });
  }

  /** Bảng chọn mức, phía sau là sân chơi đứng yên. */
  function choose(yen: unknown = false) {
    level = 0; practice = false; thi = null;
    restart();
    menuOpen = true;
    stageEl.classList.add('choosing'); setNut(); // nút quay về và nút tiếng vẫn bấm được
    const motMinh = n === 1, motNut = chung() && !!info.chungMotMuc;
    levelMenu(over, part, info.id, (l) => (motMinh ? dich(l) : (info.mucNhom ?? ((x) => MUC_NHOM[x]))(l)), batDau, folk ? {
      cach: () => chiDan(), thu: choiThu, motNut, yen: yen === true, xuong: info.xuong && { nut: info.xuong.nut, mo: () => vaoXuong(0, () => choose(true)) },
      nguoi: info.soBan ? undefined : { dang: n, ds: soNguoi, loi: motMinh ? '' : luatNhom(n), doi: (x) => void hoiNhom(x).then((ok) => { if (ok && root.isConnected) { nhom = n = x; choose(true); } }) },
      ten: { chu: tenNhom(soThat()), du: !chuaDuTen(soThat()), sua: () => void hoiTen(0, soThat()).then((ok) => { if (ok && root.isConnected) choose(true); }) },
      phut: info.phut && { ds: info.phut, dang: phut, doi: (x) => { phut = x; phutDaChon.set(info.id, x); choose(true); } },
      canh: info.canh && { ds: info.canh, dang: canh, doi: (x) => { canh = x; canhDaChon.set(info.id, x); choose(true); } },
      soBan: info.soBan && { ...info.soBan, dang: soBan, loi: info.soBan.loi(soBan, kieu), doi: (x) => { soBan = x; banDaChon.set(info.id, x); choose(true); } },
      kieu: info.kieu && { ds: info.kieu, dang: kieu, doi: (x) => { kieu = x; kieuDaChon.set(info.id, x); choose(true); } },
    } : undefined, motMinh ? info.kieu && part === 'choi' ? (l) => !!save.kieu[`${part}/${info.id}/${kieu}/${l}`] : undefined : () => false);
  }

  function choiThu() { level = 0; practice = true; thi = null; restart(); stage.float('Chơi thử', w / 2, h * 0.34, '#b9f07c', 34, 1.4); }

  /** Hướng dẫn có hình động, tải riêng vì chỉ cần khi mở. `ve` là việc làm khi đóng bảng. */
  function chiDan(ve: () => void = choose, nut = 'Chọn mức') {
    if (!menuOpen) { menuOpen = true; loop.start(); }
    stageEl.classList.add('choosing'); setNut();
    save.xem[info.id] = true; persist();
    const mo = daMoi ? '' : loiMoi(part, monOf(part, info.id)!); daMoi = true;
    void import('./chi-dan.ts').then((m) => { if (root.isConnected && menuOpen) m.moChiDan(over, mo, info.kieu && kieu ? `${info.id}/${kieu}` : info.id, K() && part === 'choi' ? `${ten}: ${K()!.ten.toLowerCase()}` : ten, { thu: choiThu, choi: ve, nut, nhom: loiNhom() }); }, () => ve());
  }

  /** Luật cho một người, hai người và nhiều người, hiện trong bảng Cách chơi. */
  function loiNhom(): [string, string][] {
    if (info.loiNhom) return info.loiNhom;
    const ds: [string, string][] = [['1 người', info.luatMot ?? 'Chọn một trong bốn mức. Đạt đích của mức đó là thắng.']], dong = soNguoi.filter((x) => x > 2);
    if (soNguoi.includes(2)) ds.push(['2 người', luatNhom(2)]);
    if (dong.length) ds.push([`${dong.join(' hoặc ')} người`, `${luatNhom(dong[dong.length - 1])} Xong thì lên bục xếp hạng nhất, nhì, ba.`]);
    return ds;
  }

  function tamDung() {
    if (menuOpen || !over.hidden) return;
    loop.stop(); buong();
    game.space?.(false);
    paused = false;
    over.hidden = false;
    over.innerHTML = `
      <div class="panel" role="dialog" aria-label="Tạm dừng">
        <h3>Nghỉ một chút</h3>
        <button class="btn main" data-a>Chơi tiếp</button>
        ${folk ? '<button class="btn" data-b>Cách chơi</button>' : ''}
        <div class="pair"><button class="btn" data-c>${thi ? 'Lại lượt này' : 'Chơi lại'}</button><button class="btn" data-d>Đổi mức</button></div>
        <button class="btn" data-e>Âm lượng</button>
      </div>`;
    const bam = (s: string, f: (b: HTMLButtonElement) => void) => { const el = over.querySelector<HTMLButtonElement>(s); if (el) el.onclick = () => { unlockAudio(); sfx.tap(); f(el); }; };
    const tiep = () => { menuOpen = false; stageEl.classList.remove('choosing'); setNut(); over.hidden = true; over.innerHTML = ''; loop.start(); };
    bam('[data-a]', tiep); bam('[data-b]', () => chiDan(tiep, 'Chơi tiếp')); bam('[data-c]', restart); bam('[data-d]', () => choose());
    bam('[data-e]', () => moAmLuong());
  }

  function restart() {
    thoiDoc(); daNhac.clear(); done = null; ngon.clear(); shake = 0; menuOpen = false;
    over.hidden = true; over.innerHTML = '';
    stageEl.classList.remove('choosing'); setNut();
    if (info.kieu) { const st = K()?.stats ?? info.stats, o1 = $('[data-t1]'); $('[data-t0]')!.textContent = st[0]; if (o1) { o1.textContent = st[1] ?? ''; o1.parentElement!.hidden = !st[1]; } livesEl.classList.toggle('khong', !!K()?.khongMang); }
    goalEl.textContent = auto && Number.isFinite(goal()) ? `/${goal()}` : '';
    so0 = 0; bangCu = bangEl.innerHTML = ''; bangEl.hidden = true; stageEl.classList.remove('co-bang');
    if (thi) thi.con = giay;
    coMat(soThat());
    paintLuot();
    for (const f of floats) f.t = 9;
    stats.forEach((s) => { if (s) s.textContent = '0'; });
    stage.lives(lives);
    stage.prompt('');
    nhaLop();
    game = make(stage);
    if (game.san) taiSan(); else MAY.a = 0; nhapPhong();
    resize();
    loop.start();
  }

  /** Coi như mọi ngón đã nhấc, khi ván bị ngắt giữa chừng. */
  function buong() { xoayTay.buong(); for (const [ma, so] of [...ngon]) { ngon.delete(ma); game.up?.(0, 0, false, so); } }
  const at = (e: PointerEvent) => { const r = stageEl.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, d = sv(); if (d) { if (game.chamMan) return [x, y] as const; const q = d.cham(x, y); chamCu = [q[0], q[1], x, y]; return q; } return game.tam && !game.chamMan ? [(x - phong.x) / phong.z, (y - phong.y) / phong.z] as const : [x, y] as const; };
  const lan = (e: WheelEvent) => { if (!over.hidden || phong.el.hidden) return; e.preventDefault(); phong.lan(e.deltaMode ? e.deltaY * 30 : e.deltaY); };
  /** Ngón đặt ở nửa trên sân 3D: rê thì xoay máy, còn chạm rồi nhấc ngay thì vẫn là một lần chạm của trò. */
  const chamTren = new Map<number, [number, number, number]>();
  const down = (e: PointerEvent) => {
    unlockAudio();
    if (paused) { paused = false; stage.prompt(''); loop.start(); return; }
    if (!over.hidden || (e.target as Element).closest('.round')) return;
    if (xoayDuoc()) { // chuột phải, ngón rê ở nửa trên màn hình, hay ngón thứ hai là để xoay máy quay
      const r = stageEl.getBoundingClientRect(), tren = game.chamMan && stage.nguoi < 2 && e.clientY - r.top < h * 0.46;
      if (e.button === 2 || tren || (ngon.size && !game.nhieuNgon && !game.nhieuTay && e.pointerType !== 'mouse')) { if (tren && e.button !== 2 && !ngon.size) chamTren.set(e.pointerId, [e.clientX, e.clientY, e.timeStamp]); xoayTay.xuong(e.pointerId, e.clientX, e.clientY); try { stageEl.setPointerCapture(e.pointerId); } catch { /* ngón đã nhấc */ } return; }
    }
    // Trên màn không còn ngón nào mà app vẫn tưởng còn: lần nhấc tay trước bị trình duyệt nuốt mất. Nhả ngón cũ ra, không thì cần đi bị kẹt luôn. Hai ngón đặt xuống cùng lúc thì không tính
    if (ngon.size && (e.pointerType === 'mouse' || !coCham ? e.isPrimary : !soCham && e.timeStamp - lucCham > 50)) buong();
    lucCham = e.timeStamp;
    if (game.nhieuTay) { game.down?.(...at(e), 1); return; }
    if (ngon.size && !game.nhieuNgon) return;
    let so = 1; for (const cu = [...ngon.values()]; cu.includes(so);) so++;
    ngon.set(e.pointerId, so);
    try { stageEl.setPointerCapture(e.pointerId); } catch { /* con trỏ đã nhả */ }
    if (game.down?.(...at(e), so) === false && xoayDuoc()) { ngon.delete(e.pointerId); xoayTay.xuong(e.pointerId, e.clientX, e.clientY); }
  };
  const move = (e: PointerEvent) => { if (xoayTay.di(e.pointerId, e.clientX, e.clientY)) return; const so = ngon.get(e.pointerId); if (so) game.move?.(...at(e), so); };
  const up = (e: PointerEvent) => {
    unlockAudio(); // iPhone đời cũ chỉ mở tiếng khi nhấc tay
    if (xoayTay.len(e.pointerId)) { const c = chamTren.get(e.pointerId); chamTren.delete(e.pointerId); if (c && e.type === 'pointerup' && e.timeStamp - c[2] < 320 && Math.hypot(e.clientX - c[0], e.clientY - c[1]) < 9 && !ngon.size && !paused && over.hidden) { game.down?.(...at(e), 1); if (!game.nhieuTay) game.up?.(...at(e), true, 1); } return; }
    const so = ngon.get(e.pointerId); if (!so) return;
    ngon.delete(e.pointerId);
    game.up?.(...at(e), e.type === 'pointerup', so);
  };
  /** Đếm số ngón thật đang đặt trên màn. Nhấc hết tay rồi mà app chưa nhận được lần nhấc nào thì tự nhả, chờ một nhịp vì lần nhấc có thể tới sau. */
  const dem = (e: TouchEvent) => { soCham = e.touches.length; if (!soCham && ngon.size) setTimeout(() => { if (!soCham) buong(); }, 80); };
  const giuPhim = new Set<string>();
  const key = (e: KeyboardEvent) => {
    const huong = PHIM[e.code], co = e.key === '+' || e.key === '=' ? 1 : e.key === '-' || e.key === '_' ? -1 : 0;
    if (co && over.hidden && !phong.el.hidden) { if (e.type === 'keydown') phong.nac(e.repeat ? co * 0.25 : co); return; }
    if (huong && game.phim) { // buông phím thì luôn nhận, bấm thì chỉ nhận khi đang chơi
      if (e.type === 'keyup') giuPhim.delete(e.code); else if (over.hidden) { giuPhim.add(e.code); e.preventDefault(); unlockAudio(); }
      const v = [...giuPhim].reduce((s, k) => [s[0] + PHIM[k][0], s[1] + PHIM[k][1]], [0, 0]); game.phim(Math.sign(v[0]), Math.sign(v[1])); return;
    }
    if ((e.code === 'KeyQ' || e.code === 'KeyE') && xoayDuoc() && !e.ctrlKey && !e.altKey && !e.metaKey) { xoayTay.datPhim(e.type === 'keydown' && over.hidden ? (e.code === 'KeyQ' ? 1 : -1) : 0); return; }
    if ((e.key === 'Shift' || e.key === 'Control' || (e.key.toLowerCase() === 'e' && !e.ctrlKey && !e.altKey && !e.metaKey)) && game.phu && over.hidden) { if (!e.repeat) { e.preventDefault(); unlockAudio(); game.phu(e.key === 'Shift' ? 'nhanh' : e.key === 'Control' ? 'cui' : 'them', e.type === 'keydown'); } return; }
    if (e.code === 'KeyV' && game.doiNhin && e.type === 'keydown' && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && over.hidden) { unlockAudio(); game.doiNhin(); return; }
    if (e.code !== 'Space' || e.repeat || !over.hidden || (e.target as Element).closest?.('button, a')) return;
    e.preventDefault();
    if (e.type === 'keydown') unlockAudio();
    game.space?.(e.type === 'keydown');
  };
  const block = (e: Event) => e.preventDefault();
  const visibility = () => {
    if (!document.hidden || !loop.running) return;
    loop.stop(); buong();
    game.space?.(false);
    paused = true;
    if (!menuOpen) stage.prompt('Chạm để chơi tiếp', true); else { paused = false; loop.start(); }
  };

  stageEl.addEventListener('pointerdown', down);
  stageEl.addEventListener('pointermove', move);
  stageEl.addEventListener('pointerup', up);
  stageEl.addEventListener('pointercancel', up);
  stageEl.addEventListener('wheel', lan, { passive: false });
  stageEl.addEventListener('contextmenu', block);
  scene.addEventListener('touchstart', block, { passive: false }); // chặn kính lúp khi giữ lâu trên iPhone
  for (const k of ['touchstart', 'touchend', 'touchcancel'] as const) document.addEventListener(k, dem, { passive: true, capture: true });
  addEventListener('keydown', key);
  addEventListener('keyup', key);
  document.addEventListener('visibilitychange', visibility);
  /** Một nút hai việc: đang chọn mức thì mở bảng Âm lượng, đang chơi thì tạm dừng. */
  function setNut() {
    nutEl.innerHTML = menuOpen ? soundIcon(!!save.tat.tong) : pauseIcon;
    nutEl.setAttribute('aria-label', menuOpen ? 'Âm lượng' : 'Tạm dừng');
    clearTimeout(hen); hen = window.setTimeout(() => khiMon(part, info.id, !menuOpen, info.nen?.(canh)), 90); // vào ván và mở bảng nghe khác nhau
  }
  nutEl.onclick = () => { unlockAudio(); if (menuOpen) moAmLuong(setNut); else tamDung(); };

  const box = stageEl.getBoundingClientRect();
  w = box.width; h = box.height;
  void vaoTro(info.id);
  choose();
  const moi = folk && !save.xem[info.id] && !save.tries[`${part}/${info.id}`];
  if (info.xuong) { daMoi = true; const sau = () => { choose(true); if (moi) chiDan(); }; if (thang === info.id) sau(); else vaoXuong(0, sau); thang = ''; } // làm đồ xong mới học cách chơi
  else if (moi) chiDan(); // lần đầu thì chỉ cách chơi trước
  else { daMoi = true; doc(loiMoi(part, monOf(part, info.id)!), { tre: 0.3 }); }
  const ro = new ResizeObserver(() => { const r = stageEl.getBoundingClientRect(); if (r.width !== w || r.height !== h) resize(); });
  ro.observe(stageEl);

  return () => {
    loop.stop(); clearTimeout(hen); nhaLop(); roiTro(); san3?.stop(); san3 = null; MAY.a = 0;
    ro.disconnect();
    for (const k of ['touchstart', 'touchend', 'touchcancel'] as const) document.removeEventListener(k, dem, { capture: true });
    removeEventListener('keydown', key);
    removeEventListener('keyup', key);
    document.removeEventListener('visibilitychange', visibility);
  };
}
