"""Thu lại những câu đọc chưa rõ: mỗi câu đọc nhiều lần bằng vài cách đặt câu, rồi giữ bản máy nghe chấm tốt nhất.
Chạy: python thu-lai.py <thư mục nhận dạng> <danh sách.json: [tên tệp, ...]> <phần> <tổng số phần> [số giây tối đa]
Bản cũ được giữ ở ra/cu/. Bản mới chỉ thay khi điểm tốt hơn hẳn."""
import json, os, shutil, subprocess, sys, time
import importlib.util
import numpy as np
from scipy import signal
O = os.path.dirname(os.path.abspath(__file__)); sp = importlib.util.spec_from_file_location('dm', os.path.join(O, 'doc-may.py')); dm = importlib.util.module_from_spec(sp); sp.loader.exec_module(dm)
D, DS, phan, tong = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); han = float(sys.argv[5]) if len(sys.argv) > 5 else 1e9; CU = os.path.join(O, 'ra', 'cu'); os.makedirs(CU, exist_ok=True)
import sherpa_onnx
from vieneu import Vieneu
R = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f'{D}/encoder-epoch-12-avg-8.int8.onnx', decoder=f'{D}/decoder-epoch-12-avg-8.onnx', joiner=f'{D}/joiner-epoch-12-avg-8.int8.onnx', tokens=f'{D}/tokens.txt', num_threads=1)
def nghe16(y): s = R.create_stream(); s.accept_waveform(16000, np.pad(y.astype(np.float32), (1600, 4800))); R.decode_stream(s); return dm.chu(s.result.text)
giai = lambda p: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout, np.float32)
def cham(y16, g):
    """Điểm càng thấp càng rõ: mỗi chữ nghe lệch là 1, sai chữ đầu câu thì thêm 2. Trả về điểm và các chữ gốc bị nghe sai."""
    n = nghe16(y16); q, sai = dm.lech(g, n); return q + 2 * (n[:1] != g[:1]), sai
tts = Vieneu(precision='int8', threads=int(os.environ.get('LUONG', 2))); chu = {x[0]: x for x in json.load(open(os.path.join(O, 'ra', 'chu.json'), encoding='utf8'))}; so_ghi = open(os.path.join(O, 'ra', f'lai{phan}.jsonl'), 'a', encoding='utf8'); t0 = time.time(); doi = 0
for i, k in enumerate(x for x in json.load(open(DS, encoding='utf8')) if x in chu):
    if i % tong != phan: continue
    if time.time() - t0 > han: print('hết giờ ở câu', i); break
    c = dm.thanh_loi(chu[k][2]); g = dm.chu(c); ai = chu[k][4]; p = dm.tep(k, ai); (cu, sai), hay = cham(giai(p), g), None; tot, quen = cu, [sai]
    # phần lớn câu hỏng là mất phụ âm của chữ đầu, nên cho đọc câu mồi phía trước rồi cắt đi
    for lan in range(5):
        if tot == 0: break
        moi = ['Này nhé. ', 'Bé ơi! ', '', 'Nghe này. ', 'Này nhé. '][lan]
        a = np.asarray(tts.infer(moi + c, voice=ai, temperature=[.7, .8, .6, .85, .75][lan])).astype(np.float64).ravel(); a = dm.bo_moi(a) if moi else a
        if a is None or not moi and dm.vao_gap(a): continue
        y = dm.lam_am(a, dm.CHAM_RIENG.get(ai, dm.CHAM)); giay = len(y) / dm.HZ
        if len(c) / giay < 6.5 and len(c) > 25 or len(c) / giay > 27 or giay > 3 + len(c) / 8: continue
        q, sai = cham(signal.resample_poly(y, 2, 3), g); quen.append(sai)
        if q < tot: tot, hay, giu = q, y, sai
        # chữ nào lượt nào cũng bị nghe sai thì là máy nghe quen tai (tên riêng, chữ cổ), không phải đọc sai
        if hay is not None and 1 not in giu and all(sum(w in x for x in quen) > 2 for w in giu): break
    if hay is not None:
        if not os.path.exists(os.path.join(CU, k + '.mp3')): shutil.copyfile(p, os.path.join(CU, k + '.mp3'))
        dm.nen(hay, p); doi += 1
    so_ghi.write(json.dumps([k, ' '.join(g), cu, tot, lan + 1], ensure_ascii=False) + '\n'); so_ghi.flush()
print(f'phần {phan}: đổi {doi} câu, {(time.time() - t0) / 60:.1f} phút')
