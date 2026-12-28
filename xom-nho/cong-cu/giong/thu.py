"""Thu mọi giọng trong app, có diễn cảm. Danh sách câu ở viec.py, cách diễn ở dien.py.
Chạy: python thu.py <thư mục nhận dạng> <phần> <tổng số phần> [loại,loại...] [số giây tối đa]
Mỗi câu đọc nhiều lượt, máy nghe lại rồi giữ lượt rõ chữ và lên xuống sinh động nhất, sau đó mới nắn ngữ điệu, đặt quãng nghỉ. Câu đã thu mà chữ, giọng, cách diễn không đổi thì bỏ qua, nên dừng lúc nào cũng được.
Tiếng ra ở ra/dien/, chép vào app bằng dua-vao.py. LUONG là số luồng mỗi tiến trình; CHI là tệp json liệt kê id cần thu lại; LAI=3 thì chỉ đọc lại những câu máy nghe sai từ 3 chữ trở lên, bản mới rõ hơn mới thay bản cũ.
Cần: pip install vieneu sherpa-onnx praat-parselmouth librosa, và ffmpeg. Bộ đọc VieNeu-TTS v3 Turbo và bộ nghe đều giấy phép Apache 2.0, chạy hết trên máy này."""
import glob, hashlib, json, os, re, sys, time, traceback
os.environ.setdefault('HF_HUB_OFFLINE', '1'); sys.stdout.reconfigure(encoding='utf8')
import numpy as np
O = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, O)
import dien, tieng, viec
from dien import CAM, SR
RA = os.path.join(O, 'ra', 'dien'); os.makedirs(RA, exist_ok=True); BAN = 1   # đổi cách diễn chung thì tăng BAN để thu lại hết
def khoa(x): return hashlib.md5(json.dumps([BAN, x['dien'], x['ai'], x['cam'], x['toc'], x['hung']], ensure_ascii=False).encode()).hexdigest()[:10]
def so_cu():
    ra = {}
    for f in glob.glob(os.path.join(RA, 'so-*.jsonl')):
        for l in open(f, encoding='utf8'):
            if l.endswith('\n'): y = json.loads(l); ra[y['id']] = y if y['luc'] >= ra.get(y['id'], y)['luc'] else ra[y['id']]
    return ra
def cho(id): return os.path.join(RA, *id.split('/')) + '.mp3'

