// Danh mục của Xóm Nhỏ: 5 thể loại, mỗi món đều có 4 mức.
import { CHUYEN_SU } from './chuyen-su.ts';
export type Part = 'choi' | 'tho' | 'lam' | 'chuyen' | 'toan';
export const PARTS: Part[] = ['choi', 'tho', 'lam', 'chuyen', 'toan'];
export const MUC = ['Dễ', 'Trung bình', 'Hơi khó', 'Siêu khó'] as const;

export interface Khu { ten: string; loai: string; loi: string; link: string }
export const KHU: Record<Part, Khu> = {
  choi: { ten: 'Sân đình', loai: 'Trò chơi dân gian', loi: 'Hai mươi chín trò ngày xưa, chơi một mình, hai người hay cả nhóm đều được. Trò nào cũng có hình chỉ cách chơi và ván chơi thử.', link: '#/san-dinh' },
  tho: { ten: 'Đường làng', loai: 'Game 9x, 2k', loi: 'Sáu trò nghịch của tuổi thơ 9x, 2k, dựng 3D. Trò nào cũng có một màn riêng rồi tới đoạn chạy bán sống bán chết về nhà.', link: '#/duong-lang' },
  lam: { ten: 'Hiên nhà ông', loai: 'Làm đồ chơi', loi: 'Tự chọn giấy, cắt, bôi hồ, dán, tô màu. Làm xong thì mang ra sân chơi luôn, rồi làm thật ở nhà.', link: '#/hien-nha' },
  chuyen: { ten: 'Gốc đa', loai: 'Kể chuyện', loi: 'Một trăm ba mươi tư chuyện sử 3D từ thuở Lạc Long Quân, Âu Cơ tới hôm nay, thêm sáu chuyện ngày Tết. Mỗi chuyện mười trang, đọc xong có câu hỏi cho bé.', link: '#/goc-da' },
  toan: { ten: 'Giếng nước', loai: 'Học toán cùng bé', loi: 'Hai mươi sáu bài vừa chơi vừa đếm. Chạm vào con vật để nghe nó kêu thật, trả lời đúng là cả đàn kêu theo.', link: '#/gieng-nuoc' },
};

/** `cau` là câu chuyện ngắn hiện sau mỗi ván. */
/** `tet`: món hay chuyện của ngày Tết, có mục riêng ở đầu trang danh sách. */
export interface Mon { id: string; ten: string; note: string; cau?: string; tet?: boolean }

