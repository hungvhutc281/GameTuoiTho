// Danh mục của Xóm Nhỏ: 4 thể loại, mỗi món đều có 4 mức.
export type Part = 'choi' | 'lam' | 'chuyen' | 'toan';
export const PARTS: Part[] = ['choi', 'lam', 'chuyen', 'toan'];
export const MUC = ['Dễ', 'Trung bình', 'Hơi khó', 'Siêu khó'] as const;

export interface Khu { ten: string; loai: string; loi: string; link: string }
export const KHU: Record<Part, Khu> = {
  choi: { ten: 'Sân đình', loai: 'Trò chơi dân gian', loi: 'Mười trò ngày xưa, một ngón tay là chơi được.', link: '#/san-dinh' },
  lam: { ten: 'Hiên nhà ông', loai: 'Làm đồ chơi', loi: 'Làm thử trên máy cho quen tay, rồi làm thật ở nhà.', link: '#/hien-nha' },
  chuyen: { ten: 'Gốc đa', loai: 'Kể chuyện', loi: 'Chuyện nước mình từ thuở Lạc Long Quân, Âu Cơ tới hôm nay, kèm sa bàn 3D.', link: '#/goc-da' },
  toan: { ten: 'Giếng nước', loai: 'Học toán cùng bé', loi: 'Đếm vịt, đi chợ, kéo gàu. Ba mẹ ngồi cạnh thì vui hơn.', link: '#/gieng-nuoc' },
};

/** `cau` là câu chuyện ngắn hiện sau mỗi ván. */
export interface Mon { id: string; ten: string; note: string; cau?: string }

export const TRO: Mon[] = [
  { id: 'tat-lon', ten: 'Tạt lon', note: 'Ném dép, chạy về vạch', cau: 'Những năm 90, cả xóm có khi chỉ một nhà có tivi. Tối đến ai cũng sang xem chung.' },
  { id: 'nhay-day', ten: 'Nhảy dây theo trống', note: 'Chạm đúng nhịp', cau: 'Năm 40, Hai Bà Trưng dấy binh khởi nghĩa, đóng đô ở Mê Linh.' },
  { id: 'dap-nieu', ten: 'Đập niêu', note: 'Bịt mắt, nghe bạn chỉ', cau: 'Truyền thuyết kể Lang Liêu dâng vua Hùng bánh chưng, bánh giầy làm từ hạt gạo và được truyền ngôi.' },
  { id: 'ban-bi', ten: 'Bắn bi', note: 'Ngắm cho bi văng khỏi vòng', cau: 'Tương truyền cậu bé Lương Thế Vinh đổ nước vào hố sâu cho quả bưởi nổi lên. Năm 1463 ông đỗ Trạng nguyên.' },
  { id: 'tha-dieu', ten: 'Thả diều', note: 'Giữ dây, né mây giông', cau: 'Tương truyền cậu bé Nguyễn Hiền mê thả diều. Khoa thi năm 1247, cậu đỗ Trạng nguyên khi khoảng 12, 13 tuổi.' },
  { id: 'rong-ran', ten: 'Rồng rắn lên mây', note: 'Dắt đoàn, che cho đuôi', cau: 'Năm 1282, Trần Quốc Toản còn nhỏ nên không được dự hội nghị Bình Than, về nhà tự chiêu mộ quân đánh giặc.' },
  { id: 'danh-quay', ten: 'Đánh quay', note: 'Giữ con quay đứng lâu', cau: 'Từ năm 1965, nhiều trẻ em miền Bắc đội mũ rơm đi học ở nơi sơ tán.' },
  { id: 'co-lau', ten: 'Cờ lau tập trận', note: 'Vẽ đường đi cướp cờ', cau: 'Tương truyền Đinh Bộ Lĩnh thuở nhỏ lấy bông lau làm cờ tập trận. Năm 968 ông lên ngôi, đặt tên nước là Đại Cồ Việt.' },
  { id: 'bach-dang', ten: 'Con nước Bạch Đằng', note: 'Cắm cọc, nhử thuyền', cau: 'Năm 938, Ngô Quyền thắng quân Nam Hán trên sông Bạch Đằng nhờ hiểu con nước lên xuống.' },
  { id: 'o-an-quan', ten: 'Ô ăn quan', note: 'Đấu trí với bạn trong xóm', cau: 'Thời tem phiếu, nhà nào thiếu gạo thì hàng xóm cho vay. Từ năm 1986, đất nước Đổi Mới.' },
];

