# Xóm Nhỏ

Web app gồm năm thể loại, món nào cũng có bốn mức Dễ, Trung bình, Hơi khó, Siêu khó:

| Thể loại | Nơi trong xóm | Có gì |
|---|---|---|
| Trò chơi dân gian | Sân đình | 29 trò, trò nào cũng có hướng dẫn hình động, ván chơi thử và luật chơi thật ngoài sân. Đánh khăng có năm kiểu, bắn bi bốn kiểu, đá cầu ba kiểu. Trốn tìm cả xóm là trò 3D, có bốn sân chơi, từ 2 đến 15 bạn. Trò nào cũng chọn được số người chơi trên cùng một máy |
| Game 9x, 2k | Đường làng | 6 trò 3D: Trêu chó quanh làng, Ăn trộm ổi, Bẻ ngô trộm, Tắm sông ao hồ, Pháo giấy ngày hội, Ném đất ném bùn. Trò nào cũng có một màn riêng, đi lại tự do, có ngắm, ném, núp, rồi tới đoạn chạy trốn về nhà vừa chạy vừa ngoái lại ném. Kịch bản ở `../KICH_BAN_9X_2K.md` |
| Làm đồ chơi | Hiên nhà ông | 22 món, có mục riêng 8 món ngày Tết (bao lì xì, cành đào giấy, dây pháo giấy, mâm ngũ quả, cây nêu, quả còn, đầu lân, bánh chưng). Bé tự chọn giấy, cắt, gấp, phết hồ, dán, tô màu trên Bàn thủ công, rồi mang món vừa làm ra chơi trong cảnh 3D |
| Kể chuyện | Gốc đa | 134 chuyện sử từ thuở Lạc Long Quân tới hôm nay, phần lớn từ năm 1900 trở đi, và 6 chuyện ngày Tết (cây nêu, ông Táo, hoa đào, hoa mai, mười hai con giáp, Tết ở Xóm Nhỏ), mỗi chuyện 10 trang có cảnh 3D, lời kể và lời thoại thu sẵn, nhạc riêng cho từng thời, cuối chuyện có câu hỏi cho bé |
| Học toán cùng bé | Giếng nước | 26 bài chia bảy nhóm: tập đếm; so sánh, tìm quy luật; cộng và trừ; nhân, chia, đoán bi; hình và đường đi; cân, đong, đo, tính tiền; giờ và ngày. Con vật, tàu xe, đám đông trong bài đều kêu bằng tiếng thu ngoài đời; bé chạm vào con vật thì nó kêu và mang số để đếm |

## Chạy