export const TRO: Mon[] = [
  { id: 'tron-tim-xom', ten: 'Trốn tìm cả xóm', note: '3D, 2 đến 15 bạn, bốn chỗ chơi', cau: 'Múa rối nước có từ thời Lý. Bia chùa Đọi dựng năm 1121 đã tả rùa vàng nổi trên sóng nước chúc mừng nhà vua. Cô Bống trong trò này là một con rối nước khổng lồ.' },
  { id: 'tat-lon', ten: 'Tạt lon', note: 'Ném dép, chạy về vạch', cau: 'Những năm 90, cả xóm có khi chỉ một nhà có tivi. Tối đến ai cũng sang xem chung.' },
  { id: 'nhay-day', ten: 'Nhảy dây theo trống', note: 'Chạm đúng nhịp', cau: 'Năm 40, Hai Bà Trưng dấy binh khởi nghĩa, đóng đô ở Mê Linh.' },
  { id: 'dap-nieu', ten: 'Đập niêu', note: 'Bịt mắt, nghe bạn chỉ', cau: 'Truyền thuyết kể Lang Liêu dâng vua Hùng bánh chưng, bánh giầy làm từ hạt gạo và được truyền ngôi.' },
  { id: 'ban-bi', ten: 'Bắn bi', note: 'Bốn kiểu: vòng, lỗ, tam giác, chạm bi', cau: 'Tương truyền cậu bé Lương Thế Vinh đổ nước vào hố sâu cho quả bưởi nổi lên. Năm 1463 ông đỗ Trạng nguyên.' },
  { id: 'tha-dieu', ten: 'Thả diều', note: 'Giữ dây, né mây giông', cau: 'Tương truyền cậu bé Nguyễn Hiền mê thả diều. Khoa thi năm 1247, cậu đỗ Trạng nguyên khi khoảng 12, 13 tuổi.' },
  { id: 'rong-ran', ten: 'Rồng rắn lên mây', note: 'Dắt đoàn, che cho đuôi', cau: 'Năm 1282, Trần Quốc Toản còn nhỏ nên không được dự hội nghị Bình Than, về nhà tự chiêu mộ quân đánh giặc.' },
  { id: 'danh-quay', ten: 'Đánh quay', note: 'Giữ con quay đứng lâu', cau: 'Từ năm 1965, nhiều trẻ em miền Bắc đội mũ rơm đi học ở nơi sơ tán.' },
  { id: 'co-lau', ten: 'Cờ lau tập trận', note: 'Vẽ đường đi cướp cờ', cau: 'Tương truyền Đinh Bộ Lĩnh thuở nhỏ lấy bông lau làm cờ tập trận. Năm 968 ông lên ngôi, đặt tên nước là Đại Cồ Việt.' },
  { id: 'tron-tim', ten: 'Trốn tìm', note: 'Để ý chỗ nào ló đầu', cau: 'Năm, mười, mười lăm, hai mươi… Trời nhá nhem tối, cả xóm nấp sau đống rơm, chum nước, chờ người đi tìm bước qua là vùng chạy.' },
  { id: 'keo-co', ten: 'Kéo co', note: 'Dô ta đúng nhịp trống', cau: 'Kéo co có mặt trong nhiều hội làng. Năm 2015, nghi lễ và trò chơi kéo co của Việt Nam cùng ba nước bạn được UNESCO ghi danh.' },
  { id: 'lo-co', ten: 'Nhảy lò cò', note: 'Chạm từng ô, chừa ô có ngói', cau: 'Chỉ cần mẩu gạch non vẽ ô xuống sân và một miếng ngói vỡ là chơi được cả buổi chiều.' },
  { id: 'bat-de', ten: 'Bịt mắt bắt dê', note: 'Nghe tiếng be be mà tìm', cau: 'Ở hội làng xưa, có nơi quây sân rồi thả một con dê thật cho hai người bịt mắt vào bắt, cả làng đứng ngoài reo hò.' },
  { id: 'chuyen', ten: 'Chơi chuyền', note: 'Tung bóng, nhặt que', cau: 'Mười que tre và một quả cà hay quả bưởi non là đủ bộ chuyền. Vừa tung vừa đọc: cái mốt, cái mai, con trai, con hến…' },
  { id: 'danh-khang', ten: 'Đánh khăng', note: 'Năm kiểu: đánh xa, có người bắt, tính điểm…', cau: 'Khăng con dài hơn gang tay, khăng cái dài bằng cẳng tay, vót từ cành cây là có bộ khăng. Mỗi làng đo xa gần theo một cách.' },
  { id: 'da-cau', ten: 'Đá cầu', note: 'Tâng cầu, chuyền vòng, qua lưới', cau: 'Quả cầu xưa làm từ đồng xu và lông gà. Ngày Tết, ngày hội, người ta đứng thành vòng, chân đá mà mắt cười.' },
  { id: 'ca-kheo', ten: 'Đi cà kheo', note: 'Giữ thăng bằng, bước cho đều', cau: 'Ở nhiều làng biển, người ta đi cà kheo ra chỗ nước sâu để đẩy te, bắt tép. Từ việc làm mà thành trò vui ngày hội.' },
  { id: 'bao-bo', ten: 'Nhảy bao bố', note: 'Bật đúng lúc, đua về nhất', cau: 'Bao đựng lúa hết gạo thì thành đồ chơi. Đua nhảy bao, người ngã nhiều nhất thường cũng là người cười to nhất.' },
  { id: 'cuop-co', ten: 'Cướp cờ', note: 'Nghe gọi số, lấy cờ chạy về', cau: 'Quản trò gọi số nào thì bạn mang số đó chạy lên. Có khi gọi hai ba số một lúc, cả sân rối tung lên mà cười.' },
  { id: 'nhay-sap', ten: 'Nhảy sạp', note: 'Bước vào khi sạp mở', cau: 'Nhảy sạp gắn với đồng bào Thái, Mường ở Tây Bắc. Đêm hội, tiếng tre gõ nhịp bên bếp lửa, ai cũng được mời vào nhảy.' },
  { id: 'danh-du', ten: 'Đánh đu', note: 'Nhún đúng lúc, đu lên cao', cau: 'Hội xuân nhiều làng dựng đu bằng tre già. Bà Hồ Xuân Hương có hẳn một bài thơ tả cảnh đánh đu.' },
  { id: 'dau-vat', ten: 'Đấu vật', note: 'Nhìn thế người, gạt đúng hướng', cau: 'Hội vật làng Sình ở Huế mở vào mùng 10 tháng Giêng. Đô vật chào nhau trước khi vào keo và đỡ nhau dậy khi xong keo.' },
  { id: 'day-gay', ten: 'Đẩy gậy', note: 'Giữ gậy cho thẳng rồi đẩy', cau: 'Đẩy gậy quen thuộc trong ngày hội của nhiều đồng bào miền núi phía Bắc, nay là môn thi ở nhiều hội thao.' },
  { id: 'danh-phet', ten: 'Đánh phết', note: 'Ba đấu ba, đưa phết vào lỗ', cau: 'Hội phết Hiền Quan ở Phú Thọ gắn với bà Thiều Hoa, nữ tướng của Hai Bà Trưng. Mỗi hội phết có một luật riêng.' },
  { id: 'dung-dang', ten: 'Dung dăng dung dẻ', note: 'Vung tay theo lời, ngồi thụp', cau: 'Nắm tay nhau, vừa đi vừa vung vừa hát. Trò này không có ai thua, chỉ có ai ngồi thụp chậm thì bị cười.' },
  { id: 'keo-cua', ten: 'Kéo cưa lừa xẻ', note: 'Hai thợ kéo cho đều', cau: 'Ngày xưa muốn có ván đóng giường phải nhờ hai người thợ kéo một chiếc cưa dài. Bé ngồi trong lòng bà cũng kéo cưa.' },
  { id: 'bac-kim-thang', ten: 'Bắc kim thang', note: 'Nghe rồi nhắc lại theo thứ tự', cau: 'Bắc kim thang là bài đồng dao của trẻ em Nam Bộ. Mỗi nơi hát và chơi một kiểu, không có luật chung.' },
  { id: 'bach-dang', ten: 'Con nước Bạch Đằng', note: 'Cắm cọc, nhử thuyền', cau: 'Năm 938, Ngô Quyền thắng quân Nam Hán trên sông Bạch Đằng nhờ hiểu con nước lên xuống.' },
  { id: 'o-an-quan', ten: 'Ô ăn quan', note: 'Đấu trí với bạn trong xóm', cau: 'Thời tem phiếu, nhà nào thiếu gạo thì hàng xóm cho vay. Từ năm 1986, đất nước Đổi Mới.' },
];

