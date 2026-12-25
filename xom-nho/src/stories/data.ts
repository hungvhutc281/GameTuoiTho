// Lời kể, nhãn độ tin cậy và câu đố của 26 chuyện.
// `loai` nói rõ chuyện nào là sử, chuyện nào là truyền thuyết hay lời kể dân gian.
export interface Tale {
  loai: 'Truyền thuyết' | 'Khảo cổ và truyền thuyết' | 'Chính sử' | 'Chính sử và lời kể' | 'Tư liệu' | 'Đời sống';
  ke: [string, string, string];
  /** Sự việc gắn với một năm chắc chắn, dùng để tự sinh câu đố. */
  viec?: [viec: string, nam: number];
  ai?: [hoi: string, ten: string];
  /** Hỏi, đáp án đúng, ba đáp án nhiễu, lời giải. */
  do: [string, string, [string, string, string], string][];
  nguon?: [string, string][];
}

export const TALES: Record<string, Tale> = {
  'con-rong-chau-tien': {
    loai: 'Truyền thuyết',
    ke: ['Thuở xa xưa, Lạc Long Quân giống Rồng sống ở biển gặp nàng Âu Cơ giống Tiên sống trên núi. Hai người thương nhau rồi nên vợ nên chồng.', 'Âu Cơ sinh ra một cái bọc có trăm trứng. Trăm trứng nở thành trăm người con khỏe mạnh, lớn nhanh như thổi.', 'Năm mươi con theo cha xuống biển, năm mươi con theo mẹ lên núi, khi có việc thì giúp nhau. Người con cả làm vua, xưng là Hùng Vương. Vì thế người Việt gọi nhau là đồng bào, nghĩa là cùng một bọc.'],
    ai: ['Trong truyền thuyết, ai sinh ra bọc trăm trứng?', 'Âu Cơ'],
    do: [['Âu Cơ sinh ra bọc có bao nhiêu trứng?', 'Một trăm', ['Năm mươi', 'Mười hai', 'Mười tám'], 'Truyền thuyết kể về bọc trăm trứng.'], ['Lạc Long Quân thuộc giống gì?', 'Rồng', ['Tiên', 'Rùa', 'Hổ'], 'Cha là Rồng ở biển, mẹ là Tiên trên núi.'], ['Hai chữ "đồng bào" nghĩa là gì?', 'Cùng một bọc', ['Cùng một làng', 'Cùng một ruộng', 'Cùng một họ'], 'Đồng là cùng, bào là cái bọc.']],
  },
  'lang-lieu': {
    loai: 'Truyền thuyết',
    ke: ['Vua Hùng muốn chọn người nối ngôi. Vua nói: ai dâng lễ vật ý nghĩa nhất trong ngày giỗ tổ tiên thì vua truyền ngôi.', 'Các anh đi khắp nơi tìm của ngon vật lạ. Lang Liêu nghèo, trong nhà chỉ có gạo, đậu và lá dong ngoài vườn.', 'Chàng gói bánh chưng vuông tượng đất, giã bánh giầy tròn tượng trời. Vua nếm bánh, hiểu tấm lòng của chàng và truyền ngôi cho. Từ đó Tết nào nhà mình cũng gói bánh.'],
    ai: ['Trong truyền thuyết, ai làm ra bánh chưng, bánh giầy?', 'Lang Liêu'],
    do: [['Bánh chưng hình vuông tượng trưng cho gì?', 'Đất', ['Trời', 'Biển', 'Mặt trăng'], 'Bánh chưng vuông là đất, bánh giầy tròn là trời.'], ['Bánh chưng làm từ hạt gì là chính?', 'Gạo nếp', ['Ngô', 'Lúa mì', 'Đậu phộng'], 'Bánh gói bằng gạo nếp, nhân đậu xanh và thịt.'], ['Vua Hùng chọn Lang Liêu vì điều gì?', 'Lễ vật có ý nghĩa', ['Lễ vật đắt nhất', 'Chàng khỏe nhất', 'Chàng lớn tuổi nhất'], 'Món bánh giản dị mà chứa lòng biết ơn đất trời, cha mẹ.']],
  },
  'thanh-giong': {
    loai: 'Truyền thuyết',
    ke: ['Ở làng Phù Đổng có cậu bé lên ba vẫn chưa biết nói. Nghe sứ giả tìm người đánh giặc, cậu bỗng cất tiếng xin vua một con ngựa sắt.', 'Cả làng góp gạo nuôi, cậu lớn vụt thành tráng sĩ. Gióng cưỡi ngựa sắt phun lửa ra trận. Roi gãy, chàng nhổ tre bên đường đánh tiếp.', 'Giặc tan, Gióng lên núi Sóc, cởi áo giáp để lại rồi cùng ngựa bay về trời. Hội Gióng hằng năm được UNESCO ghi danh năm 2010.'],
    ai: ['Trong truyền thuyết, ai cưỡi ngựa sắt nhổ tre đánh giặc?', 'Thánh Gióng'],
    do: [['Khi roi sắt gãy, Gióng nhổ cây gì?', 'Tre', ['Cau', 'Đa', 'Chuối'], 'Gióng nhổ tre bên đường làm vũ khí.'], ['Gióng quê ở làng nào?', 'Phù Đổng', ['Mê Linh', 'Đường Lâm', 'Cổ Loa'], 'Vì thế người ta còn gọi là Phù Đổng Thiên Vương.'], ['Ai đã góp gạo nuôi Gióng?', 'Cả làng', ['Chỉ có nhà vua', 'Các vị tiên', 'Một phú ông'], 'Sức mạnh của Gióng do cả làng góp lại.']],
    nguon: [['Wikipedia tiếng Việt: Hội Gióng', 'https://vi.wikipedia.org/wiki/H%E1%BB%99i_Gi%C3%B3ng']],
  },
  'van-lang': {
    loai: 'Khảo cổ và truyền thuyết',
    ke: ['Nhà nước đầu tiên của người Việt cổ gọi là Văn Lang, do các vua Hùng đứng đầu. Sách sử cho là khoảng thế kỷ 7 trước Công nguyên.', 'Người thời ấy đúc đồng rất giỏi. Mặt trống đồng Đông Sơn khắc ngôi sao ở giữa, quanh là chim, hươu và người đội mũ lông chim nhảy múa.', 'Họ trồng lúa nước, ở nhà sàn, đi lại bằng thuyền. Mùng 10 tháng Ba âm lịch hằng năm, cả nước làm giỗ Tổ Hùng Vương.'],
    ai: ['Ai đứng đầu nước Văn Lang?', 'Các vua Hùng'],
    do: [['Giữa mặt trống đồng Đông Sơn có hình gì?', 'Ngôi sao nhiều cánh', ['Con rồng', 'Bông sen', 'Con rùa'], 'Ngôi sao ở giữa thường được hiểu là mặt trời.'], ['Giỗ Tổ Hùng Vương là ngày nào?', 'Mùng 10 tháng Ba âm lịch', ['Mùng 5 tháng Năm âm lịch', 'Rằm tháng Tám', 'Mùng 1 tháng Giêng'], '"Dù ai đi ngược về xuôi, nhớ ngày giỗ Tổ mùng mười tháng ba."'], ['Người Văn Lang sống chủ yếu bằng nghề gì?', 'Trồng lúa nước', ['Đào vàng', 'Nuôi lạc đà', 'Làm giấy'], 'Hạt gạo nuôi người Việt từ thời ấy tới giờ.']],
    nguon: [['Báo Nhân Dân: Vua Hùng trong đời sống tâm linh', 'https://nhandan.vn/vua-hung-trong-doi-song-tam-linh-nguoi-viet-post529644.html']],
  },
  'co-loa': {
    loai: 'Khảo cổ và truyền thuyết',
    ke: ['Sau thời vua Hùng, Thục Phán lên ngôi, xưng là An Dương Vương, đặt tên nước là Âu Lạc. Vua cho đắp thành Cổ Loa nhiều vòng xoáy như vỏ ốc.', 'Tướng Cao Lỗ chế ra loại nỏ bắn nhiều mũi tên một lần. Năm 1959, người ta đào được ở Cổ Loa rất nhiều mũi tên đồng.', 'Truyền thuyết kể thần Rùa Vàng giúp vua xây thành và cho móng làm lẫy nỏ. Vì tin người quá mà lơ là, vua mất nỏ rồi mất nước. Dấu thành nay vẫn còn ở Hà Nội.'],
    ai: ['Ai cho xây thành Cổ Loa?', 'An Dương Vương'],
    do: [['Thành Cổ Loa có hình giống con gì?', 'Con ốc', ['Con rồng', 'Con cá', 'Con bướm'], 'Nhiều vòng thành xoáy vào nhau nên gọi là Loa Thành, loa là ốc.'], ['Nước của An Dương Vương tên là gì?', 'Âu Lạc', ['Vạn Xuân', 'Đại Việt', 'Đại Cồ Việt'], 'Âu Lạc nối tiếp nước Văn Lang.'], ['Trong truyền thuyết, con vật nào giúp vua xây thành?', 'Rùa Vàng', ['Chim Lạc', 'Voi trắng', 'Cá chép'], 'Thần Kim Quy là Rùa Vàng.']],
    nguon: [['Wikipedia: Âu Lạc', 'https://en.wikipedia.org/wiki/%C3%82u_L%E1%BA%A1c'], ['VnExpress: Bí mật về nỏ thần', 'https://vnexpress.net/bi-mat-ve-no-than-lien-chau-2414166.html']],
  },
  'hai-ba-trung': {
    loai: 'Chính sử',
    ke: ['Đất nước bị nhà Hán đô hộ, dân khổ cực. Ở Mê Linh có hai chị em Trưng Trắc và Trưng Nhị nuôi chí giành lại non sông.', 'Mùa xuân năm 40, trống nổi lên, người khắp nơi kéo về theo hai bà. Tục truyền hai bà cưỡi voi ra trận.', 'Khởi nghĩa thắng lợi. Trưng Trắc lên làm vua, đóng đô ở Mê Linh. Hai bà giữ nước được khoảng ba năm, và được nhớ ơn tới tận bây giờ.'],
    viec: ['Hai Bà Trưng dấy binh khởi nghĩa', 40], ai: ['Ai đóng đô ở Mê Linh sau khi khởi nghĩa thắng lợi?', 'Trưng Trắc'],
    do: [['Hai Bà Trưng chống lại nhà nào?', 'Nhà Hán', ['Nhà Tống', 'Nhà Nguyên', 'Nhà Thanh'], 'Năm 40, nước ta đang bị nhà Hán đô hộ.'], ['Hai Bà Trưng là gì của nhau?', 'Hai chị em', ['Hai mẹ con', 'Hai bà cháu', 'Hai người hàng xóm'], 'Chị là Trưng Trắc, em là Trưng Nhị.'], ['Hai bà đóng đô ở đâu?', 'Mê Linh', ['Hoa Lư', 'Thăng Long', 'Phú Xuân'], 'Mê Linh là quê hương của hai bà.']],
  },
  'ba-trieu': {
    loai: 'Chính sử và lời kể',
    ke: ['Hai trăm năm sau Hai Bà Trưng, đất nước lại chịu ách nhà Ngô. Ở vùng núi Nưa, Thanh Hóa có cô gái Triệu Thị Trinh khỏe mạnh, gan dạ.', 'Có người khuyên cô lấy chồng, cô đáp: "Tôi muốn cưỡi cơn gió mạnh, đạp luồng sóng dữ, chém cá kình ở biển Đông".', 'Năm 248, cô cùng anh là Triệu Quốc Đạt khởi nghĩa. Lời kể tả Bà Triệu mặc áo giáp vàng, cưỡi voi ra trận khiến quân Ngô khiếp sợ.'],
    viec: ['Bà Triệu khởi nghĩa ở núi Nưa', 248], ai: ['Ai nói câu "Tôi muốn cưỡi cơn gió mạnh, đạp luồng sóng dữ"?', 'Bà Triệu'],
    do: [['Bà Triệu khởi nghĩa ở vùng nào?', 'Thanh Hóa', ['Huế', 'Cà Mau', 'Lạng Sơn'], 'Căn cứ của bà ở núi Nưa, Thanh Hóa.'], ['Bà Triệu chống lại quân nào?', 'Quân Ngô', ['Quân Nguyên', 'Quân Thanh', 'Quân Minh'], 'Khi ấy nước ta bị nhà Đông Ngô đô hộ.'], ['Lời kể tả Bà Triệu cưỡi con gì ra trận?', 'Voi', ['Trâu', 'Ngựa sắt', 'Rồng'], 'Hình ảnh Bà Triệu cưỡi voi có trong ca dao và tranh dân gian.']],
    nguon: [['VTC News: Bà Triệu mang họ gì', 'https://vtcnews.vn/ba-trieu-mang-ho-gi-ar929865.html']],
  },
  'van-xuan': {
    loai: 'Chính sử',
    ke: ['Năm 542, Lý Bí tập hợp hào kiệt nổi dậy đuổi quân nhà Lương. Chưa đầy ba tháng, quân đô hộ phải bỏ chạy.', 'Đầu năm 544, ông lên ngôi, gọi là Lý Nam Đế, đặt tên nước là Vạn Xuân với mong ước đất nước vui như vạn mùa xuân.', 'Vua cho dựng chùa Khai Quốc, nghĩa là mở nước. Ngôi chùa ấy nay là chùa Trấn Quốc bên Hồ Tây, Hà Nội.'],
    viec: ['Lý Nam Đế đặt tên nước là Vạn Xuân', 544], ai: ['Ai đặt tên nước là Vạn Xuân?', 'Lý Nam Đế'],
    do: [['Tên Vạn Xuân gửi mong ước gì?', 'Đất nước mãi vui như mùa xuân', ['Nước có nhiều hoa quả', 'Mùa đông mau hết', 'Vua sống vạn tuổi'], 'Vạn Xuân nghĩa là vạn mùa xuân.'], ['Chùa Khai Quốc ngày nay tên là gì?', 'Chùa Trấn Quốc', ['Chùa Một Cột', 'Chùa Thiên Mụ', 'Chùa Hương'], 'Chùa Trấn Quốc nằm bên Hồ Tây.'], ['Lý Bí nổi dậy đuổi quân nhà nào?', 'Nhà Lương', ['Nhà Hán', 'Nhà Minh', 'Nhà Tống'], 'Khởi nghĩa Lý Bí năm 542 đuổi quân Lương.']],
    nguon: [['Cổng TTĐT Thủ đô: Lý Nam Đế', 'https://thanglong.chinhphu.vn/english/ly-nam-de-founder-of-the-state-of-van-xuan-110230.htm']],
  },
  'ngo-quyen': {
    loai: 'Chính sử',
    ke: ['Quân Nam Hán kéo thuyền lớn tới cửa sông Bạch Đằng. Ngô Quyền hiểu con nước, cho đẽo cọc gỗ nhọn cắm xuống lòng sông.', 'Nước lên che kín bãi cọc. Thuyền nhẹ của ta ra khiêu chiến rồi giả thua, dụ thuyền giặc đuổi sâu vào trong.', 'Nước rút, cọc nhô lên, thuyền giặc mắc kẹt. Quân ta đổ ra đánh, thắng lớn. Năm 938, nước ta thoát khỏi hơn nghìn năm bị đô hộ.'],
    viec: ['Ngô Quyền thắng quân Nam Hán trên sông Bạch Đằng', 938], ai: ['Ai đánh thắng quân Nam Hán trên sông Bạch Đằng?', 'Ngô Quyền'],
    do: [['Ngô Quyền lợi dụng điều gì của con sông?', 'Thủy triều lên xuống', ['Nước lạnh buốt', 'Cá sấu', 'Thác ghềnh'], 'Nước lên che cọc, nước rút cọc nhô lên.'], ['Dưới lòng sông Bạch Đằng, quân ta cắm gì?', 'Cọc gỗ nhọn', ['Lưới cá', 'Tảng đá', 'Thuyền chìm'], 'Bãi cọc giữ chặt thuyền giặc.'], ['Trận Bạch Đằng năm 938 chấm dứt điều gì?', 'Hơn nghìn năm bị đô hộ', ['Một cơn lũ lớn', 'Nạn đói', 'Cuộc chiến với nhà Nguyên'], 'Từ đây đất nước bước vào thời tự chủ.']],
  },
  'dinh-bo-linh': {
    loai: 'Chính sử và lời kể',
    ke: ['Tương truyền ở vùng núi đá Hoa Lư có cậu bé chăn trâu Đinh Bộ Lĩnh hay bẻ bông lau làm cờ, bày trận với bạn.', 'Cậu chia hai phe, chỉ huy đâu ra đấy nên bạn bè đều phục, khoanh tay làm kiệu rước như rước vua.', 'Lớn lên gặp lúc nước chia thành 12 sứ quân, ông đi dẹp yên. Năm 968, ông lên ngôi, đặt tên nước là Đại Cồ Việt, đóng đô ở Hoa Lư.'],
    viec: ['Đinh Bộ Lĩnh lên ngôi, đặt tên nước là Đại Cồ Việt', 968], ai: ['Ai dẹp yên 12 sứ quân?', 'Đinh Bộ Lĩnh'],
    do: [['Cậu bé Đinh Bộ Lĩnh lấy gì làm cờ?', 'Bông lau', ['Lá chuối', 'Khăn tay', 'Lông gà'], 'Vì thế có chuyện cờ lau tập trận.'], ['Kinh đô nước Đại Cồ Việt ở đâu?', 'Hoa Lư', ['Thăng Long', 'Phú Xuân', 'Cổ Loa'], 'Hoa Lư nay thuộc Ninh Bình, có núi đá bao quanh.'], ['Khi ấy đất nước bị chia thành mấy sứ quân?', '12', ['3', '5', '100'], 'Sử gọi là loạn 12 sứ quân.']],
  },
  'doi-do': {
    loai: 'Chính sử và lời kể',
    ke: ['Kinh đô Hoa Lư có núi che chở nhưng chật hẹp. Vua Lý Thái Tổ viết Chiếu dời đô, muốn tìm nơi rộng rãi cho muôn dân làm ăn.', 'Năm 1010, đoàn thuyền ngự ngược dòng tới thành Đại La bên sông Hồng.', 'Tương truyền khi thuyền vừa cập bến, rồng vàng hiện lên bay vút. Vua bèn đổi tên Đại La thành Thăng Long, nghĩa là rồng bay lên. Nơi ấy nay là Hà Nội.'],
    viec: ['Lý Thái Tổ dời đô ra Thăng Long', 1010], ai: ['Ai viết Chiếu dời đô?', 'Lý Thái Tổ'],
    do: [['Thăng Long nghĩa là gì?', 'Rồng bay lên', ['Thành phố lớn', 'Sông đỏ', 'Hồ nước xanh'], 'Thăng là bay lên, long là rồng.'], ['Vua dời đô từ đâu tới Đại La?', 'Hoa Lư', ['Huế', 'Mê Linh', 'Cổ Loa'], 'Hoa Lư là kinh đô thời Đinh và Tiền Lê.'], ['Thăng Long ngày nay là thành phố nào?', 'Hà Nội', ['Hải Phòng', 'Đà Nẵng', 'Cần Thơ'], 'Năm 2010, Hà Nội kỷ niệm 1000 năm Thăng Long.']],
    nguon: [['Cổng TTĐT Thủ đô: Chiếu dời đô', 'https://thanglong.chinhphu.vn/english/the-royal-edict-on-the-transfer-of-the-capital-of-thang-long-in-the-year-1010-110109.htm']],
  },
  'nhu-nguyet': {
    loai: 'Chính sử và lời kể',
    ke: ['Năm 1077, quân Tống do Quách Quỳ chỉ huy kéo sang. Lý Thường Kiệt cho dựng chiến lũy tre dài bên bờ nam sông Như Nguyệt.', 'Tương truyền một đêm, từ trong đền ven sông vang lên bài thơ "Sông núi nước Nam vua Nam ở". Quân ta nghe xong thêm vững lòng.', 'Quân Tống không qua nổi sông. Lý Thường Kiệt chủ động đề nghị hòa để hai bên bớt đổ máu. Quân Tống rút về.'],
    viec: ['Lý Thường Kiệt chặn quân Tống ở sông Như Nguyệt', 1077], ai: ['Ai chặn quân Tống ở sông Như Nguyệt?', 'Lý Thường Kiệt'],
    do: [['Bài thơ bên sông Như Nguyệt mở đầu thế nào?', 'Sông núi nước Nam vua Nam ở', ['Trong đầm gì đẹp bằng sen', 'Công cha như núi Thái Sơn', 'Bầu ơi thương lấy bí cùng'], 'Bài thơ thường gọi là Nam quốc sơn hà.'], ['Quân ta dựng gì bên sông để chặn giặc?', 'Chiến lũy', ['Cầu tre', 'Đập nước', 'Ngọn hải đăng'], 'Chiến lũy chạy dài theo bờ nam sông.'], ['Trận Như Nguyệt kết thúc ra sao?', 'Ta đề nghị hòa, quân Tống rút', ['Hai bên thề đánh mãi', 'Quân Tống ở lại', 'Vua nhà Tống sang chơi'], 'Thắng thế mà vẫn giảng hòa để giữ yên lâu dài.']],
    nguon: [['Báo SGGP: Lý Thường Kiệt', 'https://www.sggp.org.vn/ly-thuong-kiet-khi-phach-tuyen-ngon-doc-lap-post466799.html']],
  },
  'nguyen-hien': {
    loai: 'Chính sử và lời kể',
    ke: ['Tương truyền có cậu bé Nguyễn Hiền rất mê thả diều. Nhà nghèo, cậu đi chăn trâu mà lòng vẫn ham học.', 'Không có tiền tới lớp, cậu đứng ngoài hiên nghe thầy giảng, tối mượn vở của bạn về đọc.', 'Khoa thi năm 1247, cậu đỗ Trạng nguyên khi khoảng 12, 13 tuổi, trẻ nhất trong sử khoa cử nước ta. Cánh diều vẫn bay trên bờ đê làng cũ.'],
    viec: ['Nguyễn Hiền đỗ Trạng nguyên', 1247], ai: ['Ai là Trạng nguyên trẻ nhất nước ta?', 'Nguyễn Hiền'],
    do: [['Trạng nguyên là gì?', 'Người đỗ đầu kỳ thi của triều đình', ['Người chỉ huy quân đội', 'Người thả diều giỏi nhất', 'Thầy giáo của vua'], 'Trạng nguyên là người đỗ cao nhất.'], ['Thuở nhỏ Nguyễn Hiền mê trò gì?', 'Thả diều', ['Bắn bi', 'Ô ăn quan', 'Đánh quay'], 'Vì thế có chuyện Ông Trạng thả diều.'], ['Nguyễn Hiền học bằng cách nào khi nhà nghèo?', 'Đứng ngoài nghe giảng, mượn vở bạn', ['Mua thật nhiều sách', 'Chờ lớn mới học', 'Nhờ bạn làm bài hộ'], 'Thiếu thốn nhưng cậu vẫn tìm ra cách học.']],
  },
  'tran-quoc-toan': {
    loai: 'Chính sử và lời kể',
    ke: ['Năm 1282, vua Trần họp ở bến Bình Than bàn cách chống quân Nguyên. Trần Quốc Toản còn nhỏ nên không được dự.', 'Vua ban cho cậu một quả cam. Vừa tức vừa lo việc nước, cậu bóp nát quả cam trong tay lúc nào không hay.', 'Cậu về nhà tập hợp hơn nghìn người, sắm vũ khí, dựng cờ thêu sáu chữ: Phá cường địch, báo hoàng ân. Nghĩa là phá giặc mạnh, đền ơn vua.'],
    viec: ['Vua Trần họp ở bến Bình Than, Trần Quốc Toản bóp nát quả cam', 1282], ai: ['Ai bóp nát quả cam vì lo việc nước?', 'Trần Quốc Toản'],
    do: [['Hội nghị năm 1282 họp ở đâu?', 'Bến Bình Than', ['Điện Diên Hồng', 'Núi Nưa', 'Hồ Gươm'], 'Vua họp các vương hầu trên bến Bình Than.'], ['Trên cờ của Trần Quốc Toản thêu mấy chữ?', 'Sáu chữ', ['Bốn chữ', 'Mười chữ', 'Hai chữ'], 'Phá cường địch, báo hoàng ân là sáu chữ.'], ['Vì sao Trần Quốc Toản không được dự họp?', 'Vì còn nhỏ tuổi', ['Vì đến muộn', 'Vì bị ốm', 'Vì không biết chữ'], 'Cậu còn thiếu niên nên vua thương mà chưa cho dự.']],
  },
  'tran-hung-dao': {
    loai: 'Chính sử',
    ke: ['Quân Nguyên từng làm nhiều nước khiếp sợ, ba lần kéo sang Đại Việt. Lần thứ ba, thuyền giặc rút về theo đường sông Bạch Đằng.', 'Trần Hưng Đạo dùng lại kế của Ngô Quyền 350 năm trước. Cọc nhọn cắm dưới sông, nước rút thì thuyền giặc kẹt lại, bè lửa trôi tới.', 'Ngày 9 tháng 4 năm 1288, quân ta thắng lớn, tướng Ô Mã Nhi bị bắt. Hưng Đạo Vương dặn vua: khoan thư sức dân là kế sâu rễ bền gốc.'],
    viec: ['Trần Hưng Đạo thắng quân Nguyên trên sông Bạch Đằng', 1288], ai: ['Ai chỉ huy đánh tan quân Nguyên trên sông Bạch Đằng?', 'Trần Hưng Đạo'],
    do: [['Quân Nguyên kéo sang nước ta mấy lần?', 'Ba lần', ['Một lần', 'Bảy lần', 'Mười lần'], 'Cả ba lần quân dân nhà Trần đều thắng.'], ['Trần Hưng Đạo dùng lại kế cắm cọc của ai?', 'Ngô Quyền', ['Lê Lợi', 'Quang Trung', 'Hai Bà Trưng'], 'Ngô Quyền dùng kế này năm 938.'], ['Tướng thủy quân nào của giặc bị bắt?', 'Ô Mã Nhi', ['Quách Quỳ', 'Tô Định', 'Mã Viện'], 'Ô Mã Nhi bị bắt trong trận Bạch Đằng 1288.']],
    nguon: [['Wikipedia: Battle of Bạch Đằng (1288)', 'https://en.wikipedia.org/wiki/Battle_of_B%E1%BA%A1ch_%C4%90%E1%BA%B1ng_(1288)']],
  },
  'le-loi': {
    loai: 'Chính sử và lời kể',
    ke: ['Lê Lợi dấy nghĩa ở Lam Sơn từ năm 1418, gian khổ mười năm mới đuổi hết quân Minh. Năm 1428, ông lên ngôi vua. Nguyễn Trãi viết Bình Ngô đại cáo.', 'Truyền thuyết kể, có lần vua dạo thuyền trên hồ Lục Thủy, Rùa Vàng nổi lên xin lại thanh gươm báu đã cho mượn đánh giặc.', 'Vua trao gươm, rùa ngậm lấy rồi lặn xuống. Từ đó hồ mang tên Hoàn Kiếm, nghĩa là trả gươm. Đất nước yên thì gươm được cất đi.'],
    viec: ['Lê Lợi lên ngôi vua sau khi đuổi quân Minh', 1428], ai: ['Ai trả gươm cho Rùa Vàng trong truyền thuyết?', 'Lê Lợi'],
    do: [['Hoàn Kiếm nghĩa là gì?', 'Trả gươm', ['Tìm gươm', 'Rèn gươm', 'Giấu gươm'], 'Hoàn là trả lại, kiếm là gươm.'], ['Khởi nghĩa Lam Sơn kéo dài khoảng bao lâu?', 'Mười năm', ['Mười ngày', 'Một năm', 'Một trăm năm'], 'Từ năm 1418 tới năm 1427.'], ['Ai viết Bình Ngô đại cáo?', 'Nguyễn Trãi', ['Nguyễn Du', 'Lý Thường Kiệt', 'Trần Hưng Đạo'], 'Nguyễn Trãi viết thay lời Lê Lợi.']],
    nguon: [['Wikipedia: Lam Sơn uprising', 'https://en.wikipedia.org/wiki/Lam_S%C6%A1n_uprising']],
  },
  'luong-the-vinh': {
    loai: 'Chính sử và lời kể',
    ke: ['Tương truyền lũ trẻ trong làng đá bóng bằng quả bưởi. Bưởi lăn xuống một cái hố hẹp và sâu, tay với không tới, que khều không được.', 'Cậu bé Lương Thế Vinh nghĩ một lát rồi bảo các bạn đi múc nước đổ vào hố.', 'Nước dâng tới đâu, bưởi nổi lên tới đó. Năm 1463, cậu đỗ Trạng nguyên. Ông viết sách toán cho dân dùng nên được gọi thân mật là Trạng Lường.'],
    viec: ['Lương Thế Vinh đỗ Trạng nguyên', 1463], ai: ['Ai được gọi là Trạng Lường?', 'Lương Thế Vinh'],
    do: [['Vì sao quả bưởi nổi lên?', 'Bưởi nhẹ hơn nước', ['Bưởi có chân vịt', 'Hố tự đầy lên', 'Gió thổi lên'], 'Vật nhẹ hơn nước cùng thể tích thì nổi.'], ['Lũ trẻ lấy gì đổ vào hố?', 'Nước', ['Cát', 'Lá khô', 'Gạo'], 'Đổ nước vào thì bưởi nổi lên theo.'], ['Lương Thế Vinh nổi tiếng về môn gì?', 'Toán', ['Bơi lội', 'Vẽ tranh', 'Nấu ăn'], 'Ông viết sách dạy tính toán, đo ruộng cho dân.']],
  },
  'quang-trung': {
    loai: 'Chính sử và lời kể',
    ke: ['Cuối năm 1788, quân Thanh chiếm Thăng Long. Nguyễn Huệ lên ngôi, lấy hiệu Quang Trung, kéo quân từ Phú Xuân ra Bắc.', 'Tới Tam Điệp, vua cho quân ăn Tết trước và hẹn mùng 7 vào Thăng Long. Lời kể nói lính thay nhau võng, hai người khiêng một người ngủ, nên đi suốt ngày đêm.', 'Mùng 5 Tết Kỷ Dậu 1789, quân Tây Sơn thắng trận Ngọc Hồi, Đống Đa, vào Thăng Long sớm hơn lời hẹn.'],
    viec: ['Quang Trung thắng trận Ngọc Hồi, Đống Đa', 1789], ai: ['Ai cho quân ăn Tết trước rồi tiến ra Thăng Long?', 'Quang Trung'],
    do: [['Quân Tây Sơn thắng lớn vào ngày nào?', 'Mùng 5 Tết', ['Rằm tháng Tám', 'Mùng 10 tháng Ba', 'Ngày 2 tháng 9'], 'Mùng 5 Tết hằng năm có hội gò Đống Đa.'], ['Quang Trung đánh đuổi quân nào?', 'Quân Thanh', ['Quân Hán', 'Quân Nguyên', 'Quân Tống'], 'Năm 1789, quân Thanh phải rút chạy.'], ['Trước khi làm vua, Quang Trung tên là gì?', 'Nguyễn Huệ', ['Lê Lợi', 'Nguyễn Ánh', 'Lý Công Uẩn'], 'Nguyễn Huệ là một trong ba anh em Tây Sơn.']],
    nguon: [['Giáo dục Việt Nam: Trận Ngọc Hồi, Đống Đa', 'https://giaoduc.net.vn/tieu-diem/nhin-lai-tran-ngoc-hoi-dong-da-nam-1789-post195246.gd']],
  },
  'kinh-thanh-hue': {
    loai: 'Chính sử',
    ke: ['Năm 1804, vua Gia Long đặt tên nước là Việt Nam. Hai tiếng thân thương ấy chính thức thành tên nước từ đó.', 'Kinh thành Huế bên sông Hương khởi công năm 1805, tới năm 1832 mới xong. Cổng Ngọ Môn nhìn về phía nam, trước mặt là Kỳ Đài.', 'Trong thành có điện, có hồ, có nhã nhạc cung đình. Năm 1993, Quần thể di tích Cố đô Huế trở thành Di sản Thế giới đầu tiên của Việt Nam.'],
    viec: ['Vua Gia Long đặt tên nước là Việt Nam', 1804], ai: ['Vị vua nào đặt tên nước là Việt Nam năm 1804?', 'Gia Long'],
    do: [['Kinh thành Huế nằm bên con sông nào?', 'Sông Hương', ['Sông Hồng', 'Sông Bạch Đằng', 'Sông Tiền'], 'Sông Hương chảy trước mặt kinh thành.'], ['Cổng chính của Hoàng thành Huế tên là gì?', 'Ngọ Môn', ['Khuê Văn Các', 'Ô Quan Chưởng', 'Cổng Tam Quan'], 'Ngọ Môn là cổng phía nam.'], ['Cố đô Huế được UNESCO ghi danh năm nào?', '1993', ['1945', '1975', '2010'], 'Đây là Di sản Thế giới đầu tiên của nước ta.']],
    nguon: [['UNESCO: Complex of Huế Monuments', 'https://whc.unesco.org/en/list/678']],
  },
  'ba-dinh': {
    loai: 'Chính sử',
    ke: ['Tháng Tám năm 1945, khắp nơi người dân đứng lên giành chính quyền sau hơn tám mươi năm bị thực dân cai trị.', 'Ngày 2 tháng 9 năm 1945, tại quảng trường Ba Đình, Chủ tịch Hồ Chí Minh đọc bản Tuyên ngôn Độc lập trước đông đảo đồng bào.', 'Đang đọc, Người dừng lại hỏi: "Tôi nói đồng bào nghe rõ không?". Cả quảng trường đáp vang: "Có!". Từ đó 2 tháng 9 là ngày Quốc khánh.'],
    viec: ['Tuyên ngôn Độc lập được đọc ở quảng trường Ba Đình', 1945], ai: ['Ai đọc bản Tuyên ngôn Độc lập ngày 2 tháng 9 năm 1945?', 'Chủ tịch Hồ Chí Minh'],
    do: [['Quốc khánh nước ta là ngày nào?', '2 tháng 9', ['30 tháng 4', '1 tháng 6', '20 tháng 11'], 'Kỷ niệm ngày đọc Tuyên ngôn Độc lập năm 1945.'], ['Tuyên ngôn Độc lập được đọc ở đâu?', 'Quảng trường Ba Đình', ['Bến Nhà Rồng', 'Hồ Gươm', 'Thành Cổ Loa'], 'Quảng trường Ba Đình ở Hà Nội.'], ['Trên quốc kỳ Việt Nam có gì ở giữa?', 'Ngôi sao vàng năm cánh', ['Mặt trăng', 'Bông lúa', 'Con rồng'], 'Cờ đỏ sao vàng.']],
  },
  'dien-bien-phu': {
    loai: 'Tư liệu',
    ke: ['Mùa xuân năm 1954, quân Pháp giữ thung lũng Điện Biên Phủ. Đường lên núi cao, dốc đứng, gạo và đạn phải chở từ rất xa.', 'Hơn hai vạn chiếc xe đạp thồ nối nhau vượt đèo. Mỗi xe chở được cả trăm cân. Bộ đội dùng dây kéo từng khẩu pháo nặng hàng tấn qua dốc.', 'Sau 56 ngày đêm, chiều 7 tháng 5 năm 1954, chiến dịch toàn thắng dưới sự chỉ huy của Đại tướng Võ Nguyên Giáp.'],
    viec: ['Chiến thắng Điện Biên Phủ', 1954], ai: ['Ai là Tổng tư lệnh trong chiến dịch Điện Biên Phủ?', 'Võ Nguyên Giáp'],
    do: [['Người dân chở gạo lên Điện Biên bằng gì nhiều nhất?', 'Xe đạp thồ', ['Máy bay', 'Tàu thủy', 'Lạc đà'], 'Có hơn 20.000 xe đạp thồ tham gia.'], ['Chiến dịch Điện Biên Phủ kéo dài bao lâu?', '56 ngày đêm', ['5 ngày đêm', '10 năm', '1 đêm'], 'Từ 13 tháng 3 tới 7 tháng 5 năm 1954.'], ['Vì sao phải kéo pháo bằng tay?', 'Đường núi dốc, xe khó lên', ['Vì pháo rất nhẹ', 'Để tập thể dục', 'Vì trời mưa suốt'], 'Bộ đội buộc dây, chèn bánh, nhích từng chút một.']],
    nguon: [['Báo Nhân Dân: Vận tải thô sơ ở Điện Biên Phủ', 'https://special.nhandan.vn/van-tai-tho-so-net-doc-dao-trong-chien-dich-DBP/index.html']],
  },
  'mu-rom': {
    loai: 'Tư liệu',
    ke: ['Từ năm 1965, máy bay ném bom miền Bắc. Nhiều trẻ em rời thành phố về quê sơ tán, ở nhờ nhà dân.', 'Lớp học dựng bằng tre, lợp rạ, có khi nằm dưới bóng cây. Bà con bện rơm thành mũ dày cho các em đội đi học.', 'Cạnh lớp có hào và hầm trú ẩn. Có báo động thì cả lớp xuống hầm, hết báo động lại học tiếp. Mũ rơm che được mảnh vụn văng tới.'],
    do: [['Mũ rơm dùng để làm gì?', 'Che mảnh vụn văng tới', ['Đựng sách vở', 'Che mưa', 'Làm tổ cho gà'], 'Rơm bện dày giúp đỡ mảnh bom vụn.'], ['Khi có báo động, cả lớp làm gì?', 'Xuống hầm trú ẩn', ['Chạy về thành phố', 'Trèo lên cây', 'Đứng ra sân xem'], 'Hầm và hào nằm ngay cạnh lớp.'], ['Sơ tán nghĩa là gì?', 'Tạm dời tới nơi an toàn hơn', ['Đi du lịch', 'Chuyển trường vì học giỏi', 'Về quê ăn Tết'], 'Trẻ em được đưa về nông thôn tránh bom.']],
  },
  'thong-nhat': {
    loai: 'Tư liệu',
    ke: ['Suốt hơn hai mươi năm, đất nước bị chia đôi ở sông Bến Hải. Nhiều gia đình kẻ Bắc người Nam, thư từ cũng khó.', 'Sáng 30 tháng 4 năm 1975, xe tăng 843 và 390 tiến vào Dinh Độc Lập ở Sài Gòn.', '11 giờ 30, lá cờ giải phóng tung bay trên nóc dinh. Chiến tranh kết thúc, Bắc Nam liền một dải, người thân được gặp lại nhau.'],
    viec: ['Đất nước thống nhất, Bắc Nam liền một dải', 1975],
    do: [['Ngày Thống nhất đất nước là ngày nào?', '30 tháng 4', ['2 tháng 9', '19 tháng 5', '7 tháng 5'], 'Ngày 30 tháng 4 năm 1975.'], ['Trước đó đất nước tạm chia đôi ở con sông nào?', 'Sông Bến Hải', ['Sông Hương', 'Sông Hồng', 'Sông Như Nguyệt'], 'Sông Bến Hải ở Quảng Trị có cầu Hiền Lương.'], ['Tòa nhà trong chuyện tên là gì?', 'Dinh Độc Lập', ['Ngọ Môn', 'Văn Miếu', 'Chùa Trấn Quốc'], 'Nay còn gọi là Hội trường Thống Nhất.']],
    nguon: [['Báo Nhân Dân: Buổi sáng 30-4 lịch sử', 'https://nhandan.vn/buoi-sang-30-4-lich-su-post524741.html']],
  },
  'so-gao': {
    loai: 'Tư liệu',
    ke: ['Sau chiến tranh, đất nước còn nghèo. Gạo, thịt, vải mua bằng sổ và tem phiếu ở cửa hàng mậu dịch, xếp hàng từ sáng sớm, có khi đặt viên gạch giữ chỗ.', 'Nhà nào hết gạo thì sang hàng xóm vay một bơ. Khó khăn mà tối lửa tắt đèn có nhau.', 'Trẻ con nhặt lon sữa bò đục lỗ làm đèn Trung thu. Từ năm 1986, đất nước Đổi Mới, chợ búa đông vui trở lại, tem phiếu dần thành kỷ niệm.'],
    viec: ['Đất nước bắt đầu Đổi Mới', 1986],
    do: [['Thời bao cấp, người ta mua gạo bằng gì?', 'Sổ gạo và tem phiếu', ['Điện thoại', 'Thẻ ngân hàng', 'Vỏ sò'], 'Mỗi nhà có sổ ghi số gạo được mua.'], ['Viên gạch trong hàng dùng để làm gì?', 'Giữ chỗ xếp hàng', ['Xây nhà', 'Cân gạo', 'Kê ghế ngồi'], 'Người bận việc đặt viên gạch thay mình.'], ['Đèn Trung thu trong chuyện làm từ gì?', 'Lon sữa bò', ['Vỏ ốc', 'Chai thủy tinh', 'Quả bầu'], 'Lon cũ đục lỗ, đặt nến vào là thành đèn.']],
  },
  'xom-nho': {
    loai: 'Đời sống',
    ke: ['Những năm 90, có khi cả xóm chỉ một nhà có tivi. Trời vừa tối, người lớn trẻ con đã ngồi chật sân.', 'Tivi hay nhiễu, một người xoay cần ăng-ten, cả sân hô: "Rõ rồi, rõ rồi!". Hết phim lại kéo nhau về dưới trăng.', 'Chiều nào cũng tạt lon, bắn bi tới lúc mẹ gọi về ăn cơm. Đất nước mở cửa, ngày 28 tháng 7 năm 1995, Việt Nam gia nhập ASEAN.'],
    viec: ['Việt Nam gia nhập ASEAN', 1995],
    do: [['ASEAN là tổ chức của các nước vùng nào?', 'Đông Nam Á', ['Châu Âu', 'Châu Phi', 'Nam Cực'], 'Việt Nam gia nhập ngày 28 tháng 7 năm 1995.'], ['Tivi bị nhiễu thì cả xóm làm gì?', 'Xoay cần ăng-ten', ['Đổ nước vào tivi', 'Gọi điện thoại', 'Đi ngủ luôn'], 'Xoay đúng hướng thì hình rõ lại.'], ['Muốn rủ bạn đi chơi thời đó thì làm sao?', 'Đứng ngoài ngõ gọi tên', ['Nhắn tin', 'Gọi video', 'Gửi thư điện tử'], 'Điện thoại còn hiếm, gọi to là nhanh nhất.']],
    nguon: [['Báo Nhân Dân: Việt Nam gia nhập ASEAN', 'https://special.nhandan.vn/vietnam_gianhap_asean/index.html']],
  },
  'hom-nay': {
    loai: 'Đời sống',
    ke: ['Hôm nay nước mình có hơn trăm triệu người, 54 dân tộc anh em, từ ngày 1 tháng 7 năm 2025 sắp xếp lại còn 34 tỉnh, thành phố.', 'Tàu điện chạy trên cao, cầu mới bắc qua sông, quạt gió quay ngoài biển. Hoàng Sa, Trường Sa giữa Biển Đông vẫn là một phần máu thịt của Tổ quốc.', 'Bên cạnh nhà cao, vẫn còn cánh đồng, con trâu, cánh diều. Chín Di sản Thế giới được UNESCO ghi danh. Chuyện tiếp theo, bạn sẽ là người viết.'],
    viec: ['Cả nước sắp xếp lại còn 34 tỉnh, thành phố', 2025],
    do: [['Việt Nam có bao nhiêu dân tộc?', '54', ['12', '34', '100'], '54 dân tộc anh em cùng chung sống.'], ['Từ tháng 7 năm 2025, cả nước có bao nhiêu tỉnh, thành phố?', '34', ['63', '54', '12'], 'Trước đó cả nước có 63 tỉnh, thành phố.'], ['Hoàng Sa và Trường Sa là gì?', 'Hai quần đảo của Việt Nam', ['Hai ngọn núi', 'Hai con sông', 'Hai kinh đô cổ'], 'Hai quần đảo nằm giữa Biển Đông.']],
    nguon: [['Báo Lao Động: Di sản Thế giới thứ 9', 'https://news.laodong.vn/van-hoa-giai-tri/unesco-cong-nhan-di-san-the-gioi-thu-9-cua-viet-nam-1539155.ldo']],
  },
};
