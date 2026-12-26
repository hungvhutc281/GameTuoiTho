// Mốc năm và nhân vật của các chuyện, dùng để hỏi xâu chuỗi ở mức Siêu khó.
import { AI_SU, VIEC_SU } from './moc-su.ts';
/** Chỉ ghi những sự việc có năm chắc chắn. */
export const VIEC: Record<string, [viec: string, nam: number]> = {
  'hai-ba-trung': ['Hai Bà Trưng dấy binh khởi nghĩa', 40],
  'ba-trieu': ['Bà Triệu khởi nghĩa ở núi Nưa', 248],
  'van-xuan': ['Lý Nam Đế đặt tên nước là Vạn Xuân', 544],
  'phung-hung': ['Phùng Hưng giành lại thành Tống Bình', 791],
  'ngo-quyen': ['Ngô Quyền thắng quân Nam Hán trên sông Bạch Đằng', 938],
  'dinh-bo-linh': ['Đinh Bộ Lĩnh lên ngôi, đặt tên nước là Đại Cồ Việt', 968],
  'le-hoan': ['Lê Hoàn đánh lui quân Tống sang xâm lược', 981],
  'doi-do': ['Lý Thái Tổ dời đô ra Thăng Long', 1010],
  'nhu-nguyet': ['Lý Thường Kiệt chặn quân Tống ở sông Như Nguyệt', 1077],
  'nguyen-hien': ['Nguyễn Hiền đỗ Trạng nguyên', 1247],
  'tran-quoc-toan': ['Vua Trần họp ở bến Bình Than, Trần Quốc Toản bóp nát quả cam', 1282],
  'dien-hong': ['Các bô lão họp ở điện Diên Hồng', 1285],
  'tran-hung-dao': ['Trần Hưng Đạo thắng quân Nguyên trên sông Bạch Đằng', 1288],
  'le-loi': ['Lê Lợi lên ngôi vua sau khi đuổi quân Minh', 1428],
  'luong-the-vinh': ['Lương Thế Vinh đỗ Trạng nguyên', 1463],
  'hoang-sa': ['Lê Quý Đôn viết sách chép về đội Hoàng Sa', 1776],
  'quang-trung': ['Quang Trung thắng trận Ngọc Hồi, Đống Đa', 1789],
  'kinh-thanh-hue': ['Vua Gia Long đặt tên nước là Việt Nam', 1804],
  'ham-nghi': ['Vua Hàm Nghi xuống chiếu Cần Vương', 1885],
  'kim-dong': ['Đội Nhi đồng Cứu quốc ra đời, Kim Đồng làm đội trưởng', 1941],
  'ba-dinh': ['Tuyên ngôn Độc lập được đọc ở quảng trường Ba Đình', 1945],
  'dien-bien-phu': ['Chiến thắng Điện Biên Phủ', 1954],
  'thong-nhat': ['Đất nước thống nhất, Bắc Nam liền một dải', 1975],
  'so-gao': ['Đất nước bắt đầu Đổi Mới', 1986],
  'xom-nho': ['Việt Nam gia nhập ASEAN', 1995],
  'hom-nay': ['Cả nước sắp xếp lại còn 34 tỉnh, thành phố', 2025],
  ...VIEC_SU,
};
export const AI: [hoi: string, ten: string][] = [
  ['Trong truyền thuyết, ai sinh ra bọc trăm trứng?', 'Âu Cơ'], ['Trong truyền thuyết, ai cưới được nàng Mị Nương?', 'Sơn Tinh'], ['Trong truyện xưa, ai trồng được dưa hấu trên đảo hoang?', 'Mai An Tiêm'],
  ['Trong truyền thuyết, ai làm ra bánh chưng, bánh giầy?', 'Lang Liêu'], ['Trong truyền thuyết, ai cưỡi ngựa sắt nhổ tre đánh giặc?', 'Thánh Gióng'], ['Ai cho xây thành Cổ Loa?', 'An Dương Vương'],
  ['Ai đóng đô ở Mê Linh sau khi khởi nghĩa thắng lợi?', 'Trưng Trắc'], ['Ai nói câu "Tôi muốn cưỡi cơn gió mạnh, đạp luồng sóng dữ"?', 'Bà Triệu'], ['Ai đặt tên nước là Vạn Xuân?', 'Lý Nam Đế'],
  ['Ai được dân tôn là Bố Cái Đại Vương?', 'Phùng Hưng'], ['Ai đánh thắng quân Nam Hán trên sông Bạch Đằng?', 'Ngô Quyền'], ['Ai dẹp yên 12 sứ quân?', 'Đinh Bộ Lĩnh'], ['Vị vua nào được chép là xuống ruộng cày Tịch điền năm 987?', 'Lê Hoàn'],
  ['Ai viết Chiếu dời đô?', 'Lý Thái Tổ'], ['Ai chặn quân Tống ở sông Như Nguyệt?', 'Lý Thường Kiệt'], ['Ai là Trạng nguyên trẻ nhất nước ta?', 'Nguyễn Hiền'], ['Ai bóp nát quả cam vì lo việc nước?', 'Trần Quốc Toản'],
  ['Ai chỉ huy đánh tan quân Nguyên trên sông Bạch Đằng?', 'Trần Hưng Đạo'], ['Ai trả gươm cho Rùa Vàng trong truyền thuyết?', 'Lê Lợi'], ['Ai được gọi là Trạng Lường?', 'Lương Thế Vinh'], ['Ai viết sách Phủ biên tạp lục?', 'Lê Quý Đôn'],
  ['Ai cho quân ăn Tết trước rồi tiến ra Thăng Long?', 'Quang Trung'], ['Vị vua nào đặt tên nước là Việt Nam năm 1804?', 'Gia Long'], ['Vị vua trẻ nào xuống chiếu Cần Vương?', 'Hàm Nghi'], ['Ai là đội trưởng đầu tiên của Đội Nhi đồng Cứu quốc?', 'Kim Đồng'],
  ['Ai đọc bản Tuyên ngôn Độc lập ngày 2 tháng 9 năm 1945?', 'Chủ tịch Hồ Chí Minh'], ['Ai là Tổng tư lệnh trong chiến dịch Điện Biên Phủ?', 'Võ Nguyên Giáp'],
  ...AI_SU,
];
/** Những tên gọi khác nhau của cùng một người, không được đứng chung trong một câu hỏi. */
export const MOT_NGUOI = ['Chủ tịch Hồ Chí Minh', 'Nguyễn Tất Thành', 'Nguyễn Ái Quốc'];
