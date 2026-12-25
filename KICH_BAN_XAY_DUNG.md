# XÓM NHỎ — Kịch bản xây dựng web app

> **Chơi trò xưa. Tự tay làm đồ chơi. Hiểu chuyện nước mình.**

File này dùng để xây web app. Cốt truyện (Bi và chiếc hộp của ông) nằm ở [KICH_BAN.md](KICH_BAN.md) và là chế độ "Hành trình" trong app.

**Mục lục:** 1. Cấu trúc web app · 2. Mười bộ ba · 3. Tinh thần lịch sử · 4. Mười trò chơi · 5. Mười món đồ chơi · 6. Mười câu chuyện · 7. Kỹ thuật · 8. Thứ tự xây · 9. Kiểm chứng

---

## 1. Cấu trúc web app

Trang đầu là **một cái xóm vẽ tay**. Người chơi chạm vào từng nơi để vào.

| Nơi trong xóm | Khu | Nội dung |
|---|---|---|
| **Sân đình** | Sân Chơi | 10 trò dân gian, bấm là chơi |
| **Hiên nhà ông** | Góc Làm Đồ | 10 món đồ chơi: làm thử trên máy và hướng dẫn làm thật |
| **Gốc đa** | Chuyện Nước Mình | 10 câu chuyện trên một dòng thời gian |
| **Chiếc hộp thiếc** | Hộp Của Tôi | Kỷ vật đã sưu tập, danh hiệu, ảnh để khoe |

### Luồng chính

```
Link từ Zalo/Facebook ──> vào thẳng ván chơi ──> Kết quả
                                                   ├─ Chơi lại
                                                   ├─ Khoe điểm
                                                   ├─ "Làm món này ở nhà"  ──> Góc Làm Đồ
                                                   └─ "Chuyện của trò này" ──> Chuyện Nước Mình
```

Màn hình kết quả là nơi quan trọng nhất: người ta **đến vì trò chơi** rồi **ở lại vì đồ chơi và câu chuyện**.

### Quy tắc chung

- Vào được trò chơi trong 5 giây, không đăng nhập.
- Mỗi trò học luật bằng **một câu và một hình động**, không có trang hướng dẫn dài.
- Chữ to, nút to, để ông bà cũng dùng được.
- Có nút tắt tiếng, vì nhiều người mở game ở nơi công cộng.
- Trẻ em dùng app: không hỏi tên thật, tuổi, trường hay ảnh.

---

## 2. Mười bộ ba

Mỗi bộ gồm **một trò chơi, một món đồ, một câu chuyện** cùng nói về một tinh thần. Hoàn thành cả ba thì nhận kỷ vật.

| # | Thời | Trò chơi | Làm đồ | Câu chuyện | Tinh thần | Kỷ vật |
|---|---|---|---|---|---|---|
| 1 | Hùng Vương | Đập niêu | Pháo đất | Lang Liêu | Quý hạt gạo | Bánh chưng |
| 2 | Năm 40 | Nhảy dây theo trống | Trống lon | Hai Bà Trưng | Bất khuất | Trống đồng |
| 3 | 938 | Con nước Bạch Đằng | Thuyền giấy | Ngô Quyền | Mưu trí | Cọc gỗ |
| 4 | 968 | Cờ lau tập trận | Trâu lá | Đinh Bộ Lĩnh | Đoàn kết | Cờ lau |
| 5 | 1247 | Thả diều | Diều giấy | Nguyễn Hiền | Hiếu học | Sáo diều |
| 6 | 1282 | Rồng rắn lên mây | Đèn ông sao | Trần Quốc Toản | Tuổi nhỏ chí lớn | Quả cam |
| 7 | 1463 | Bắn bi | Quả cầu giấy | Lương Thế Vinh | Sáng tạo | Quả bưởi |
| 8 | 1966 | Đánh quay | Con quay bìa | Lớp học mũ rơm | Bền bỉ | Mũ rơm |
| 9 | 1985 | Ô ăn quan | Đèn lon sữa bò | Thời tem phiếu | Sẻ chia | Tem phiếu |
| 10 | 1995 | Tạt lon | Điện thoại ống bơ | Xóm nhỏ những năm 90 | Tình làng xóm | Dép tổ ong |

