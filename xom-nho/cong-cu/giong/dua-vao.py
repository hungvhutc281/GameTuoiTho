"""Chép giọng đọc đã thu vào app: public/am/giong/*.mp3, danh sách ds.txt và số hiệu bản ở src/am/ban-giong.ts.
Chạy: python cong-cu/giong/dua-vao.py   (ở thư mục xom-nho). Câu nào không còn trong app thì tệp cũ bị bỏ ra."""
import glob, hashlib, json, os, shutil
O = os.path.dirname(os.path.abspath(__file__)); APP = os.path.abspath(os.path.join(O, '..', '..')); RA = os.path.join(O, 'ra', 'mp3'); DEN = os.path.join(APP, 'public', 'am', 'giong'); os.makedirs(DEN, exist_ok=True)
can = {k: l for k, _, _, l in json.load(open(os.path.join(O, 'ra', 'chu.json'), encoding='utf8')) if l != 'chuyen'}   # chuyện kể có bộ thu riêng, xem cong-cu/giong-doc
co = sorted(k for k in can if os.path.exists(os.path.join(RA, k + '.mp3'))); h = hashlib.sha1(); to = 0
for k in co: p = os.path.join(RA, k + '.mp3'); b = open(p, 'rb').read(); h.update(k.encode()); h.update(b); to += len(b); shutil.copyfile(p, os.path.join(DEN, k + '.mp3'))
for f in glob.glob(os.path.join(DEN, '*.mp3')):
    if os.path.basename(f)[:-4] not in co: os.remove(f)
open(os.path.join(DEN, 'ds.txt'), 'w', encoding='ascii', newline='').write(''.join(co))
open(os.path.join(APP, 'src', 'am', 'ban-giong.ts'), 'w', encoding='utf8', newline='\n').write(f"// Tệp này do cong-cu/giong/dua-vao.py sinh ra, đừng sửa tay.\nexport const BAN_GIONG = '{h.hexdigest()[:8]}';\n")
co_ = set(co); print(f'{len(co)}/{len(can)} câu, {to / 1e6:.1f} MB'); thieu = {}
for k, l in can.items():
    if k not in co_: thieu[l] = thieu.get(l, 0) + 1
print('còn thiếu', thieu)
