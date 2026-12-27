"""Đọc mọi câu trong ra/chu.json, mỗi câu bằng giọng ghi ở cột thứ năm, làm ấm, cho máy nghe chấm lại rồi nén thành mp3.
Chạy: python doc-may.py <thư mục nhận dạng> <phần> <tổng số phần> [số giây tối đa]
Biến môi trường: LUONG là số luồng mỗi tiến trình, BO_LOAI là những loại câu bỏ qua, cách nhau dấu phẩy. DS là một danh sách khác thay cho ra/chu.json, thu đúng thứ tự trong đó.
Cần: pip install vieneu sherpa-onnx (bộ đọc VieNeu-TTS v3 Turbo và bộ nghe đều giấy phép Apache 2.0), và ffmpeg."""
import json, os, re, subprocess, sys, time, unicodedata
os.environ.setdefault('HF_HUB_OFFLINE', '1')
import numpy as np
from scipy import signal
O = os.path.dirname(os.path.abspath(__file__)); RA = os.path.join(O, 'ra', 'mp3'); os.makedirs(RA, exist_ok=True)
GIONG, CHAM, SR, HZ = 'Ngọc Linh', 0.945, 48000, 24000   # CHAM: đọc chậm lại một chút thì giọng cũng trầm xuống
CHAM_RIENG = {'Quỳnh Anh': 0.93, 'Đoan Trang': 0.925, 'Trúc Ly': 0.94}   # giọng cao thì hạ thêm cho ấm
def tep(k, g):
    """Mỗi giọng một ngăn riêng, Ngọc Linh ở ra/mp3. Đổi giọng một khu thì bản cũ vẫn còn để dùng tạm tới khi thu xong."""
    ten = unicodedata.normalize('NFD', g.lower().replace('đ', 'd')); ten = ''.join(c for c in ten if not unicodedata.combining(c)).replace(' ', '-')
    d = RA if g == GIONG else f'{RA}-{ten}'; os.makedirs(d, exist_ok=True); return os.path.join(d, k + '.mp3')
LUOT = 4

_1 = 'không một hai ba bốn năm sáu bảy tám chín'.split()
def so(n):
    if n < 10: return _1[n]
    if n < 100: c, d = divmod(n, 10); return ('mười' if c == 1 else _1[c] + ' mươi') + ('' if d == 0 else ' lăm' if d == 5 else ' mốt' if d == 1 and c > 1 else ' ' + _1[d])
    if n < 1000: t, d = divmod(n, 100); return _1[t] + ' trăm' + ('' if d == 0 else (' linh ' if d < 10 else ' ') + so(d))
    if n < 1000000: t, d = divmod(n, 1000); return so(t) + ' nghìn' + ('' if d == 0 else (' không trăm' + (' linh ' if d < 10 else ' ') if d < 100 else ' ') + so(d))
    return str(n)
def thanh_loi(s):
    s = s.replace('ASEAN', 'A xê an').replace('A4', 'a bốn').replace('B-52', 'bê 52'); s = re.sub(r'\b([A-E])(\d)\b', lambda m: dict(zip('ABCDE', ['a', 'bê', 'xê', 'dê', 'e']))[m[1]] + ' ' + m[2], s); s = re.sub(r'\b[A-ZĐÙÀOẰÁ]{3,}\b', lambda m: m[0].capitalize(), s)
    return re.sub(r'\d+', lambda m: so(int(m[0])), s)
def chu(s): return re.sub(r'[^\w\s]', ' ', unicodedata.normalize('NFC', s).lower()).replace('tivi', 'ti vi').split()
def lech(a, b):
    """So chữ gốc `a` với chữ máy nghe được `b`: trả về số chỗ lệch và tập các chữ gốc bị nghe sai."""
    n, m = len(a), len(b); d = np.zeros((n + 1, m + 1), int); d[:, 0] = range(n + 1); d[0] = range(m + 1)
    for i in range(1, n + 1):
        for j in range(1, m + 1): d[i, j] = min(d[i - 1, j] + 1, d[i, j - 1] + 1, d[i - 1, j - 1] + (a[i - 1] != b[j - 1]))
    i, j, sai = n, m, set()
    while i or j:
        if i and j and d[i, j] == d[i - 1, j - 1] + (a[i - 1] != b[j - 1]):
            if a[i - 1] != b[j - 1]: sai.add(i)
            i -= 1; j -= 1
        elif i and d[i, j] == d[i - 1, j] + 1: sai.add(i); i -= 1
        else: sai.add(-i); j -= 1
    return int(d[n, m]), sai

