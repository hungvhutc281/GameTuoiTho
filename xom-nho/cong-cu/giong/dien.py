"""Diễn cảm cho giọng đọc: mỗi người một bộ giọng mẫu theo cảm xúc, ngắt nghỉ theo dấu câu, nhấn chữ, run giọng, thì thầm.
Dùng chung cho mọi giọng trong app, xem thu.py.
Bộ đọc VieNeu-TTS v3 Turbo bắt chước đoạn giọng mẫu, nên muốn vui hay buồn thì phải đưa nó mẫu vui hay buồn. Mẫu ấy làm từ chính giọng có sẵn của bộ đọc,
nắn cao độ và nhịp bằng Praat (pip install praat-parselmouth), rồi cất ở ra/mau/. Không dùng giọng của người ngoài đời nào khác."""
import hashlib, json, os, re, sys, unicodedata, warnings
import numpy as np
from scipy import signal
warnings.filterwarnings('ignore')
import parselmouth
from parselmouth.praat import call
O = os.path.dirname(os.path.abspath(__file__)); MAU = os.path.join(O, 'ra', 'mau'); os.makedirs(MAU, exist_ok=True); SR = 48000

# cao: cao độ so với giọng thường; rong: độ lên xuống; nhanh: tốc độ; sang: dB dải cao; nghi: nhân các quãng nghỉ; to: dB so với câu thường; run: nửa cung rung giọng; nhan: độ nhấn chữ; doc: nửa cung đi xuống từ đầu tới cuối mỗi câu
CAM = {
    'ke':    dict(cao=1.00, rong=1.20, nhanh=0.98, sang=1, nghi=1.05, to=0, nhan=.7, doc=1.6),
    'vui':   dict(cao=1.14, rong=1.38, nhanh=1.05, sang=3, nghi=.9, to=1, nhan=1.2, doc=1.0),
    'cuoi':  dict(cao=1.18, rong=1.42, nhanh=1.05, sang=3, nghi=.95, to=1, nhan=1.3, doc=.8),
    'buon':  dict(cao=0.94, rong=0.80, nhanh=0.86, sang=-4, nghi=1.4, to=-2, nhan=.5, doc=2.2),
    'khoc':  dict(cao=1.04, rong=0.90, nhanh=0.84, sang=-3, nghi=1.5, to=-1, run=.55, nhan=.7, doc=2.2),
    'lo':    dict(cao=1.08, rong=1.10, nhanh=1.02, sang=-1, nghi=1.15, to=-1, run=.22, nhan=.8, doc=.4),
    'gian':  dict(cao=1.09, rong=1.34, nhanh=1.08, sang=5, nghi=.75, to=2.5, nhan=1.5, doc=1.8),
    'ngac':  dict(cao=1.18, rong=1.50, nhanh=1.00, sang=2, nghi=1.1, to=.5, nhan=1.4, doc=-.6),
    'quyet': dict(cao=1.02, rong=1.32, nhanh=0.95, sang=4, nghi=1.15, to=2, nhan=1.4, doc=1.8),
    'diu':   dict(cao=1.00, rong=1.15, nhanh=0.92, sang=-2, nghi=1.2, to=-1, nhan=.7, doc=1.4),
    'do':    dict(cao=1.07, rong=1.32, nhanh=0.98, sang=1, nghi=1.1, to=0, nhan=1.0, doc=-.4),
    'goi':   dict(cao=1.25, rong=1.32, nhanh=1.04, sang=5, nghi=.65, to=3, nhan=1.4, doc=.6),
    'khe':   dict(cao=0.97, rong=0.90, nhanh=0.95, sang=0, nghi=1.2, to=-4, thi=.42, nhan=.5, doc=.8),
    'ngu':   dict(cao=0.92, rong=0.85, nhanh=0.84, sang=-4, nghi=1.5, to=-3, nhan=.3, doc=2.0),
    # Người kể chuyện cũng đổi giọng theo từng trang, nhưng nhẹ hơn người trong chuyện
    'ke-vui':  dict(cao=1.05, rong=1.32, nhanh=1.00, sang=2, nghi=1.0, to=.4, nhan=1.0, doc=1.2),
    'ke-buon': dict(cao=0.96, rong=0.98, nhanh=0.91, sang=-2, nghi=1.3, to=-1, nhan=.6, doc=2.0),
    'ke-hung': dict(cao=1.01, rong=1.35, nhanh=0.97, sang=3, nghi=1.1, to=1.2, nhan=1.1, doc=1.8),
    'ke-hoi':  dict(cao=0.99, rong=1.08, nhanh=0.94, sang=0, nghi=1.35, to=-1, nhan=.9, doc=.5),
}
LOI_MAU = {
    'ke': 'Ngày xửa ngày xưa, ở một ngôi làng nhỏ ven sông, có hai anh em rất thương nhau.', 'vui': 'Ôi, đẹp quá! Cả nhà ơi, mau ra đây mà xem! Vui ơi là vui!',
    'cuoi': '[cười] Trời ơi, buồn cười quá đi mất! Cười đau cả bụng đây này!', 'buon': 'Thế là... mẹ đi rồi. Con nhớ mẹ lắm. Chẳng biết bao giờ mẹ mới về.',
    'khoc': 'Mẹ ơi... con xin lỗi mẹ... Con biết lỗi rồi, mẹ đừng bỏ con...', 'lo': 'Chết rồi, làm sao bây giờ? Trời tối quá... Tôi sợ lắm, đi khẽ thôi nhé.',
    'gian': 'Đứng lại ngay! Ai cho phép mày làm thế hả? Trả lại đây, mau lên!', 'ngac': 'Ơ kìa! Cái gì thế này? Trời đất ơi, sao lại có chuyện lạ thế được!',
    'quyet': 'Hỡi anh em! Thà chết chứ không chịu mất nước! Tất cả theo ta, xông lên!', 'diu': 'Không sao đâu con ạ. Nín đi nào, có mẹ ở đây với con rồi.',
    'do': 'Đố bé biết nhé, con gì kêu be be, có sừng, mà lại thích ăn cỏ nào?', 'goi': 'Này! Các bạn ơi! Chạy nhanh lên! Nó đuổi tới nơi rồi kìa!',
    'khe': 'Khẽ thôi, đừng nói to. Đi nhẹ chân vào nhé, kẻo người ta nghe thấy.', 'ngu': 'Buồn ngủ quá rồi. Thôi, đi ngủ đây, mai lại chơi tiếp nhé.',
    'ke-vui': 'Thế là cả làng mở hội, trống đánh tùng tùng, trẻ con chạy theo reo vang khắp xóm!', 'ke-buon': 'Đêm ấy, trời mưa mãi không thôi. Người mẹ ngồi bên cửa, lặng lẽ chờ con.',
    'ke-hung': 'Sáng hôm ấy, trống đồng nổi lên. Cả đoàn quân rầm rập tiến về kinh thành!', 'ke-hoi': 'Đêm khuya, bốn bề im phăng phắc. Có tiếng chân ai đó... đang tiến lại gần.',
}
# Giọng dựng thêm từ giọng gốc: trẻ con, ông bà. co là độ nhỏ của cổ họng: trẻ con lớn hơn 1, người to cao nhỏ hơn 1.
NGUOI = {
    'Bé trai': dict(goc='Trúc Ly', cao=1.16, co=1.13, nhanh=1.02), 'Bé gái': dict(goc='Trúc Ly', cao=1.30, co=1.17, nhanh=1.02),
    'Bà': dict(goc='Mai Anh', cao=.90, co=.97, nhanh=.90), 'Ông': dict(goc='Thiền Tâm Đức', cao=.97, co=.98, nhanh=.92),
    'Ông Nhâm': dict(goc='Thanh Bình', cao=.95, co=.97, nhanh=.98), 'Chú Bính': dict(goc='Quốc Tuấn', cao=1., co=1., nhanh=1.), 'Mẹ gọi': dict(goc='Ngọc Huyền', cao=1., co=1., nhanh=1.), 'Bác trưởng ban': dict(goc='Minh Đức', cao=.97, co=.98, nhanh=.98),
}