Trò chơi và câu chuyện được ghép vì **cùng tinh thần**, không có nghĩa trò đó ra đời đúng năm ấy. App phải ghi rõ điều này. Riêng bộ 3 và 4 có liên hệ trực tiếp với câu chuyện.

---

## 3. Tinh thần lịch sử có mặt ở đâu

Lịch sử không nằm riêng một góc mà đi vào mọi khu, mỗi chỗ một chút:

| Chỗ | Cách thể hiện |
|---|---|
| **Trang đầu** | Cảnh xóm đổi theo dịp: Giỗ Tổ, Trung thu, Tết, 30/4, 2/9 |
| **Lúc chờ vào ván** | Một câu ngắn, ví dụ: "Năm 938, Ngô Quyền thắng giặc nhờ hiểu con nước." |
| **Trong ván** | Bối cảnh, âm thanh, trang phục theo thời của bộ ba |
| **Sau ván** | Nút "Chuyện của trò này", đọc trong 1 phút |
| **Hộp Của Tôi** | Kỷ vật xếp trên dòng thời gian, còn ô trống thì muốn mở tiếp |
| **Ảnh khoe** | Danh hiệu theo tinh thần: "Quân sư con nước", "Trạng nguyên thả diều" |

**Bốn nguyên tắc kể chuyện**

1. Kể từ mắt một đứa trẻ, không đọc năm tháng như sách giáo khoa.
2. Mỗi chuyện để lại **một** tinh thần, và hỏi người chơi: *"Nếu là bạn, bạn làm gì?"*
3. Nói về lòng dũng cảm và trí khôn, không khoe chém giết, không gây thù ghét dân tộc nào.
4. Ghi nhãn rõ trên từng chuyện: **Chính sử**, **Tương truyền** hoặc **Truyền thuyết**.

---

## 4. Mười trò chơi

Mỗi trò chỉ dùng **một ngón tay**, một ván dài 60–90 giây (trừ ô ăn quan).

### 4.1. Tạt lon — *kéo rồi thả*
- **Cách chơi:** kéo dép về sau rồi thả để ném. Trúng lon thì giữ màn hình để chạy nhặt dép, về vạch trước khi lon được dựng lại.
- **Điểm:** trúng 10, văng khỏi vòng +5, trúng 3 lần liên tiếp nhân đôi. Có 3 mạng.
- **Khó dần:** vạch lùi xa, gà chạy ngang, có gió.
- **Khoái ở đâu:** tiếng "keng" và cú chạy sát giờ.
- **Khoe:** "Tui tạt trúng 12 lon. Bạn được mấy?"
- Luật đầy đủ: [KICH_BAN.md](KICH_BAN.md), mục 6.

### 4.2. Bắn bi — *kéo, ngắm, thả*
- **Cách chơi:** 5 viên bi nằm trong vòng tròn. Kéo viên bi cái để ngắm, thả để bắn cho bi văng khỏi vòng.
- **Điểm:** mỗi viên văng 10. Một cú văng 2 viên trở lên +20. Bi cái dừng lại trong vòng thì mất lượt.
- **Hết ván:** hết 6 lượt bắn. Dọn sạch vòng thì qua màn.
- **Khó dần:** mặt đất dốc, có rễ cây, vũng nước, viên bi "chúa" nặng hơn.
- **Khoe:** "Một phát văng 3 viên!"

### 4.3. Nhảy dây theo trống — *chạm đúng nhịp*
- **Cách chơi:** dây quay theo nhịp trống, chạm để nhảy đúng lúc dây chạm đất.
- **Điểm:** đúng nhịp 10, gần đúng 5, vướng dây mất 1 trong 3 mạng.
- **Khó dần:** trống nhanh lên, hai dây quay ngược nhau, thêm bạn nhảy cùng.
- **Khoái ở đâu:** nhảy đúng 10 nhịp thì cả xóm vỗ tay và nhạc dày thêm một lớp.
- **Khoe:** "Tui nhảy 58 nhịp không vướng."

### 4.4. Ô ăn quan — *chọn ô, chọn chiều*
- **Bàn chơi:** 10 ô dân, mỗi ô 5 quân dân; 2 ô quan ở hai đầu, mỗi ô 1 quan. Mỗi bên giữ 5 ô dân phía mình.
- **Một lượt đi:**
  1. Chọn một ô có quân bên mình, chọn chiều, rải mỗi ô một quân.
  2. Rải hết mà **ô kế tiếp là ô dân có quân:** bốc ô đó lên rải tiếp.
  3. **Ô kế tiếp trống, ô sau nữa có quân:** ăn hết ô sau nữa. Nếu lại gặp một ô trống rồi một ô có quân thì ăn tiếp.
  4. **Ô kế tiếp là ô quan có quân, hoặc hai ô trống liền nhau:** hết lượt.
