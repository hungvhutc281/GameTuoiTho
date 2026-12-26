// Bài hát thật của từng món đồ chơi và từng trò chơi. Không chép nhạc của người ta về: chỉ ghi mã video, còn nghe thì
// qua trình phát chính thức của YouTube trong khung ở khung-hat.ts, ca sĩ vẫn được tính lượt nghe.
// Mỗi bài đều đã hỏi YouTube là cho nhúng. Có bài hát đúng tên trò thì dùng, không có thì lấy bài gần nhất với trò đó.

/** Mã video, tên bài, người hát, và mã dự phòng nếu video đầu bị gỡ. */
export type Bai = readonly [ma: string, ten: string, ai: string, thay?: string];

const RONG_RAN: Bai = ['OfCsUrAfeG4', 'Rồng rắn lên mây', 'Bé Diễm My', 'gn55N4Z-u1w'], CHONG_CHONG: Bai = ['vdGXecgIAyY', 'Chong chóng xoay', 'Bé Diễm My', '8FD-uC-ieco'];
const THA_DIEU: Bai = ['7p7Ix9Gzn-Q', 'Em đi thả diều', 'Color Kids TV', 'Y_Adnnm2dC4'], RUOC_DEN: Bai = ['lUfgVkzSMBg', 'Rước đèn tháng tám', 'Xuân Mai', 'fE62WxZHK6Y'];
const HONG_DAM: Bai = ['si-Bfb6XrVA', 'Hổng dám đâu', 'Xuân Mai', 'YbJcRreiISA'], TRONG_COM: Bai = ['zydznKLc-IA', 'Trống cơm', 'Bé Khánh Vy', 'IZbuFSEfetw'];
const DI_THUYEN: Bai = ['dnkDnI4y1Vc', 'Em đi chơi thuyền', 'Nhạc thiếu nhi', '38409N9sUhw'], TRO_DAN_GIAN: Bai = ['ieRmCAqrIxs', 'Liên khúc trò chơi dân gian', 'Remix For Kids VN', 'gZ2DrFsLMdE'];
const CHAN_TRAU: Bai = ['msIl3ShvNQU', 'Cậu bé chăn trâu', 'Gấu Bông', 'QZbxZbA2NR0'], TRONG_HOI: Bai = ['N4J09dI5ZtM', 'Trống hội', 'Nhà hát Tuồng Việt Nam', 'xY9hI2s2btA'];
const MUA_LAN: Bai = ['nPWU7sYWmII', 'Thùng thình, múa lân ông Địa', 'BHMEDIA', 'c2tuTltgOD0'], TET_QUE_EM: Bai = ['3c4LuWYp_UA', 'Ngày Tết quê em', 'Thanh Ngọc'], MUA_XUAN: Bai = ['fKTIjO0xtUY', 'Mùa xuân ơi', 'Bảo An', 'KsJN09CCYmc'];

