// Âm thanh của cả app: tiếng động cắt từ bản thu thật, nhạc nền tự soạn, tiếng nền ngoài trời.
// Tệp chưa tải kịp hay mất mạng thì dùng tiếng tổng hợp ở cuối tệp, nên trò không bao giờ im bặt.
import { BAN, DAU, NEN, NHAC, TIENG, type Bo } from './am/bang.ts';
import { AM_GOC, persist, save, type Thanh } from './store.ts';

/** Nhạc riêng của chuyện sử khai thêm bằng `themNhac`, tên nào cũng bắt đầu bằng su-. */
export type TenNhac = keyof typeof NHAC | `su-${string}`;
export type TenNen = keyof typeof NEN;
type CuaBo<B> = B extends Bo ? keyof (typeof TIENG)[B] : never;
export type Ten = CuaBo<Bo>;
/** `to` độ to, `cao` lệch mấy nửa cung, `ben` trái phải từ -1 đến 1, `tre` chờ mấy giây, `dai` cắt ngắn, `ban` chọn đúng bản thu. */
export interface Kieu { to?: number; cao?: number; ben?: number; tre?: number; dai?: number; ban?: number }

let ctx: AudioContext | null = null;
/** Bộ phát tạo sẵn lúc mở trang, dùng để giải mã trước. Được phép kêu rồi thì nó thành `ctx`. */
let cho: AudioContext | null = null;
/** Tiếng động vào `out`, giọng đọc vào `loi`. Nhạc và tiếng nền qua `duong` (nhún xuống khi có lời đọc) rồi `nenNhac`. Tất cả ra `tong`. */
let tong: GainNode, out: GainNode, loi: GainNode, nenNhac: GainNode, duong: Record<'nhac' | 'nen', GainNode>;
let noise: AudioBuffer;

const choMo: (() => void)[] = [];
/** Làm ngay nếu đã mở được tiếng, chưa thì chờ tới lúc trình duyệt cho phát hoặc bé chạm màn hình lần đầu. */
export function khiMoTieng(f: () => void) { if (ctx) f(); else choMo.push(f); }
/** Nhiều trình duyệt chỉ cho phát tiếng sau khi người dùng chạm màn hình, nên cú chạm nào cũng gọi hàm này. */
export function unlockAudio() {
  if (!ctx) {
    try { ctx = cho ?? new AudioContext(); } catch { return; }
    const ghim = ctx.createDynamicsCompressor(); // nhiều tiếng chồng nhau cũng không vỡ
    ghim.threshold.value = -9; ghim.ratio.value = 10; ghim.knee.value = 6; ghim.attack.value = 0.002; ghim.release.value = 0.14;
    const nhanh = (v: number, ra: AudioNode) => { const g = ctx!.createGain(); g.gain.value = v; g.connect(ra); return g; };
    tong = nhanh(doTo('tong'), ctx.destination); ghim.connect(nhanh(0.7, tong)); // bộ nén của trình duyệt tự cộng thêm chừng 5 dB, không hạ xuống thì loa rè
    out = nhanh(0.85 * doTo('dong'), ghim); loi = nhanh(doTo('giong'), ghim); nenNhac = nhanh(doTo('nhac'), ghim); duong = { nhac: nhanh(1, nenNhac), nen: nhanh(1, nenNhac) };
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    for (const b of can_) void giai(b);
    void can('chung'); chinh(); for (const f of choMo.splice(0)) f();
  }
  if (ctx.state !== 'running' && !document.hidden) void ctx.resume().catch(() => {});
}

for (const k of ['pointerup', 'touchend', 'click', 'keydown'] as const) addEventListener(k, unlockAudio, true); // chạm đâu cũng mở được tiếng
/** Vừa mở trang là thử phát luôn, không chờ ai bấm. Trả về false khi trình duyệt bắt phải chạm trước; lỡ trả lời muộn thì tiếng vẫn tự lên. */
export function tuMoTieng(): Promise<boolean> {
  if (save.tat.tong) return Promise.resolve(true); // người chơi đã tự tắt tiếng thì thôi
  try { cho = new AudioContext(); } catch { return Promise.resolve(true); }
  const c = cho;
  return new Promise((xong) => {
    const xem = () => { if (c.state !== 'running') return; unlockAudio(); if (document.hidden) void c.suspend(); xong(true); };
    c.addEventListener('statechange', xem); void c.resume().catch(() => {}); xem(); setTimeout(() => xong(false), 300);
  });
}
/** Có nên tải tiếng trước khi được phép phát không: máy đang tiết kiệm dữ liệu hay đang tắt tiếng thì không. */
export const taiSan = () => !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData && !save.tat.tong;
document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) void ctx.suspend(); else void ctx.resume().catch(() => {}); });

