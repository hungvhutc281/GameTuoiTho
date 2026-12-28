# vai.py <ảnh diều sáo> : bóc vải cánh và vải đuôi từ ảnh chụp thật, trải phẳng thành public/vat/dieu.webp, in ra đường viền để dán vào src/nguoi/dieu-3d.ts
# Ảnh gốc: "Flute Kite.jpg" trên Wikimedia Commons, tác giả Dieusao, CC BY-SA 4.0. Cần Python có numpy và Pillow.
import sys, os, numpy as np
from PIL import Image, ImageFilter
A = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'vat', 'dieu.webp')
DON = 660.0; GX, GY = 815, 392   # nửa sải cánh dài 660 điểm ảnh, tâm sống diều
def lay(x, y):
    x = np.clip(x, 0, A.shape[1] - 2); y = np.clip(y, 0, A.shape[0] - 2); i = x.astype(int); j = y.astype(int); u = (x - i)[..., None]; v = (y - j)[..., None]
    return (A[j, i] * (1 - u) + A[j, i + 1] * u) * (1 - v) + (A[j + 1, i] * (1 - u) + A[j + 1, i + 1] * u) * v
def tron(xs, v, bac, g0):
    ok = ~np.isnan(v); p = np.polyfit(xs[ok] - g0, v[ok], bac)
    for _ in range(4): e = np.abs(np.polyval(p, xs - g0) - v); g = ok & (e < np.nanpercentile(e, 85) + .5); p = np.polyfit(xs[g] - g0, v[g], bac)
    return np.polyval(p, xs - g0)
# ---- Cánh bên trái: bên phải trong ảnh bị người che nên soi gương ----
X0, X1 = 152, 812; xs = np.arange(X0, X1 + 1); tr = []; du = []
for x in xs:
    y0 = max(238, int(380 - (x - 150) / 605 * 137) - 14 if x < 755 else 246); y1 = int(398 + min(1, (x - 150) / 330) * 112) if x < 470 else 505
    ys = np.where(A[y0:y1 + 1, x, 0] - A[y0:y1 + 1, x, 2] > 28)[0]; tr.append(y0 + ys[0] if len(ys) > 2 else np.nan); du.append(y0 + ys[-1] if len(ys) > 2 else np.nan)
T, D = tron(xs, np.array(tr, float), 5, 480), tron(xs, np.array(du, float), 6, 480); W, H = 660, 256
gx = np.linspace(X1, X0 + 5, W); t = np.interp(gx, xs, T) + 1.8; d = np.interp(gx, xs, D) - 1.6; canh = lay(np.broadcast_to(gx, (H, W)), t + (d - t) * np.linspace(0, 1, H)[:, None])
# ---- Vải đuôi: xoay cho nằm ngang rồi cũng trải từ mép trên tới mép dưới ----
a, b = np.array([688., 601.]), np.array([471., 672.]); L = np.hypot(*(b - a)); q = (b - a) / L; n = np.array([q[1], -q[0]]); n = n if n[1] > 0 else -n
s = np.arange(2, L - 1); r = np.arange(-46, 47); P = lay(a[0] + q[0] * s + n[0] * r[:, None], a[1] + q[1] * s + n[1] * r[:, None]); m = P[..., 0] - P[..., 2] > 40
tren = np.array([r[np.where(m[:, k])[0][0]] if m[:, k].any() else np.nan for k in range(len(s))]); duoi = np.array([r[np.where(m[:, k])[0][-1]] if m[:, k].any() else np.nan for k in range(len(s))]); tren, duoi = tron(s, tren, 5, 110), tron(s, duoi, 5, 110)
W2, H2 = 240, 96; k = np.linspace(3, L - 4, W2); t2 = np.interp(k, s, tren) + 1.2; d2 = np.interp(k, s, duoi) - 1.2; rr = t2 + (d2 - t2) * np.linspace(0, 1, H2)[:, None]; dv = lay(a[0] + q[0] * k + n[0] * rr, a[1] + q[1] * k + n[1] * rr)
# ---- Xếp chung một tờ; vải trong ảnh ngược sáng nên nâng màu cho tươi như lúc có nắng ----
to = np.zeros((H + 8 + H2, W, 3), np.float32); to[:H] = canh; to[H:H + 8] = canh[-1:]; to[H + 8:, :W2] = dv; to[H + 8:, W2:] = dv[:, -1:]
g = to.mean(-1, keepdims=True); to = np.clip((g + (to - g) * 1.22) * 1.13, 0, 255); im = Image.fromarray(to.astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.2, 60, 2)); im.save(RA, quality=86, method=6); print(im.size, os.path.getsize(RA) // 1024, 'KB')
f = lambda v: ', '.join(f'{x:.3f}' for x in v); u = np.linspace(0, 1, 13)
print('CANH tren', f((GY - np.interp(GX - u * DON, xs, T)) / DON)); print('CANH duoi', f((GY - np.interp(GX - u * DON, xs, D)) / DON)); print('DUOI goc', f([(GX - a[0]) / DON, (GY - a[1]) / DON]), 'huong', f([-q[0], -q[1]]), 'dai', round(L / DON, 3)); u = np.linspace(0, 1, 9); print('DUOI tren', f(-np.interp(u * L, s, tren) / DON)); print('DUOI duoi', f(-np.interp(u * L, s, duoi) / DON))
