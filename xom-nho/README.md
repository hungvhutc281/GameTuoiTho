# Xóm Nhỏ

Web app gồm bốn thể loại, món nào cũng có bốn mức Dễ, Trung bình, Hơi khó, Siêu khó:

| Thể loại | Nơi trong xóm | Có gì |
|---|---|---|
| Trò chơi dân gian | Sân đình | 10 trò |
| Làm đồ chơi | Hiên nhà ông | 10 món, làm thử trên máy rồi làm thật ở nhà |
| Kể chuyện | Gốc đa | 26 chuyện từ thuở Lạc Long Quân tới hôm nay, sa bàn 3D, đố vui |
| Học toán cùng bé | Giếng nước | 6 bài |

## Chạy

- **Chơi thử:** bấm đúp `CHOI_THU.bat`. Điện thoại cùng Wi-Fi mở địa chỉ "Network" hiện trong cửa sổ.
- **Khi sửa code:** `npm run dev`
- **Đưa lên mạng:** bấm đúp `DUA_LEN_MANG.bat` (Cloudflare Workers, tệp tĩnh miễn phí). Cấu hình ở `wrangler.jsonc`.
- **Đổi tên miền:** sửa `VITE_SITE` trong `.env` để ảnh xem trước trên Zalo, Facebook trỏ đúng chỗ, rồi đưa lên lại.
- **Máy chủ khác:** `npm run build`, rồi chép thư mục `dist` lên máy chủ web tĩnh bất kỳ.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `src/content.ts` | Bốn thể loại, danh sách món, mười kỷ vật |
| `src/engine/shell.ts` | Khung chung của trò chơi và làm đồ chơi: canvas, vòng lặp, điểm, mạng |
| `src/engine/quiz.ts` | Khung chung của đố sử và học toán |
| `src/engine/ending.ts` | Bảng chọn mức, bảng kết quả |
| `src/games/` | Mười trò dân gian |
| `src/crafts/` | `toys.ts`: các bước, hình vẽ, cách làm thật. `game.ts`: bốn động tác tay (vẽ, kéo, quấn, canh nhịp) |
| `src/stories/` | `data.ts`: lời kể, câu đố, nguồn. `scenes.ts`: 26 sa bàn. `models.ts`: người, nhà, thuyền, voi... `view.ts`: máy quay 3D |
| `src/math/` | `topics.ts`: sinh đề. `scenes.ts`: hình minh họa |
| `src/art/` | Nhân vật, phong cảnh, bốn cảnh tuổi thơ (`banners.ts`), hình nhỏ (`icons.ts`) |
| `src/pages/` | Trang đầu, danh sách, làm đồ chơi, kể chuyện, hộp thiếc |
| `src/store.ts` | Tiến trình, lưu trên máy người chơi |
| `public/img/chuyen/` | Ảnh chụp sẵn 26 sa bàn, dùng cho danh sách và máy không có 3D |

## Độ khó

Mục tiêu tỷ lệ thắng: khoảng 85%, 60%, 35%, 15%.

- **Trò dân gian:** mỗi trò có dòng `goals: [dễ, trung bình, hơi khó, siêu khó]` ở cuối file. Tạt lon và Cờ lau, Đập niêu, Bạch Đằng còn chỉnh thêm theo `s.level` ở đầu hàm `create`.
- **Ô ăn quan:** đối thủ ở từng mức nằm trong `FOES` (số nước tính trước, tỷ lệ đi nhầm).
- **Làm đồ chơi:** bảng `FEEL` trong `src/crafts/game.ts`.
- **Đố sử:** `RULES` trong `src/stories/quiz.ts`. **Toán:** `rules` của từng bài trong `src/math/topics.ts`.
- **Siêu khó tự chỉnh:** ở làm đồ chơi, đố sử và toán, thắng thì ván sau gắt hơn 12%, thua thì nới 2,28%, nên chơi nhiều ván thì tỷ lệ thắng về quanh 15%. Xem `ease` trong `src/store.ts`. Muốn đổi 15% thành số khác thì đổi hai hệ số sao cho `a^p × b^(1-p) = 1`, với `p` là tỷ lệ thắng mong muốn.

## Thêm nội dung

- **Một chuyện mới:** thêm dòng vào `CHUYEN` trong `content.ts`, lời kể vào `TALES` trong `data.ts`, cảnh vào `SCENES` trong `scenes.ts`, ảnh vào `public/img/chuyen/<id>.webp`. Câu đố về năm tự sinh từ `viec`.
- **Một trò mới:** viết `src/games/<id>.ts` theo mẫu `ban-bi.ts`, thêm vào `TRO` trong `content.ts`, `GAMES` trong `main.ts` và hình vào `ICON` trong `icons.ts`.
