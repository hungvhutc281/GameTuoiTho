# Xóm Nhỏ

Web app gồm năm thể loại, món nào cũng có bốn mức Dễ, Trung bình, Hơi khó, Siêu khó:

| Thể loại | Nơi trong xóm | Có gì |
|---|---|---|
| Trò chơi dân gian | Sân đình | 29 trò, trò nào cũng có hướng dẫn hình động, ván chơi thử và luật chơi thật ngoài sân. Đánh khăng có năm kiểu, bắn bi bốn kiểu, đá cầu ba kiểu. Trốn tìm cả xóm là trò 3D, có bốn sân chơi, từ 2 đến 15 bạn. Trò nào cũng chọn được số người chơi trên cùng một máy |
| Game 9x, 2k | Đường làng | 8 trò 3D: Trêu chó quanh làng, Ăn trộm ổi, Bẻ ngô trộm, Tắm sông ao hồ, Pháo giấy ngày hội, Ném đất ném bùn, Đốt đống rơm (chạy 5, 10 hay 20 phút qua 20 khung ảnh tuổi thơ), Đi bộ quanh làng (gặp bạn dọc đường, rủ nhau đi xem khắp làng). Bảy trò đầu trò nào cũng có một màn riêng, đi lại tự do, có ngắm, ném, núp, rồi tới đoạn chạy trốn về nhà vừa chạy vừa ngoái lại ném. Kịch bản ở `../KICH_BAN_9X_2K.md` |
| Làm đồ chơi | Hiên nhà ông | 23 món, đứng đầu là Diều sáo Việt Nam, có mục riêng 8 món ngày Tết (bao lì xì, cành đào giấy, dây pháo giấy, mâm ngũ quả, cây nêu, quả còn, đầu lân, bánh chưng). Bé tự chọn giấy, cắt, gấp, phết hồ, dán, tô màu trên Bàn thủ công, rồi mang món vừa làm ra chơi trong cảnh 3D |
| Kể chuyện | Gốc đa | 134 chuyện sử từ thuở Lạc Long Quân tới hôm nay, phần lớn từ năm 1900 trở đi, và 6 chuyện ngày Tết (cây nêu, ông Táo, hoa đào, hoa mai, mười hai con giáp, Tết ở Xóm Nhỏ), mỗi chuyện 10 trang có cảnh 3D, lời kể và lời thoại thu sẵn, nhạc riêng cho từng thời, cuối chuyện có câu hỏi cho bé |
| Học toán cùng bé | Giếng nước | 26 bài chia bảy nhóm: tập đếm; so sánh, tìm quy luật; cộng và trừ; nhân, chia, đoán bi; hình và đường đi; cân, đong, đo, tính tiền; giờ và ngày. Con vật, tàu xe, đám đông trong bài đều kêu bằng tiếng thu ngoài đời; bé chạm vào con vật thì nó kêu và mang số để đếm |

## Chạy

