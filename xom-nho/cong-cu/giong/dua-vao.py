"""Chép giọng đã thu vào app: public/am/giong (lời đọc), public/am/chuyen (chuyện kể), public/am/thoai (gói lời nhân vật của từng trò), và số hiệu bản ở src/am/ban-giong.ts, ban-thoai.ts.
Chạy: python cong-cu/giong/dua-vao.py   Câu nào máy này chưa thu thì giữ nguyên bản đang có trong app, kể cả trong gói lời của từng trò. Câu không còn trong app thì tệp bị bỏ ra."""
import glob, hashlib, json, os, re, shutil, struct, sys
O = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, O); sys.stdout.reconfigure(encoding='utf8'); import viec; from thu import cho, khoa, so_cu
AM = os.path.join(viec.APP, 'public', 'am'); so = so_cu(); viec_ = viec.tat(); dung = lambda x: os.path.exists(cho(x['id'])) and so.get(x['id'], {}).get('khoa') == khoa(x)
# ---- lời đọc và chuyện kể: mỗi câu một tệp
dem = {}
for x in viec_:
    if x['loai'] == 'thoai': continue
    p = os.path.join(AM, *x['id'].split('/')) + '.mp3'; n = dem.setdefault(x['loai'], [0, 0, 0]); n[0] += 1
    if dung(x): os.makedirs(os.path.dirname(p), exist_ok=True); shutil.copyfile(cho(x['id']), p); n[1] += 1
    elif not os.path.exists(p): n[2] += 1
co = {os.path.join(AM, *x['id'].split('/')) + '.mp3' for x in viec_ if x['loai'] != 'thoai'}
for f in [*glob.glob(os.path.join(AM, 'giong', '*.mp3')), *glob.glob(os.path.join(AM, 'chuyen', '*', '*.mp3'))]:
    if f not in co: os.remove(f)
def bam(ds): h = hashlib.sha1(); [h.update(os.path.basename(f).encode() + open(f, 'rb').read()) for f in sorted(ds)]; return h.hexdigest()[:8]
g = sorted(glob.glob(os.path.join(AM, 'giong', '*.mp3'))); open(os.path.join(AM, 'giong', 'ds.txt'), 'w', encoding='ascii', newline='').write(''.join(os.path.basename(f)[:-4] for f in g))
dau = '// Tệp này do cong-cu/giong/dua-vao.py sinh ra, đừng sửa tay.\n'; ghi = lambda t, s: open(os.path.join(viec.APP, 'src', 'am', t), 'w', encoding='utf8', newline='\n').write(dau + s)
ghi('ban-giong.ts', f"/** Lời đọc trong app và chuyện kể; thu lại câu nào thì số này đổi để máy người chơi tải bản mới. */\nexport const BAN_GIONG = '{bam(g)}';\nexport const BAN_CHUYEN = '{bam(glob.glob(os.path.join(AM, 'chuyen', '*', '*.mp3')))}';\n")
# ---- lời nhân vật: mỗi trò một gói, mục lục trước rồi tới các mẩu mp3 nối nhau
GAP, T = {'goi', 'gian', 'khoc', 'ngac'}, os.path.join(AM, 'thoai'); os.makedirs(T, exist_ok=True); tro = {}; xx = {x['id']: x for x in viec_ if x['loai'] == 'thoai'}
nguon = {}
for f in glob.glob(os.path.join(viec.APP, 'src', 'games', '*.ts')) + glob.glob(os.path.join(viec.APP, 'src', 'games', '*', 'index.ts')):
    ten = os.path.basename(f)[:-3]; ten = os.path.basename(os.path.dirname(f)) if ten == 'index' else ten
    if not ten.startswith(('cach-choi', 'chuyen')): nguon[ten] = open(f, encoding='utf8').read()
for t, v, cam, chu, _, id, _ in viec.bang_thoai():
    for q in ([t] if t != 'san-dinh' else [n for n, s in nguon.items() if f"'{chu}'" in s]): tro.setdefault(q, []).append((chu, v, 'thoai/' + id, int(cam in GAP)))
def goi_cu(q):
    p = os.path.join(T, q + '.bin')
    if not os.path.exists(p): return {}, b''
    b = open(p, 'rb').read(); n = struct.unpack('>I', b[:4])[0]; return json.loads(b[4:4 + n]), b[4 + n:]
for q, ds in list(tro.items()):
    if not any(dung(xx[id]) for _, _, id, _ in ds):   # máy này chưa thu câu nào của trò thì để yên gói cũ
        if not os.path.exists(os.path.join(T, q + '.bin')): del tro[q]
        continue
    bang, than, vt = {}, b'', {}; cu, than_cu = goi_cu(q)
    for chu, v, id, gap in ds:
        if id not in vt:
            if dung(xx[id]): b, giay = open(cho(id), 'rb').read(), so[id]['giay']
            elif v in cu.get(chu, {}): o = cu[chu][v]; b, giay = than_cu[o[0]:o[0] + o[1]], o[2]
            else: continue
            vt[id] = [len(than), len(b), giay, gap]; than += b
        bang.setdefault(chu, {})[v] = vt[id]
    m = json.dumps(bang, ensure_ascii=False, separators=(',', ':')).encode(); open(os.path.join(T, q + '.bin'), 'wb').write(struct.pack('>I', len(m)) + m + than)
for f in glob.glob(os.path.join(T, '*.bin')):
    if os.path.basename(f)[:-4] not in tro: os.remove(f)
ghi('ban-thoai.ts', f"export const BAN_THOAI = '{bam(glob.glob(os.path.join(T, '*.bin')))}';\nexport const TRO_THOAI: readonly string[] = {json.dumps(sorted(tro)).replace(chr(34), chr(39))};\n")
to = lambda p: sum(os.path.getsize(f) for f in glob.glob(os.path.join(AM, p, '**', '*'), recursive=True) if os.path.isfile(f)) / 1e6
print(' '.join(f'{k}: {a}/{t}' + (f' (thiếu {c})' if c else '') for k, (t, a, c) in dem.items())); print(f"gói lời {len(tro)} trò, {len(xx)} câu; giong {to('giong'):.0f} MB, chuyen {to('chuyen'):.0f} MB, thoai {to('thoai'):.1f} MB")
