// Tiếng hiệu riêng của từng khu: lúc bước vào, lúc thắng, lúc chưa qua. Nghe là biết mình đang ở đâu.
import { can, nhunMotLuc, not, phat, sfx } from '../audio.ts';
import type { Part } from '../content.ts';

/** Gõ một câu nhạc ngắn: [nốt, lúc nào], nốt 60 là đô giữa. */
const cau = (dan: Parameters<typeof not>[0], ds: [number, number][], to: number, dai = 0.6) => { for (const [n, t] of ds) not(dan, n, { to, tre: t, dai }); };
/** Trống hội: tùng tùng tùng, cắc. */
const trongHoi = (to: number) => { [0, 0.24, 0.48].forEach((t, i) => phat('trong', { to: to * (0.75 + i * 0.12), tre: t })); [0.72, 0.84].forEach((t) => phat('tang', { to: to * 0.8, tre: t })); phat('trong', { to, tre: 0.96 }); };

const VAO: Record<string, { bo: Parameters<typeof can>; keu: () => void }> = {
  '': { bo: ['thu', 'not'], keu: () => { phat('gagay', { to: 0.4 }); cau('sao', [[67, 1.5], [72, 1.75], [74, 2], [79, 2.3]], 0.35, 0.8); } },
  'san-dinh': { bo: ['chung'], keu: () => { trongHoi(0.7); phat('cong', { to: 0.35, tre: 1.2, dai: 2 }); } },
  'duong-lang': { bo: ['chung', 'thu'], keu: () => { phat('cho', { to: 0.45, ben: -0.5 }); phat('buoc', { to: 0.4, tre: 0.5 }); phat('buoc', { to: 0.45, tre: 0.68 }); phat('buoc', { to: 0.4, tre: 0.86 }); phat('cuoi', { to: 0.6, tre: 0.9, ben: 0.3 }); } },
  'hien-nha': { bo: ['nghe', 'not'], keu: () => { phat('gap', { to: 0.6 }); phat('cat', { to: 0.6, tre: 0.5 }); phat('cat', { to: 0.6, tre: 0.85 }); cau('chuong', [[72, 1.2], [76, 1.38], [79, 1.56], [84, 1.78]], 0.4); } },
  'goc-da': { bo: ['chung', 'not'], keu: () => { phat('lat', { to: 0.8 }); cau('sao', [[69, 0.35], [72, 0.7], [74, 0.95], [72, 1.25], [69, 1.5], [67, 1.8]], 0.4, 0.7); } },
  'gieng-nuoc': { bo: ['san', 'not'], keu: () => { phat('nuoc', { to: 0.6 }); cau('trung', [[72, 0.5], [74, 0.66], [76, 0.82], [79, 0.98], [81, 1.14]], 0.5, 0.4); } },
  hop: { bo: ['not'], keu: () => cau('chuong', [[79, 0], [76, 0.3], [79, 0.6], [84, 0.9], [81, 1.3], [79, 1.6]], 0.4, 1) },
};
/** Tải sẵn tiếng hiệu của một khu. */
export const sanHieu = (khu: string) => { const v = VAO[khu]; if (v) void can(...v.bo); };
/** Bước vào một khu. */
export const hieuVao = (khu: string, con: () => boolean) => { const v = VAO[khu]; if (v) void can(...v.bo).then((ok) => { if (ok && con()) v.keu(); }); };

/** Thắng một mức. Càng khó thì cả xóm reo càng to. */
export function hieuThang(part: Part, muc: number) {
  if (part === 'choi') { sfx.close(); [0, 0.2, 0.4, 0.5, 0.6, 0.8].forEach((t, i) => phat(i === 3 || i === 4 ? 'tang' : 'trong', { to: 0.42, tre: 0.9 + t })); phat('cong', { to: 0.3, tre: 1.95, dai: 2 }); }
  else {
    nhunMotLuc(2.8);
    if (part === 'tho') { phat('coi', { to: 0.4 }); cau('trung', [[72, 0.3], [76, 0.42], [79, 0.54], [76, 0.66], [79, 0.78], [84, 0.98], [84, 1.1]], 0.75, 0.35); phat('cuoi', { to: 0.75, tre: 0.9 }); phat('dap', { to: 0.4, tre: 1.1 }); }
    if (part === 'lam') { cau('chuong', [[67, 0], [72, 0.14], [76, 0.28], [79, 0.42], [84, 0.62], [79, 0.86], [84, 1.02]], 0.6, 1); cau('tranh', [[60, 0], [67, 0.28], [72, 0.62], [76, 1.02]], 0.5, 1); }
    if (part === 'chuyen') { cau('ken', [[53, 0], [53, 0.2], [57, 0.34], [60, 0.55], [65, 0.95]], 0.6, 0.7); phat('trong', { to: 0.7 }); phat('trong', { to: 0.7, tre: 0.55 }); phat('trong', { to: 0.85, tre: 0.95 }); phat('cong', { to: 0.4, tre: 0.95 }); }
    if (part === 'toan') { cau('trung', [[67, 0], [69, 0.12], [72, 0.24], [74, 0.36], [76, 0.48], [79, 0.6], [84, 0.84]], 0.7, 0.45); phat('nuoc', { to: 0.45, tre: 0.9 }); cau('chuong', [[84, 0.84], [88, 1.05]], 0.45, 1); }
  }
  sfx.clap(); if (muc > 0) sfx.reo();
}
/** Chưa qua mức: nhẹ nhàng, không chê bé. */
export function hieuThua(part: Part) {
  if (part === 'choi') return sfx.over();
  nhunMotLuc(2.4);
  if (part === 'tho') { phat('truot', { to: 0.7 }); cau('trung', [[76, 0.4], [72, 0.58], [69, 0.76], [64, 1]], 0.55, 0.4); phat('cuoi', { to: 0.4, tre: 1.1 }); }
  if (part === 'lam') { cau('tranh', [[72, 0], [69, 0.24], [67, 0.48], [64, 0.8]], 0.55, 1); phat('mo', { to: 0.3, tre: 0.8 }); }
  if (part === 'chuyen') { cau('sao', [[72, 0], [69, 0.35], [67, 0.7], [62, 1.1]], 0.5, 0.9); phat('trong', { to: 0.35, tre: 1.1 }); }
  if (part === 'toan') { cau('chuong', [[79, 0], [76, 0.25], [72, 0.5]], 0.45, 1); phat('nuoc', { to: 0.3, tre: 0.75 }); }
}