- **Hết quân bên mình khi đến lượt:** lấy 5 dân đã ăn được rải lại mỗi ô một quân. Không đủ thì vay đối thủ và trừ lúc tính điểm.
- **Hết ván:** hai ô quan đều trống. Quân còn lại bên nào về bên đó. 1 quan tính bằng 10 dân.
- **Đối thủ:** Dễ (đi ngẫu nhiên), Vừa (chọn nước ăn nhiều nhất), Khó (tính trước vài nước), hoặc hai người một máy.
- **Tùy chọn:** luật "quan non" (không được ăn ô quan có dưới 5 dân), mặc định tắt.
- **Khoe:** "Tui vừa thắng bác Hoa mức Khó."

### 4.5. Thả diều — *giữ và nhả*
- **Cách chơi:** giữ để kéo dây cho diều lên, thả tay để nhả dây cho diều bay xa. Dây căng quá thì đứt.
- **Điểm:** theo độ cao. Lượn qua vòng mây +10.
- **Khó dần:** gió giật, đàn chim, ngọn tre, mây giông.
- **Khoái ở đâu:** lên đủ cao thì sáo diều cất tiếng, thấy cả làng bên dưới.
- **Khoe:** "Diều tui lên 320 mét!"

### 4.6. Đánh quay — *vuốt rồi giữ thăng bằng*
- **Cách chơi:** vuốt nhanh để giật dây. Khi con quay nghiêng thì kéo nhẹ ngược lại để giữ.
- **Điểm:** mỗi giây con quay còn đứng được 1 điểm; đẩy con quay đối thủ khỏi vòng +20.
- **Khó dần:** sân nghiêng, sỏi, 2–3 con quay trong vòng.
- **Khoe:** "Quay tui đứng 74 giây."

### 4.7. Rồng rắn lên mây — *vuốt để dẫn đầu*
- **Cách chơi:** dẫn đoàn rồng rắn đi đón bạn trong xóm, đoàn dài dần. Thầy thuốc đuổi bắt **người cuối đoàn**, người đứng đầu phải chắn.
- **Điểm:** mỗi bạn vào đoàn 10. Chắn được thầy thuốc +5. Mất đuôi thì đoàn ngắn lại.
- **Hết ván:** đoàn chỉ còn một người, hoặc hết 90 giây.
- **Âm thanh:** đồng dao "Rồng rắn lên mây, có cây lúc lắc…", hát nhanh dần.
- **Khoe:** "Đoàn tui dài 21 người!"

### 4.8. Đập niêu — *nghe và chạm*
- **Cách chơi:** nhìn vị trí niêu trong 3 giây, sau đó màn hình tối đi như bị bịt mắt. Nghe cả làng hô "Trái! Phải! Tới nữa!", kéo để bước và chạm để đập.
- **Điểm:** trúng niêu quà 20, trúng niêu nước 5 và bị ướt, đập trượt mất 1 trong 3 gậy.
- **Khó dần:** nhiều niêu hơn, có người hô sai để trêu.
- **Khi tắt tiếng:** tiếng hô hiện thành chữ ở mép màn hình.
- **Khoe:** "Bịt mắt mà đập trúng 5 niêu!"

### 4.9. Cờ lau tập trận — *vẽ đường đi*
- **Cách chơi:** vẽ đường cho 3 nhóm bạn đi cướp cờ đội kia. Chọn thế: đi thẳng, vòng sau, nhử mồi.
- **Điểm:** lấy được cờ 50, mỗi bạn về đích an toàn +10.
- **Bị chạm:** ngồi xuống, bạn cùng đội tới đập tay thì được đứng dậy. Đây là chỗ thể hiện tinh thần đoàn kết.
- **Khó dần:** sân có lau rậm để nấp, đối thủ biết chia quân.
- **Khoe:** "Cả đội về đủ, không bỏ ai!"