const BAI: Record<string, Bai> = {
  // Làm đồ chơi
  'den-ong-sao': ['TcKxFTy2iLU', 'Chiếc đèn ông sao', 'Đội Sơn ca, Đài Tiếng nói Việt Nam', 'g40y_5YiGKc'],
  'den-lon': RUOC_DEN, 'mat-na': MUA_LAN, 'dieu-giay': THA_DIEU, 'chong-chong': CHONG_CHONG, 'con-quay-bia': ['jpJuJ6VrvK0', 'Chong chóng quay quay', 'Yoyo Funny', 'vdGXecgIAyY'],
  'thuyen-giay': DI_THUYEN, 'trong-lon': TRONG_COM, 'trau-la': ['VjOlwM9f3mM', 'Con trâu', 'BillTV', 'msIl3ShvNQU'], 'qua-cau-giay': HONG_DAM,
  'to-he': ['y6MjGLrgDPQ', 'Đội kèn tí hon', 'Xuân Mai'], 'tranh-dong-ho': ['f7TBmxNZD6A', 'Gà trống, mèo con và cún con', 'Candy Ngọc Hà'],
  'phao-dat': ['WiCpJtLSM1w', 'Tập tầm vông, nu na nu nống', 'BHMEDIA', 'ieRmCAqrIxs'], 'dien-thoai-ong-bo': ['V1leH4e09LA', 'Giờ ra chơi', '4Kid TV', 'E0rmVh_DeDo'],
  'banh-chung': ['vR66vvxw2qg', 'Bánh chưng xanh', 'Bé Bảo Trân', 's7bvvneF8kI'], 'bao-li-xi': ['D4piiVPN4-k', 'Bé chúc Tết', 'Bé Khánh Vy', '7aTdOFXOPlA'], 'canh-dao': MUA_XUAN, 'day-phao': TET_QUE_EM, 'neu-nho': TET_QUE_EM,
  'dau-lan': MUA_LAN, 'qua-con': ['wuV5oRvOQxA', 'Inh lả ơi', 'Hương Ly', 'W3rS8iKSGb0'], 'mam-ngu-qua': ['oa9f_JKz2kg', 'Quả gì', 'BHMEDIA', 'PSxfmkDm6RA'],

  // Trò chơi dân gian
  'rong-ran': RONG_RAN, 'dung-dang': ['rASZFdItGGg', 'Dung dăng dung dẻ', 'BHMEDIA', 'gZ2DrFsLMdE'], 'keo-cua': ['Vnr-uVMhFkQ', 'Kéo cưa lừa xẻ', 'Chị Kẹo Ngọt'], 'bac-kim-thang': ['n8N9eRqiuwU', 'Bắc kim thang', 'Bé Khánh Vy', 'wwDvUP4GEQs'],
  'keo-co': ['uDj0gP8avNk', 'Kéo co', 'LALATV', 'Dyx5-VHp-2g'], 'lo-co': ['BgcD2YicnC0', 'Nhảy lò cò', 'Bé Đan Thư', 'AThVnGIsHX4'], 'o-an-quan': ['jPYA4okcxfc', 'Ô ăn quan', 'Bé Quỳnh Anh'],
  'bat-de': ['99TdyQfAYJY', 'Bịt mắt bắt dê', 'Bé Bồ Câu', '5P6kk8__ycY'], 'chuyen': ['Cs4Zc5e40tY', 'Chơi chuyền', 'Symbol Media'], 'nhay-sap': ['W3rS8iKSGb0', 'Nhạc múa sạp, Inh lả ơi', 'A Xô', 'wuV5oRvOQxA'],
  'tron-tim-xom': ['gZ2DrFsLMdE', 'Chơi năm mười', 'Remix For Kids VN', 'E0rmVh_DeDo'], 'tron-tim': ['E0rmVh_DeDo', 'Oẳn tù tì, chơi năm mười', 'Baby TV', 'gZ2DrFsLMdE'],
  'tha-dieu': THA_DIEU, 'nhay-day': HONG_DAM, 'da-cau': HONG_DAM, 'ban-bi': HONG_DAM, 'tat-lon': ['V1leH4e09LA', 'Giờ ra chơi', '4Kid TV', 'ieRmCAqrIxs'], 'danh-quay': ['jpJuJ6VrvK0', 'Chong chóng quay quay', 'Yoyo Funny', 'vdGXecgIAyY'],
  'danh-khang': TRO_DAN_GIAN, 'bao-bo': TRO_DAN_GIAN, 'cuop-co': TRO_DAN_GIAN, 'ca-kheo': MUA_LAN, 'dap-nieu': MUA_LAN, 'danh-du': ['MuajB6fvvYc', 'Bé đi chơi đu quay', 'Nhạc thiếu nhi'],
  'co-lau': CHAN_TRAU, 'bach-dang': ['lEDzHvQ6i9U', 'Bạch Đằng Giang', 'Truyền hình Quảng Ninh'], 'dau-vat': ['tEA66ucQcV8', 'Vui hội vật làng Sình', 'Thành phố Huế', 'N4J09dI5ZtM'], 'danh-phet': TRONG_HOI, 'day-gay': TRONG_HOI,

  // Game 9x, 2k
  'treu-cho': ['9X_4-iBYM04', 'Cún con lon ton', 'Giai điệu Bé thơ', 'f7TBmxNZD6A'], 'trom-oi': ['s0zCLELa5xU', 'Vườn cây của ba', 'Xuân Mai'], 'be-ngo': ['wDJ302BY6tU', 'Quả bắp', 'Gam and Gil Kids'],
  'tam-song': ['zw14u0u6s4c', 'Khúc hát sông quê', 'Anh Thơ', 'VcqMV3Fp5hs'], 'phao-giay': TET_QUE_EM, 'nem-bun': CHAN_TRAU,
};

export const baiCua = (id: string): Bai | undefined => BAI[id];
export const CO_BAI = Object.keys(BAI);
