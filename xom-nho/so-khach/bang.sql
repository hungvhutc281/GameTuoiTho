-- Bảng của sổ khách. Chạy lại nhiều lần cũng không mất dữ liệu.
-- Mỗi máy một dòng. ten, tuoi, tao để trống khi khách mở link mà chưa nhập tên. Giờ tính bằng mili giây.
CREATE TABLE IF NOT EXISTS khach (id TEXT PRIMARY KEY, ten TEXT, tuoi INTEGER, may TEXT NOT NULL, lan INTEGER NOT NULL, dau INTEGER NOT NULL, cuoi INTEGER NOT NULL, tao INTEGER) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS khach_cuoi ON khach (cuoi);
-- Từng khách đã mở những món nào, khóa món là "choi/tat-lon"
CREATE TABLE IF NOT EXISTS choi (khach TEXT NOT NULL, mon TEXT NOT NULL, lan INTEGER NOT NULL, cuoi INTEGER NOT NULL, PRIMARY KEY (khach, mon)) WITHOUT ROWID;
-- Ngày nào có những khách nào, theo giờ Việt Nam
CREATE TABLE IF NOT EXISTS ngay (ngay TEXT NOT NULL, khach TEXT NOT NULL, PRIMARY KEY (ngay, khach)) WITHOUT ROWID;
-- Cộng sẵn số lượt mở từng món
CREATE TABLE IF NOT EXISTS mon (mon TEXT PRIMARY KEY, lan INTEGER NOT NULL) WITHOUT ROWID;
-- Đếm lần nhập sai mật khẩu quản lý, mang là địa chỉ mạng đã băm. Tự xóa sau 15 phút
CREATE TABLE IF NOT EXISTS sai (mang TEXT PRIMARY KEY, luc INTEGER NOT NULL, n INTEGER NOT NULL) WITHOUT ROWID;