- **Chơi thử:** bấm đúp `CHOI_THU.bat`. Điện thoại cùng Wi-Fi mở địa chỉ "Network" hiện trong cửa sổ.
- **Khi sửa code:** `npm run dev`
- **Đưa lên mạng:** bấm đúp `DUA_LEN_MANG.bat` (Cloudflare Workers, tệp tĩnh miễn phí). Cấu hình ở `wrangler.jsonc`.
- **Đổi tên miền:** sửa `VITE_SITE` trong `.env` để ảnh xem trước trên Zalo, Facebook trỏ đúng chỗ, rồi đưa lên lại.
- **Xem ai đã vào chơi:** mở https://xom-nho-so-khach.road-mailman-3e5.workers.dev rồi nhập mật khẩu. Xem mục Sổ khách.
- **Máy chủ khác:** `npm run build`, rồi chép thư mục `dist` lên máy chủ web tĩnh bất kỳ.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `src/content.ts` | Năm thể loại, danh sách món, mười kỷ vật |
| `src/engine/shell.ts` | Khung chung của trò chơi và làm đồ chơi: canvas, vòng lặp, điểm, mạng |
| `src/dao/` | Mang đi khắp làng: cầm món vừa làm, vừa chơi đi trong bốn cảnh để thử. Xem mục Mang đi khắp làng. Trò Đi bộ quanh làng cũng ở đây, các tệp `di-bo*` |
| `src/engine/util.ts`, `can.ts` | Cần tròn để đi (`Joy`): nằm cố định ở góc trái dưới (`choCan`), hai người chơi chung máy thì người thứ hai có cần ở góc phải trên (`choCan2`). Chỉ nhận ngón tay chạm vào cần; chạm chỗ khác là xoay máy, hàm `down` của trò phải trả về `false` cho ngón đó. Đừng cho cần chạy theo tay |
| `src/engine/quiz.ts` | Khung chung của đố sử và học toán |
| `src/engine/ending.ts` | Bảng chọn kiểu, số người, mức; bảng kết quả |
| `src/engine/nguoi.ts` | Chơi nhiều người: mười lăm bạn trong xóm (trò thường dùng bốn bạn đầu Tôm, Hoa, Tèo, Na), bảng đưa máy, bảng xếp hạng |
| `src/engine/chi-dan.ts` | Bảng "Cách chơi". Nội dung từng trò ở `src/games/cach-choi.ts` và `cach-choi-2.ts` (13 trò thêm sau) |
| `src/games/` | Hai mươi chín trò dân gian. Bắn bi ở thư mục `ban-bi/`: `luat.ts` là luật, va chạm và tay bắn của máy, `ve.ts` là hình vẽ, `index.ts` là màn chơi |
| `src/games/tron-tim-xom/` | Trốn tìm cả xóm. `ban-do.ts`: bốn sân chơi, đặt đồ vật và chỗ nấp. `luat.ts`: luật, tầm mắt, cách cô Bống và các bạn máy chơi. `mon.ts`, `dung.ts`: hình 3D. `ve2.ts`: hình phẳng. `index.ts`: màn chơi |
| `src/games/duong-lang/` | Bảy trò Game 9x, 2k có rượt đuổi. Mỗi trò một tệp: `treu-cho.ts`, `trom-oi.ts`, `be-ngo.ts`, `tam-song.ts`, `phao-giay.ts`, `nem-bun.ts`, `dot-rom.ts` (số mức khó ở `DE` và `MUC` đầu tệp, lời thoại ở `THOAI` và `kb`). Dùng chung: `luat-chay.ts` luật đoạn chạy, `cuoc-chay.ts` màn chạy, `khung-duong.ts` khung 3D và máy quay, `canh.ts` cảnh hai bên đường, `nguoi3d.ts` người và chó, `man-chung.ts` đồ nghề màn đầu, `do-nem.ts` ngắm và ném (dép, đất, súng phốc, bùn, ổi…), `san-cho.ts` sân nhà ông Sáu, `cho-san.ts` con chó tự đi lại, bị xích hay được thả, `ve-tren.ts` chữ và thanh đo, `cach-choi-9x.ts` hướng dẫn. Riêng Đốt đống rơm có thêm `chay-dai.ts` (chạy tính giờ, khung ảnh, chụp ảnh, xin dừng, tập ảnh), `canh-9x.ts` (20 cảnh tuổi thơ), `lua.ts` (lửa, khói, tàn lửa). Ảnh bìa và phim hướng dẫn chụp từ trò, để ở `public/img/9x/` |
| `src/crafts/` | `mon.ts`: các bước tự làm của từng món. `tet.ts`, `toys-tet.ts`, `choi-tet.ts`: các bước, cách làm thật và cảnh chơi của 8 món Tết. `ban.ts`: Bàn thủ công. `do-nghe.ts`: kéo, hồ, bút, nhũ, hình dán. `choi.ts`: cảnh 3D chơi với món vừa làm. `toys.ts`, `toys-moi.ts`: cách làm thật ở nhà. `bien-tau.ts`: gợi ý làm khác đi. `game.ts`: phần Thử tài khéo tay |
| `src/stories/` | `truyen/*.txt`: lời kể, lời thoại, cảnh, câu hỏi, nguồn của từng chuyện. `kich-ban.ts`: đọc tệp chuyện. `san-khau.ts`: dựng cảnh. `dien-vien.ts`: nhân vật. `con-giap.ts`: mười hai con giáp. `do-tet.ts`: đồ vật ngày Tết. `canh.ts`: bối cảnh. `do-vat.ts`, `models.ts`: đồ vật, nhà, thuyền, voi |
| `src/stories/giong-ke.ts`, `nhac.ts` | Phát lời kể thu sẵn, nhạc từng trang |
| `src/man-hinh.ts` | Tự mở toàn màn hình trên điện thoại, chặn phóng to thu nhỏ, giữ màn hình sáng lúc kể chuyện |
| `src/math/` | Sáu bài đầu: `topics.ts` sinh đề, `scenes.ts` vẽ cảnh. Hai mươi bài sau: `de-moi.ts`, `de-moi-2.ts` sinh đề, `canh-1.ts`, `canh-2.ts` vẽ cảnh, `ve-vat.ts` con vật và đồ vật, `khung.ts` khung vẽ chung. `tieng.ts`: bài nào kêu tiếng gì, lúc nào. `cham.ts`: chạm vào hình để nghe và đếm |
| `src/art/` | Nhân vật, phong cảnh, bốn cảnh tuổi thơ (`banners.ts`), hình nhỏ (`icons.ts`) |
| `src/nguoi/` | Người như thật dùng chung cho cả app. `kho.ts`: tải và mở dữ liệu. `than.ts`, `that.ts`: khung xương, nét mặt, tay chân, miệng nói. `ao.ts`: quần áo. `tu-the.ts`: các dáng. `mu.ts`: mũ nón. `anh2d.ts`: vẽ người và con vật vào các trò hình phẳng. `nung.ts`: đám đông |
| `src/thu/` | Hai mươi bốn con vật biết thở, đi, ăn, kêu, quay đầu nhìn. `thu.ts`: danh sách và dáng. `song.ts`: cách cử động. `bon-chan.ts`, `chim-thu.ts`, `muong-thu.ts`, `cho.ts`: hình nặn |
| `src/stories/nguoi-chuyen.ts`, `thu-chuyen.ts` | Mặc quần áo đúng thời cho người trong chuyện (theo năm của chuyện), cho đám đông và con vật diễn trên sân khấu |
| `src/pages/` | Trang đầu, danh sách, làm đồ chơi, kể chuyện, hộp thiếc |
| `src/audio.ts` | Phát nhạc, tiếng nền, tiếng động. `src/am/phoi.ts`: trang nào, trò nào dùng nhạc gì. `src/stories/nhac.ts`: nhạc và tiếng động của từng chuyện. `src/am/bang.ts` là tệp tự sinh, đừng sửa tay |
| `src/am-luong.ts` | Bảng Âm lượng: bốn thanh kéo Cả app, Trò chơi, Nhạc nền, Giọng đọc |
| `src/ung-ho.ts` | Thẻ "Ủng hộ tác giả" ở trang đầu, mở mã QR, tên chủ tài khoản và số tài khoản. Đổi tài khoản thì thay `public/img/ung-ho.png` và sửa `TAI_KHOAN` cho khớp |
| `src/luu-anh.ts` | Bảng lưu ảnh, dùng cho nút Lưu ảnh ở bàn thủ công, Tải mẫu về in, và nút Khoe ở máy không gửi thẳng được. iPhone thì mở bảng Chia sẻ, trình duyệt thường thì tải tệp, trong Zalo và Facebook thì nhấn giữ vào ảnh |
| `src/giong.ts`, `src/am/loi.ts` | Đọc chữ bằng giọng nữ thu sẵn; lời chào, lời khen, lời động viên |
| `src/am/thoai.ts` | Tiếng nói của nhân vật trong trò, theo bóng nói và chữ nổi trên sân |
| `src/am/hieu.ts` | Tiếng hiệu riêng của từng khu: lúc bước vào, lúc thắng, lúc chưa qua |
| `public/am/` | `nhac/`: 70 bản nhạc nền, mỗi trò, mỗi món đồ chơi, mỗi bài toán một bản trùng tên. `giong/`: giọng đọc. `nen/`: gió, mưa, chim, dế, chợ. `tieng/`: tiếng động. `vat/`: 60 tiếng thật của con vật, tàu xe, con người trong phần toán, có `NGUON.txt` riêng. `NGUON.txt`: nguồn và giấy phép từng tiếng |
| `src/games/tha-dieu.ts`, `xuong-dieu.ts`, `canh-dieu.ts` | Trò Thả diều: luật và hình vẽ; xưởng làm diều; mười nơi thả: năm nơi ban ngày (Cánh đồng, Trên đê, Bụi tre, Bờ sông, Sân đình) và chính năm nơi ấy lúc đêm xuống. Xem mục Thả diều |
| `cong-cu/am-thanh/` | Mã soạn nhạc và cắt ghép tiếng động |
| `cong-cu/giong/` | Gom chữ trong app, đọc thành tiếng, tự nghe lại để chấm |
| `cong-cu/nguoi/` | Dựng người, tóc, da, con vật, chụp ảnh bìa chuyện. Xem mục Nhân vật |
| `public/nguoi/` | Dữ liệu người, tóc, da, con vật và hai tờ hình chụp sẵn. Tệp tự sinh, đừng sửa tay. `NGUON.txt`: nguồn và giấy phép |
| `src/art/vat-that.ts`, `src/nguoi/vat-3d.ts` | Đồ vật thật: lon Coca, lon bò húc, dép tổ ong, con quay, viên ngói, bi ve, quả cầu, diều, trống... Xem mục Đồ vật thật |
| `public/vat/` | Ảnh đồ vật. `vat.webp`, `vat.json` là tệp tự sinh. `NGUON.txt`: nguồn và giấy phép từng ảnh |
| `src/games/duong-lang/nut-bam.ts` | Vị trí và hình các nút trên màn hình của game 9x |
| `src/ho-ten.ts` | Bảng nhập tên, tuổi: hỏi nhân vật chính khi vào app lần đầu, hỏi các bạn cùng chơi khi chọn từ hai người |
| `src/store.ts` | Tiến trình, tên và tuổi người chơi, lưu trên máy người chơi |
| `src/so-khach.ts` | Báo cho sổ khách biết có người mở link, nhập tên hoặc mở một món |
| `so-khach/` | Sổ khách: máy chủ nhỏ (Cloudflare Workers, cơ sở dữ liệu D1) và trang quản lý |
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