# Cả app chỉ dùng giọng miền Bắc. Bộ đọc còn có giọng Nam và giọng Trung, viec.py báo lỗi nếu lỡ chọn phải.
GIONG_BAC = set('Trúc Ly,Mai Anh,Ngọc Huyền,Ngọc Linh,Đoan Trang,Quỳnh Anh,Adam bựa,Thiện Minh,Hải Đăng,Thiền Tâm Đức,Minh Đức,Phạm Tuyên,Xuân Vĩnh,Thanh Bình,Quốc Tuấn'.split(','))
def la_bac(ai): return NGUOI.get(ai, {'goc': ai})['goc'] in GIONG_BAC

def cao_do(a, san):
    p = parselmouth.Sound(a.astype(np.float64), SR).to_pitch_ac(0.01, san[0], pitch_ceiling=san[1]); f = p.selected_array['frequency']; return p.xs(), f
def do_rong(f): v = 12 * np.log2(f[f > 0] / 100); return (float(np.median(v)), float(np.percentile(v, 95) - np.percentile(v, 5))) if len(v) > 8 else (0., 0.)
def san_cua(nam): return (60, 420) if nam else (100, 700)

def nan(a, san, cao=1., rong=1., nhanh=1., co=1., them=None, dai=None, run=0.):
    """Nắn cao độ và nhịp mà không đổi người. them(t): số nửa cung cộng thêm ở giây t; dai: [(giây, nhân độ dài)]."""
    s = parselmouth.Sound(a.astype(np.float64), SR); T = len(a) / SR
    if co != 1: s = call(s, 'Change gender', san[0], san[1], co, 0, 1, 1)
    m = call(s, 'To Manipulation', 0.01, san[0], san[1]); t = call(m, 'Extract pitch tier'); n = call(t, 'Get number of points')
    if n > 2:
        X = np.array([call(t, 'Get time from index', i) for i in range(1, n + 1)]); F = np.log2([call(t, 'Get value at index', i) for i in range(1, n + 1)]) * 12; g = np.median(F)
        lech = F - g; lech = np.sign(lech) * np.where(np.abs(lech) > 14, 14, np.abs(lech)); F2 = g + lech * rong + 12 * np.log2(cao)
        if them is not None: F2 = F2 + them(X)
        if run: F2 = F2 + run * np.sin(2 * np.pi * 5.6 * X + 1.5 * np.sin(2 * np.pi * .7 * X))
        call(t, 'Remove points between', 0, T + 1)
        for x, f in zip(X, 2 ** (F2 / 12)): call(t, 'Add point', float(x), float(np.clip(f, san[0] * .8, san[1] * 1.35)))
        call([m, t], 'Replace pitch tier')
    if nhanh != 1 or dai:
        d = call('Create DurationTier', 'd', 0, T)
        for x, k in (dai or [(0., 1.)]): call(d, 'Add point', float(np.clip(x, 0, T)), float(k / nhanh))
        call([m, d], 'Replace duration tier')
    y = call(m, 'Get resynthesis (overlap-add)').values[0].astype(np.float32); return y
