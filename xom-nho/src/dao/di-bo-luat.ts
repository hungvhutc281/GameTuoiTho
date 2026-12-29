// Luật của trò Đi bộ quanh làng, tách riêng để chạy thử nghìn ván bằng máy: xếp bạn ở đâu, ước gì, và cho bao nhiêu giờ.

/** `nhanh`: đi nhanh mấy giây thì cả bọn hết hơi, 0 là không mệt. `he`: giờ cho gấp mấy lần đường ngắn nhất, 0 là không tính giờ. `do`: phải giải câu đố bạn mới đi, và điều ước chỉ tả chứ không gọi tên. `quanh`: trên bản đồ khoanh rộng mấy sự kiện về mỗi phía. */
export const MUC_DI = [
  { ban: 3, nhanh: 0, he: 0, do: false, quanh: 0, xa: [22, 85] },
  { ban: 4, nhanh: 30, he: 1.5, do: false, quanh: 0, xa: [30, 170] },
  { ban: 4, nhanh: 22, he: 1.5, do: true, quanh: 2, xa: [45, 330] },
  { ban: 5, nhanh: 16, he: 1.24, do: true, quanh: 4, xa: [90, 330] },
] as const;
/** Dừng xem bao lâu thì xong một điều ước. */ export const XEM_DU = 3;

/** Đường ngắn nhất trên vòng làng để đón đủ bạn và đưa ai cũng tới chỗ mình ước. `b` là chỗ đứng, `u` là chỗ ước, tính bằng mét. */
export function duongNgan(L: number, s0: number, ds: readonly { b: number; u: number }[]): number {
  const n = ds.length, nho = new Map<number, number>(), xa = (a: number, b: number) => { const d = Math.abs(a - b) % L; return Math.min(d, L - d); }, het = 3 ** n - 1;
  /** `tt`: mỗi bạn một chữ số hệ ba: 0 chưa gặp, 1 đang đi cùng, 2 đã xong. `o`: đang đứng ở điểm nào. */
  const di = (tt: number, o: number, s: number): number => { if (tt === 0 && o >= 0) return Infinity; if (tt === het) return 0; const k = tt * 32 + o + 1, c = nho.get(k); if (c !== undefined) return c; let tot = Infinity; for (let i = 0, m = 1; i < n; i++, m *= 3) { const x = Math.floor(tt / m) % 3; if (x === 2) continue; const p = x ? ds[i].u : ds[i].b, d = xa(s, p) + di(tt + m, i * 2 + x, p); if (d < tot) tot = d; } nho.set(k, tot); return tot; };
  return di(0, -1, s0);
}
/** Giờ cho cả ván. */
export const gioVan = (muc: number, duong: number, n: number) => { const m = MUC_DI[muc]; return m.he ? Math.round(((duong / 3.2 + n * (4 + (m.do ? 6 : 0)) + n * (XEM_DU + 4)) * (m.he - (muc === 3 ? (5 - n) * 0.03 : 0))) / 5) * 5 : 0; };

/** Xếp chỗ đứng cho các bạn và chọn điều ước. `sk` là mét của từng sự kiện trên vòng. */
export function xepVan(L: number, sk: readonly number[], muc: number, n: number, r: () => number): { b: number; u: number; i: number }[] {
  const [gan, xa] = MUC_DI[muc].xa, con = sk.map((_, i) => i), ra: { b: number; u: number; i: number }[] = [];
  for (let k = 0; k < n; k++) {
    const b = muc === 0 ? 40 + k * Math.min(95, (L - 90) / n) : 34 + ((k + 0.5) / n) * (L - 68) + (r() - 0.5) * (L / n) * 0.5, xaB = (i: number) => { const t = (((sk[i] - b) % L) + L) % L; return muc === 0 ? t : Math.min(t, L - t); };
    let ung = con.filter((i) => xaB(i) >= gan && xaB(i) <= xa); if (!ung.length) ung = con.filter((i) => xaB(i) > 15); if (!ung.length) ung = con; const i = ung[Math.floor(r() * ung.length)]; con.splice(con.indexOf(i), 1); ra.push({ b, u: sk[i], i });
  }
  return ra;
}
