// Chờ người thật tải xong rồi mới dựng cảnh. Mạng quá chậm hay tải hỏng thì đi tiếp với hình vẽ cũ, không bắt bé chờ mãi.
import { napVai } from './ao.ts';
import { taiNguoi, type TenDang, type TenToc } from './kho.ts';

export type Can = readonly [TenDang, TenToc | undefined];
export const sanNguoi = (ds: Iterable<Can>, toiDa = 9000): Promise<void> => Promise.race([Promise.all([taiNguoi(ds as Iterable<[TenDang, TenToc | undefined]>), napVai()]).then(() => {}), new Promise<void>((r) => setTimeout(r, toiDa))]).catch((e) => { console.warn('Chưa tải được người thật', e); });
/** Mười lăm bạn trong xóm và cô Bống. */
export const CAN_XOM: Can[] = [['betrai', 'ngan'], ['betrai', 'day'], ['begai', 'bim'], ['begai', 'bob'], ['begai', 'duoi'], ['nu', 'duoi']];
/** Những bộ dáng dùng trong các trò 9x. */
export const CAN_9X: Can[] = [['betrai', 'day'], ['betrai', 'ngan'], ['begai', 'bim'], ['begai', 'duoi'], ['nam', 'ngan'], ['nu', 'duoi'], ['ong', 'day']];
/** Đốt đống rơm chạy qua cả làng nên gặp thêm bà cụ và mấy bạn đứng dọc đường. */
export const CAN_DOT: Can[] = [...CAN_9X, ['ba', 'duoi'], ['begai', 'bob']];