- **Chơi thử:** bấm đúp `CHOI_THU.bat`. Điện thoại cùng Wi-Fi mở địa chỉ "Network" hiện trong cửa sổ.
- **Khi sửa code:** `npm run dev`
- **Đưa lên mạng:** bấm đúp `DUA_LEN_MANG.bat` (Cloudflare Workers, tệp tĩnh miễn phí). Cấu hình ở `wrangler.jsonc`.
- **Đổi tên miền:** sửa `VITE_SITE` trong `.env` để ảnh xem trước trên Zalo, Facebook trỏ đúng chỗ, rồi đưa lên lại.
- **Máy chủ khác:** `npm run build`, rồi chép thư mục `dist` lên máy chủ web tĩnh bất kỳ.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `src/content.ts` | Năm thể loại, danh sách món, mười kỷ vật |
| `src/engine/shell.ts` | Khung chung của trò chơi và làm đồ chơi: canvas, vòng lặp, điểm, mạng |
| `src/engine/quiz.ts` | Khung chung của đố sử và học toán |
| `src/engine/ending.ts` | Bảng chọn kiểu, số người, mức; bảng kết quả |
| `src/engine/nguoi.ts` | Chơi nhiều người: mười lăm bạn trong xóm (trò thường dùng bốn bạn đầu Tôm, Hoa, Tèo, Na), bảng đưa máy, bảng xếp hạng |
| `src/engine/chi-dan.ts` | Bảng "Cách chơi". Nội dung từng trò ở `src/games/cach-choi.ts` và `cach-choi-2.ts` (13 trò thêm sau) |
| `src/games/` | Hai mươi chín trò dân gian. Bắn bi ở thư mục `ban-bi/`: `luat.ts` là luật, va chạm và tay bắn của máy, `ve.ts` là hình vẽ, `index.ts` là màn chơi |
| `src/games/tron-tim-xom/` | Trốn tìm cả xóm. `ban-do.ts`: bốn sân chơi, đặt đồ vật và chỗ nấp. `luat.ts`: luật, tầm mắt, cách cô Bống và các bạn máy chơi. `mon.ts`, `dung.ts`: hình 3D. `ve2.ts`: hình phẳng. `index.ts`: màn chơi |
| `src/games/duong-lang/` | Sáu trò Game 9x, 2k. Mỗi trò một tệp: `treu-cho.ts`, `trom-oi.ts`, `be-ngo.ts`, `tam-song.ts`, `phao-giay.ts`, `nem-bun.ts` (số mức khó ở `DE` và `MUC` đầu tệp, lời thoại ở `THOAI` và `kb`). Dùng chung: `luat-chay.ts` luật đoạn chạy, `cuoc-chay.ts` màn chạy, `khung-duong.ts` khung 3D và máy quay, `canh.ts` cảnh hai bên đường, `nguoi3d.ts` người và chó, `man-chung.ts` đồ nghề màn đầu, `do-nem.ts` ngắm và ném (dép, đất, súng phốc, bùn, ổi…), `san-cho.ts` sân nhà ông Sáu, `cho-san.ts` con chó tự đi lại, bị xích hay được thả, `ve-tren.ts` chữ và thanh đo, `cach-choi-9x.ts` hướng dẫn. Ảnh bìa và phim hướng dẫn chụp từ trò, để ở `public/img/9x/` |
| `src/crafts/` | `mon.ts`: các bước tự làm của từng món. `tet.ts`, `toys-tet.ts`, `choi-tet.ts`: các bước, cách làm thật và cảnh chơi của 8 món Tết. `ban.ts`: Bàn thủ công. `do-nghe.ts`: kéo, hồ, bút, nhũ, hình dán. `choi.ts`: cảnh 3D chơi với món vừa làm. `toys.ts`, `toys-moi.ts`: cách làm thật ở nhà. `bien-tau.ts`: gợi ý làm khác đi. `game.ts`: phần Thử tài khéo tay |
| `src/stories/` | `truyen/*.txt`: lời kể, lời thoại, cảnh, câu hỏi, nguồn của từng chuyện. `kich-ban.ts`: đọc tệp chuyện. `san-khau.ts`: dựng cảnh. `dien-vien.ts`: nhân vật. `con-giap.ts`: mười hai con giáp. `do-tet.ts`: đồ vật ngày Tết. `canh.ts`: bối cảnh. `do-vat.ts`, `models.ts`: đồ vật, nhà, thuyền, voi |
| `src/stories/giong-ke.ts`, `nhac.ts` | Phát lời kể thu sẵn, nhạc từng trang |
| `src/man-hinh.ts` | Tự mở toàn màn hình trên điện thoại, chặn phóng to thu nhỏ, giữ màn hình sáng lúc kể chuyện |
| `src/math/` | Sáu bài đầu: `topics.ts` sinh đề, `scenes.ts` vẽ cảnh. Hai mươi bài sau: `de-moi.ts`, `de-moi-2.ts` sinh đề, `canh-1.ts`, `canh-2.ts` vẽ cảnh, `ve-vat.ts` con vật và đồ vật, `khung.ts` khung vẽ chung. `tieng.ts`: bài nào kêu tiếng gì, lúc nào. `cham.ts`: chạm vào hình để nghe và đếm |
| `src/art/` | Nhân vật, phong cảnh, bốn cảnh tuổi thơ (`banners.ts`), hình nhỏ (`icons.ts`) |
| `src/pages/` | Trang đầu, danh sách, làm đồ chơi, kể chuyện, hộp thiếc |
| `src/audio.ts` | Phát nhạc, tiếng nền, tiếng động. `src/am/phoi.ts`: trang nào, trò nào dùng nhạc gì. `src/stories/nhac.ts`: nhạc và tiếng động của từng chuyện. `src/am/bang.ts` là tệp tự sinh, đừng sửa tay |
| `src/am-luong.ts` | Bảng Âm lượng: bốn thanh kéo Cả app, Trò chơi, Nhạc nền, Giọng đọc |
| `src/ung-ho.ts` | Thẻ "Ủng hộ tác giả" ở trang đầu, mở mã QR, tên chủ tài khoản và số tài khoản. Đổi tài khoản thì thay `public/img/ung-ho.png` và sửa `TAI_KHOAN` cho khớp |
| `src/luu-anh.ts` | Bảng lưu ảnh, dùng cho nút Lưu ảnh ở bàn thủ công, Tải mẫu về in, và nút Khoe ở máy không gửi thẳng được. iPhone thì mở bảng Chia sẻ, trình duyệt thường thì tải tệp, trong Zalo và Facebook thì nhấn giữ vào ảnh |
| `src/giong.ts`, `src/am/loi.ts` | Đọc chữ bằng giọng nữ thu sẵn; lời chào, lời khen, lời động viên |
| `src/am/hieu.ts` | Tiếng hiệu riêng của từng khu: lúc bước vào, lúc thắng, lúc chưa qua |
| `public/am/` | `nhac/`: 70 bản nhạc nền, mỗi trò, mỗi món đồ chơi, mỗi bài toán một bản trùng tên. `giong/`: giọng đọc. `nen/`: gió, mưa, chim, dế, chợ. `tieng/`: tiếng động. `vat/`: 60 tiếng thật của con vật, tàu xe, con người trong phần toán, có `NGUON.txt` riêng. `NGUON.txt`: nguồn và giấy phép từng tiếng |
| `cong-cu/am-thanh/` | Mã soạn nhạc và cắt ghép tiếng động |
| `cong-cu/giong/` | Gom chữ trong app, đọc thành tiếng, tự nghe lại để chấm |
| `src/games/duong-lang/nut-bam.ts` | Vị trí và hình các nút trên màn hình của game 9x |
| `src/store.ts` | Tiến trình, lưu trên máy người chơi |
| `public/img/chuyen/` | Ảnh chụp sẵn từng chuyện, dùng cho danh sách và máy không có 3D |