/** Danh mục Game 9x, 2k: nghịch cho vui trong máy, ngoài đời thì có lời dặn riêng ở thẻ Chơi thật. */
export const THO: Mon[] = [
  { id: 'treu-cho', ten: 'Trêu chó quanh làng', note: 'Ném dép, bắn súng phốc, coi chừng đứt xích', cau: 'Chó ta ngày xưa thả rông khắp xóm, tối ngủ trước cổng giữ nhà. Đứa nào lớn lên ở quê cũng có một lần chạy rớt dép vì chó đuổi.' },
  { id: 'trom-oi', ten: 'Ăn trộm ổi', note: 'Bò trên cành hái ổi, núp khi ông ra', cau: 'Ổi chấm muối ớt là món ăn vặt của cả tuổi thơ 9x. Trái hái ở nhà mình không hiểu sao chẳng ngon bằng.' },
  { id: 'be-ngo', ten: 'Bẻ ngô trộm', note: 'Bò giữa luống ngô, ném đất dụ chú Ba', cau: 'Ngô non nướng trên đống rơm cháy, ăn xong đứa nào miệng cũng đen nhẻm. Mùi ngô nướng là mùi của những buổi chiều chăn trâu.' },
  { id: 'tam-song', ten: 'Tắm sông, ao, hồ', note: 'Té nước, nhảy ùm, bơi bắt bạn', cau: 'Trưa hè, cả xóm ùm xuống khúc sông trước nhà. Có người lớn ngồi canh trên bờ mới được xuống nước, xưa sao nay vậy.' },
  { id: 'phao-giay', ten: 'Pháo giấy ngày hội', note: 'Bắn bong bóng rồi gõ pháo theo trống', cau: 'Một tờ giấy vở gập vài đường, vung tay một cái là nghe BỐP. Pháo giấy kêu bằng hơi, không cần thuốc, không sợ bỏng.' },
  { id: 'nem-bun', ten: 'Ném đất, ném bùn', note: 'Chạy trên ruộng bùn, ngắm ném đón đầu', cau: 'Sau trận mưa, ruộng thành sân chơi. Đứa nào về nhà cũng chỉ còn trắng mỗi hàm răng.' },
];