**Tên người chơi:** trong mã trò chơi, `s.ten` là tên người đang cầm máy, `NGUOI[i].ten` là tên người thật thứ i, `NGUOI[i].may` là tên trong xóm cho bạn do máy đóng. Mỗi lần mở app, lần đầu chọn nhiều người thì bảng hỏi hiện ra với tên lần trước điền sẵn. Trên bốn người thì được để trống. Tên tự nhập không có giọng thu sẵn nên cô đọc câu chung `LUOT_CHUNG` trong `src/am/loi.ts`.

## Âm thanh

- **Nhạc chuyện sử:** mười bản hào hùng, mỗi thời một bản, để ở `public/am/su/`: `su-lac-hong` (Hùng Vương, Thánh Gióng, An Dương Vương), `su-me-linh` (Hai Bà Trưng, Bà Triệu), `su-bach-dang` (Ngô Quyền, Lê Hoàn, Trần Hưng Đạo), `su-nam-quoc` (dời đô, sông Như Nguyệt, kinh thành Huế), `su-dong-a` (Trần Quốc Toản, Diên Hồng), `su-lam-son` (Vạn Xuân, Phùng Hưng, Đinh Bộ Lĩnh, Lê Lợi), `su-tay-son` (Quang Trung), `su-can-vuong` (Hàm Nghi, Kim Đồng), `su-viet-nam` (từ 1945 tới nay), `su-bien-dao` (Hoàng Sa). Trang nào dùng bản nào ghi ở `src/stories/nhac.ts`, chữ hoa là nhạc riêng. Soạn ở `cong-cu/am-thanh/su.py`, độ dài một vòng ghi ở `src/am/nhac-su.ts`.
- **Nhạc nền khác:** chuyện tuổi thơ dùng các bản nhẹ (`ru-em`, `dong-que`, `hien-nha`, `dem-trang`...). Nhạc tự soạn, dựng từ mẫu thu đàn tranh, đàn nhị, sáo, trống thật.
- **Giọng có diễn cảm:** mọi giọng thu bằng `cong-cu/giong/thu.py`. Mỗi câu có một cảm xúc (vui, cười, buồn, khóc, lo, giận, ngạc nhiên, hào hùng, dỗ dành, đố, gọi to, thì thầm; người kể thì có kể vui, kể buồn, kể hào hùng, kể hồi hộp) trong bảng `CAM` của `dien.py`. Bộ đọc VieNeu-TTS bắt chước đoạn giọng mẫu, nên mỗi người có một bộ mẫu theo cảm xúc, làm từ chính giọng của bộ đọc và cất ở `ra/mau/`. Đọc xong thì nghỉ đúng dấu câu, nhấn chữ, lên giọng cuối câu hỏi, run giọng khi khóc, rồi máy nghe lại, câu nào nghe không rõ chữ thì đọc lại.
- **Câu nào diễn thế nào** ở `viec.py`: `CO` là lời cô chủ nhà, `cam_app` cho lời đọc trong app, `cam_ke` cho người kể (đếm chữ gợi buồn, vui, hào hùng và nét mặt nhân vật ở trang đó), `cam_thoai` cho nhân vật (theo nét mặt). Câu thoại cần ngập ngừng hay nghẹn thì viết riêng ở `cong-cu/giong-doc/dien.txt`, ví dụ "Mẹ ơi... con... con xin lỗi mẹ"; chữ trên màn hình vẫn giữ nguyên.
- **Thu lại:** `node cong-cu/giong/gom-chu.mjs` (gom chữ), `python cong-cu/giong/thu.py <thư mục máy nghe> 0 1` (chỉ thu câu mới hay câu đã đổi, dừng lúc nào cũng được), `python cong-cu/giong/dua-vao.py` (chép vào app và đổi số bản). **Sửa chữ được đọc lên, trong app hay trong `truyen/*.txt`, thì phải thu lại câu đó.**
- **Lời kể chuyện:** ở `public/am/chuyen/<id chuyện>/<trang>-<câu>.mp3` (câu 0 là lời kể, từ câu 1 là lời thoại). Sáu giọng nữ Bắc trầm ấm thay nhau kể, mỗi chuyện một người, không trùng giọng với nhân vật nào trong chuyện; nhân vật nam có sáu giọng nam trầm hùng, trẻ con, phụ nữ, người già có giọng riêng. Chia vai ở `cong-cu/giong-doc/vai.py`: người kể ở `NU6` và `KHO`, giọng nam ở `HUNG`. Quãng nghỉ giữa hai câu ở `nghiGiua` trong `src/stories/giong-ke.ts`.
- **Lời nhân vật trong trò:** bóng nói hiện chữ nào thì có tiếng đúng câu ấy. Bảng lời ở `cong-cu/giong/thoai.txt` (trò, ai nói, đang thế nào, chữ, cách đọc), mỗi trò một gói `public/am/thoai/<trò>.bin`, phát ở `src/am/thoai.ts`. Trẻ con ở sân đình reo theo chữ nổi trên sân. **Cả app chỉ có giọng Bắc và chữ miền Bắc:** viết nhé, này, vào, xem, rơi, nhanh, quả, mẹ, bố, không viết nha, nè, vô, coi, rớt, lẹ, trái, má, tía; người chia vai ở `VAI` trong `viec.py`, lỡ chọn giọng miền khác thì `thu.py` báo lỗi và dừng. Thêm câu mới vào trò mà chưa có trong bảng thì chỉ hiện chữ.
- **Không nhúng YouTube:** màn hình không hiện trình phát, tên kênh hay nguồn nhạc. Nhạc nền là của app, tự chạy theo từng trò, từng món, từng chuyện. Muốn dùng đúng bản thu của ca sĩ thì phải xin phép tác giả rồi đặt tệp vào `public/am/nhac/`; không phát ngầm video YouTube, vì YouTube cấm giấu hình để lấy tiếng.
- **Nhạc từng món:** soạn ở `cong-cu/am-thanh/dongdao.py`. Bài dựa trên dân ca: Trống cơm (đập niêu, trống lon), Lý ngựa ô (cờ lau), Lý kéo chài (kéo co, thuyền giấy), Inh lả ơi (nhảy sạp), Cò lả (thả diều, diều giấy), Đi cấy (đánh khăng), Qua cầu gió bay (đánh đu), Xòe hoa (đẩy gậy), Lý cây bông (đá cầu), Lý lu là (trộm ổi), Bắc kim thang. Các bài còn lại phổ từ lời đồng dao theo dấu giọng từng chữ. Tám món ngày Tết mỗi món một bài: quả còn dùng điệu Xòe hoa, đầu lân có trống múa lân, các món khác phổ từ ca dao, vè trái cây, thơ Tú Xương và Truyện Kiều. Đèn ông sao dùng điệu rước đèn tự soạn: bài "Chiếc đèn ông sao" của nhạc sĩ Phạm Tuyên còn bản quyền, muốn dùng thì phải xin phép trước, có tệp hợp lệ rồi thì đặt tên `den-ong-sao.mp3`.
- **Lời đọc ngoài phần chuyện:** ở `public/am/giong/`, mỗi khu một giọng nữ Bắc: chào, khen, tên món Ngọc Linh; Sân đình Ngọc Huyền; Đường làng Trúc Ly; Đồ chơi Quỳnh Anh; Toán Đoan Trang; Đố vui Mai Anh. Đổi giọng một khu ở `GIONG` trong `gom-chu.mjs`. Tên tệp tính từ chính câu chữ, câu chưa thu thì app im chứ không đọc sai.
- **Tiếng động:** cắt từ bản thu thật, phạm vi công cộng (CC0). Mạng yếu chưa tải kịp thì máy tự tạo tiếng thay thế.
- **Tiếng thật trong phần toán:** cắt bằng `cong-cu/am-thanh/vat.py` từ các bản thu CC0 ghi trong `vat_nguon.json`, ra `public/am/vat/` và bảng tự sinh `src/am/bang-vat.ts`; phát bằng `keu()` trong `src/am/vat.ts`. Bài "Nghe tiếng đoán số" chỉ dùng những tệp có đúng một tiếng kêu, liệt kê ở `MOT` trong `src/math/tieng.ts`; thêm tệp vào đó thì phải nghe kỹ xem có đúng một tiếng không, kẻo bé đếm đúng mà app chấm sai.
- **Màn vào app:** mỗi lần mở link đều hiện logo tròn (`public/img/logo.webp`), chữ Xóm Nhỏ, Ôn lại kỷ niệm và nút Vào chơi (`src/mo-cong.ts`), khách mới thì hỏi tên ngay sau đó. Chạm chỗ nào cũng vào, và cú chạm đó mở luôn nhạc, vì điện thoại không cho web tự phát tiếng khi chưa ai chạm. Người chơi đã tự tắt tiếng thì lần sau vẫn tắt.
- **Âm lượng:** nút hình loa ở mọi trang mở bảng có bốn thanh kéo, trong ván thì bấm nút tạm dừng rồi chọn Âm lượng. Mức lúc mới vào nằm ở `AM_GOC` trong `src/store.ts`.
- **Đổi nhạc của một trò:** sửa `src/am/phoi.ts`. Của một chuyện: sửa `src/stories/nhac.ts`.
- **Sửa hay soạn thêm nhạc:** sửa `cong-cu/am-thanh/bai.py`. Cần Python có numpy và ffmpeg. Trong thư mục đó, chạy lần lượt `bash tai.sh` (tải 1,2 GB mẫu thu), `python bai.py`, `python dongdao.py`, `python hieu.py`, `python vong.py`, `python duavao.py ../ra ../..`. Phải dựng đủ cả bộ rồi mới chạy lệnh cuối, vì lệnh đó gỡ khỏi app những tệp không có trong `cong-cu/ra`.
- iPhone đang gạt nút im lặng thì trình duyệt không phát tiếng.