/* ---- Âm lượng ---- */
/** Độ to thật của một thanh. Tai nghe theo bậc nhân nên lấy bình phương thì kéo mới đều tay; ở mức gốc là 1. */
const doTo = (k: Thanh) => (save.tat[k] ? 0 : (save.am[k] / AM_GOC[k]) ** 2);
/** Giọng đọc nghe được cỡ nào, 0 là đang tắt. */
export const toGiong = () => doTo('tong') * doTo('giong');
/** Đặt một thanh từ 0 đến 100; 0 là tắt, khi đó `nho` là mức sẽ dùng lúc bật lại. Tăng một loại tiếng thì bật luôn tiếng cả app. */
export function datAm(k: Thanh, v: number, nho = v) {
  if (nho > 0) save.am[k] = nho;
  save.tat[k] = v <= 0; if (v > 0) save.tat.tong = false;
  persist(); unlockAudio();
  if (ctx) for (const [g, to] of [[tong, doTo('tong')], [out, 0.85 * doTo('dong')], [loi, doTo('giong')], [nenNhac, doTo('nhac')]] as const) g.gain.setTargetAtTime(to, ctx.currentTime, 0.03);
  chinh();
}
/** Bấm nghe đọc trong lúc đang tắt tiếng thì bật lên, không thì bé bấm mà chẳng nghe gì. */
export function batGiong() { if (!toGiong()) datAm('giong', save.am.giong); }
const imDong = () => save.tat.tong || save.tat.dong;

/* ---- Tiếng động ---- */
const tep = (loai: string, ten: string) => fetch(ten in nhacThem ? `./am/su/${ten}.mp3?v=${nhacThem[ten].ban}` : `./am/${loai}/${ten}.mp3?v=${BAN}`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); });
const kho = new Map<Bo, { dem: AudioBuffer; lech: number }>(), tho = new Map<Bo, Promise<ArrayBuffer>>(), dangGiai = new Map<Bo, Promise<boolean>>(), can_ = new Set<Bo>();
const oBo = new Map<string, Bo>(); for (const b in TIENG) for (const t in TIENG[b as Bo]) oBo.set(t, b as Bo);

/** Tải sẵn và giải mã sẵn các bộ tiếng sắp dùng. */
export async function can(...bo: Bo[]) {
  for (const b of bo) { can_.add(b); if (!tho.has(b) && !kho.has(b)) { const p = tep('tieng', b); tho.set(b, p); p.catch(() => tho.delete(b)); } }
  return (await Promise.all(bo.map(giai))).every(Boolean);
}
function giai(b: Bo): Promise<boolean> {
  if (kho.has(b)) return Promise.resolve(true);
  const c = ctx ?? cho, p = tho.get(b); if (!c || !p) return Promise.resolve(false);
  let x = dangGiai.get(b);
  if (!x) {
    x = p.then((a) => c.decodeAudioData(a)).then((dem) => {
      // Mỗi trình duyệt chèn một khoảng lặng khác nhau ở đầu mp3: đo chỗ tiếng đầu tiên cất lên để bù
      const d = dem.getChannelData(0), n = Math.min(d.length, dem.sampleRate), dinh = d.subarray(0, n).reduce((m, v) => Math.max(m, Math.abs(v)), 0) * 0.25;
      const i = d.findIndex((v) => Math.abs(v) > dinh), lech = i / dem.sampleRate - DAU[b];
      kho.set(b, { dem, lech: Math.abs(lech) < 0.09 ? lech : 0 }); tho.delete(b); return true;
    }).catch(() => { tho.delete(b); return false; }).finally(() => dangGiai.delete(b));
    dangGiai.set(b, x);
  }
  return x;
}