def sang_len(y, db):
    if not db: return y
    b, k = signal.butter(1, 1900, 'hp', fs=SR); z = y + (10 ** (db / 20) - 1) * signal.lfilter(b, k, y); return (z * np.sqrt((y ** 2).mean() / max(1e-12, (z ** 2).mean()))).astype(np.float32)
def thi_tham(a, phan):
    """Thì thầm: thay tiếng của dây thanh bằng hơi thở, giữ nguyên hình miệng, rồi trộn lại với giọng thật nói nhỏ."""
    r = signal.resample_poly(a, 1, 3); sr = 16000; n = 400; h = 160; w = np.hanning(n); ra = np.zeros(len(r) + n); tong = np.zeros(len(r) + n) + 1e-6; rng = np.random.default_rng(7); on = rng.standard_normal(len(r) + n); on = signal.lfilter([1, -.75], 1, on); bac = 18
    for i in range(0, len(r) - n, h):
        x = r[i:i + n] * w; ac = np.correlate(x, x, 'full')[n - 1:n + bac]
        if ac[0] < 1e-6: continue
        ac[0] *= 1.0001
        import scipy.linalg as la
        lp = la.solve_toeplitz(ac[:bac], ac[1:bac + 1]); du = np.sqrt(max(1e-12, (ac[0] - lp @ ac[1:bac + 1]) / n)); e = signal.lfilter([du], np.r_[1, -lp], on[i:i + n]); ra[i:i + n] += e * w; tong[i:i + n] += w ** 2
    z = signal.resample_poly((ra / np.sqrt(tong))[:len(r)], 3, 1)[:len(a)]; z = np.pad(z, (0, len(a) - len(z))); z = signal.sosfilt(signal.butter(2, 260, 'hp', fs=SR, output='sos'), z); z *= np.sqrt((a ** 2).mean() / max(1e-12, (z ** 2).mean()))
    return (phan * z + (1 - phan) * a).astype(np.float32)