## Nhân vật

- **Người:** sáu dáng (bé trai, bé gái, nam, nữ, ông, bà), sáu kiểu tóc, dựng từ bộ mẫu MakeHuman, giấy phép CC0, dùng tự do kể cả để bán. Áo quần vẽ bằng mã ở `src/nguoi/ao.ts`.
- **Máy yếu:** máy không có card hình tự dùng người nhẹ hơn. Chưa tải kịp hay máy không vẽ được 3D thì hiện hình vẽ cũ, trò vẫn chơi được.
- **Quần áo trong chuyện:** theo năm ghi ở `src/content.ts`. Từ 1800 là áo dài, áo the, áo bà ba, quân phục; từ 1955 thêm sơ mi, áo thun. Vai nào phải mặc kiểu xưa thì thêm chữ `xua` vào dòng `vai` trong tệp chuyện.
- **Đổi bìa chuyện hay hình nhân vật:** mở `npm run dev` ở một cửa sổ. Ở cửa sổ khác, vào `cong-cu/nguoi` rồi chạy: `node bia-chuyen.mjs <id chuyện>` (ảnh bìa, chọn trang ở `trang/bia.json`), `node tinh.mjs` (người và con vật trong hình nhỏ, ảnh bìa danh mục; sửa hình vẽ ở `src/art/icons.ts` hay `banners.ts` thì phải chạy lại), `node thu.mjs <tên con vật>`, `node chia-se.mjs` (ảnh khi gửi đường dẫn). Máy chủ chạy cổng khác 5173 thì đặt `CONG`.
- **Dựng lại người từ đầu:** cần Python có numpy và Pillow. Trong `cong-cu/nguoi`, chạy lần lượt `node tai.mjs` (tải khoảng 500 MB), `python dung.py`, `python vai.py`, `python toc.py`, `python tex.py`, `node goi.mjs`, `node goi-toc.mjs`.

