// Bốn liên khúc dân ca của bốn cảnh làng, nằm trong public/am/su. Dựng bằng cong-cu/am-thanh/lang.py; đổi tệp thì sửa độ dài và tăng số bản.
import { themNhac, type TenNhac } from '../audio.ts';

themNhac({ 'su-lang-que': 55.384615, 'su-lang-den': 49.655170, 'su-lang-trang': 51.891882, 'su-lang-dong': 45.6 }, 'lang-1');
export const LIEN_KHUC: Partial<Record<TenNhac, string>> = { 'su-lang-que': 'Lý cây bông, Bắc kim thang, Trống cơm', 'su-lang-den': 'Trống cơm, Lý ngựa ô', 'su-lang-trang': 'Cò lả, Qua cầu gió bay', 'su-lang-dong': 'Đi cấy, Inh lả ơi' };