## Độ khó

Mục tiêu tỷ lệ thắng của trò dân gian: Dễ trên 85%, Trung bình khoảng 60 đến 90%, Hơi khó khoảng 35 đến 55%, Siêu khó khoảng 15%. Đây là số đo bằng người chơi giả lập.

- **Trò dân gian:** mỗi trò có dòng `goals: [dễ, trung bình, hơi khó, siêu khó]` ở cuối file. Tạt lon và Cờ lau, Đập niêu, Bạch Đằng còn chỉnh thêm theo `s.level` ở đầu hàm `create`.
- **Bắn bi:** tay bắn của đối thủ theo từng kiểu và mức nằm trong `TAY_MAY` ở `src/games/ban-bi/luat.ts` (lệch hướng, lệch lực, độ khôn). `CU_LIEN` là số cú bắn liền tối đa mỗi lượt, `TRAN_LUOT` là số lượt tối đa của một ván.
- **Trốn tìm cả xóm:** bảng `SO` trong `src/games/tron-tim-xom/luat.ts`: số giây phải trốn, cô Bống đi nhanh chậm, nhìn xa gần, số giây để đi tìm. `MUI` là phần trăm cô Bống đoán trúng chỗ có người.
- **Nới tay:** thua hai ván liền ở Dễ hoặc Trung bình thì đích ván sau ngắn lại 20%, thua ba ván thì 40%. Xem `goalOf` trong `src/engine/shell.ts`.
- **Ô ăn quan:** đối thủ ở từng mức nằm trong `FOES` (số nước tính trước, tỷ lệ đi nhầm).
- **Làm đồ chơi:** bảng `FEEL` trong `src/crafts/game.ts`.
- **Đố sử:** `RULES` trong `src/stories/quiz.ts`. **Toán:** `rules` của từng bài trong `src/math/topics.ts`, `de-moi.ts`, `de-moi-2.ts`.
- **Siêu khó tự chỉnh:** ở làm đồ chơi, đố sử và toán, thắng thì ván sau gắt hơn 12%, thua thì nới 2,28%, nên chơi nhiều ván thì tỷ lệ thắng về quanh 15%. Xem `ease` trong `src/store.ts`. Muốn đổi 15% thành số khác thì đổi hai hệ số sao cho `a^p × b^(1-p) = 1`, với `p` là tỷ lệ thắng mong muốn.