## Đồ vật thật

- **Cầm trên tay:** nhân vật chơi trò nào thì cầm đồ của trò đó, không để đồ dưới đất. Thêm `cam: [tay trái, tay phải]` vào tư thế của `kid()` hay `deo()` (trái, phải theo người xem). Các món cầm được ghi ở `TenVat` trong `src/nguoi/vat-3d.ts`. `camTo` phóng to món nhỏ, `bung` là bưng hai tay, `siet` là nắm chặt tay.
- **Dây, gậy, cờ:** vẽ người trước, gọi `tayO(x, y, cao, 0 hay 1)` để biết bàn tay đang ở đâu, rồi vẽ `thung` (dây thừng), `gayTay` (gậy), `laCo` (cờ) từ đó.
- **Đồ nằm, bay, treo:** `hinh(c, tên, x, y, cao)` lấy ảnh từ tờ `public/vat/vat.webp`.
- **In lại tờ ảnh:** mở `npm run dev` ở một cửa sổ, rồi vào `cong-cu/nguoi` chạy `node vat.mjs`. Ảnh chụp đã cắt nền nằm ở `cong-cu/vat/anh/`.
- **Bìa game 9x, 2k:** `node bia9x.mjs` dựng cảnh bằng nhân vật thật trong game rồi chụp. Đổi ảnh trong `public/img/9x/` thì tăng số `PHIEN` ở `src/art/anh.ts`, nếu không máy đã vào trước đó còn thấy ảnh cũ tới một ngày.
- **Nhãn hiệu:** Coca-Cola và Red Bull là nhãn hiệu của hãng. Muốn bỏ thì thay `coca.webp`, `bohuc.webp` trong `public/vat/` bằng nhãn khác rồi in lại tờ ảnh.

## Thả diều