const vua = new Map<string, { luc: number; ban: number }>();
let so = 0;
/** Phát một tiếng thật. Trả về false khi bộ tiếng chưa tải xong, để nơi gọi dùng tiếng thay thế. */
export function phat(ten: Ten, k: Kieu = {}): boolean {
  if (!ctx || imDong()) return true;
  const b = oBo.get(ten)!, bo = kho.get(b); if (!bo) { void can(b); return false; }
  const cac = (TIENG[b] as Record<string, readonly (readonly number[])[]>)[ten], cu = vua.get(ten), luc = ctx.currentTime + (k.tre ?? 0);
  if ((cu && Math.abs(luc - cu.luc) < 0.03) || so > 26) return true; // trùng nhau trong chớp mắt thì tai không phân biệt được
  const i = k.ban !== undefined ? k.ban % cac.length : cac.length < 2 ? 0 : (cu ? cu.ban + 1 + Math.floor(Math.random() * (cac.length - 1)) : Math.floor(Math.random() * cac.length)) % cac.length;
  vua.set(ten, { luc, ban: i });
  const [tu, dai] = cac[i], s = ctx.createBufferSource(), g = ctx.createGain(), v = k.to ?? 1, toc = 2 ** ((k.cao ?? 0) / 12), d = Math.min(dai + 0.02, k.dai ?? 99);
  s.buffer = bo.dem; s.playbackRate.value = toc; g.gain.value = v;
  if (k.dai !== undefined && k.dai < dai) { g.gain.setValueAtTime(v, luc + (d / toc) * 0.7); g.gain.linearRampToValueAtTime(0, luc + d / toc); }
  let cuoi: AudioNode = g; if (k.ben && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, k.ben)); g.connect(p); cuoi = p; }
  s.connect(g); cuoi.connect(out); so++; s.onended = () => { so--; cuoi.disconnect(); };
  s.start(luc, Math.max(0, tu + bo.lech - 0.004), d);
  return true;
}
/** Chờ tải xong rồi mới phát, cho tiếng minh họa không cần đúng từng chớp mắt. `con` trả false là thôi. */
export async function phatSau(ten: Ten, k: Kieu = {}, con: () => boolean = () => true) { if (await can(oBo.get(ten)!) && con()) phat(ten, k); }

/** Tiếng rời, mỗi tiếng một tệp, xem am/vat.ts. */
const roi = new Map<string, Promise<AudioBuffer>>();
export function taiTep(url: string): Promise<AudioBuffer> | null {
  const c = ctx ?? cho; if (!c) return null;
  let p = roi.get(url); if (!p) { p = fetch(url).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then((a) => c.decodeAudioData(a)); roi.set(url, p); p.catch(() => roi.delete(url)); }
  return p;
}
/** Phát một tệp rời, trả về hàm tắt. Tải lâu quá một giây rưỡi thì bỏ, vì kêu trễ là sai chuyện. */
export function phatTep(url: string, k: Kieu = {}): () => void {
  let s: AudioBufferSourceNode | null = null, g: GainNode | null = null, thoi = false;
  const tat = () => { if (thoi) return; thoi = true; if (ctx && s && g) { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, 0.03); s.stop(ctx.currentTime + 0.2); } };
  if (!ctx || imDong()) return tat;
  const c = ctx, luc = c.currentTime + (k.tre ?? 0);
  taiTep(url)?.then((dem) => {
    if (thoi || imDong() || c.currentTime > luc + 1.5) return;
    const t = Math.max(luc, c.currentTime), v = k.to ?? 1, d = Math.min(dem.duration, k.dai ?? 99); s = c.createBufferSource(); g = c.createGain(); s.buffer = dem; s.playbackRate.value = 2 ** ((k.cao ?? 0) / 12);
    g.gain.setValueAtTime(v, t); if (d < dem.duration) { g.gain.setValueAtTime(v, t + d * 0.75); g.gain.linearRampToValueAtTime(0, t + d); }
    let cuoi: AudioNode = g; if (k.ben && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, k.ben)); g.connect(p); cuoi = p; }
    s.connect(g); cuoi.connect(out); s.onended = () => { thoi = true; cuoi.disconnect(); }; s.start(t, 0, d);
  }).catch(() => { /* mất mạng thì thôi */ });
  return tat;
}
/** Cửa nối cho tiếng tự trộn nhiều lớp như sáo diều: `nhac` theo thanh Nhạc và nhún xuống khi có lời đọc, `dong` theo thanh Tiếng động. */
export const noiAm = () => (ctx ? { c: ctx, nhac: duong.nhac, dong: out } : null);
/** Tiếng động đang tắt: bài nào phải nghe mới trả lời được thì hiện chữ thay. */
export const dangIm = () => !ctx || !!imDong();