export const DO: Mon[] = [
  { id: 'qua-cau-giay', ten: 'Quả cầu giấy', note: '5 phút, dễ' },
  { id: 'thuyen-giay', ten: 'Thuyền giấy', note: '5 phút, dễ' },
  { id: 'dien-thoai-ong-bo', ten: 'Điện thoại ống bơ', note: '10 phút, dễ' },
  { id: 'con-quay-bia', ten: 'Con quay bìa', note: '10 phút, dễ' },
  { id: 'trong-lon', ten: 'Trống lon', note: '10 phút, dễ' },
  { id: 'phao-dat', ten: 'Pháo đất', note: '15 phút, dễ' },
  { id: 'trau-la', ten: 'Trâu lá', note: '10 phút, vừa' },
  { id: 'dieu-giay', ten: 'Diều giấy', note: '30 phút, vừa' },
  { id: 'den-lon', ten: 'Đèn lon sữa bò', note: '30 phút, vừa' },
  { id: 'den-ong-sao', ten: 'Đèn ông sao', note: '60 phút, khó' },
];

/** Danh sách nhẹ cho trang Gốc đa; lời kể và sa bàn nằm trong src/stories, chỉ tải khi mở. */
export const CHUYEN: (Mon & { nam: number })[] = [
  { id: 'con-rong-chau-tien', ten: 'Con Rồng cháu Tiên', note: 'Thuở ban đầu', nam: -2879 },
  { id: 'lang-lieu', ten: 'Lang Liêu và chiếc bánh', note: 'Thời Hùng Vương', nam: -1500 },
  { id: 'thanh-giong', ten: 'Thánh Gióng cưỡi ngựa sắt', note: 'Thời Hùng Vương', nam: -1200 },
  { id: 'van-lang', ten: 'Nước Văn Lang và trống đồng', note: 'Khoảng thế kỷ 7 trước Công nguyên', nam: -700 },
  { id: 'co-loa', ten: 'An Dương Vương và Loa Thành', note: 'Khoảng năm 257 trước Công nguyên', nam: -257 },
  { id: 'hai-ba-trung', ten: 'Hai Bà Trưng', note: 'Năm 40', nam: 40 },
  { id: 'ba-trieu', ten: 'Bà Triệu cưỡi voi', note: 'Năm 248', nam: 248 },
  { id: 'van-xuan', ten: 'Lý Nam Đế và nước Vạn Xuân', note: 'Năm 544', nam: 544 },
  { id: 'ngo-quyen', ten: 'Ngô Quyền và con nước', note: 'Năm 938', nam: 938 },
  { id: 'dinh-bo-linh', ten: 'Cậu bé cờ lau', note: 'Năm 968', nam: 968 },
  { id: 'doi-do', ten: 'Rồng bay lên Thăng Long', note: 'Năm 1010', nam: 1010 },
  { id: 'nhu-nguyet', ten: 'Bài thơ bên sông Như Nguyệt', note: 'Năm 1077', nam: 1077 },
  { id: 'nguyen-hien', ten: 'Trạng nguyên thả diều', note: 'Năm 1247', nam: 1247 },
  { id: 'tran-quoc-toan', ten: 'Quả cam của Trần Quốc Toản', note: 'Năm 1282', nam: 1282 },
  { id: 'tran-hung-dao', ten: 'Trần Hưng Đạo và rừng cọc', note: 'Năm 1288', nam: 1288 },
  { id: 'le-loi', ten: 'Lê Lợi trả gươm', note: 'Năm 1428', nam: 1428 },
  { id: 'luong-the-vinh', ten: 'Quả bưởi dưới hố sâu', note: 'Năm 1463', nam: 1463 },
  { id: 'quang-trung', ten: 'Quang Trung ăn Tết sớm', note: 'Năm 1789', nam: 1789 },
  { id: 'kinh-thanh-hue', ten: 'Tên nước Việt Nam và Kinh thành Huế', note: 'Năm 1804', nam: 1804 },
  { id: 'ba-dinh', ten: 'Mùa thu Ba Đình', note: 'Năm 1945', nam: 1945 },
  { id: 'dien-bien-phu', ten: 'Xe đạp thồ lên Điện Biên', note: 'Năm 1954', nam: 1954 },
  { id: 'mu-rom', ten: 'Lớp học mũ rơm', note: 'Năm 1965', nam: 1965 },
  { id: 'thong-nhat', ten: 'Ngày đất nước thống nhất', note: 'Năm 1975', nam: 1975 },
  { id: 'so-gao', ten: 'Cuốn sổ gạo', note: 'Năm 1986', nam: 1986 },
  { id: 'xom-nho', ten: 'Cả xóm một chiếc tivi', note: 'Năm 1995', nam: 1995 },
  { id: 'hom-nay', ten: 'Nước mình hôm nay', note: 'Bây giờ', nam: 2025 },
];