- **Xưởng làm diều:** vào trò là làm diều trước, ở `src/games/xuong-dieu.ts`: buộc khung tre, phất vải (màu vải, màu mũi cánh, bảy kiểu ghép vải: hai màu, một màu, so le, sọc dọc, tia nắng, vảy cá, sóng nước), vẽ hình (12 con giáp, 7 hoa văn, 6 mẫu có sẵn; kéo hình tới chỗ nào cũng được, hình ở cánh tự đối xứng), gắn 1, 3, 5, 7 hay 9 sáo và chọn màu sáo, rồi chọn nơi thả. Con diều nhớ ở `save.dieu`, mỗi người chơi một con, và chính nó bay trong ván, trong hướng dẫn.
- **Mẫu ngẫu nhiên:** nút "Ngẫu nhiên" ở mọi bước mở màn tự ghép màu, kiểu vải và họa tiết, cứ hơn hai giây đổi một mẫu (`DOI_MAU` trong `xuong-dieu.ts`) tới khi người chơi bấm "Chọn mẫu này". Bộ màu, cách xếp hình ở `BO_MAU`, `XEP`, hàm `mauNgau` trong `src/art/dieu-ve.ts`.
- **Món Diều sáo Việt Nam:** đứng đầu mục Làm đồ chơi, `src/crafts/dieu-sao.ts` và `ban-dieu.ts`, dùng đúng xưởng này nên con diều làm ở đâu cũng là một.
- **Trong ván:** cảnh 3D, kéo vào chỗ trống thì xoay đủ 360 độ. Luật dây ở `src/games/luat-dieu.ts`: thả tự do, nhả tới đâu diều lên tới đó, chạy thì lên nhanh hơn, giật thì diều nhấp nhả theo tay, giữ yên thì diều đứng im. Không có chuyện dây chùng, vừa hay căng: dây không đứt, diều không tự rơi, đừng thêm lại. Chỉ mất mạng khi đụng cò hay mây giông; bay qua vòng gió thì được nâng lên. Độ khó ở `MUC_DIEU` (gió và mật độ cò, mây). Con diều và sợi dây 3D ở `src/games/dieu-bay.ts`, dùng chung với phần đi khắp làng (`src/dao/dieu-dao.ts`).
- **Dây dài thì diều cao và bé dần:** `choDieu` trong `luat-dieu.ts` đổi độ dài dây ra khoảng cách thật trong cảnh 3D, nên nhả càng nhiều dây thì diều càng lên cao, càng ra xa và trông càng nhỏ. Dưới con diều có ghi `cao … m, dây … m`.
- **Nút Góc nhìn (phím V):** `src/games/nhin-dieu.ts`, bốn góc xoay vòng: từ con diều nhìn xuống, nhìn thẳng xuống đất, theo diều ngắm chân trời, về mặt đất. Máy bay dọc theo dây chứ không nhảy cóc; đang ở trên cao vẫn kéo tay để xoay, vẫn lái bạn nhỏ và nhả dây được. Lúc ở trên cao thì chim, mây không trừ mạng. Ruộng, xóm, sông ở xa dựng thêm bằng `dat-xa.ts`, chỉ hiện khi nhìn từ trên. Con diều mang đi khắp làng cũng có nút này.
- **Nơi thả ban đêm:** Đồng đêm trăng, Đê khuya, Xóm lên đèn, Sông hoa đăng, Hội đình đêm. Mỗi nơi mượn cảnh ban ngày qua `demCua` ở `NOI`, trời lấy `TROI[3]` hoặc `TROI[4]` trong `duong-lang/khung-duong.ts`, đèn khai ở `veDen` trong `src/games/den-dem.ts`: đèn bão ở chỗ buộc dây, đèn lồng, hoa đăng, đèn soi ếch, thuyền chài, cửa sổ nhà sáng, trăng sao, đom đóm. Diều đêm đeo mấy ngọn đèn nhỏ cho dễ thấy. Chỉ có hai đèn 3D thật đi theo bạn nhỏ (máy yếu thì một), còn lại là quầng sáng vẽ, nên thêm đèn không làm chậm máy.
- **Buộc dây đứng ngắm:** dọc đường có cọc tre, bụi tre, cột cờ, cột nhà, quán, cầu, mỏ neo thắt dải đỏ, mỗi nơi thả một kiểu, khai ở bảng `BANG` trong `src/games/cho-buoc.ts`. Tới gần thì bấm nút Buộc dây (phím Ctrl): bạn nhỏ chạy lại buộc, diều đứng im trên trời, bạn đi quanh ngắm, đứng lâu thì ngồi xuống. Bấm Cởi dây thì chơi tiếp. Ở phần đi khắp làng, vật nào cao quá đầu người (gốc cây, cột, bụi tre, tường nhà) đều buộc được, tìm bằng `choBuoc` trong `src/dao/dao.ts`; tới gần thì nút Buộc dây sáng lên.
- **Con diều:** diều sáo dựng 3D ở `src/nguoi/dieu-3d.ts`. Tấm vải, hình vẽ, khung tre, giàn sáo và mẫu có sẵn ở `src/art/dieu-ve.ts`; máy không có 3D thì dùng bản vẽ phẳng cũng ở đó. Không truyền mẫu thì vải lấy từ ảnh con diều thật (`public/vat/dieu.webp`, cắt bằng `cong-cu/dieu/vai.py`).
- **12 con giáp:** tờ `public/vat/giap.webp` in từ con vật 3D của app theo lối tranh khắc gỗ, con rồng vẽ riêng ở `cong-cu/dieu/rong.ts`. In lại: mở `npm run dev`, chạy `node cong-cu/dieu/giap.mjs`, rồi tăng `BAN_GIAP` ở `dieu-ve.ts`.
- **Dây:** tính sau con diều, nối đúng nút buộc của chính khung hình đó, đầu kia ở bàn tay bạn nhỏ. Đừng đổi thứ tự này, không thì dây lại giật và rời khỏi diều.
- **Tiếng sáo:** mỗi ống tre một tệp `public/am/sao/ong1.mp3` tới `ong9.mp3`, gắn mấy sáo thì nghe bấy nhiêu ống. `src/am/sao-dieu.ts` trộn: dưới thấp chỉ có ống to vi vu khẽ, lên dần thì các ống nhỏ lần lượt cất tiếng, cả giàn to dần; càng nhiều sáo càng to. Gần tới đích thì điệu Cò lả thoảng rất nhẹ bên dưới. Đứt dây thì tiếng sáo tụt dần. Không tải được thì trò tự bật lại nhạc nền cũ.
- **Dựng lại tiếng sáo:** `python cong-cu/am-thanh/ong-sao.py <thư mục ra>` (chín ống) hoặc `sao-dieu.py` (điệu Cò lả), chép vào `public/am/sao/` rồi tăng `BAN` ở `src/am/sao-dieu.ts`. Có bản thu diều sáo thật được phép dùng thì thay vào các tệp `ong*.mp3`, nhớ sửa độ dài vòng ở `ONG`.
- **Thêm hay sửa một nơi thả:** khai báo ở `NOI` trong `src/games/canh-dieu.ts` (`vung` là khúc cảnh 3D trong `duong-lang/canh.ts`). Ảnh nhỏ để chọn nơi thả dựng ở `cong-cu/dieu/canh.ts`, in ra: mở `npm run dev`, rồi chạy `node cong-cu/dieu/canh.mjs de dong tre song dinh` (chỉ in nơi nào có tên), thêm chữ `may` thì in lại tờ mây. Máy chủ chạy cổng khác 5173 thì đặt `CONG`. Ảnh nhỏ để chọn nơi thả là `public/img/dieu/<id>-nho.webp`, 300 x 190; ảnh năm nơi ban đêm chụp từ chính ván chơi. In xong thì tăng `PHIEN_DIEU` ở `canh-dieu.ts`, nếu không máy đã vào trước đó còn thấy ảnh cũ tới một ngày.