/** Tiếng ngân liên tục như con quay rền: `chinh` đổi độ to và cao độ, `tat` khi xong. */
export function ngan(ten: Ten) {
  let s: AudioBufferSourceNode | null = null, g: GainNode | null = null, xong = false;
  const b = oBo.get(ten)!; void can(b);
  return {
    chinh(to: number, cao = 0) {
      const bo = kho.get(b); if (!ctx || !bo || xong) return;
      if (!s) {
        const [tu, dai] = (TIENG[b] as Record<string, readonly (readonly number[])[]>)[ten][0];
        s = ctx.createBufferSource(); g = ctx.createGain(); s.buffer = bo.dem; s.loop = true; s.loopStart = tu + bo.lech + dai * 0.25; s.loopEnd = tu + bo.lech + dai * 0.7;
        g.gain.value = 0; s.connect(g).connect(out); s.start(0, s.loopStart); const cu = s; s.onended = () => { if (s === cu) s = null; };
      }
      const t = ctx.currentTime; g!.gain.cancelScheduledValues(t); g!.gain.setTargetAtTime(to, t, 0.06); g!.gain.setTargetAtTime(0, t + 0.3, 0.08); s.stop(t + 1.5); // sân dừng thì tiếng cũng tắt
      s.playbackRate.setTargetAtTime(2 ** (cao / 12), ctx.currentTime, 0.08);
    },
    tat() { if (xong) return; xong = true; if (ctx && s && g) { g.gain.setTargetAtTime(0, ctx.currentTime, 0.08); s.stop(ctx.currentTime + 0.5); } },
  };
}

/** Tiếng chân chạy đều theo bước. Gọi mỗi khung hình, `di` là đang chạy hay đứng. */
export function chanChay(nhip = 0.26, to = 0.34, gach = false) {
  let t = 0;
  return (dt: number, di: boolean) => { if (!di) { t = nhip * 0.7; return; } if ((t += dt) >= nhip) { t = 0; phat(gach ? 'buocgach' : 'buoc', { to: to * (0.8 + Math.random() * 0.4), cao: Math.random() * 3 - 1.5 }); } };
}

const NOT = { tranh: [55, 59, 62, 66, 69, 73, 76, 79], trung: [65, 69, 72, 77, 81], sao: [60, 64, 69, 72, 76, 81], chuong: [67, 72, 77, 84], ken: [48, 53, 57, 62] };
/** Một nốt nhạc của đàn tranh, đàn t'rưng, sáo, chuông hay kèn. `midi` 60 là nốt đô giữa. */
export function not(dan: keyof typeof NOT, midi: number, k: Kieu = {}) {
  const gan = NOT[dan].reduce((a, b) => (Math.abs(b - midi) < Math.abs(a - midi) ? b : a));
  if (phat(`${dan}${gan}` as Ten, { ...k, cao: midi - gan })) return;
  const f = 440 * 2 ** ((midi - 69) / 12), d = k.dai ?? 0.4, v = 0.1 * (k.to ?? 1); tone(f, d, v, 'sine', k.tre); tone(f * 2, d * 0.8, v * 0.25, 'sine', k.tre);
}

/* ---- Nhạc nền và tiếng nền ---- */
const nhacThem: Record<string, { dai: number; ban: string }> = {};
/** Khai thêm nhạc nằm trong public/am/su: tên bản và độ dài đúng một vòng. Đổi tệp nhạc thì đổi `ban` để máy người chơi tải bản mới. */
export function themNhac(bang: Readonly<Record<string, number>>, ban = BAN) { for (const t in bang) nhacThem[t] = { dai: bang[t], ban }; }
interface Vong { ten: string; g: GainNode; s?: AudioBufferSourceNode }
const lop: Record<'nhac' | 'nen', Vong | null> = { nhac: null, nen: null };
let muon: { nhac: TenNhac | null; nen: TenNen | null; toNhac: number; toNen: number } = { nhac: null, nen: null, toNhac: 0, toNen: 0 };
const daGiai: Record<'nhac' | 'nen', Map<string, Promise<AudioBuffer>>> = { nhac: new Map(), nen: new Map() };
const GIU = { nhac: ((navigator as { deviceMemory?: number }).deviceMemory ?? 4) < 3 ? 1 : 2, nen: 2 }; // số bản giữ trong máy, mỗi bản nhạc chừng 17 MB