### 4.10. Con nước Bạch Đằng — *chọn đúng lúc*
- **Cách chơi:** ba bước trong một con nước.
  1. **Cắm cọc:** nước ròng, kéo cọc vào đúng luồng thuyền lớn.
  2. **Nhử:** nước lên, đưa thuyền nhẹ ra khiêu khích rồi rút, dụ đoàn thuyền lớn vượt bãi cọc.
  3. **Phản công:** canh thước nước, bấm trống lệnh khi nước rút vừa đủ.
- **Điểm:** theo số thuyền mắc cạn và độ chính xác khi phát lệnh. Phát sớm thì thuyền thoát, phát muộn thì thuyền quay ra kịp.
- **Thể hiện:** thuyền mắc cọc, nghiêng, treo cờ trắng. Không máu, không người chết.
- **Khoe:** "Quân sư con nước: bắt gọn 9/10 thuyền."

---

## 5. Mười món đồ chơi

Mỗi món có hai phần:
- **Làm trên máy:** 60–90 giây, kéo thả từng bước, sản phẩm được giữ trong hộp.
- **Làm thật:** trang hướng dẫn có ảnh từng bước, in được. Có nút **"Tôi làm xong rồi!"** để nhận dấu đặc biệt.

> Trước khi đăng, phải **làm thật ít nhất một lần** và chụp ảnh từng bước. Kích thước dưới đây là điểm xuất phát, chỉnh lại sau khi thử.

### 5.1. Quả cầu giấy — *dễ, 5 phút*
- **Cần:** 1 long đền hoặc đồng xu cỡ 3 cm, 2 tờ giấy mềm hoặc ni lông 20 × 20 cm, dây chun.
- **Làm:** 1) Chồng 2 tờ, đặt long đền vào giữa. 2) Túm bốn góc lên. 3) Buộc chun thật chặt sát long đền. 4) Cắt phần trên thành tua rộng 1 cm. 5) Xòe tua, đá thử.
- **Mẹo:** cầu rơi nhanh quá thì để tua dài hơn.
- **Trên máy:** cắt tua đều tay thì cầu bay thẳng.

### 5.2. Thuyền giấy — *dễ, 5 phút*
- **Cần:** 1 tờ A4.
- **Làm:** 1) Gấp đôi theo chiều dài tờ giấy, nếp gấp ở trên. 2) Gấp hai góc trên vào giữa. 3) Gấp hai mép dưới lên hai mặt thành cái mũ. 4) Mở mũ, ép dẹt thành hình vuông. 5) Gấp hai góc dưới lên hai mặt, lại mở và ép thành hình vuông. 6) Kéo hai góc trên ra hai bên.
- **Mẹo:** tô sáp màu dưới đáy cho lâu ngấm nước.
- **An toàn:** thả ở chậu nước, không ra ao, sông một mình.
- **Trên máy:** vuốt theo nếp gấp, sau đó thả thuyền trôi.

### 5.3. Điện thoại ống bơ — *dễ, 10 phút*
- **Cần:** 2 cốc giấy hoặc 2 lon sạch, 5–10 m dây chắc, 2 que tăm.
- **Làm:** 1) Đục một lỗ nhỏ giữa đáy mỗi cốc. 2) Luồn dây từ ngoài vào trong. 3) Buộc đầu dây vào mẩu tăm để không tuột. 4) Hai người đi ra xa cho dây căng. 5) Một người nói, một người nghe.
- **Vì sao nghe được:** tiếng nói làm đáy cốc rung, rung truyền theo dây căng.
- **An toàn:** người lớn đục lỗ; dán băng keo quanh mép lon.
- **Trên máy:** kéo dây căng dần để nghe lời nhắn rõ dần.

### 5.4. Con quay bìa — *dễ, 10 phút*
- **Cần:** bìa cứng, 1 đoạn bút chì khoảng 7 cm, keo, bút màu.
- **Làm:** 1) Cắt 2–3 hình tròn đường kính 8 cm, dán chồng lên nhau. 2) Tô màu hoặc vẽ xoắn ốc. 3) Chọc lỗ **đúng tâm**. 4) Cắm bút chì, để mũi thò xuống khoảng 2 cm, dán keo. 5) Xoay bằng hai ngón tay.
- **Mẹo:** quay bị lắc là do lỗ lệch tâm.
- **An toàn:** người lớn chọc lỗ.
- **Trên máy:** tìm đúng tâm; chọn màu và xem màu trộn khi quay.