## Đi bộ quanh làng

Trò thứ tám của Game 9x, 2k, đường dẫn `#/tho/di-bo`. Bé ra đường làng một mình, gặp bạn nào thì rủ bạn ấy đi cùng, rồi cả bọn dắt nhau đi xem những chỗ mỗi bạn thích.

- **Hai kiểu:** "Rủ cả xóm" có bốn mức khó, "Đi dạo thong thả" không tính giờ, đi trọn một vòng làng rồi chụp ảnh chung. Chọn từ 2 tới 5 bạn, bốn cảnh giống phần Mang đi khắp làng.
- **Trong ván:** mỗi bạn muốn xem một trong 100 sự kiện ven đường, thẻ góc trái chỉ hướng và quãng đường. Hai mức đầu nói thẳng tên chỗ, từ mức Hơi khó thì bạn chỉ gợi ý và phải giải câu đố bạn mới đi. Mức Dễ không tính giờ. Từ mức Trung bình đi nhanh lâu là mỏi: có bạn tụt lại, phải quay lại đón rồi nghỉ chân hoặc nắm tay đi chậm. Dọc đường có đua tới lá cờ, đứt quai dép, đố vui, đồng dao, chuyện trò.
- **Luật và mức khó:** ở `src/dao/di-bo-luat.ts` (`MUC_DI`: số bạn, đi nhanh được bao lâu, hệ số giờ). Đổi số thì thử lại bằng vài trăm ván mô phỏng trước khi đưa lên: người chơi vừa tay thắng mức Trung bình chừng 9 trên 10 ván, Hơi khó chừng 8 trên 10, Siêu khó chừng 1 trên 10.
- **Lời thoại, câu đố, đồng dao:** ở `di-bo-loi.ts`. Sửa chữ nào thì sửa cả dòng ấy trong `cong-cu/giong/thoai.txt` rồi thu lại giọng. Lời dùng ở cảnh nào cũng có nằm trong mục `== di-bo`; gợi ý chỗ xem, chuyện trò và câu đố chia theo cảnh (`== di-bo-dong-que`, `-ruoc-den`, `-trang-sao`, `-canh-dong`), vào cảnh nào mới tải gói ấy bằng `themGoi`.
- **Đồ cầm tay:** `di-bo-do.ts`, ngày một bộ, đêm đổi sang đèn. Nắm tay dùng `namTay` trong `do-cam.ts`: hai bàn tay cùng với tới một điểm giữa hai bạn.

## Mang đi khắp làng

Làm xong một món đồ chơi, hay chơi xong một trò dân gian, thì có nút vàng "Mang đi khắp làng". Đường dẫn thẳng: `#/lam/<món>/lang`, `#/choi/<trò>/lang`. Bé cầm món đó đi trong làng, bấm nút đỏ để thử (rước đèn, đánh trống, tung chuyền, thả diều...), gặp năm bạn thì các bạn nhập đoàn.