if __name__ == '__main__':
    D, phan, tong = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); loai = set(sys.argv[4].split(',')) if len(sys.argv) > 4 and sys.argv[4] != '-' else None; han = float(sys.argv[5]) if len(sys.argv) > 5 else 1e9
    if os.name == 'nt': import ctypes; ctypes.windll.kernel32.SetPriorityClass(ctypes.c_void_p(-1), 0x4000); ctypes.windll.kernel32.SetProcessInformation(ctypes.c_void_p(-1), 4, ctypes.byref((ctypes.c_ulong * 3)(1, 1, 0)), 12)   # nhường máy cho việc khác, nhưng không để Windows hãm xung vì chạy ẩn
    import sherpa_onnx
    from vieneu import Vieneu
    R = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f'{D}/encoder-epoch-12-avg-8.int8.onnx', decoder=f'{D}/decoder-epoch-12-avg-8.onnx', joiner=f'{D}/joiner-epoch-12-avg-8.int8.onnx', tokens=f'{D}/tokens.txt', num_threads=1)
    T = dien.Dien(Vieneu(precision='int8', threads=int(os.environ.get('LUONG', 2))), R); cu = so_cu(); chi = set(json.load(open(os.environ['CHI'], encoding='utf8'))) if os.environ.get('CHI') else None
    lai = int(os.environ.get('LAI', 0)); chi = {i for i, y in cu.items() if y.get('q2', 0) >= lai and y.get('lan') and y.get('vet', 0) < 2 and (chi is None or i in chi)} if lai else chi
    ghi = open(os.path.join(RA, f'so-{phan}.jsonl'), 'a', encoding='utf8'); t0 = time.time(); lam = giay = 0
    if os.environ.get('DOGIO'):   # đo xem khâu nào tốn thời gian
        gio = {}
        def do(o, t):
            f = getattr(o, t)
            def g(*a, **k):
                b = time.time(); r = f(*a, **k); x = gio.setdefault(t, [0, 0.]); x[0] += 1; x[1] += time.time() - b; return r
            setattr(o, t, g)
        for o, t in ((T, '_doc'), (T, 'nghe'), (T, 'dien'), (T, 'giong'), (dien, 'cao_do'), (tieng, 'nen'), (tieng, 'lam_am'), (viec.ck, 'lamTieng'), (viec.ck, 'ghi')): do(o, t)
        import atexit; atexit.register(lambda: print(gio))
    def lech(g, n):
        q, sai = tieng.lech(viec.ck.bac(g), viec.ck.bac(n)); return q, sai
    if loai == {'mau'}:   # dựng trước kho giọng mẫu, mỗi tiến trình một phần để khỏi làm trùng
        ds = sorted({(x['ai'], x['cam']) for x in viec.tat()} | {(v, 'goi') for v in viec.ck.DAM})
        for i, (ai, cam) in enumerate(ds):
            if i % tong == phan and time.time() - t0 < han: T.giong(ai, cam); lam += 1
        print(f'phần {phan}: xong {lam} giọng mẫu, chạy {(time.time() - t0) / 60:.1f} phút'); sys.exit()
    for x in viec.tat():
        if int(hashlib.md5(x['id'].encode()).hexdigest(), 16) % tong != phan or loai and x['loai'] not in loai or chi is not None and x['id'] not in chi: continue
        k, p = khoa(x), cho(x['id'])
        if lai and cu[x['id']]['khoa'] != k or chi is None and cu.get(x['id'], {}).get('khoa') == k and os.path.exists(p): continue
        if time.time() - t0 > han: break
        noi = tieng.thanh_loi(x['dien'].replace('…', '...').replace('"', '')); g = tieng.chu(re.sub(r'\[[^\]]*\]', ' ', noi)); K = CAM[x['cam']]; ten = T.giong(x['ai'], x['cam']); f0 = T.f0[x['ai']]; san = dien.san_cua(f0 < 170); tot, quen = None, []
        if x.get('hop'):   # cả điện cùng hô: bảy giọng chồng lên nhau, lệch nhau vài phần trăm giây
            ds = [viec.ck.lamTieng(T._doc(noi, T.giong(v, 'goi')), SR, q, True) for v, q in zip(viec.ck.DAM, (.95, .97, 1.04, .98, 1.0, .96, 1.05))]; y = np.zeros(max(map(len, ds)) + int(.3 * SR), np.float32)
            for i, d in enumerate(ds): o = int(i * .021 * SR); y[o:o + len(d)] += d * .62
            q = q2 = 0; n2 = ['(cùng hô)']; lan = 0; ra = np.tanh(y)
        else:
            for lan in range(8 if lai else 5):
                a = T._doc((tieng.MOI if lan % 2 else '') + noi, ten, (.8, .75, .9, .65, .85, .7, 1., .6)[lan])
                if lan % 2: a = tieng.bo_moi(a)
                if a is None or len(a) < .25 * SR: continue
                gap = not lan % 2 and tieng.vao_gap(a); a = dien.cat_lang(a); m = T.nghe(a); q, sai = lech(g, m[0]); toc = len(noi) / (len(a) / SR); r = dien.do_rong(dien.cao_do(a, san)[1])[1]
                q = q + (3 if (toc < 6 and len(noi) > 25) or toc > 27 or len(a) / SR > 3 + len(noi) / 7 else 0) + (1 if 1 in sai else 0) + gap; song = min(r, 15) / 15 if K['rong'] > 1 else 1 - min(r, 15) / 30   # sai chữ đầu câu thì nặng hơn
                if tot is None or q - .5 * song < tot[0] - .5 * tot[1]: tot = (q, song, a, m, sai, gap)
                quen.append(sai)
                # chữ nào lượt nào cũng bị nghe sai thì là máy nghe quen tai (tên riêng, chữ cổ), không phải đọc sai
                if tot[0] == 0 or lan and not tot[5] and tot[0] < 3 + len(g) // 12 and all(sum(w in s for s in quen) > 1 for w in tot[4]): break
            q, _, a, m, _, _ = tot; ra = None
            for manh in (1., .55, .2, 0):   # nắn mạnh quá mà nghe không rõ chữ nữa thì nắn nhẹ lại
                try: y = T.dien(a, noi, x['ai'], x['cam'], m, int(k[:6], 16), .9 if x['loai'] == 'thoai' else 1., manh) if manh else a
                except Exception: traceback.print_exc(); continue
                n2, _ = T.nghe(y); z = lech(g, n2)[0]
                if ra is None or z < q2: ra, q2 = y, z
                if z <= q + (len(g) > 12): break
            ra = viec.ck.lamTieng(ra, SR, x['toc'], x['hung'], .97 if x['loai'] == 'ke' else 1., K['to'] * .7) if x['toc'] else tieng.lam_am(ra, 1. if x['loai'] == 'thoai' else tieng.CHAM_RIENG.get(x['ai'], tieng.CHAM), K['to'] * .7)
        vet = cu[x['id']].get('vet', 0) + 1 if lai else 0
        if lai and q2 >= cu[x['id']]['q2']:   # đọc lại vẫn không rõ hơn: giữ bản cũ, chỉ ghi nhớ là đã thử
            ghi.write(json.dumps({**cu[x['id']], 'luc': round(time.time()), 'vet': vet}, ensure_ascii=False) + '\n'); ghi.flush(); continue
        os.makedirs(os.path.dirname(p), exist_ok=True); hz = SR if x['toc'] else tieng.HZ
        if x['toc']: viec.ck.ghi(ra, SR, p)
        else: tieng.nen(ra, p)
        lam += 1; giay += len(ra) / hz; ghi.write(json.dumps(dict(id=x['id'], khoa=k, luc=round(time.time()), loai=x['loai'], ai=x['ai'], cam=x['cam'], q=q, q2=q2, lan=lan + 1, **({'vet': vet} if vet else {}), giay=round(len(ra) / hz, 2), chu=' '.join(g), nghe=' '.join(n2)), ensure_ascii=False) + '\n'); ghi.flush()
        if lam % 25 == 0: print(f'phần {phan}: {lam} câu, {giay / 60:.1f} phút tiếng, chạy {(time.time() - t0) / 60:.1f} phút, đang ở {x["loai"]}', flush=True)
    print(f'phần {phan} xong: {lam} câu, {giay / 60:.1f} phút tiếng, chạy {(time.time() - t0) / 60:.1f} phút', flush=True)
