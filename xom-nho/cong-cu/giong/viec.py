"""Lập danh sách mọi câu phải thu của cả app: chữ trên màn hình, lời diễn, ai nói, đang thế nào, cất vào đâu. Phần thu ở thu.py."""
import hashlib, importlib.util, json, os, re, sys
O = os.path.dirname(os.path.abspath(__file__)); APP = os.path.abspath(os.path.join(O, '..', '..'))
def _nap(ten, p): sp = importlib.util.spec_from_file_location(ten, p); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
ck = _nap('chuyen_ke', os.path.join(O, '..', 'giong-doc', 'vai.py'))
VAI = {'trai': 'Bé trai', 'gai': 'Bé gái', 'ong': 'Ông Nhâm', 'chu': 'Chú Bính', 'me': 'Mẹ gọi', 'bac': 'Bác trưởng ban', 'ba': 'Bà'}   # người nói trong các trò, ai cũng giọng Bắc

# Lời của cô chủ nhà: (cảm xúc, lời diễn)
CO = {
    'A, bé đến chơi rồi! Mừng bé đến với Xóm Nhỏ. Hôm nay mình chơi gì nào?': ('vui', 'A! Bé đến chơi rồi! Mừng bé đến với Xóm Nhỏ. Hôm nay... mình chơi gì nào?'),
    'Sân đình đông vui quá! Bé chọn một trò chơi dân gian nhé.': ('vui', 'Ôi! Sân đình đông vui quá! Bé chọn một trò chơi dân gian nhé.'),
    'Buổi trưa, cả bọn rủ nhau ra đường làng nghịch. Bé chọn trò nào?': ('ke-vui', 'Buổi trưa... cả bọn rủ nhau ra đường làng nghịch. Bé... chọn trò nào?'),
    'Ông đang ngồi ngoài hiên, giấy màu và hồ dán đã sẵn sàng. Bé muốn làm món đồ chơi nào?': ('ke-vui', 'Ông đang ngồi ngoài hiên... giấy màu và hồ dán đã sẵn sàng. Bé muốn làm món đồ chơi nào?'),
    'Dưới bóng cây đa mát rượi, bé ngồi xuống đây nghe kể chuyện ngày xưa nhé.': ('diu', 'Dưới bóng cây đa mát rượi... bé ngồi xuống đây... nghe kể chuyện ngày xưa nhé.'),
    'Nước giếng làng mát lắm. Mình vừa múc nước vừa tập đếm nào.': ('vui', 'Ôi... nước giếng làng mát lắm. Mình vừa múc nước, vừa tập đếm nào.'),
    'Đây là chiếc hộp thiếc của bé, cất hết những gì bé đã làm được.': ('diu', 'Đây là chiếc hộp thiếc của bé... cất hết những gì bé đã làm được.'),
    'Yêu quý và ủng hộ tác giả qua mã QR hoặc số tài khoản, chúc bạn thật nhiều niềm vui!': ('diu', 'Yêu quý và ủng hộ tác giả qua mã kiu a hoặc số tài khoản chúc bạn thật nhiều niềm vui!'),   # giọng nam trầm, đọc liền một hơi nên lời diễn không có dấu ngắt nào
    'Bé nghe rõ chưa nào?': ('do', ''), 'Thắng rồi! Bé giỏi quá!': ('vui', 'A! Thắng rồi! Bé giỏi quá!'), 'Hay quá! Cả xóm vỗ tay khen bé kìa.': ('vui', 'Hay quá! Cả xóm vỗ tay khen bé kìa!'),
    'Tuyệt vời! Mình chơi mức khó hơn nhé?': ('vui', 'Tuyệt vời! Mình... chơi mức khó hơn nhé?'), 'Bé làm được rồi! Giỏi lắm!': ('vui', 'A! Bé làm được rồi! Giỏi lắm!'),
    'Suýt được rồi! Mình thử lại lần nữa nhé.': ('diu', 'Ôi... suýt được rồi! Mình thử lại lần nữa nhé.'), 'Không sao đâu, chơi lại là quen tay ngay.': ('diu', 'Không sao đâu... chơi lại là quen tay ngay.'),
    'Tiếc quá! Bé làm lại nào, cố lên!': ('diu', 'Ôi... tiếc quá! Bé làm lại nào. Cố lên!'), 'Gần đến đích rồi đấy, thử thêm một ván nhé.': ('diu', 'Gần đến đích rồi đấy... thử thêm một ván nhé.'),
    'Chưa đúng rồi. Bé nhìn hình phía trên rồi chọn lại nhé!': ('diu', 'Ừm... chưa đúng rồi. Bé nhìn hình phía trên, rồi chọn lại nhé!'),
    'Bé nhớ hết cả chuyện!': ('ngac', 'Ôi! Bé nhớ hết cả chuyện!'), 'Bé nghe chuyện giỏi quá!': ('vui', ''), 'Bé đọc hết chuyện rồi!': ('vui', 'A! Bé đọc hết chuyện rồi!'),
    'Bạn chơi cùng tên gì nào?': ('do', 'Bạn chơi cùng... tên gì nào?'), 'Mời bạn chơi trước nhé': ('vui', ''), 'Đưa máy cho bạn tiếp theo nhé': ('vui', ''),
}
def cam_app(loai, s, chu):
    """Cảm xúc của lời đọc ngoài phần chuyện, theo loại câu và chữ trong câu."""
    if s in CO: return CO[s]
    if re.search(r'\b(Suỵt|khẽ|Khẽ|rón rén|nấp|Nấp)\b', s) and loai in ('nhac', 'cach'): return 'khe' if loai == 'nhac' else 'ke-hoi', ''
    if loai in ('khen', 'luot'): return 'vui', ''
    if loai in ('toan', 'hoi'): return ('do' if '?' in s else 'ke-vui' if loai == 'toan' else 'ke'), ''
    if re.match(r'(An toàn|Nhớ):', s) or re.search(r'coi chừng|cẩn thận|nguy hiểm|Không được|kẻo', s): return 'ke-hoi', ''
    if s.startswith('Vì sao'): return 'do', chu.replace('? ', '?... ', 1)
    if loai in ('nhac', 'ban') and '!' in s: return 'vui', ''
    return {'that': 'ke', 'chao': 'vui'}.get(loai, 'ke-vui'), ''