## Số người chơi

| Trò | Số người | Cách chơi chung |
|---|---|---|
| Bắn bi | 1, 2, 3, 4 | Cùng một sân, thay phiên bắn. Một người thì đấu với máy |
| Kéo co | 1, 2, 4 | Hai bên chạm cùng lúc, mỗi bên nửa màn hình |
| Ô ăn quan | 1, 2 | Thay phiên đi, ngồi đối mặt |
| Trốn tìm cả xóm | 2 đến 15 bạn | Đi trốn, Đi tìm: một người chơi, máy đóng vai các bạn còn lại. Chuyền máy: 2 đến 15 người thật, từng người chọn chỗ trốn rồi một người đi tìm |
| Đi cà kheo, Kéo cưa lừa xẻ, Cướp cờ, Nhảy sạp, Đánh phết, Đấu vật, Đánh đu, Đẩy gậy, Đá cầu kiểu Qua lưới | 1, 2, 3, 4 | Hai người thì chơi chung một màn hình. Ba, bốn người thì lần lượt |
| Nhảy bao bố | 1, 2, 3, 4 | Hai đến bốn người đua cùng lúc, mỗi người một nút |
| Các trò còn lại | 1, 2, 3, 4 | Mỗi người một lượt cùng mức, ai điểm cao hơn thì thắng |

Khai báo trong `info` của từng trò: `nguoi` là các số người cho chọn, `chung` là những số người chơi chung một ván, `luatMot` và `luatChung` là câu luật hiện ở bảng chọn, `soBan` là số bạn từ mấy đến mấy, `canh` là các sân chơi cho chọn, `luotGiay` là thời gian mỗi lượt khi thi lần lượt (0 là không giới hạn). Ván nhiều người không ghi vào hộp thiếc.

## Âm thanh

