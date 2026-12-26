// Tiếng thật ngoài đời: con vật, tàu xe, trẻ con cười. Mỗi bản thu là một tệp nhỏ, bài nào cần mới tải.
import { nhunMotLuc, phatTep, taiTep, type Kieu } from '../audio.ts';
import { BAN_VAT, VAT } from './bang-vat.ts';

export type TenVat = keyof typeof VAT;
const tep = (ten: TenVat, i: number) => `./am/vat/${ten}${i + 1}.mp3?v=${BAN_VAT}`;
const vua = new Map<TenVat, number>(), dang = new Set<() => void>();

/** Tải sẵn mọi bản thu của các tiếng sắp dùng. Trả về true khi đã có đủ. */
export const sanVat = (...ds: TenVat[]): Promise<boolean> => Promise.all(ds.flatMap((t) => VAT[t].map((_, i) => taiTep(tep(t, i))))).then((r) => r.every(Boolean), () => false);
/** Độ dài của một bản thu. */
export const daiVat = (ten: TenVat, ban = 0) => VAT[ten][ban % VAT[ten].length];

/** Cho kêu một tiếng, mỗi lần một bản thu khác. Trả về số giây tới lúc kêu xong. */
export function keu(ten: TenVat, k: Kieu = {}): number {
  const cac = VAT[ten], cu = vua.get(ten) ?? -1;
  const i = k.ban !== undefined ? k.ban % cac.length : cac.length < 2 ? 0 : cu < 0 ? Math.floor(Math.random() * cac.length) : (cu + 1 + Math.floor(Math.random() * (cac.length - 1))) % cac.length;
  vua.set(ten, i); const dai = Math.min(cac[i], k.dai ?? 99), tat = phatTep(tep(ten, i), k); dang.add(tat); setTimeout(() => dang.delete(tat), ((k.tre ?? 0) + dai + 1.5) * 1000);
  nhunMotLuc((k.tre ?? 0) + dai + 0.2); return (k.tre ?? 0) + dai;
}
/** Cho im hết những tiếng đang kêu và đang chờ kêu. */
export const thoiKeu = () => { for (const f of dang) f(); dang.clear(); };
