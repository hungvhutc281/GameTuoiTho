"""Cắt tiếng con vật, tàu xe, con người ngoài đời thành từng tệp nhỏ cho phần Học toán cùng bé.
Chạy: python vat.py <thư mục bản thu FSD50K cũ> <thư mục bản thu tải thêm> <nguon-vat.json>
Ra: public/am/vat/*.mp3, public/am/vat/NGUON.txt và bảng src/am/bang-vat.ts. Mọi bản thu đều là CC0."""
import sys, os, json, glob, subprocess, hashlib
import numpy as np
sys.stdout.reconfigure(encoding='utf8')
CU, MOI, NG = sys.argv[1:4]; O = os.path.dirname(os.path.abspath(__file__)); APP = os.path.abspath(os.path.join(O, '..', '..')); RA = os.path.join(APP, 'public', 'am', 'vat'); os.makedirs(RA, exist_ok=True); SR = 44100
# tên: [(bản thu, bắt đầu, dài, đổi cao độ theo nửa cung)...]
CAT = {
 'gagay': [('371216', .05, 1.95), ('268018', .70, 2.1), ('200334', .55, 2.0), ('294464', 0, 2.4)],
 'gamai': [('155145', 4.36, .75), ('155145', 8.10, .62), ('200330', 7.86, 1.45)],
 'vit': [('90091', 1.42, .19), ('90091', 1.73, .2), ('90091', 2.02, .48), ('233103', 0, 1.3)],
 'lon': [('233184', 0, .95), ('233184', .95, 1.08), ('233179', 13.0, .75)],
 'meo': [('64014', 0, .52), ('338273', .04, .8), ('145046', 9.68, .52), ('145046', 14.95, 1.1)],
 'cho': [('400576', .13, .54), ('400576', 9.11, .28), ('400576', 9.80, .3)],
 'de': [('188182', 0, .86), ('273911', 5.84, .8), ('385913', 5.02, .7), ('273911', .52, 1.05)],
 'trau': [('233127', .82, 1.45, -2), ('233133', .9, 1.2, -2), ('233130', .78, 1.85, -2)],
 'ech': [('149092', 0, .74), ('149092', 1.75, .5), ('149092', 3.44, .5)],
 'ong': [('103047', .8, 1.75), ('345793', 1.0, 2.0), ('201613', 4.0, 2.0)],
 'cu': [('398734', .88, 2.8), ('159726', 1.0, 3.0)],
 'se': [('369546', .95, 1.75), ('427369', 10.65, 2.0)],
 'canh': [('164475', .8, 1.5)],
 'ngua': [('149024', 3.55, 1.75)],
 'phi': [('175356', 1.0, 2.6), ('175356', 3.0, 2.4)],
 'voi': [('voi_wm', 0, 3.0)],
 'tau': [('71778', .4, 2.7)],
 'tauchay': [('254778', 4.0, 3.0)],
 'coi': [('170243', .05, .4), ('164626', .8, .52)],
 'chuongxe': [('364806', 9.06, .95), ('364806', 6.78, .7)],
 'dongho': [('403001', 0, 2.0)],
 'nhai': [('400504', 8.03, 1.6)],
 'rot': [('423488', 2.0, 1.8), ('414077', 3.0, 1.8)],
 'xu': [('423332', 0, .9), ('423334', 0, 1.0)],
 'cuoibe': [('371342', .6, 1.7), ('244331', 1.3, 2.0)],
 'hoanho': [('81194', 6.0, 2.4), ('139971', 1.5, 2.4), ('184416', 9.7, 2.6)],
}
def tim(m):
    for d in (MOI, CU):
        f = glob.glob(os.path.join(d, f'*{m}.*'))
        if f: return f[0]
    raise SystemExit('không thấy bản thu ' + m)
def doc(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).copy()
def loc(x, thap):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * f ** 4 / (f ** 4 + thap ** 4), len(x))
kho, bang, h, dung = {}, {}, hashlib.sha1(), set()
for f in glob.glob(RA + '/*.mp3'): os.remove(f)
for ten, ds in CAT.items():
    bang[ten] = []
    for i, c in enumerate(ds):
        m, tu, dai = c[:3]; cao = c[3] if len(c) > 3 else 0; dung.add(m)
        if m not in kho: kho[m] = doc(tim(m))
        x = kho[m][int(tu * SR):int((tu + dai) * SR)].astype(np.float64)
        if cao: r = 2 ** (cao / 12); x = np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
        x = loc(x, 60); e = np.sqrt(np.convolve(x ** 2, np.ones(441) / 441, 'same')); co = np.flatnonzero(e > e.max() * .015); x = x[max(0, co[0] - 220):co[-1] + 1]
        n, k = min(220, len(x) // 8), min(int(.09 * SR if dai < 1.2 else .3 * SR), len(x) // 4); x[:n] *= np.linspace(0, 1, n); x[-k:] *= np.linspace(1, 0, k) ** 1.5
        # to đều nhau theo 50 ms to nhất, dải trên 300 Hz tính nặng hơn vì loa điện thoại chỉ kêu rõ dải đó
        to = lambda y: np.sqrt(np.convolve(y ** 2, np.ones(2205) / 2205, 'same')).max(); v = min(.2 / (.75 * to(loc(x, 300)) + .25 * to(x)), .92 / np.abs(x).max()); x = (x * v).astype(np.float32)
        p = os.path.join(RA, f'{ten}{i + 1}.mp3'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', '-id3v2_version', '0', p], input=x.tobytes(), check=True)
        h.update(open(p, 'rb').read()); bang[ten].append(round(len(x) / SR, 2))
open(os.path.join(APP, 'src', 'am', 'bang-vat.ts'), 'w', encoding='utf8', newline='\n').write(f"// Bảng này do cong-cu/am-thanh/vat.py sinh ra, đừng sửa tay.\nexport const BAN_VAT = '{h.hexdigest()[:8]}';\n/** Tiếng thật ngoài đời: mỗi tên có vài bản thu, số là độ dài tính bằng giây. */\nexport const VAT = {{\n" + ''.join(f'  {k}: {v},\n' for k, v in bang.items()) + '} as const;\n')
g = {**json.load(open(os.path.join(O, 'fsd_nguon.json'), encoding='utf8')), **json.load(open(NG, encoding='utf8'))}
open(os.path.join(RA, 'NGUON.txt'), 'w', encoding='utf8', newline='\n').write('TIẾNG THẬT TRONG PHẦN HỌC TOÁN CÙNG BÉ\nTất cả đều thuộc phạm vi công cộng (CC0 1.0). Trừ tiếng voi, các bản thu lấy qua bộ dữ liệu FSD50K (CC BY 4.0, https://zenodo.org/record/4060432).\n\n' + '\n'.join(f"  {g[m]['ten']}  |  {g[m]['nguoi']}  |  https://freesound.org/s/{m}/" for m in sorted(dung) if m in g) + '\n  Elephant voice - trumpeting  |  Wikimedia Commons  |  https://commons.wikimedia.org/wiki/File:Elephant_voice_-_trumpeting.ogg\n')
print(sum(map(len, bang.values())), 'tệp', sum(os.path.getsize(f) for f in glob.glob(RA + '/*.mp3')) // 1000, 'KB', 'thiếu nguồn', [m for m in dung if m not in g])