NET = {'vui': 'vui', 'cuoi': 'vui', 'binh': 'ke', 'buon': 'buon', 'lo': 'lo', 'gian': 'gian', 'ngac': 'ngac', 'quyet': 'quyet', 'ngu': 'ngu', 'khoc': 'khoc'}
def cam_thoai(net, s):
    """Cảm xúc của một câu thoại trong chuyện: theo nét mặt nhân vật, chữ trong câu nói rõ hơn thì theo chữ."""
    if re.search(r'\b[Hh]a ha|[Hh]i hi|[Hh]ì hì', s): return 'cuoi'
    if re.search(r'Xông lên|Chạy mau|Chạy thôi|Xung phong|Cứu với|Mau lên|Hoan hô|muôn năm', s): return 'goi'
    c = NET.get(net or 'binh', 'ke')
    if c == 'vui' and s.endswith('?'): return 'do'
    if c == 'ke': return 'ngac' if s.startswith(('Ơ', 'Ôi', 'Ồ')) else 'do' if s.endswith('?') else 'ke-vui' if '!' in s else 'ke'
    return c
TU = {'ke-buon': r'chết|hi sinh|hy sinh|khóc|nước mắt|đói|nghèo|cô đơn|đau|tiếc|vĩnh biệt|từ trần|qua đời|tang|chia cắt|mồ côi|ngã xuống|kiệt|bị bắt|tù|mất mùa|xa quê|gầy|hấp hối|không bao giờ|lụt',
      'ke-hung': r'đánh|trận|giặc|thắng|khởi nghĩa|tiến|xung phong|cờ|giải phóng|độc lập|chiến dịch|pháo|gươm|hịch|đại phá|quân|cọc|voi|nổi trống|tổng khởi|bất khuất',
      'ke-hoi': r'đêm|lén|bí mật|im lặng|rình|bỗng|bất ngờ|nguy|mật|tối om|rón rén|đột nhiên|chờ|nín thở|sóng to|bão', 'ke-vui': r'cười|hội|vui|reo|Tết|hát|múa|mừng|khen|thưởng|ngon|chơi|ríu rít|rộn|thơm|đẹp'}
def cam_ke(s, net, loai):
    """Người kể đổi giọng theo từng trang: đếm chữ gợi buồn, hào hùng, hồi hộp, vui trong lời kể và nét mặt các nhân vật."""
    d = {k: len(re.findall(r'(?<!\w)(?:' + v + r')(?!\w)', s)) for k, v in TU.items()}
    for n in net: k = {'khoc': 'ke-buon', 'buon': 'ke-buon', 'quyet': 'ke-hung', 'gian': 'ke-hung', 'lo': 'ke-hoi', 'ngac': 'ke-hoi', 'vui': 'ke-vui', 'cuoi': 'ke-vui'}.get(n); d[k] = d.get(k, 0) + (1.3 if n == 'khoc' else .8) if k else 0
    if re.search('cổ tích|dân gian|Đời sống|Khoa học', loai): d['ke-hung'] *= .5
    x = sorted(((v, k) for k, v in d.items() if k), reverse=True); return x[0][1] if x[0][0] >= 1.6 and x[0][0] > x[1][0] + .4 else 'ke'