### 5.5. Trống lon — *dễ, 10 phút*
- **Cần:** lon sữa hoặc hộp bánh, 1 quả bóng bay to, dây chun, 2 chiếc đũa, vải vụn.
- **Làm:** 1) Cắt bỏ cổ bóng. 2) Căng phần còn lại lên miệng lon. 3) Quấn chun 2–3 vòng. 4) Bọc vải đầu đũa làm dùi. 5) Trang trí thân trống.
- **Mẹo:** mặt càng căng tiếng càng cao.
- **An toàn:** không để bóng bay và mảnh bóng gần trẻ nhỏ vì dễ hóc.
- **Trên máy:** chỉnh độ căng, gõ lại nhịp trống.

### 5.6. Pháo đất — *dễ, 15 phút*
- **Cần:** một nắm đất sét dẻo cỡ quả cam, chút nước, nền cứng ngoài trời.
- **Làm:** 1) Nhào đất cho dẻo mịn. 2) Nặn thành cái bát, thành dày, miệng bằng. 3) Miết **đáy thật mỏng**. 4) Úp miệng bát xuống, đập mạnh và phẳng xuống nền. 5) Hơi ép làm bục đáy, kêu "bụp".
- **Mẹo:** miệng bát phải bằng thì hơi mới không thoát ra ngoài.
- **An toàn:** đập xuống nền, không ném vào người.
- **Trên máy:** miết đáy đủ mỏng nhưng không thủng, ai nổ to hơn thì thắng.

### 5.7. Trâu lá — *vừa, 10 phút*
- **Cần:** 1 lá mít hoặc lá đa to, còn tươi, 1 sợi dây hoặc cọng rơm.
- **Làm:** 1) Xé một dải nhỏ ở mỗi bên mép lá, vẫn để dính, làm hai sừng. 2) Cuộn phần lá còn lại thành thân. 3) Buộc dây ở cổ cho khỏi bung. 4) Vuốt sừng cong lên. 5) Buộc thêm dây để dắt trâu.
- **Mẹo:** lá hơi héo thì dẻo, dễ cuộn hơn.
- **Cần làm:** mỗi vùng làm một kiểu, nên nhờ người biết làm quay lại từng bước.
- **Trên máy:** xé sừng theo nét đứt, đặt tên cho trâu.

### 5.8. Diều giấy — *vừa, 30 phút*
- **Cần:** 2 nan tre vót nhẵn (dọc 60 cm, ngang 50 cm), giấy mỏng dai, hồ, dây dù mảnh, giấy làm đuôi.
- **Làm:** 1) Đặt nan ngang vuông góc nan dọc, cách đỉnh 15 cm, buộc chặt. 2) Căng dây quanh bốn đầu nan thành hình thoi. 3) Cắt giấy rộng hơn khung 2 cm, gập mép, dán hồ. 4) Buộc dây lèo vào hai điểm trên nan dọc: chỗ giao nhau và gần đuôi. 5) Gắn đuôi dài 2–3 m, buộc dây thả vào dây lèo.
- **Mẹo:** diều chao đảo thì nối dài đuôi; diều không lên thì dịch nút buộc trên dây lèo.
- **An toàn:** thả ở bãi trống, tránh xa **dây điện, đường xe, sân bay**; không thả khi có giông.
- **Trên máy:** cân hai cánh; diều cân thì bay tốt hơn trong trò Thả diều.

### 5.9. Đèn lon sữa bò — *vừa, 30 phút*
- **Cần:** 1 lon sạch, đinh, búa, dây thép, nến điện, bút dạ.
- **Làm:** 1) Đổ nước đầy lon rồi để đông đá, để đục không bị móp. 2) Vẽ hoa văn bằng chấm. 3) Đục lỗ theo chấm. 4) Để tan đá, lau khô. 5) Luồn dây thép làm quai, đặt nến điện vào trong.
- **An toàn:** người lớn đục lỗ; dùng **nến điện**, không dùng nến thật.
- **Trên máy:** chấm hoa văn, tắt đèn và xem bóng hắt lên tường.

