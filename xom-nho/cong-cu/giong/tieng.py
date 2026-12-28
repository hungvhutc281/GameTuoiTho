"""Xử lý tiếng dùng chung: đổi số thành chữ, so chữ máy nghe được với chữ gốc, làm ấm giọng, cắt câu mồi, nén mp3."""
import re, subprocess, unicodedata
import numpy as np
from scipy import signal
SR, HZ = 48000, 24000
CHAM, CHAM_RIENG = 0.945, {'Quỳnh Anh': 0.93, 'Đoan Trang': 0.925, 'Trúc Ly': 0.94}   # băng chạy chậm lại một chút thì giọng cũng trầm xuống cho ấm; giọng cao thì hạ thêm

_1 = 'không một hai ba bốn năm sáu bảy tám chín'.split()
def so(n):
    if n < 10: return _1[n]
    if n < 100: c, d = divmod(n, 10); return ('mười' if c == 1 else _1[c] + ' mươi') + ('' if d == 0 else ' lăm' if d == 5 else ' mốt' if d == 1 and c > 1 else ' ' + _1[d])
    if n < 1000: t, d = divmod(n, 100); return _1[t] + ' trăm' + ('' if d == 0 else (' linh ' if d < 10 else ' ') + so(d))
    if n < 1000000: t, d = divmod(n, 1000); return so(t) + ' nghìn' + ('' if d == 0 else (' không trăm' + (' linh ' if d < 10 else ' ') if d < 100 else ' ') + so(d))
    return str(n)
def thanh_loi(s):
    s = s.replace('ASEAN', 'A xê an').replace('A4', 'a bốn').replace('B-52', 'bê 52').replace('HQ-', 'hát quy '); s = re.sub(r'(\d+) ?kg\b', r'\1 ki lô gam', re.sub(r'(\d+) ?g\b', r'\1 gam', re.sub(r'\bST(\d+)', r'ét tê \1', s))); s = s.replace('được chữ, dóng ngang sang được số: Ô', 'được chữ. Dóng ngang sang được số. Đó là ô'); s = re.sub(r'\b([A-E])(\d)\b', lambda m: dict(zip('ABCDE', ['a', 'bê', 'xê', 'dê', 'e']))[m[1]] + ' ' + m[2], s); s = re.sub(r'\b[A-ZĐÙÀOẰÁ]{3,}\b', lambda m: m[0].capitalize(), s)
    return re.sub(r'\d+', lambda m: so(int(m[0])), s)
# Máy nghe viết khác chính tả của app nhưng đọc y như nhau: đưa về một cách viết để khỏi báo sai nhầm.
VIET = {'tivi': 'ti vi', 'kilomet': 'ki lô mét', 'centimet': 'xăng ti mét', 'campuchia': 'cam pu chia', 'unesco': 'u nét xcô', 'olympic': 'ô lim pích', 'asean': 'a xê an', 'khmer': 'khơ me', 'indonesia': 'in đô nê xi a', 'malaysia': 'ma lai xi a', 'philippines': 'phi líp pin', 'singapore': 'xin ga po', 'gầu': 'gàu', 'gióng': 'dóng', 'cuốn': 'quấn', 'kg': 'ki lô gam', 'g': 'gam'}
def chu(s): return ' '.join(VIET.get(w, w) for w in re.sub(r'[^\w\s]', ' ', unicodedata.normalize('NFC', s).lower()).split()).split()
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
def lam_am(a, cham=CHAM, to=0.):
    """to: số dB to nhỏ hơn câu thường."""
    y = signal.resample_poly(a, 1000, int(round(1000 * SR * cham / HZ))); y = signal.sosfilt(LOC, y)
    e = np.sqrt(np.convolve(y ** 2, np.ones(240) / 240, 'same')); co = np.flatnonzero(e > e.max() * 10 ** (-38 / 20))
    y = y[max(0, co[0] - int(.05 * HZ)):co[-1] + int(.14 * HZ)].copy()
    # nén nhẹ cho lời nhỏ cũng nghe rõ trên nền nhạc
    m = np.sqrt(signal.sosfiltfilt(signal.butter(2, 12, fs=HZ, output='sos'), np.maximum(y ** 2, 0)).clip(1e-9)); ng = np.percentile(m, 70); y *= np.where(m > ng, (m / ng) ** -.16, 1)
    y *= 10 ** ((-17.0 + to - to_nho(y)) / 20); y = np.where(np.abs(y) > .7, np.sign(y) * (.7 + .22 * np.tanh((np.abs(y) - .7) / .22)), y)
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