def _dien_rieng():
    ra = {}
    for l in open(os.path.join(O, '..', 'giong-doc', 'dien.txt'), encoding='utf8'):
        m = re.match(r'(\S+/\d+-\d+) ([\w-]+) \|\s*(.*)$', l.strip())
        if m: ra[m[1]] = (m[2], m[3])
    return ra
def chuyen():
    """Từng câu trong chuyện kể."""
    rieng, NETS = _dien_rieng(), set(NET); trang_net = {}
    for c in {x[0] for x in ck.viec()}:
        tr, k, net = -1, 0, {}
        for l in open(os.path.join(ck.TRUYEN, c + '.txt'), encoding='utf8').read().splitlines():
            l = l.strip()
            if l.startswith('=='): tr += 1; k = 0; net = {}; trang_net[c, tr] = (net, {})
            elif l.startswith('@') and tr >= 0:
                for x in l[1:].split(';'):
                    t = x.split()
                    if t: net[t[0]] = next((q for q in t if q in NETS), 'binh')
            elif tr >= 0:
                m = re.match(r'([a-z0-9-]+)(?:\((\w+)\))?>\s*(.+)$', l)
                if m: k += 1; trang_net[c, tr][1][k] = m[2] if m[2] in NETS else net.get(m[1])
    for c, i, k, loi, (ai, toc), hung in ck.viec():
        id = f'{c}/{i}-{k}'; net, noi = trang_net[c, i]
        if k == 0: cam, dien = cam_ke(loi, list(net.values()), ck.loaiCua(c)), ''
        elif id in rieng: cam, dien = rieng[id]
        else: cam, dien = cam_thoai(noi.get(k), loi), ''
        yield dict(id='chuyen/' + id, loai='ke' if k == 0 else 'noi', chu=loi, dien=dien or loi, ai=ai, cam=cam, toc=toc, hung=hung, hop=(c, i, k) in ck.HOP)
def loi_app():
    """Lời đọc trong app, lấy từ ra/chu.json do gom-chu.mjs gom."""
    for k, s, d, loai, ai in json.load(open(os.path.join(O, 'ra', 'chu.json'), encoding='utf8')):
        if loai == 'chuyen': continue
        cam, dien = cam_app(loai, s, d); yield dict(id='giong/' + k, loai=loai, chu=s, dien=dien or d, ai=ai, cam=cam, toc=None, hung=False)
def ma(s): return hashlib.md5(s.encode()).hexdigest()[:10]
def bang_thoai():
    """Đọc thoai.txt: (trò, vai, cảm xúc, chữ, lời diễn, id tệp, người nói)."""
    tro = ''
    for l in open(os.path.join(O, 'thoai.txt'), encoding='utf8'):
        l = l.strip()
        if l.startswith('== '): tro = l[3:]
        m = re.match(r'(be|trai|gai|ong|chu|me|bac|ba) ([\w-]+): (.+)$', l)
        if not m: continue
        chu, _, dien = m[3].partition(' => '); dien = dien or chu
        for v in (('trai', 'gai') if m[1] == 'be' else (m[1],)): ai = VAI[v]; yield tro, v, m[2], chu, dien, ma(f'{ai}|{m[2]}|{dien}'), ai
def thoai():
    da = set()
    for tro, v, cam, chu, dien, id, ai in bang_thoai():
        if id not in da: da.add(id); yield dict(id='thoai/' + id, loai='thoai', chu=chu, dien=dien, ai=ai, cam=cam, toc=None, hung=False)
THU_TU = 'ungho thoai chao khen luot nhac ten ban noi ke cach lam that hoi toan'.split()
def tat():
    d = sorted([*thoai(), *loi_app(), *chuyen()], key=lambda x: THU_TU.index(x['loai'])); from dien import la_bac; la = {x['ai'] for x in d if not la_bac(x['ai'])}
    if la: raise SystemExit(f'Giọng không phải miền Bắc: {la}')
    return d
if __name__ == '__main__':
    import collections; sys.stdout.reconfigure(encoding='utf8'); d = tat(); print(len(d), 'câu', collections.Counter(x['loai'] for x in d)); print('người kể', collections.Counter(x['cam'] for x in d if x['loai'] == 'ke')); print('nhân vật', collections.Counter(x['cam'] for x in d if x['loai'] == 'noi')); print('trong app', collections.Counter(x['cam'] for x in d if x['loai'] not in ('ke', 'noi', 'thoai'))); print('giọng mẫu', len({(x['ai'], x['cam']) for x in d}))
