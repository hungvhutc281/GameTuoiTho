// Tiếng thật ngoài đời của từng bài toán: gà gáy, lợn ụt ịt, tàu tu tu. Trả lời đúng là nghe con vật trong hình kêu.
import { can, dangIm, phat } from '../audio.ts';
import { keu, sanVat, thoiKeu, type TenVat } from '../am/vat.ts';
import type { Question, TiengRieng } from '../engine/quiz.ts';
import { cauMoi, cham } from './cham.ts';
import type { Con, NghePic, SePic } from './de-moi.ts';
import type { DanPic, Beast } from './topics.ts';

/** Bản thu chỉ có đúng một tiếng kêu, để đếm không lẫn: [bản thứ mấy, cắt ở giây thứ mấy]. */
const MOT: Record<Con, [ban: number, dai: number][]> = {
  gagay: [[0, 1.83], [1, 2.01], [2, 1.89]], gamai: [[1, 0.4]], vit: [[0, 0.19], [1, 0.2]], lon: [[0, 0.42], [2, 0.42]], meo: [[0, 0.52], [1, 0.79], [2, 0.52]],
  cho: [[1, 0.28], [2, 0.27]], de: [[1, 0.8], [3, 1.05]], trau: [[0, 1.63], [1, 1.29]], ech: [[1, 0.5], [2, 0.5]],
};
const gio = () => performance.now() / 1000;
/** Các tiếng đang phát trong trò nghe đếm, để cảnh rung bụi tre đúng lúc. `chu`: loa đang tắt nên phải hiện chữ. */
export const loa: { ds: { con: Con; tu: number; den: number }[]; chu: boolean } = { ds: [], chu: false };
export const dangKeu = () => { const t = gio(); return loa.ds.find((k) => t >= k.tu && t < k.den) ?? null; };
let phien = 0;
/** Cho cả chuỗi kêu lần lượt, trả về số giây tới lúc xong. */
export function ngheLai(p: NghePic) {
  thoiKeu(); const minh = ++phien; let t = 0.35; const ds = p.chuoi.map((con) => { const [ban, dai] = MOT[con][Math.floor(Math.random() * MOT[con].length)], tu = t; t += Math.max(dai, 0.34) + p.cach; return { con, ban, dai, tu }; });
  loa.ds = []; loa.chu = dangIm();
  void sanVat(...new Set(p.chuoi)).then((du) => { // tải đủ rồi mới kêu, thiếu một tiếng là bé đếm sai
    if (minh !== phien) return; loa.chu ||= !du; const g = gio(); loa.ds = ds.map((d) => ({ con: d.con, tu: g + d.tu, den: g + d.tu + Math.max(0.34, d.dai) })); if (!loa.chu) for (const d of ds) keu(d.con, { ban: d.ban, dai: d.dai, tre: d.tu, to: 0.95 });
  });
  return t;
}
export const conKeu = (con: Con) => () => { const [ban, dai] = MOT[con][Math.floor(Math.random() * MOT[con].length)]; keu(con, { ban, dai, to: 0.85 }); };

/** Mấy tiếng nối nhau, tiếng sau vào khi tiếng trước gần hết. Trả về số giây tới lúc xong. */
const noi = (...ds: [TenVat, number, number?][]) => { let t = 0.12; for (const [ten, to, dai] of ds) t = keu(ten, { to, tre: t, dai }) - 0.12; return t + 0.12; };
const DAN: Record<Beast, TenVat> = { vit: 'vit', ga: 'gamai', trau: 'trau', cho: 'cho' };
/** Tiếng dùng chung: trẻ con cười, cả đám reo. */
const cuoi = (tre = 0.1) => keu('cuoibe', { to: 0.7, tre, dai: 1.5 }), reo = (tre = 0.1) => keu('hoanho', { to: 0.6, tre, dai: 1.9 });