function banLap(loai: 'nhac' | 'nen', ten: string) {
  const m = daGiai[loai]; let p = m.get(ten);
  if (p) m.delete(ten); else { p = tep(loai, ten).then((a) => (ctx ?? cho)!.decodeAudioData(a)); p.catch(() => m.delete(ten)); }
  m.set(ten, p); for (const cu of [...m.keys()].slice(0, Math.max(0, m.size - GIU[loai]))) m.delete(cu);
  return p;
}

/** Đặt không khí cho trang đang mở: bản nhạc nào, tiếng nền nào, to bao nhiêu. Đang phát đúng bản đó thì chỉ chỉnh độ to. */
export function khongKhi(nhac: TenNhac | null, nen: TenNen | null = null, toNhac = 0.3, toNen = 0.4) { muon = { nhac, nen, toNhac, toNen }; chinh(); }

let thuNhac = false;
/** Trong ván phải nghe nhịp thì không có nhạc; đang chỉnh âm lượng thì phát tạm một bản để nghe thử. */
export function ngheNhac(on: boolean) { if (thuNhac !== on) { thuNhac = on; chinh(); } }

function chinh() {
  if (!ctx) { // chưa được phép kêu thì tải và giải mã sẵn, chạm một cái là có nhạc ngay
    if (cho && taiSan() && !save.tat.nhac) for (const loai of ['nhac', 'nen'] as const) { const ten = muon[loai]; if (ten) void banLap(loai, ten).catch(() => { /* lúc phát sẽ thử lại */ }); }
    return;
  }
  const c = ctx;
  for (const loai of ['nhac', 'nen'] as const) {
    const ten = save.tat.tong || save.tat.nhac ? null : muon[loai] ?? (thuNhac && loai === 'nhac' ? 'xom-nho' : null), to = loai === 'nhac' ? muon.toNhac : muon.toNen, cu = lop[loai];
    if (cu && cu.ten === ten) { cu.g.gain.cancelScheduledValues(c.currentTime); cu.g.gain.setTargetAtTime(to, c.currentTime, 0.5); continue; }
    if (cu) { cu.g.gain.cancelScheduledValues(c.currentTime); cu.g.gain.setTargetAtTime(0, c.currentTime, 0.4); cu.s?.stop(c.currentTime + 2); lop[loai] = null; }
    if (!ten) continue;
    const v: Vong = { ten, g: c.createGain() }; lop[loai] = v; v.g.gain.value = 0; v.g.connect(duong[loai]);
    banLap(loai, ten).then((dem) => {
      if (lop[loai] !== v) return;
      const s = v.s = c.createBufferSource(), L = loai === 'nhac' ? nhacThem[ten]?.dai ?? NHAC[ten as keyof typeof NHAC] : NEN[ten as TenNen]; // tệp dài hơn một vòng nửa giây ở mỗi đầu, nên nối vòng không nghe mối
      s.buffer = dem; s.loop = true; s.loopStart = 0.3; s.loopEnd = 0.3 + L; s.connect(v.g); s.onended = () => v.g.disconnect(); s.start(0, loai === 'nhac' ? 0.5 : 0.5 + Math.random() * (L - 1));
      v.g.gain.setTargetAtTime(loai === 'nhac' ? muon.toNhac : muon.toNen, c.currentTime, loai === 'nhac' ? 0.15 : 0.6);
    }).catch(() => { if (lop[loai] === v) lop[loai] = null; }); // mất mạng thì thôi nhạc, trò vẫn chạy
  }
}