### 5.10. Đèn ông sao — *khó, 60 phút*
- **Cần:** 10 que tre 40 cm, 5 que chống 8 cm, dây, giấy bóng kính, hồ, 1 cán cầm, đèn điện nhỏ.
- **Làm:** 1) Xếp 5 que thành ngôi sao, buộc các đỉnh. 2) Làm ngôi sao thứ hai giống hệt. 3) Chồng hai ngôi sao, buộc 5 đỉnh vào nhau. 4) Chống 5 que ngắn ở các góc trong cho phồng lên. 5) Dán giấy bóng kính, chừa một ô để đặt đèn. 6) Buộc cán.
- **An toàn:** vót nhẵn que tre; dùng đèn điện.
- **Trên máy:** nối 5 đỉnh thành sao, chọn màu giấy, rồi đi rước đèn cùng cả xóm.

---

## 6. Mười câu chuyện

Mỗi chuyện gồm **4 khung tranh, 1 lựa chọn, 1 câu đố**, đọc trong khoảng 1 phút.

### 6.1. Lang Liêu và chiếc bánh — *Truyền thuyết*
1. Vua Hùng muốn chọn người nối ngôi: ai dâng lễ vật ý nghĩa nhất sẽ được chọn.
2. Các anh đi tìm của ngon vật lạ. Lang Liêu nghèo, trong nhà chỉ có gạo.
3. Chàng gói bánh vuông tượng đất, giã bánh tròn tượng trời.
4. Vua nếm bánh, hiểu tấm lòng, truyền ngôi cho chàng.
- **Nếu là bạn:** nhà không có gì quý, bạn sẽ tặng cha mẹ thứ gì?
- **Đố:** Bánh chưng vuông tượng trưng cho gì? → **Đất.**

### 6.2. Hai Bà Trưng — *Chính sử, năm 40*
1. Đất nước bị nhà Hán đô hộ, dân khổ cực.
2. Bà Trưng Trắc cùng em là Trưng Nhị kêu gọi mọi người đứng lên.
3. Trống nổi, người các nơi kéo về theo hai bà.
4. Khởi nghĩa thắng lợi, Trưng Trắc lên làm vua, đóng đô ở Mê Linh.
- **Nếu là bạn:** thấy chuyện bất công, bạn sẽ rủ ai cùng lên tiếng?
- **Đố:** Hai Bà Trưng khởi nghĩa năm nào? → **Năm 40.**

### 6.3. Ngô Quyền và con nước — *Chính sử, năm 938*
1. Quân Nam Hán kéo thuyền lớn vào cửa sông Bạch Đằng.
2. Ngô Quyền hiểu con nước, cho cắm cọc gỗ dưới lòng sông.
3. Nước lên che cọc, thuyền nhẹ ra nhử. Thuyền giặc đuổi theo.
4. Nước rút, cọc nhô lên, thuyền giặc mắc kẹt. Quân ta thắng lớn.
- **Nếu là bạn:** đối thủ mạnh hơn, bạn dùng sức hay dùng trí?
- **Đố:** Ngô Quyền lợi dụng điều gì của sông? → **Thủy triều lên xuống.**

### 6.4. Cậu bé cờ lau — *Tương truyền và chính sử, năm 968*
1. Ở Hoa Lư, cậu bé chăn trâu Đinh Bộ Lĩnh lấy bông lau làm cờ.
2. Cậu chia phe tập trận, bạn bè đều nghe theo.
3. Lớn lên, đất nước chia thành 12 sứ quân. Ông tập hợp bạn cũ và nghĩa sĩ.
4. Năm 968, ông lên ngôi, đặt tên nước là Đại Cồ Việt.
- **Nếu là bạn:** làm đội trưởng, bạn chọn người giỏi nhất hay người biết giúp bạn?
- **Đố:** Kinh đô nước Đại Cồ Việt ở đâu? → **Hoa Lư.**

### 6.5. Trạng nguyên thả diều — *Tương truyền và chính sử, năm 1247*
1. Tương truyền cậu bé Nguyễn Hiền mê thả diều, nhà nghèo.
2. Không có tiền học, cậu đứng ngoài cửa nghe giảng, tối mượn vở bạn.
3. Khoa thi Đinh Mùi 1247, cậu đỗ Trạng nguyên khi khoảng 12–13 tuổi.
4. Cánh diều vẫn bay trên bờ đê làng cũ.
- **Nếu là bạn:** thiếu sách, bạn sẽ học bằng cách nào?
- **Đố:** Trạng nguyên là gì? → **Người đỗ đầu kỳ thi của triều đình.**