export const DO: Mon[] = [
  { id: 'qua-cau-giay', ten: 'Quả cầu giấy', note: '5 phút, dễ' },
  { id: 'thuyen-giay', ten: 'Thuyền giấy', note: '5 phút, dễ' },
  { id: 'dien-thoai-ong-bo', ten: 'Điện thoại ống bơ', note: '10 phút, dễ' },
  { id: 'con-quay-bia', ten: 'Con quay bìa', note: '10 phút, dễ' },
  { id: 'trong-lon', ten: 'Trống lon', note: '10 phút, dễ' },
  { id: 'phao-dat', ten: 'Pháo đất', note: '15 phút, dễ' },
  { id: 'trau-la', ten: 'Trâu lá', note: '10 phút, vừa' },
  { id: 'chong-chong', ten: 'Chong chóng', note: '10 phút, dễ' },
  { id: 'to-he', ten: 'Tò he', note: '40 phút, vừa' },
  { id: 'tranh-dong-ho', ten: 'Tranh Đông Hồ', note: '30 phút, vừa' },
  { id: 'mat-na', ten: 'Mặt nạ giấy bồi', note: 'Phơi 1 đến 2 ngày' },
  { id: 'dieu-giay', ten: 'Diều giấy', note: '30 phút, vừa' },
  { id: 'den-lon', ten: 'Đèn lon sữa bò', note: '30 phút, vừa' },
  { id: 'den-ong-sao', ten: 'Đèn ông sao', note: '60 phút, khó' },
  { id: 'bao-li-xi', ten: 'Bao lì xì', note: '10 phút, dễ', tet: true },
  { id: 'canh-dao', ten: 'Cành đào giấy', note: '40 phút, vừa', tet: true },
  { id: 'day-phao', ten: 'Dây pháo giấy', note: '30 phút, dễ', tet: true },
  { id: 'mam-ngu-qua', ten: 'Mâm ngũ quả', note: '40 phút, vừa', tet: true },
  { id: 'neu-nho', ten: 'Cây nêu tí hon', note: '40 phút, vừa', tet: true },
  { id: 'qua-con', ten: 'Quả còn', note: '60 phút, vừa', tet: true },
  { id: 'dau-lan', ten: 'Đầu lân', note: '60 phút, vừa', tet: true },
  { id: 'banh-chung', ten: 'Gói bánh chưng', note: 'Cả ngày, làm cùng cả nhà', tet: true },
];