let doc = false, het = 0;
const nhun = (nhac: number, nen: number) => { if (ctx) { duong.nhac.gain.setTargetAtTime(nhac, ctx.currentTime, 0.18); duong.nen.gain.setTargetAtTime(nen, ctx.currentTime, 0.18); } };
/** Đang có giọng đọc thì nhạc nhỏ lại cho bé nghe rõ lời. */
export function nhuongLoi(on: boolean) { doc = on; const n = on || loiDang; nhun(n ? 0.32 : 1, n ? 0.45 : 1); }
/** Nhạc nhún xuống một lúc để tiếng khen, tiếng trống hiệu nổi lên. */
export function nhunMotLuc(giay: number) { if (doc || loiDang || !ctx) return; nhun(0.3, 0.6); clearTimeout(het); het = window.setTimeout(() => { if (!doc && !loiDang) nhun(1, 1); }, giay * 1000); }

/* ---- Giọng đọc thu sẵn ---- */
const loiTep = new Map<string, Promise<ArrayBuffer>>();
let loiDang: (() => void) | null = null, loiHen = 0;
function layLoi(url: string) {
  let p = loiTep.get(url); if (p) loiTep.delete(url); else { p = fetch(url).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }); p.catch(() => loiTep.delete(url)); }
  loiTep.set(url, p); for (const cu of [...loiTep.keys()].slice(0, Math.max(0, loiTep.size - 24))) loiTep.delete(cu); return p;
}
/** Tải sẵn một câu sắp đọc, chưa giải mã. */
export function taiTruoc(url: string) { void layLoi(url).catch(() => { /* tới lúc đọc sẽ thử lại */ }); }
/** Phát một câu đã thu, nhạc tự nhỏ xuống. Mỗi lúc chỉ một giọng: câu mới thì câu cũ dừng. Đọc hết hay không có tệp thì gọi `xong`; bị dừng giữa chừng thì không gọi. */
const ngheLoi = new Set<(song: Float32Array, giay: number) => void>();
/** Báo mỗi khi một câu thu sẵn bắt đầu vang lên, kèm độ to nhỏ từng phần bốn mươi giây để miệng nhân vật khớp với tiếng. */
export const khiLoi = (f: (song: Float32Array, giay: number) => void) => { ngheLoi.add(f); return () => { ngheLoi.delete(f); }; };
function song(b: AudioBuffer) { const d = b.getChannelData(0), k = Math.max(1, Math.floor(b.sampleRate / 40)), o = new Float32Array(Math.ceil(d.length / k)); let to = 0.001; for (let i = 0; i < o.length; i++) { let s = 0; const a = i * k, z = Math.min(d.length, a + k); for (let j = a; j < z; j += 4) s += d[j] * d[j]; o[i] = Math.sqrt((s * 4) / k); to = Math.max(to, o[i]); } for (let i = 0; i < o.length; i++) o[i] = Math.min(1, (o[i] / to) * 1.6); return o; }
export function phatLoi(url: string, xong?: (ok: boolean) => void): () => void {
  loiDang?.(); clearTimeout(loiHen); let s: AudioBufferSourceNode | null = null, g: GainNode | null = null, het_ = false;
  const nghi = () => { if (loiDang !== dung) return; loiDang = null; loiHen = window.setTimeout(() => { if (!loiDang && !doc) nhun(1, 1); }, 420); };
  const dung = () => { if (het_) return; het_ = true; if (ctx && s && g) { g.gain.setTargetAtTime(0, ctx.currentTime, 0.02); s.stop(ctx.currentTime + 0.12); } nghi(); };
  const ket = (ok: boolean) => { if (het_) return; het_ = true; nghi(); xong?.(ok); };
  loiDang = dung; if (!ctx) { setTimeout(() => ket(false)); return dung; }
  const c = ctx; layLoi(url).then((a) => c.decodeAudioData(a.slice(0))).then((dem) => { if (het_) return; s = c.createBufferSource(); g = c.createGain(); s.buffer = dem; s.connect(g).connect(loi); s.onended = () => { g?.disconnect(); ket(true); }; s.start(); nhun(0.32, 0.45); if (ngheLoi.size) { const q = song(dem); for (const f of ngheLoi) f(q, dem.duration); } }).catch(() => ket(false));
  return dung;
}
/** Giải mã một mẩu tiếng đã nằm sẵn trong máy. */
export const giaiMa = (a: ArrayBuffer) => (ctx ?? cho)?.decodeAudioData(a) ?? null;
/** Nhân vật trong trò nói: đi chung đường với giọng đọc nên kéo thanh Giọng đọc là to nhỏ theo; nhạc chỉ nhún nhẹ, trò vẫn chạy. Trả về hàm dừng. */
export function phatNoi(dem: AudioBuffer, k: Kieu = {}): () => void {
  if (!ctx || !toGiong()) return () => {};
  const c = ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = dem; s.playbackRate.value = 2 ** ((k.cao ?? 0) / 12); g.gain.value = k.to ?? 1;
  let cuoi: AudioNode = g; if (k.ben && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, k.ben)); g.connect(p); cuoi = p; }
  s.connect(g); cuoi.connect(loi); s.onended = () => cuoi.disconnect(); s.start();
  if (!doc && !loiDang) { nhun(0.55, 0.7); clearTimeout(het); het = window.setTimeout(() => { if (!doc && !loiDang) nhun(1, 1); }, dem.duration * 1000 + 250); }
  return () => { g.gain.setTargetAtTime(0, c.currentTime, 0.02); s.stop(c.currentTime + 0.1); };
}
/** Có giọng nào đang đọc không. */
export const dangDoc = () => !!loiDang;