- **Nhạc chuyện sử:** mười bản hào hùng, mỗi thời một bản, để ở `public/am/su/`: `su-lac-hong` (Hùng Vương, Thánh Gióng, An Dương Vương), `su-me-linh` (Hai Bà Trưng, Bà Triệu), `su-bach-dang` (Ngô Quyền, Lê Hoàn, Trần Hưng Đạo), `su-nam-quoc` (dời đô, sông Như Nguyệt, kinh thành Huế), `su-dong-a` (Trần Quốc Toản, Diên Hồng), `su-lam-son` (Vạn Xuân, Phùng Hưng, Đinh Bộ Lĩnh, Lê Lợi), `su-tay-son` (Quang Trung), `su-can-vuong` (Hàm Nghi, Kim Đồng), `su-viet-nam` (từ 1945 tới nay), `su-bien-dao` (Hoàng Sa). Trang nào dùng bản nào ghi ở `src/stories/nhac.ts`, chữ hoa là nhạc riêng. Soạn ở `cong-cu/am-thanh/su.py`, độ dài một vòng ghi ở `src/am/nhac-su.ts`.
- **Nhạc nền khác:** chuyện tuổi thơ dùng các bản nhẹ (`ru-em`, `dong-que`, `hien-nha`, `dem-trang`...). Nhạc tự soạn, dựng từ mẫu thu đàn tranh, đàn nhị, sáo, trống thật.
- **Lời kể chuyện:** thu bằng `cong-cu/giong-doc/doc.py`, để ở `public/am/chuyen/<id chuyện>/<trang>-<câu>.mp3` (câu 0 là lời kể, từ câu 1 là lời thoại). Sáu giọng nữ Bắc trầm ấm thay nhau kể, mỗi chuyện một người, không trùng giọng với nhân vật nào trong chuyện; nhân vật nam có sáu giọng nam trầm hùng, trẻ con, phụ nữ, người già có giọng riêng. Người kể ở `NU6` và `KHO`, giọng nam ở `HUNG` trong tệp đó. **Sửa chữ trong `truyen/*.txt` thì phải thu lại:** chạy lại lệnh ở đầu `doc.py` (chỉ câu nào đổi mới thu), chép tệp mới vào `public/am/chuyen/`, rồi tăng `BAN_THU` trong `src/stories/giong-ke.ts`. Nghe thấy câu nào đọc sai thì thu lại riêng câu đó bằng `CHI`, xem đầu tệp `doc.py`.
- **Không nhúng YouTube:** màn hình không hiện trình phát, tên kênh hay nguồn nhạc. Nhạc nền là của app, tự chạy theo từng trò, từng món, từng chuyện. Muốn dùng đúng bản thu của ca sĩ thì phải xin phép tác giả rồi đặt tệp vào `public/am/nhac/`; không phát ngầm video YouTube, vì YouTube cấm giấu hình để lấy tiếng.
- **Nhạc từng món:** soạn ở `cong-cu/am-thanh/dongdao.py`. Bài dựa trên dân ca: Trống cơm (đập niêu, trống lon), Lý ngựa ô (cờ lau), Lý kéo chài (kéo co, thuyền giấy), Inh lả ơi (nhảy sạp), Cò lả (thả diều, diều giấy), Đi cấy (đánh khăng), Qua cầu gió bay (đánh đu), Xòe hoa (đẩy gậy), Lý cây bông (đá cầu), Lý lu là (trộm ổi), Bắc kim thang. Các bài còn lại phổ từ lời đồng dao theo dấu giọng từng chữ. Tám món ngày Tết mỗi món một bài: quả còn dùng điệu Xòe hoa, đầu lân có trống múa lân, các món khác phổ từ ca dao, vè trái cây, thơ Tú Xương và Truyện Kiều. Đèn ông sao dùng điệu rước đèn tự soạn: bài "Chiếc đèn ông sao" của nhạc sĩ Phạm Tuyên còn bản quyền, muốn dùng thì phải xin phép trước, có tệp hợp lệ rồi thì đặt tên `den-ong-sao.mp3`.
- **Giọng đọc ngoài phần chuyện:** bộ đọc VieNeu-TTS v3 Turbo, đọc chậm và làm ấm, mỗi khu một giọng nữ Bắc: chào, khen, tên món Ngọc Linh; Sân đình Ngọc Huyền; Đường làng Trúc Ly; Đồ chơi Quỳnh Anh; Toán Đoan Trang; Đố vui Mai Anh. Đổi giọng một khu ở `GIONG` trong `gom-chu.mjs`; câu nào chưa thu kịp giọng mới thì `dua-vao.py` dùng tạm bản Ngọc Linh. Tên tệp tính từ chính câu chữ, nên **sửa chữ thì phải thu lại câu đó**, chưa thu thì app im chứ không đọc sai. Cách thu: `node cong-cu/giong/gom-chu.mjs` (gom chữ), `python cong-cu/giong/doc-may.py <thư mục máy nghe> 0 1` (chỉ thu câu chưa có), rồi `python cong-cu/giong/dua-vao.py` (chép vào app).
- **Tiếng động:** cắt từ bản thu thật, phạm vi công cộng (CC0). Mạng yếu chưa tải kịp thì máy tự tạo tiếng thay thế.
- **Tiếng thật trong phần toán:** cắt bằng `cong-cu/am-thanh/vat.py` từ các bản thu CC0 ghi trong `vat_nguon.json`, ra `public/am/vat/` và bảng tự sinh `src/am/bang-vat.ts`; phát bằng `keu()` trong `src/am/vat.ts`. Bài "Nghe tiếng đoán số" chỉ dùng những tệp có đúng một tiếng kêu, liệt kê ở `MOT` trong `src/math/tieng.ts`; thêm tệp vào đó thì phải nghe kỹ xem có đúng một tiếng không, kẻo bé đếm đúng mà app chấm sai.
- **Vào là có tiếng:** vừa mở link là app thử phát ngay. Trình duyệt nào bắt phải chạm trước thì hiện màn mở cổng "Chạm để vào chơi" (`src/mo-cong.ts`), chạm chỗ nào cũng vào và có nhạc luôn. Không có cách nào vượt lệnh chặn này của trình duyệt. Người chơi đã tự tắt tiếng thì lần sau vẫn tắt.
- **Âm lượng:** nút hình loa ở mọi trang mở bảng có bốn thanh kéo, trong ván thì bấm nút tạm dừng rồi chọn Âm lượng. Mức lúc mới vào nằm ở `AM_GOC` trong `src/store.ts`.
- **Đổi nhạc của một trò:** sửa `src/am/phoi.ts`. Của một chuyện: sửa `src/stories/nhac.ts`.
- **Sửa hay soạn thêm nhạc:** sửa `cong-cu/am-thanh/bai.py`. Cần Python có numpy và ffmpeg. Trong thư mục đó, chạy lần lượt `bash tai.sh` (tải 1,2 GB mẫu thu), `python bai.py`, `python dongdao.py`, `python hieu.py`, `python vong.py`, `python duavao.py ../ra ../..`. Phải dựng đủ cả bộ rồi mới chạy lệnh cuối, vì lệnh đó gỡ khỏi app những tệp không có trong `cong-cu/ra`.
- iPhone đang gạt nút im lặng thì trình duyệt không phát tiếng.