export const TOAN: Mon[] = [
  { id: 'keo-gau', ten: 'Kéo gàu giếng làng', note: 'Cộng, trừ' },
  { id: 'dem-dan', ten: 'Đếm đàn trên đồng', note: 'Đếm, chân và đầu' },
  { id: 'di-cho', ten: 'Đi chợ quê', note: 'Tính tiền' },
  { id: 'cau-tre', ten: 'Qua cầu tre', note: 'So sánh, dãy số' },
  { id: 'chia-banh', ten: 'Chia bánh ngày Tết', note: 'Nhân, chia, phân số' },
  { id: 'ga-gay', ten: 'Gà gáy mấy giờ', note: 'Xem đồng hồ' },
];

export const DANH_MUC: Record<Part, Mon[]> = { choi: TRO, lam: DO, chuyen: CHUYEN, toan: TOAN };
export const linkOf = (part: Part, id: string) => `#/${part}/${id}`;
export const monOf = (part: Part, id: string) => DANH_MUC[part].find((m) => m.id === id);

/** Mười kỷ vật trong hộp thiếc: thắng mức nào cũng được ở cả trò chơi, đồ chơi và câu chuyện đi cùng nhau. */
export const KY_VAT: { ten: string; choi: string; lam: string; chuyen: string }[] = [
  { ten: 'Bánh chưng', choi: 'dap-nieu', lam: 'phao-dat', chuyen: 'lang-lieu' },
  { ten: 'Trống đồng', choi: 'nhay-day', lam: 'trong-lon', chuyen: 'hai-ba-trung' },
  { ten: 'Cọc gỗ', choi: 'bach-dang', lam: 'thuyen-giay', chuyen: 'ngo-quyen' },
  { ten: 'Cờ lau', choi: 'co-lau', lam: 'trau-la', chuyen: 'dinh-bo-linh' },
  { ten: 'Sáo diều', choi: 'tha-dieu', lam: 'dieu-giay', chuyen: 'nguyen-hien' },
  { ten: 'Quả cam', choi: 'rong-ran', lam: 'den-ong-sao', chuyen: 'tran-quoc-toan' },
  { ten: 'Quả bưởi', choi: 'ban-bi', lam: 'qua-cau-giay', chuyen: 'luong-the-vinh' },
  { ten: 'Mũ rơm', choi: 'danh-quay', lam: 'con-quay-bia', chuyen: 'mu-rom' },
  { ten: 'Tem phiếu', choi: 'o-an-quan', lam: 'den-lon', chuyen: 'so-gao' },
  { ten: 'Dép tổ ong', choi: 'tat-lon', lam: 'dien-thoai-ong-bo', chuyen: 'xom-nho' },
];