### 6.6. Quả cam của Trần Quốc Toản — *Sử và lời kể, năm 1282*
1. Vua họp ở bến Bình Than bàn việc chống quân Nguyên.
2. Trần Quốc Toản còn nhỏ tuổi nên không được dự, được vua ban một quả cam.
3. Vừa tức vừa lo việc nước, cậu bóp nát quả cam lúc nào không hay.
4. Cậu về tập hợp hơn nghìn người, thêu cờ sáu chữ "Phá cường địch, báo hoàng ân".
- **Nếu là bạn:** người lớn bảo "còn nhỏ, chưa làm được", bạn sẽ làm gì?
- **Đố:** Hội nghị năm 1282 họp ở đâu? → **Bình Than.**

### 6.7. Quả bưởi dưới hố sâu — *Tương truyền*
1. Lũ trẻ đá bóng bằng quả bưởi. Bưởi lăn xuống hố hẹp và sâu.
2. Tay với không tới, que khều không được.
3. Cậu bé Lương Thế Vinh bảo các bạn đi múc nước đổ vào hố.
4. Bưởi nổi lên. Sau này cậu đỗ Trạng nguyên năm 1463.
- **Nếu là bạn:** bóng kẹt trên cây cao, bạn nghĩ ra mấy cách?
- **Đố:** Vì sao quả bưởi nổi? → **Bưởi nhẹ hơn lượng nước cùng thể tích.**

### 6.8. Lớp học mũ rơm — *Tư liệu, từ năm 1965*
1. Nhiều trẻ em miền Bắc rời thành phố về quê để tránh bom.
2. Người lớn bện rơm thành mũ cho các em đi học.
3. Lớp học ở sân đình, sân kho, có hầm trú ẩn ngay cạnh.
4. Có báo động thì xuống hầm, hết báo động lại học tiếp.
- **Nếu là bạn:** phải rời nhà đi xa, bạn mang theo món đồ gì?
- **Đố:** Mũ rơm để làm gì? → **Che chắn mảnh vụn.**

### 6.9. Cuốn sổ gạo — *Tư liệu, trước và sau 1986*
1. Gạo, thịt, vải mua bằng sổ và tem phiếu, phải xếp hàng dài.
2. Nhà nào thiếu thì hàng xóm sang vay, có khi chỉ bơ gạo.
3. Trẻ con nhặt lon sữa bò cũ, làm thành đèn Trung thu.
4. Từ năm 1986 đất nước Đổi Mới, tem phiếu dần đi vào ký ức.
- **Nếu là bạn:** chỉ còn một chiếc bánh, bạn chia thế nào?
- **Đố:** Đổi Mới bắt đầu năm nào? → **1986.**

### 6.10. Cả xóm một chiếc tivi — *Đời sống, những năm 90*
1. Cả xóm có một nhà có tivi, tối đến ngồi chật sân.
2. Muốn gọi bạn thì đứng ngoài ngõ hét tên.
3. Chiều nào cũng tạt lon, bắn bi tới khi mẹ gọi về ăn cơm.
4. Đất nước mở cửa. Năm 1995, Việt Nam gia nhập ASEAN.
- **Nếu là bạn:** một ngày không có điện thoại, bạn rủ ai chơi gì?
- **Đố:** Việt Nam gia nhập ASEAN năm nào? → **1995.**

---

## 7. Kỹ thuật

- **Không cần máy chủ:** toàn bộ là file tĩnh, tiến trình lưu trên máy người chơi.
- **Trang và nội dung:** HTML/CSS. **Trò chơi:** mỗi trò là một module riêng, chỉ tải khi bấm vào, nên trang đầu luôn nhẹ.
- **Đường link riêng cho từng trò, từng món, từng chuyện** để chia sẻ đúng chỗ.
- **Nội dung tách khỏi code**, sửa chữ không phải sửa chương trình:

```json
{
  "id": "bach-dang-938",
  "nam": 938,
  "tinhThan": "Mưu trí",
  "troChoi": "con-nuoc-bach-dang",
  "doChoi": "thuyen-giay",
  "kyVat": "coc-go",
  "chuyen": {
    "nhan": "Chính sử",
    "khung": ["...", "...", "...", "..."],
    "neuLaBan": "Đối thủ mạnh hơn, bạn dùng sức hay dùng trí?",
    "do": { "hoi": "...", "dapAn": ["...", "...", "..."], "dung": 0, "giaiThich": "..." },
    "nguon": ["https://..."]
  }
}
```

