// Hát đồng dao bằng đàn: dấu của từng chữ thành cao độ, nên nghe ra giai điệu lời đọc.
import { not, type Kieu } from '../audio.ts';

const DAU: [dau: string, midi: number][] = [['\u0301', 72], ['\u0300', 62], ['\u0309', 64], ['\u0303', 69], ['\u0323', 62]];
/** Chữ có dấu sắc thì cao, dấu huyền, dấu nặng thì thấp, không dấu ở giữa. */
export const caoChu = (chu: string) => { const s = chu.normalize('NFD'); return DAU.find(([d]) => s.includes(d))?.[1] ?? 67; };
export const hatChu = (chu: string, dan: 'tranh' | 'sao' | 'trung' = 'tranh', k: Kieu = {}, len = 0) => not(dan, caoChu(chu) + len, { to: 0.5, dai: 0.7, ...k });

export const DUNG_DANG = ['Dung dăng dung dẻ', 'Dắt trẻ đi chơi', 'Đến ngõ nhà trời', 'Lạy cậu lạy mợ', 'Cho cháu về quê', 'Cho dê đi học', 'Cho cóc ở nhà', 'Cho gà bới bếp', 'Ngồi thụp xuống đây'];
export const KEO_CUA = ['Kéo cưa lừa xẻ', 'Ông thợ nào khỏe', 'Thì ăn cơm vua', 'Ông thợ nào thua', 'Thì về bú mẹ'];
export const KIM_THANG = ['Bắc kim thang, cà lang bí rợ', 'Cột qua kèo, là kèo qua cột', 'Chú bán dầu, qua cầu mà té', 'Chú bán ếch, ở lại làm chi', 'Con le le đánh trống thổi kèn', 'Con bìm bịp thổi tò tí te tò te'];