## Màn hình

- Bố cục nằm ở cuối `src/styles.css`, phần "Mọi cỡ màn hình": máy dọc thì hình trên chữ dưới, máy ngang thì hình trái chữ phải, màn rộng thì thêm cột.
- Điện thoại Android tự mở toàn màn hình ở lần chạm đầu và giữ nguyên tới khi người chơi tự thoát. Safari trên iPhone không cho trang web làm vậy: muốn đầy màn hình thì bấm Chia sẻ, chọn "Thêm vào MH chính".
- Máy yếu thì app tự giảm độ nét cho êm, nhớ chung cho mọi trò. Xem `netVe` trong `src/engine/loop.ts`.

## Thêm nội dung

- **Một chuyện mới:** thêm dòng vào `CHUYEN_SU` trong `src/chuyen-su.ts` (danh sách tự xếp theo năm), mốc năm cho mức Siêu khó vào `src/stories/moc-su.ts`, viết `src/stories/truyen/<id>.txt` theo mẫu các tệp có sẵn, đặt ảnh vào `public/img/chuyen/<id>.webp`.
- **Một sân trốn tìm mới:** thêm một mục vào `BAN_DO` trong `src/games/tron-tim-xom/ban-do.ts`. Đồ vật có sẵn ở `LOAI`.
- **Một bài toán mới:** thêm đề vào `src/math/de-moi-2.ts`, cảnh vào `canh-2.ts`, tiếng vào `T` trong `tieng.ts`, tên bài vào `TOAN` và `NHOM_TOAN` trong `content.ts`, hình nhỏ vào `src/art/icons-toan.ts`, nhạc vào `NHAC_TOAN` trong `src/am/phoi.ts`, rồi thu giọng câu hỏi.
- **Một trò mới:** viết `src/games/<id>.ts` theo mẫu `dap-nieu.ts`, thêm vào `TRO` trong `content.ts`, `GAMES` trong `main.ts`, hình vào `ICON` trong `icons.ts` các bước hướng dẫn vào `CACH` trong `cach-choi.ts`, nhạc và tiếng nền vào `src/am/phoi.ts`.