- **Bốn cảnh:** Đồng quê, Đêm rước đèn, Đêm trăng sao, Cánh đồng, khai ở `src/dao/canh-dao.ts`. Ảnh thẻ chọn cảnh ở `public/img/dao/`, chụp từ chính game.
- **Thêm món:** thêm một mục vào `src/dao/mon-dao.ts` (23 món tự làm) hoặc `src/dao/tro-dao.ts` (29 trò). Các trường của một mục ghi ở `Loai` trong `src/dao/do-cam.ts`: `hang` là chỗ đứng của các bạn, `lui` là từ bạn thứ mấy thì lùi ra sau khi máy vòng ra trước mặt, `sau` là máy luôn ở sau lưng.
- **Đi và nhìn quanh:** cần đi ở góc trái dưới, chỗ khác trên màn hình kéo tay là xoay máy đủ 360 độ (chuột phải, phím Q và E trên máy tính), nút "Nhìn thẳng" quay lại nhìn dọc đường. Bé rời được mặt đường, vào sân, xuống ruộng; chỗ nào có nhà, có nước thì trượt theo mép (`src/dao/dat.ts` soi mặt đất từng khúc). Máy vướng tường thì tự tiến lại gần.
- **100 sự kiện ven đường:** mỗi cảnh 25 chuyện tuổi thơ, khai ở `src/dao/sk-dong-que.ts`, `sk-ruoc-den.ts`, `sk-trang-sao.ts`, `sk-canh-dong.ts`, gom lại ở `kho-su-kien.ts`. Các trường ghi ở `SuKien` trong `su-kien.ts`: `ng` là người (dáng lấy trong `src/nguoi/tu-the.ts`, đồ cầm tay ở `do-sk.ts`), `ve` là đồ đứng yên, `dong` là đồ động đậy, `den` là quầng sáng, `noi` là lời thoại, `xem` là chỗ và dáng bé ngồi xem. Trục z dương hướng ra đường. Tới gần thì hiện nút "Xem cùng", dừng xem chừng 3 giây thì chuyện ấy vào Sổ kỷ niệm (`so-ky.ts`) kèm một tấm ảnh chụp ngay lúc đó.
- **Người trong sự kiện:** `HoiLang` giữ một đội chừng 18 người cử động được (máy yếu 10), cảnh nào ở gần thì mời sang; hết người thì ai còn lại là hình đứng yên.
- **Cảnh chơi ngay ở bàn làm:** `src/crafts/choi.ts` dựng trên sân khấu 3D, vuốt để xoay đủ 360 độ, nút 360° cho máy quay tự đi một vòng. Nửa làng phía trước và phần tự gạt vật che máy quay ở `src/stories/quanh.ts`.
- **Món bé làm:** `src/crafts/giu.ts` giữ món vừa làm, bản thu nhỏ của 5 món gần nhất nằm trong máy người chơi để lần sau vẫn còn. Chưa làm lần nào thì bé cầm món mẫu và có dòng chữ nói rõ.
- **Nhạc:** mỗi món có bài riêng (`nhac`), chừng 50 giây thì xen liên khúc dân ca của cảnh rồi quay lại. Bấm nốt nhạc để tự chọn bài thì giữ bài đó. Bốn liên khúc dựng bằng `cong-cu/am-thanh/lang.py`, tên và độ dài ghi ở `src/dao/nhac-lang.ts`; đổi tệp thì tăng số bản ở đó.

## Màn hình

- Bố cục nằm ở cuối `src/styles.css`, phần "Mọi cỡ màn hình": máy dọc thì hình trên chữ dưới, máy ngang thì hình trái chữ phải, màn rộng thì thêm cột.
- Điện thoại Android tự mở toàn màn hình ở lần chạm đầu và giữ nguyên tới khi người chơi tự thoát. Safari trên iPhone không cho trang web làm vậy: muốn đầy màn hình thì bấm Chia sẻ, chọn "Thêm vào MH chính".
- Máy yếu thì app tự giảm độ nét cho êm, nhớ chung cho mọi trò. Xem `netVe` trong `src/engine/loop.ts`.

## Thêm nội dung

- **Một chuyện mới:** thêm dòng vào `CHUYEN_SU` trong `src/chuyen-su.ts` (danh sách tự xếp theo năm), mốc năm cho mức Siêu khó vào `src/stories/moc-su.ts`, viết `src/stories/truyen/<id>.txt` theo mẫu các tệp có sẵn, đặt ảnh vào `public/img/chuyen/<id>.webp`.
- **Một sân trốn tìm mới:** thêm một mục vào `BAN_DO` trong `src/games/tron-tim-xom/ban-do.ts`. Đồ vật có sẵn ở `LOAI`.
- **Một bài toán mới:** thêm đề vào `src/math/de-moi-2.ts`, cảnh vào `canh-2.ts`, tiếng vào `T` trong `tieng.ts`, tên bài vào `TOAN` và `NHOM_TOAN` trong `content.ts`, hình nhỏ vào `src/art/icons-toan.ts`, nhạc vào `NHAC_TOAN` trong `src/am/phoi.ts`, rồi thu giọng câu hỏi.
- **Một trò mới:** viết `src/games/<id>.ts` theo mẫu `dap-nieu.ts`, thêm vào `TRO` trong `content.ts`, `GAMES` trong `main.ts`, hình vào `ICON` trong `icons.ts` các bước hướng dẫn vào `CACH` trong `cach-choi.ts`, nhạc và tiếng nền vào `src/am/phoi.ts`.

## Sổ khách

- **Ghi gì:** mỗi máy một dòng, gồm mã ngẫu nhiên, tên và tuổi nhân vật chính, loại máy, lần đầu và lần gần nhất vào, số lần vào, những món đã mở. Không ghi địa chỉ mạng, vị trí hay tên các bạn chơi cùng. Một người chơi hai máy thì thành hai dòng.
- **Dòng ghi ở bảng nhập tên:** phải luôn nói đúng những gì được gửi đi. Ghi thêm thứ gì thì sửa dòng đó trong `src/ho-ten.ts`.
- **Sửa máy chủ hay trang quản lý:** sửa trong `so-khach/` rồi bấm đúp `so-khach/DUA_LEN.bat`. Thêm món mới vào app cũng nên chạy lại để trang quản lý hiện đúng tên món.
- **Đổi mật khẩu:** bấm đúp `so-khach/DOI_MAT_KHAU.bat`. Đổi xong thì mọi máy đang đăng nhập đều bị đẩy ra.
- **Ai xem được:** chỉ người có mật khẩu. Nhập sai 8 lần thì mạng đó phải đợi 15 phút.
- **Đổi tên miền của app:** thêm địa chỉ mới vào `NGUON` trong `so-khach/wrangler.jsonc`, không thì sổ khách không nhận.
- **Chạy thử trên máy nhà:** trong `so-khach/` tạo `.dev.vars` có dòng `MAT_KHAU=thu`, chạy `npx wrangler@4.160.0 d1 execute xom-nho-so-khach --local --file bang.sql` rồi `npx wrangler@4.160.0 dev --var NGUON:http://localhost:4173`. Dựng app với `VITE_SO_KHACH=http://localhost:8787`.