/* ---- Tiếng tổng hợp, dùng khi chưa có tiếng thật ---- */
function tone(freq: number, dur: number, vol: number, type: OscillatorType = 'sine', delay = 0, to = freq) {
  if (!ctx || imDong()) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to !== freq) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function hiss(freq: number, dur: number, vol: number, q = 1, delay = 0, to = freq) {
  if (!ctx || imDong()) return;
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  s.buffer = noise;
  f.type = 'bandpass';
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  if (to !== freq) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(out);
  s.start(t, Math.random() * 0.5);
  s.stop(t + dur + 0.02);
}

const MIDI = (f: number) => 69 + 12 * Math.log2(f / 440);

/** Những tiếng dùng chung. Dòng nào cũng thử tiếng thật trước, chưa có thì tổng hợp. */
export const sfx = {
  throw: (p: number) => { if (!phat('vut', { to: 0.45 + p * 0.5 })) hiss(500, 0.22, 0.25 + p * 0.2, 1.2, 0, 1700); },
  keng(force: number) {
    if (phat('lon', { to: 0.45 + force * 0.55 })) return;
    const v = 0.14 + force * 0.16;
    hiss(3200, 0.05, v * 1.6, 0.8);
    [1180, 1870, 2790, 4130, 5210].forEach((f, i) => tone(f * (0.98 + Math.random() * 0.04), 0.55 - i * 0.08, v / (1 + i * 0.6), 'sine'));
    tone(310, 0.1, v, 'triangle');
  },
  canBounce: (force: number) => {
    if (phat('lonnho', { to: 0.2 + force * 0.5, cao: Math.random() * 3 })) return;
    tone(1500 + Math.random() * 500, 0.12, 0.05 + force * 0.09); tone(2600, 0.07, 0.03 + force * 0.05);
  },
  slap: (force: number) => { if (!phat('dap', { to: 0.25 + force * 0.7 })) { hiss(420, 0.09, 0.2 + force * 0.4, 0.7); tone(130, 0.08, 0.2 * force + 0.05, 'triangle', 0, 70); } },
  step: () => { if (!phat('buoc', { to: 0.42, cao: Math.random() * 2 - 1 })) hiss(260, 0.05, 0.11, 0.8); },
  pickup: () => { if (!phat('nhat', { to: 0.75 })) { tone(520, 0.09, 0.14, 'triangle'); tone(780, 0.12, 0.14, 'triangle', 0.07); } },
  home: () => { if (!phat('ve', { to: 0.85 })) [523, 659, 784].forEach((f, i) => tone(f, 0.2, 0.14, 'triangle', i * 0.07)); },
  close: () => { nhunMotLuc(2.4); if (!phat('thang')) [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, 0.16, 'triangle', i * 0.06)); },
  miss: () => { if (!phat('truot', { to: 0.8 })) tone(300, 0.3, 0.16, 'triangle', 0, 170); },
  caught: () => { if (!phat('bat', { to: 0.9 })) { tone(392, 0.18, 0.16, 'square', 0, 330); tone(262, 0.35, 0.13, 'square', 0.18, 180); } },
  cluck: () => { if (!phat('ga', { to: 0.8 })) [0, 0.09, 0.19].forEach((d, i) => tone(760 + i * 170, 0.08, 0.13, 'sawtooth', d, 480)); },
  drum(v: number) { if (!phat('trong', { to: Math.min(1, v) })) { tone(118, 0.24, 0.34 * v, 'sine', 0, 58); hiss(900, 0.04, 0.16 * v, 0.7); } },
  tick: () => { if (!phat('tick', { to: 0.5 })) hiss(2400, 0.03, 0.07, 2); },
  /** Cả xóm vỗ tay. */
  clap: () => { if (!phat('votay', { to: 0.6 })) [0, 0.05, 0.11, 0.2].forEach((d) => hiss(1500, 0.05, 0.16, 0.9, d)); },
  /** Cả xóm reo lên. */
  reo: () => { if (!phat('reo', { to: 0.7 })) sfx.clap(); },
  clack: (f: number) => { if (!phat('bi', { to: 0.3 + f * 0.7 })) { tone(1900 + Math.random() * 300, 0.05, 0.05 + f * 0.13, 'triangle'); hiss(2600, 0.02, 0.05 + f * 0.1, 1.5); } },
  pebble: () => { if (!phat('soi', { to: 0.65 })) { tone(900 + Math.random() * 260, 0.045, 0.1, 'triangle'); hiss(1900, 0.025, 0.09, 1.2); } },
  scoop: () => { if (!phat('boc', { to: 0.7 })) hiss(1300, 0.14, 0.16, 0.8, 0, 2400); },
  smash: () => { if (!phat('vo')) { hiss(2100, 0.22, 0.42, 0.5); hiss(700, 0.16, 0.3, 0.7, 0.02); [0.07, 0.13, 0.2].forEach((d) => tone(1500 + Math.random() * 900, 0.06, 0.07, 'triangle', d)); } },
  splash: () => { if (!phat('nuoc', { to: 0.8 })) hiss(800, 0.4, 0.34, 0.5, 0, 300); },
  whoosh: () => { if (!phat('ne', { to: 0.6 })) hiss(300, 0.3, 0.2, 0.9, 0, 900); },
  creak: () => { if (!phat('ket', { to: 0.4 })) tone(210 + Math.random() * 40, 0.09, 0.07, 'sawtooth', 0, 250); },
  snap: () => { if (!phat('dut')) { hiss(3000, 0.05, 0.4, 0.7); tone(620, 0.35, 0.13, 'triangle', 0, 120); } },
  /** Một nốt sáo trúc, tính theo tần số. */
  flute: (f: number, dur = 0.3, vol = 0.07) => not('sao', MIDI(f), { dai: dur + 0.12, to: Math.min(1, vol * 7) }),
  tap: () => { if (!phat('tap', { to: 0.5 })) tone(660, 0.06, 0.09, 'triangle'); },
  /** Lật một trang sách. */
  lat: () => { if (!phat('lat', { to: 0.8 })) hiss(900, 0.25, 0.2, 0.8, 0, 2600); },
  /** Tiếng dê kêu; `gan` từ 0 đến 1 là độ gần, `ben` từ -1 đến 1 là bên trái hay phải. */
  be: (gan: number, ben: number) => { if (!phat('de', { to: 0.14 + gan * 0.86, ben: ben * 0.85 })) tone(430, 0.32, 0.04 + 0.14 * gan, 'sawtooth', 0, 350); },
  /** Bạn nấp mà không nhịn được cười. */
  cuoi: () => { if (!phat('cuoi', { to: 0.7 })) [0, 0.11, 0.22, 0.33].forEach((d, i) => tone(880 + (i % 2) * 190, 0.08, 0.1, 'triangle', d, 1180)); },
  right: () => { if (!phat('dung', { to: 0.85 })) [587, 740, 880].forEach((f, i) => tone(f, 0.22, 0.14, 'triangle', i * 0.08)); },
  wrong: () => { if (!phat('sai', { to: 0.8 })) tone(260, 0.22, 0.13, 'triangle', 0, 200); },
  /** Càng nóng càng cao: đàn t'rưng gõ báo gần hay xa. */
  hum: (tension: number) => not('trung', 60 + Math.round(tension * 21), { dai: 0.3, to: 0.35 + tension * 0.35 }),
  over: () => { nhunMotLuc(2.8); if (!phat('het', { to: 0.9 })) [392, 330, 294, 392, 523].forEach((f, i) => tone(f, 0.32, 0.13, 'triangle', i * 0.13)); },
};