/** Danh sách nhẹ cho trang Gốc đa; lời kể và sa bàn nằm trong src/stories, chỉ tải khi mở. */
export const CHUYEN: (Mon & { nam: number })[] = [
  { id: 'cay-neu', ten: 'Sự tích cây nêu', note: 'Vì sao Tết phải dựng nêu', nam: 0, tet: true },
  { id: 'ong-tao', ten: 'Ông Táo cưỡi cá chép', note: 'Ngày 23 tháng Chạp', nam: 0, tet: true },
  { id: 'hoa-dao', ten: 'Bà cụ và cây hoa đào', note: 'Vì sao có ngày Tết', nam: 0, tet: true },
  { id: 'hoa-mai', ten: 'Cô Mai áo vàng', note: 'Sự tích hoa mai', nam: 0, tet: true },
  { id: 'muoi-hai-con-giap', ten: 'Cuộc đua mười hai con giáp', note: 'Vì sao Chuột đứng đầu', nam: 0, tet: true },
  { id: 'tet-xom-nho', ten: 'Tết ở Xóm Nhỏ', note: 'Từ 23 tháng Chạp tới mùng Bảy', nam: 0, tet: true },
  { id: 'con-rong-chau-tien', ten: 'Con Rồng cháu Tiên', note: 'Thuở ban đầu', nam: -2879 },
  { id: 'son-tinh-thuy-tinh', ten: 'Sơn Tinh, Thủy Tinh', note: 'Thời Hùng Vương', nam: -1700 },
  { id: 'an-tiem', ten: 'Quả dưa hấu của An Tiêm', note: 'Thời Hùng Vương', nam: -1600 },
  { id: 'lang-lieu', ten: 'Lang Liêu và chiếc bánh', note: 'Thời Hùng Vương', nam: -1500 },
  { id: 'thanh-giong', ten: 'Thánh Gióng cưỡi ngựa sắt', note: 'Thời Hùng Vương', nam: -1200 },
  { id: 'van-lang', ten: 'Nước Văn Lang và trống đồng', note: 'Khoảng thế kỷ 7 trước Công nguyên', nam: -700 },
  { id: 'co-loa', ten: 'An Dương Vương và Loa Thành', note: 'Khoảng năm 257 trước Công nguyên', nam: -257 },
  { id: 'hai-ba-trung', ten: 'Hai Bà Trưng', note: 'Năm 40', nam: 40 },
  { id: 'ba-trieu', ten: 'Bà Triệu cưỡi voi', note: 'Năm 248', nam: 248 },
  { id: 'van-xuan', ten: 'Lý Nam Đế và nước Vạn Xuân', note: 'Năm 544', nam: 544 },
  { id: 'phung-hung', ten: 'Phùng Hưng đánh hổ', note: 'Năm 791', nam: 791 },
  { id: 'ngo-quyen', ten: 'Ngô Quyền và con nước', note: 'Năm 938', nam: 938 },
  { id: 'dinh-bo-linh', ten: 'Cậu bé cờ lau', note: 'Năm 968', nam: 968 },
  { id: 'le-hoan', ten: 'Lê Hoàn khoác áo long bào', note: 'Năm 981', nam: 981 },
  { id: 'doi-do', ten: 'Rồng bay lên Thăng Long', note: 'Năm 1010', nam: 1010 },
  { id: 'nhu-nguyet', ten: 'Bài thơ bên sông Như Nguyệt', note: 'Năm 1077', nam: 1077 },
  { id: 'nguyen-hien', ten: 'Trạng nguyên thả diều', note: 'Năm 1247', nam: 1247 },
  { id: 'tran-quoc-toan', ten: 'Quả cam của Trần Quốc Toản', note: 'Năm 1282', nam: 1282 },
  { id: 'dien-hong', ten: 'Tiếng hô ở điện Diên Hồng', note: 'Năm 1285', nam: 1285 },
  { id: 'tran-hung-dao', ten: 'Trần Hưng Đạo và rừng cọc', note: 'Năm 1288', nam: 1288 },
  { id: 'le-loi', ten: 'Lê Lợi trả gươm', note: 'Năm 1428', nam: 1428 },
  { id: 'luong-the-vinh', ten: 'Quả bưởi dưới hố sâu', note: 'Năm 1463', nam: 1463 },
  { id: 'hoang-sa', ten: 'Những con thuyền ra Hoàng Sa', note: 'Thế kỷ 17 đến 19', nam: 1776 },
  { id: 'quang-trung', ten: 'Quang Trung ăn Tết sớm', note: 'Năm 1789', nam: 1789 },
  { id: 'kinh-thanh-hue', ten: 'Tên nước Việt Nam và Kinh thành Huế', note: 'Năm 1804', nam: 1804 },
  { id: 'ham-nghi', ten: 'Vua Hàm Nghi và chiếu Cần Vương', note: 'Năm 1885', nam: 1885 },
  { id: 'kim-dong', ten: 'Kim Đồng, người đội trưởng nhỏ', note: 'Năm 1943', nam: 1943 },
  { id: 'ba-dinh', ten: 'Mùa thu Ba Đình', note: 'Năm 1945', nam: 1945.67 },
  { id: 'dien-bien-phu', ten: 'Xe đạp thồ lên Điện Biên', note: 'Năm 1954', nam: 1954.35 },
  { id: 'mu-rom', ten: 'Lớp học mũ rơm', note: 'Năm 1965', nam: 1965.7 },
  { id: 'thong-nhat', ten: 'Ngày đất nước thống nhất', note: 'Năm 1975', nam: 1975.33 },
  { id: 'so-gao', ten: 'Cuốn sổ gạo', note: 'Năm 1986', nam: 1986 },
  { id: 'xom-nho', ten: 'Cả xóm một chiếc tivi', note: 'Năm 1995', nam: 1995.9 },
  { id: 'hom-nay', ten: 'Nước mình hôm nay', note: 'Bây giờ', nam: 2025 },
  ...CHUYEN_SU,
].sort((a: Mon & { nam: number }, b: Mon & { nam: number }) => Number(!a.tet) - Number(!b.tet) || a.nam - b.nam);