def bao(a): e = np.sqrt(np.convolve(a.astype(np.float64) ** 2, np.ones(480) / 480, 'same')); return 20 * np.log10(e / max(1e-9, e.max()) + 1e-6)
def cat_lang(a, dau=.03, cuoi=.12):
    k = np.flatnonzero(bao(a) > -40); return a[max(0, k[0] - int(dau * SR)):k[-1] + int(cuoi * SR)].copy() if len(k) else a

NGHI = {',': .24, ';': .40, ':': .36, '.': .52, '!': .44, '?': .58, '…': .62, '-': .22}
NHAN = set('quá lắm ơi trời ghê nhất ngay liền luôn mau chạy đứng xông thắng giỏi đẹp vui hay tuyệt chết đừng không mãi cả ôi à ơ này kìa thật'.split())
def tach(loi):
    """Lời diễn thành [(chữ, dấu đứng sau)]. Nhãn [cười] và dấu ba chấm giữ cho bộ đọc hiểu, ở đây chỉ cần biết nghỉ ở đâu."""
    s = re.sub(r'\[[^\]]*\]', ' ', loi).replace('...', '…'); ra = []
    for m in re.finditer(r"([^\W_]+(?:['’][^\W_]+)?)([^\w]*)", s): d = m[2].strip(); ra.append((m[1].lower(), next((c for c in '…?!.;:,-' if c in d and (c != '-' or ' - ' in m[2])), '')))
    return ra