interface Tieng { san: TenVat[]; /** Vừa mở bài ra. */ vao?: () => void; hoi?: (pic: never) => number; dung: (pic: never) => number }
const T: Record<string, Tieng> = {
  'keo-gau': { san: ['rot'], dung: () => { phat('ket', { to: 0.35 }); return noi(['rot', 0.85, 1.5]); } },
  'dem-dan': { san: ['vit', 'gamai', 'trau', 'cho'], vao: () => keu('vit', { to: 0.6, tre: 2, ban: 3 }), dung: (p: DanPic) => noi(...[...new Set(p.herd.map((x) => x[0]))].slice(0, 2).map((b) => [DAN[b], 0.9, 1.7] as [TenVat, number, number])) },
  'di-cho': { san: ['xu', 'cuoibe'], dung: () => noi(['xu', 0.9]) },
  'cau-tre': { san: ['cuoibe'], dung: () => { phat('ket', { to: 0.4 }); phat('ket', { to: 0.4, tre: 0.3 }); return cuoi(0.25); } },
  'chia-banh': { san: ['nhai', 'cuoibe'], dung: () => noi(['nhai', 0.9, 0.9], ['cuoibe', 0.6, 1.1]) },
  'ga-gay': { san: ['gagay', 'dongho'], vao: () => keu('gagay', { to: 0.75, tre: 1.7 }), dung: () => noi(['gagay', 0.95]) },
  'nghe-dem': { san: ['vit', 'meo', 'cho', 'ech', 'lon', 'gamai', 'de', 'gagay', 'trau'], hoi: (p: NghePic) => ngheLai(p), dung: (p: NghePic) => noi([p.chuoi[0], 0.9, 1.9]) },
  'cho-lon': { san: ['lon'], vao: () => keu('lon', { to: 0.7, tre: 1.8 }), dung: () => noi(['lon', 0.95], ['lon', 0.8]) },
  'meo-ca': { san: ['meo'], vao: () => keu('meo', { to: 0.7, tre: 1.8, ban: 1 }), dung: () => noi(['meo', 0.95]) },
  'chim-se': { san: ['se', 'canh'], vao: () => keu('se', { to: 0.6, tre: 1.8 }), hoi: (p: SePic) => { if (p.bay || p.toi) keu('canh', { to: 0.7, tre: p.bay ? 0.8 : 0.1 }); return p.bay || p.toi ? 1.6 : 0; }, dung: () => noi(['se', 0.95, 1.6]) },
  'nhat-trung': { san: ['gamai'], vao: () => keu('gamai', { to: 0.7, tre: 1.8, ban: 2 }), dung: () => keu('gamai', { to: 0.95, tre: 0.12, ban: Math.random() < 0.6 ? 2 : 0 }) },
  'de-qua-cau': { san: ['de'], vao: () => keu('de', { to: 0.7, tre: 1.8, ban: 1 }), dung: () => noi(['de', 0.95]) },
  'ech-nhay': { san: ['ech', 'rot'], vao: () => keu('ech', { to: 0.7, tre: 1.8, ban: 1 }), dung: () => { phat('nuoc', { to: 0.5, tre: 0.85 }); return noi(['ech', 0.95], ['ech', 0.8]); } },
  'ong-hoa': { san: ['ong'], vao: () => keu('ong', { to: 0.6, tre: 1.8 }), dung: () => noi(['ong', 0.95, 1.7]) },
  'tau-hoa': { san: ['tau', 'tauchay'], vao: () => keu('tau', { to: 0.55, tre: 1.8 }), dung: () => { keu('tauchay', { to: 0.6, tre: 0.6, dai: 1.8 }); return noi(['tau', 0.8, 2]); } },
  'xe-khach': { san: ['coi', 'cuoibe', 'hoanho'], vao: () => keu('coi', { to: 0.5, tre: 1.8 }), dung: () => { reo(0.75); return noi(['coi', 0.7], ['coi', 0.6]) + 0.9; } },
  'cho-xuong': { san: ['cho'], vao: () => keu('cho', { to: 0.7, tre: 1.8, ban: 0 }), dung: () => { noi(['cho', 0.95], ['cho', 0.9]); return 1.1; } },
  'dieu-hinh': { san: ['hoanho'], dung: () => { phat('vut', { to: 0.5 }); return reo(0.15); } },
  'lat-san': { san: ['hoanho', 'cuoibe'], dung: () => { [0.05, 0.3, 0.55].forEach((t, i) => phat('bua', { to: 0.6 + i * 0.1, tre: t })); return cuoi(0.8); } },
  'can-dua': { san: ['xu', 'cuoibe', 'hoanho'], dung: () => { phat('mo', { to: 0.6, tre: 0.05 }); return noi(['xu', 0.7], ['cuoibe', 0.65, 1.2]); } },
  'voi-tam': { san: ['voi', 'rot'], vao: () => keu('voi', { to: 0.5, tre: 1.8 }), dung: () => { keu('rot', { to: 0.75, tre: 0.9, dai: 1.3 }); return noi(['voi', 0.8]) + 0.7; } },
  'ngua-dua': { san: ['ngua', 'phi'], vao: () => keu('phi', { to: 0.5, tre: 1.6 }), dung: () => { keu('phi', { to: 0.6, tre: 0.1, dai: 1.8 }); return noi(['ngua', 0.85]); } },
  'cu-dem': { san: ['cu', 'dongho'], vao: () => keu('cu', { to: 0.7, tre: 1.8 }), dung: () => noi(['cu', 1, 2.1]) },
  'boc-lich': { san: ['cuoibe', 'hoanho'], dung: () => { phat('xe', { to: 0.8 }); return cuoi(0.45); } },
  'ruoc-den': { san: ['cuoibe', 'hoanho'], dung: () => { [0, 0.22, 0.44, 0.55, 0.66].forEach((t) => phat('trong', { to: 0.55, tre: 0.05 + t })); return cuoi(0.8); } },
  'boc-bi': { san: ['cuoibe'], dung: () => { [0.02, 0.14, 0.22].forEach((t, i) => phat('bi', { to: 0.8 - i * 0.15, tre: t })); return cuoi(0.35); } },
};

export function tiengCua(id: string): TiengRieng {
  const t = T[id], pic = (q: Question) => (q.pic ?? {}) as never; void sanVat(...t.san); if (id === 'lat-san' || id === 'boc-lich') void can('nghe');
  return {
    vao: t.vao, moi: () => { phien++; loa.ds = []; cauMoi(); }, hoi: (q) => t.hoi?.(pic(q)) ?? 0, dung: (q) => t.dung(pic(q)), cham,
    sai: () => { /* đã có tiếng báo sai chung, con vật không kêu lúc sai để bé khỏi lẫn */ }, thoi: () => { phien++; loa.ds = []; thoiKeu(); },
  };
}