- **Đo bốn con số:** số ván, tỉ lệ chơi lại, tỉ lệ bấm khoe điểm, tỉ lệ từ trò chơi sang đọc chuyện hoặc làm đồ. Không thu thập thông tin cá nhân.

---

## 8. Thứ tự xây

| Đợt | Làm gì | Xong khi |
|---|---|---|
| **1** | Khung app và **bộ 10**: tạt lon, điện thoại ống bơ, xóm nhỏ những năm 90 | Chơi được trên điện thoại, đi trọn từ trò chơi sang đồ chơi và câu chuyện |
| **2** | **Bộ 5**: thả diều, diều giấy, Nguyễn Hiền | Ra mắt trước Tết Đinh Mùi (6/2/2027) |
| **3** | **Bộ 3 và 9**: Bạch Đằng, ô ăn quan | Có người quay lại chơi trong tuần |
| **4** | Năm bộ còn lại trừ bộ 1, mỗi lần ra mắt một bộ | Mỗi bộ mới kéo được người cũ quay lại |
| **5** | **Bộ 1** (dịp Giỗ Tổ) và chế độ "Hành trình" | |

Đèn ông sao và đèn lon nên quảng bá mạnh vào dịp **Trung thu**.

---

## 9. Kiểm chứng

| Nội dung | Tình trạng |
|---|---|
| Bạch Đằng 938, cọc gỗ và thủy triều | Nhiều nguồn khớp; chi tiết số cọc và ai bày kế thì khác nhau nên **không đưa vào** |
| Đinh Bộ Lĩnh 968, Đại Cồ Việt, Hoa Lư | Nhiều nguồn khớp; chuyện cờ lau ghi "tương truyền" |
| Nguyễn Hiền 1247 | Khớp về năm; tuổi ghi 12 hoặc 13; chuyện thả diều là giai thoại |
| Trần Quốc Toản, Bình Than 1282 | Khớp về sự việc; tuổi ghi 15 hoặc 16 nên **không nêu tuổi** |
| Lương Thế Vinh đỗ Trạng nguyên 1463 | Nhiều nguồn khớp; chuyện quả bưởi là giai thoại |
| Mũ rơm từ 1965; tem phiếu và 1986 | Có tư liệu báo chí |
| Luật ô ăn quan | Đã đối chiếu một phần; luật vay quân viết theo cách chơi phổ biến, mỗi vùng có thể khác |
| Lang Liêu, Hai Bà Trưng, ASEAN 1995 | Viết theo hiểu biết chung, **chưa tra nguồn** |
| Mười hướng dẫn làm đồ chơi | **Chưa làm thử**, phải làm thật trước khi đăng |

Nhờ một giáo viên lịch sử đọc lại mục 6 trước khi ra mắt.

**Nguồn đã tham khảo**
- Bạch Đằng 938: https://en.wikipedia.org/wiki/Battle_of_B%E1%BA%A1ch_%C4%90%E1%BA%B1ng_(938) và https://baodauthau.vn/bai-coc-bach-dang-bai-hoc-dua-vao-dan-de-giu-nuoc-post65264.html
- Đinh Bộ Lĩnh: https://nhandan.vn/dinh-tien-hoang-post464023.html
- Nguyễn Hiền: https://baolamdong.vn/nguyen-hien-trang-nguyen-13-tuoi-tre-nhat-lich-su-viet-nam-397665.html
- Trần Quốc Toản: https://en.wikipedia.org/wiki/Tr%E1%BA%A7n_Qu%E1%BB%91c_To%E1%BA%A3n
- Lương Thế Vinh: https://baophapluat.vn/giai-thoai-ve-trang-nguyen-luong-the-vinh-bai-1-kham-pha-phuong-phap-hoc-va-choi-cua-than-dong-dat-viet-post373326.html
- Mũ rơm: https://special.nhandan.vn/Nhung-dua-tre-doi-mu-rom-toi-truong/index.html
- Tem phiếu: https://vnexpress.net/ky-uc-mot-thoi-tem-phieu-2212566.html
- Ô ăn quan: https://cellphones.com.vn/sforum/o-an-quan và https://en.wikipedia.org/wiki/%C3%94_%C4%83n_quan