class Dien:
    def __init__(self, tts, asr=None): self.tts, self.asr, self.f0, self.co = tts, asr, {}, set()
    # ---- nghe lại
    def nghe(self, a):
        """Chữ máy nghe được và lúc mỗi chữ cất lên, tính bằng giây trong `a`."""
        s = self.asr.create_stream(); s.accept_waveform(16000, np.pad(signal.resample_poly(a, 1, 3).astype(np.float32), (1600, max(4800, 16000 - len(a) // 3)))); self.asr.decode_stream(s); chu, luc = [], []
        for t, x in zip(s.result.tokens, s.result.timestamps):
            t = t.replace('▁', ' ')
            if t.startswith(' ') or not chu: chu.append(''); luc.append(max(0., x - .1))
            chu[-1] += t.strip()
        ds = [(unicodedata.normalize('NFC', c).lower(), x) for c, x in zip(chu, luc) if c]; return [c for c, _ in ds], [x for _, x in ds]
    # ---- kho giọng mẫu
    def _doc(self, c, ai, nhiet=.8): return np.asarray(self.tts.infer(c, voice=ai, temperature=nhiet, apply_watermark=False)).astype(np.float32).ravel()
    def giong(self, ai, cam):
        """Tên giọng mẫu của người `ai` khi đang `cam`, chưa có thì làm. `nam` đoán từ cao độ."""
        ten = f'{ai}~{cam}'
        if ten in self.co: return ten
        f = os.path.join(MAU, hashlib.md5(ten.encode()).hexdigest()[:12] + '.npz')
        if not os.path.exists(f): self._lam_mau(ai, cam, f)
        z = np.load(f); self.tts._preset_voices[ten] = dict(description='', gender='', style='tu_nhien', speaker_emb=z['emb'], codes=z['codes']); self.f0[ai] = float(z['f0']); self.f0[ten] = float(z['f0cam']); self.co.add(ten); return ten
    def _lam_mau(self, ai, cam, f):
        N = NGUOI.get(ai, dict(goc=ai, cao=1., co=1., nhanh=1.)); goc = N['goc']; K = CAM[cam]; kf = os.path.join(MAU, 'f0-' + hashlib.md5(goc.encode()).hexdigest()[:10] + '.txt')
        if not os.path.exists(kf):
            v = [do_rong(cao_do(self._doc(c, goc), (60, 700))[1])[0] for c in ('Hôm nay cả nhà ra đồng gặt lúa từ sáng sớm.', 'Con đường làng chạy dài giữa hai hàng tre xanh mát.', 'Buổi chiều, lũ trẻ rủ nhau ra bờ đê thả diều.')]; open(kf, 'w').write(str(100 * 2 ** (np.median(v) / 12)))
        f0g = float(open(kf).read()); nam = f0g < 160; san = san_cua(nam); tot = None; mau_chu = [w for w, _ in tach(LOI_MAU[cam])]
        for lan in range(3):
            a = cat_lang(self._doc(LOI_MAU[cam], goc, (.9, 1.05, .8)[lan])); n, _ = self.nghe(a); sai = sum(w not in n for w in mau_chu); g, r = do_rong(cao_do(a, san)[1])
            diem = -sai * 2 + (min(r, 16) * .25 if CAM[cam]['rong'] > 1 else -r * .15)
            if tot is None or diem > tot[0]: tot = (diem, a, g, r)
        _, a, g, r = tot; f0 = f0g * N['cao']; cao = f0 * K['cao'] / (100 * 2 ** (g / 12)); y = nan(a, san, float(np.clip(cao, .7, 1.6)), K['rong'], K['nhanh'] * N['nhanh'], N['co']); y = sang_len(y, K['sang']); y = y / np.abs(y).max() * .7
        if len(y) < 3.2 * SR: y = np.concatenate([y, np.zeros(int(.3 * SR), np.float32), y])[:int(7.5 * SR)]
        import soundfile as sf
        w = f[:-4] + f'-{os.getpid()}.wav'; sf.write(w, y, SR); emb, codes = self.tts.encode_reference(w, denoise=False); os.remove(w); np.savez(f[:-4] + f'-{os.getpid()}.npz', emb=np.asarray(emb, np.float32), codes=np.asarray(codes, np.int64), f0=f0, f0cam=f0 * K['cao']); os.replace(f[:-4] + f'-{os.getpid()}.npz', f)
    # ---- diễn một câu đã đọc
    def dien(self, a, loi, ai, cam, moc=None, sinh=0, nghi=1., manh=1.):
        """Nắn câu `a` cho đúng cao độ của cảm xúc, nghỉ đúng dấu câu, nhấn chữ. moc: kết quả nghe(a). manh: nắn mạnh tới đâu, hạ xuống khi nắn xong nghe không rõ chữ. Trả về tiếng 48 kHz."""
        K = CAM[cam]; f0 = self.f0[ai]; nam = f0 < 170; san = san_cua(nam); rng = np.random.default_rng(sinh); chu, luc = moc or self.nghe(a); ds = tach(loi); X, F = cao_do(a, san); g, r = do_rong(F); T = len(a) / SR
        # chữ thứ i của lời cất lên lúc nào: ghép chữ nghe được với chữ gốc, chữ nghe lệch thì lấy khoảng giữa hai chữ bên cạnh
        import difflib
        vao = [None] * len(ds)
        for i, j, n in difflib.SequenceMatcher(None, [w for w, _ in ds], chu, autojunk=False).get_matching_blocks():
            for q in range(n): vao[i + q] = luc[j + q]
        db = bao(a); im = db < -33; lang = []; i = 0; b = int(.045 * SR)
        co = np.flatnonzero(np.diff(np.r_[0, im.astype(np.int8), 0])); lang = [(int(p), int(q)) for p, q in zip(co[::2], co[1::2]) if q - p > b and p > .05 * SR and q < len(a) - .05 * SR]
        # chỗ nghỉ: dấu câu thứ i ứng với quãng lặng nằm giữa chữ i và chữ i+1
        cho_nghi, dung = [], set()
        for i, (w, d) in enumerate(ds[:-1]):
            if not d: continue
            x, y = vao[i], vao[i + 1]
            if y is None and x is None: continue
            x = x if x is not None else y - .5; y = y if y is not None else x + .8; ung = [k for k, (p, q) in enumerate(lang) if k not in dung and q / SR > x + .03 and p / SR < y + .14]
            if ung: k = max(ung, key=lambda k: lang[k][1] - lang[k][0]); dung.add(k); cho_nghi.append((lang[k], d))
            else:
                p, q = max(0, int(max(x + .08, y - .16) * SR)), min(int((y + .08) * SR), len(a) - 1)
                if q - p > 480: z = p + int(np.argmin(db[p:q])); (cho_nghi.append(((z, z), d)) if db[z] < -17 and d != ',' or db[z] < -24 else None)
        # đường ngữ điệu: mỗi câu vào hơi cao rồi xuống dần, câu hỏi thì cuối câu lên, chữ nhấn thì nhô lên
        cau, dau = [], 0.
        for (p, q), d in sorted(cho_nghi):
            if d in '.!?…:;': cau.append((dau, p / SR, d)); dau = q / SR
        cau.append((dau, T, ds[-1][1] if ds else '.')); chuoi_nhan = []; dai = [(0., 1.)]
        for i, (w, d) in enumerate(ds):
            if vao[i] is None: continue
            x = vao[i]; y = next((v for v in vao[i + 1:] if v is not None), T - .1); y = min(y, x + .6); cuoi = bool(d) and d not in ',-' or i == len(ds) - 1; keo = 1.
            if w in NHAN and y - x > .06: chuoi_nhan.append((x, y, K.get('nhan', 1))); keo += .10 * K.get('nhan', 1)
            if cuoi: keo += .10 * K['nghi']
            if w == 'ơi' and cam in ('goi', 'vui', 'khoc'): keo += .25
            if keo > 1.02 and y - x > .06: dai += [(x + .01, 1.), (x + .03, keo), (max(x + .05, y - .03), keo), (y, 1.)]
        def them(t):
            z = np.zeros_like(t)
            for p, q, d in cau:
                k = (t >= p) & (t < q + .02); u = np.clip((t[k] - p) / max(.3, q - p), 0, 1); z[k] += manh * K['doc'] * (.5 - u)
                if d == '?': z[k] += manh * 2.4 * np.clip((t[k] - (q - .42)) / .42, 0, 1)
                elif d == '!': z[k] += manh * .8 * np.exp(-((u - .25) / .3) ** 2)
            for x, y, n in chuoi_nhan: z += manh * 1.1 * n * np.exp(-(((t - (x + y) / 2) / max(.08, (y - x) * .5)) ** 2))
            return z
        dich = f0 * K['cao']; cao = float(np.clip(dich / (100 * 2 ** (g / 12)), .8, 1.3)) if r else 1.; rong_dich = (9.5 if not nam else 11) * K['rong']; rong = float(np.clip(rong_dich / max(3, r), .75, 1.4)) if r else 1.; cao, rong = cao ** manh, rong ** manh
        dai = sorted(dai); sach = [dai[0]]
        for x, k in dai[1:]:
            if x > sach[-1][0] + .001: sach.append((x, k))
        # đoạn nào nghỉ thì cắt ra nắn riêng để quãng lặng không bị kéo theo
        doan, t0 = [], 0; nghi_ds = []
        for (p, q), d in sorted(cho_nghi):
            if p <= t0 + 1200: continue
            # chừa lại chút đuôi chữ trước và hơi đầu chữ sau: âm s, x, kh rất khẽ, cắt sát quá là mất chữ
            le, lm = min(int(.03 * SR), (q - p) // 4), min(int(.075 * SR), (q - p) // 2); p, q = p + le, q - lm; doan.append((t0, p)); nghi_ds.append((d, (le + lm) / SR)); t0 = q
        doan.append((t0, len(a))); y = nan(a, san, cao, rong, 1., 1., them, sach, K.get('run', 0.)); 
        # giây cũ -> giây mới sau khi kéo dài
        xs = np.array([x for x, _ in sach] + [T]); ks = np.array([k for _, k in sach] + [1.]); tich = np.r_[0, np.cumsum(np.diff(xs) * (ks[:-1] + ks[1:]) / 2)]; moi = lambda t: float(np.interp(t, xs, tich)) * (len(y) / SR) / max(.01, tich[-1])
        ra = []; f = int(.008 * SR)
        for n, (p, q) in enumerate(doan):
            z = y[int(moi(p / SR) * SR):int(moi(q / SR) * SR) if q < len(a) else len(y)].copy()
            if len(z) > 2 * f: z[:f] *= np.linspace(0, 1, f) if n else 1; z[-f:] *= np.linspace(1, 0, f)
            ra.append(z)
            if n < len(nghi_ds): d, co_san = nghi_ds[n]; ra.append(np.zeros(int(max(.04, NGHI[d] * K['nghi'] * nghi * (.88 + .24 * rng.random()) - co_san) * SR), np.float32))
        y = np.concatenate(ra)
        if K.get('run'): t = np.arange(len(y)) / SR; y = y * (1 - .10 * K['run'] * 2 * (1 + np.sin(2 * np.pi * 5.6 * t)) / 2)
        if K.get('thi'): y = thi_tham(y, K['thi'] * manh)
        return y.astype(np.float32)