export const TOAN: Mon[] = [
  { id: 'keo-gau', ten: 'Kéo gàu giếng làng', note: 'Cộng, trừ' },
  { id: 'dem-dan', ten: 'Đếm đàn trên đồng', note: 'Đếm, chân và đầu' },
  { id: 'di-cho', ten: 'Đi chợ quê', note: 'Tính tiền' },
  { id: 'cau-tre', ten: 'Qua cầu tre', note: 'So sánh, dãy số' },
  { id: 'chia-banh', ten: 'Chia bánh ngày Tết', note: 'Nhân, chia, phân số' },
  { id: 'ga-gay', ten: 'Gà gáy mấy giờ', note: 'Xem đồng hồ' },
  { id: 'nghe-dem', ten: 'Nghe tiếng đoán số', note: 'Đếm bằng tai' },
  { id: 'nhat-trung', ten: 'Nhặt trứng gà', note: 'Chục và đơn vị' },
  { id: 'tau-hoa', ten: 'Tàu hỏa qua làng', note: 'Thứ nhất, thứ hai' },
  { id: 'meo-ca', ten: 'Mèo chia cá', note: 'Chẵn và lẻ' },
  { id: 'de-qua-cau', ten: 'Dê đen, dê trắng', note: 'Lớn hơn, bé hơn' },
  { id: 'ech-nhay', ten: 'Ếch nhảy lá sen', note: 'Đếm tới, đếm lùi' },
  { id: 'ruoc-den', ten: 'Rước đèn Trung thu', note: 'Tìm quy luật' },
  { id: 'cho-lon', ten: 'Cho lợn ăn', note: 'Tách và gộp số' },
  { id: 'chim-se', ten: 'Chim sẻ sân đình', note: 'Thêm và bớt' },
  { id: 'xe-khach', ten: 'Xe khách về quê', note: 'Người lên, người xuống' },
  { id: 'ong-hoa', ten: 'Ong đi lấy mật', note: 'Bảng nhân' },
  { id: 'boc-bi', ten: 'Bốc bi trong túi', note: 'Khả năng, biểu đồ' },
  { id: 'dieu-hinh', ten: 'Thả diều đủ hình', note: 'Hình tròn, vuông, tam giác' },
  { id: 'lat-san', ten: 'Lát gạch sân đình', note: 'Chu vi, diện tích' },
  { id: 'cho-xuong', ten: 'Chó con tìm xương', note: 'Trái, phải, tìm đường' },
  { id: 'can-dua', ten: 'Cân dưa ngoài chợ', note: 'Nặng, nhẹ, ki-lô-gam' },
  { id: 'voi-tam', ten: 'Voi con tắm sông', note: 'Đong nước, lít' },
  { id: 'ngua-dua', ten: 'Đua ngựa đường làng', note: 'Quãng đường, ki-lô-mét' },
  { id: 'cu-dem', ten: 'Cú mèo canh đêm', note: 'Từ giờ này tới giờ kia' },
  { id: 'boc-lich', ten: 'Bóc lịch chờ Tết', note: 'Ngày, tuần, tháng' },
];
/** Hai mươi sáu bài toán chia theo điều bé đang học, xếp từ dễ tới khó. */
export const NHOM_TOAN: [ten: string, id: string[]][] = [
  ['Tập đếm', ['nghe-dem', 'dem-dan', 'tau-hoa', 'nhat-trung', 'meo-ca']],
  ['So sánh, tìm quy luật', ['de-qua-cau', 'ech-nhay', 'cau-tre', 'ruoc-den']],
  ['Cộng và trừ', ['keo-gau', 'chim-se', 'xe-khach', 'cho-lon']],
  ['Nhân, chia, đoán bi', ['ong-hoa', 'chia-banh', 'boc-bi']],
  ['Hình và đường đi', ['dieu-hinh', 'cho-xuong', 'lat-san']],
  ['Cân, đong, đo, tính tiền', ['can-dua', 'voi-tam', 'ngua-dua', 'di-cho']],
  ['Giờ và ngày', ['ga-gay', 'cu-dem', 'boc-lich']],
];

export const DANH_MUC: Record<Part, Mon[]> = { choi: TRO, tho: THO, lam: DO, chuyen: CHUYEN, toan: TOAN };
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
