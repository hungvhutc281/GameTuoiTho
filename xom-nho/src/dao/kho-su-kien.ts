// Một trăm sự kiện tuổi thơ ven đường, mỗi cảnh làng hai mươi lăm.
import { CANH_DONG } from './sk-canh-dong.ts';
import { DONG_QUE } from './sk-dong-que.ts';
import { RUOC_DEN } from './sk-ruoc-den.ts';
import { TRANG_SAO } from './sk-trang-sao.ts';
import type { SuKien } from './su-kien.ts';

export const SU_KIEN: Record<string, SuKien[]> = { 'dong-que': DONG_QUE, 'ruoc-den': RUOC_DEN, 'trang-sao': TRANG_SAO, 'canh-dong': CANH_DONG };