def _ke(f, g, q, kieu):
    """Bộ lọc âm sắc: 'thap' nâng tiếng trầm, 'cao' nâng tiếng sáng, 'giua' nâng một dải."""
    A = 10 ** (g / 40); w = 2 * np.pi * f / HZ; c, a = np.cos(w), np.sin(w) / (2 * q); r = 2 * np.sqrt(A) * a
    if kieu == 'giua': b, k = [1 + a * A, -2 * c, 1 - a * A], [1 + a / A, -2 * c, 1 - a / A]
    elif kieu == 'thap': b, k = [A * ((A + 1) - (A - 1) * c + r), 2 * A * ((A - 1) - (A + 1) * c), A * ((A + 1) - (A - 1) * c - r)], [(A + 1) + (A - 1) * c + r, -2 * ((A - 1) + (A + 1) * c), (A + 1) + (A - 1) * c - r]
    else: b, k = [A * ((A + 1) + (A - 1) * c + r), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - r)], [(A + 1) - (A - 1) * c + r, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - r]
    return np.r_[np.array(b) / k[0], np.array(k) / k[0]]
LOC = np.stack([signal.butter(2, 75, 'hp', fs=HZ, output='sos')[0], _ke(190, 1.5, .7, 'thap'), _ke(420, -1.5, 1, 'giua'), _ke(3000, 3.5, .8, 'giua'), _ke(6500, 4, .7, 'cao')])
K = np.stack([_ke(1500, 4, .7, 'cao'), signal.butter(2, 60, 'hp', fs=HZ, output='sos')[0]])
def to_nho(y):
    """Độ to theo tai nghe, bỏ những đoạn lặng."""
    z = signal.sosfilt(K, y); n = int(.4 * HZ); z = np.pad(z, (0, max(0, n - len(z)))); m = np.array([np.mean(z[i:i + n] ** 2) for i in range(0, len(z) - n + 1, n // 4)]) + 1e-12
    m = m[m > m.max() * 10 ** -2.0]; return -0.691 + 10 * np.log10(m.mean())
def lam_am(a, cham=CHAM):
    y = signal.resample_poly(a, 1000, int(round(1000 * SR * cham / HZ))); y = signal.sosfilt(LOC, y)
    e = np.sqrt(np.convolve(y ** 2, np.ones(240) / 240, 'same')); co = np.flatnonzero(e > e.max() * 10 ** (-38 / 20))
    y = y[max(0, co[0] - int(.05 * HZ)):co[-1] + int(.14 * HZ)].copy()
    # nén nhẹ cho lời nhỏ cũng nghe rõ trên nền nhạc
    m = np.sqrt(signal.sosfiltfilt(signal.butter(2, 12, fs=HZ, output='sos'), np.maximum(y ** 2, 0)).clip(1e-9)); ng = np.percentile(m, 70); y *= np.where(m > ng, (m / ng) ** -.3, 1)
    y *= 10 ** ((-17.0 - to_nho(y)) / 20); y = np.where(np.abs(y) > .7, np.sign(y) * (.7 + .22 * np.tanh((np.abs(y) - .7) / .22)), y)
    n = int(.02 * HZ); y[:n] *= np.linspace(0, 1, n); y[-n * 2:] *= np.linspace(1, 0, n * 2); return y.astype(np.float32)
MOI = 'Này nhé. '
def bao(a): e = np.sqrt(np.convolve(a ** 2, np.ones(480) / 480, 'same')); return 20 * np.log10(e / e.max() + 1e-6)
def bo_moi(a):
    """Bộ đọc hay vào câu quá gấp, nuốt mất phụ âm của chữ đầu. Cho nó đọc câu mồi trước rồi cắt câu mồi ở khoảng lặng dài nhất trong 1,8 giây đầu."""
    im = bao(a) < -34; i, het, tot = int(.15 * SR), min(len(a), int(1.8 * SR)), (0, 0)
    while i < het:
        j = i
        while j < len(a) and im[j]: j += 1
        if j - i > tot[1] - tot[0]: tot = (i, j)
        i = max(j, i + 1)
    return a[max(tot[0], tot[1] - int(.09 * SR)):] if tot[1] - tot[0] > .07 * SR else None
def vao_gap(a): return int(np.argmax(bao(a) > -38)) < .012 * SR   # tiếng cất lên ngay từ mẫu đầu tiên là đã mất phần đầu
def nen(y, p):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(HZ), '-i', '-', '-c:a', 'libmp3lame', '-b:a', '40k', '-map_metadata', '-1', '-id3v2_version', '0', p], input=y.tobytes(), check=True)

if __name__ == '__main__':
    D, phan, tong, han = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]) if len(sys.argv) > 4 else 1e9
    if os.name == 'nt': import ctypes; ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(), 0x4000)   # nhường máy cho việc khác
    from vieneu import Vieneu
    import sherpa_onnx
    R = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f'{D}/encoder-epoch-12-avg-8.int8.onnx', decoder=f'{D}/decoder-epoch-12-avg-8.onnx', joiner=f'{D}/joiner-epoch-12-avg-8.int8.onnx', tokens=f'{D}/tokens.txt', num_threads=1)
    def nghe(y):
        s = R.create_stream(); s.accept_waveform(16000, np.pad(signal.resample_poly(y, 2, 3).astype(np.float32), (1600, 4800))); R.decode_stream(s); return chu(s.result.text)
    tts = Vieneu(precision='int8', threads=int(os.environ.get('LUONG', 2))); ds = json.load(open(os.environ.get('DS') or os.path.join(O, 'ra', 'chu.json'), encoding='utf8')); so_ghi = open(os.path.join(O, 'ra', f'cham{phan}.jsonl'), 'a', encoding='utf8'); t0 = time.time(); lam = tieng = 0
    bo = set(os.environ.get('BO_LOAI', '').split(',')); THU_TU = 'chao khen luot ten ban lam nhac cach that hoi toan chuyen'.split(); ds = [x for x in ds if x[3] not in bo]; ds = ds if os.environ.get('DS') else sorted(ds, key=lambda x: THU_TU.index(x[3]))
    for i, (k, s, d, l, ai) in enumerate(ds):
        p = tep(k, ai)
        if i % tong != phan or os.path.exists(p): continue
        if time.time() - t0 > han: break
        c = thanh_loi(d); g = chu(c); tot = None; quen = []
        for lan in range(LUOT):
            a = np.asarray(tts.infer((MOI if lan % 2 else '') + c, voice=ai, temperature=[.8, .7, .85, .6][lan])).astype(np.float64).ravel(); a = bo_moi(a) if lan % 2 else a
            if a is None: continue
            gap = not lan % 2 and vao_gap(a); y = lam_am(a, CHAM_RIENG.get(ai, CHAM)); n = nghe(y); q, sai = lech(g, n); giay = len(y) / HZ; toc = len(c) / giay
            q2 = q + (3 if toc < 7 and len(c) > 25 or toc > 27 or giay > 3 + len(c) / 8 else 0) + gap   # đọc lắp, đọc nuốt chữ
            if tot is None or q2 < tot[0]: tot = (q2, y, n, sai, gap)
            quen.append(sai)
            # chữ nào lượt nào cũng bị nghe sai thì là máy nghe quen tai (tên riêng, chữ cổ), không phải đọc sai
            if tot[0] == 0 or lan and not tot[4] and tot[0] < 3 + len(g) // 12 and all(sum(w in s for s in quen) > 1 for w in tot[3]): break
        nen(tot[1], p); lam += 1; tieng += len(tot[1]) / HZ
        so_ghi.write(json.dumps([k, l, tot[0], lan + 1, round(len(tot[1]) / HZ, 2), ' '.join(g), ' '.join(tot[2]), ai], ensure_ascii=False) + '\n'); so_ghi.flush()
        if lam % 50 == 0: print(f'phần {phan}: {lam} câu, {tieng / 60:.1f} phút tiếng, chạy {(time.time() - t0) / 60:.1f} phút', flush=True)
    print(f'phần {phan} xong: {lam} câu, {tieng / 60:.1f} phút tiếng, chạy {(time.time() - t0) / 60:.1f} phút', flush=True)
