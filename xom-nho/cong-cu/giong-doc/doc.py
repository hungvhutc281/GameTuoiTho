# Thu giọng đọc cho mọi trang chuyện bằng VieNeu-TTS v3 Turbo (Apache 2.0, chạy trên máy, không gửi gì ra ngoài).
# Cách dùng: python doc.py <thư mục nhận dạng> <thư mục ra> [phần thứ i/n] [id chuyện...]
# Câu nào đã thu mà lời, giọng không đổi thì bỏ qua. Mỗi câu được máy nhận dạng nghe lại, đọc sai thì thu lại.
# LAI=0.96 python doc.py ...  chỉ thu lại những câu khớp dưới mức đó, tối đa sáu lượt, giữ lượt đọc rõ nhất.
# CHI=ds.json python doc.py ...  chỉ thu lại các câu có tên trong danh sách, ví dụ ["le-loi/3-0"]; dùng khi nghe thấy chữ đầu câu bị nuốt. Ghi thêm chữ bị sai, {"le-loi/3-0":["cọc"]}, thì đọc tới khi nghe rõ các chữ ấy, tối đa sáu lượt.
# CAU=thoai python doc.py ...  chỉ thu lời nhân vật; CAU=ke thì chỉ thu lời người kể.
import sys,os,re,glob,json,hashlib,subprocess,difflib,time,unicodedata
import numpy as np, librosa, sherpa_onnx
sys.stdout.reconfigure(encoding='utf-8')
DAY=os.path.dirname(os.path.abspath(__file__)); TRUYEN=os.environ.get('TRUYEN') or os.path.join(DAY,'..','..','src','stories','truyen')
# Người kể là nữ Bắc, sáu giọng thay nhau mỗi chuyện một người; nhân vật nam thì giọng nam Bắc trầm hùng. Số sau tên giọng là tốc độ băng: nhỏ hơn 1 thì vừa trầm vừa chậm lại, giọng cao thì hạ nhiều hơn cho ấm.
NU6={'Ngọc Linh':.95,'Mai Anh':.95,'Ngọc Huyền':.95,'Quỳnh Anh':.93,'Đoan Trang':.92,'Trúc Ly':.93}
KHO=[(r'cổ tích|dân gian|Truyền thuyết',['Trúc Ly','Quỳnh Anh','Đoan Trang','Ngọc Huyền']),(r'Tư liệu|Đời sống|Khoa học',['Đoan Trang','Quỳnh Anh','Ngọc Huyền','Mai Anh']),(r'',['Ngọc Linh','Mai Anh','Ngọc Huyền'])]
def nguoiKe(c,loai,vai):
    """Chuyện sử: ba giọng trầm nhất; truyện cổ: giọng đọc truyện; chuyện đời nay: giọng tự nhiên. Không trùng giọng với vai nào trong chuyện. Chọn theo tên chuyện nên thêm chuyện mới không làm đổi giọng chuyện cũ."""
    kho=next(k for m,k in KHO if re.search(m,loai)); con=[g for g in kho if g not in vai] or [g for g in NU6 if g not in vai] or ['Ngọc Linh']
    if len(kho)>3 and {'Trúc Ly','Đoan Trang'}&set(con): con=[next(x for x in ('Trúc Ly','Đoan Trang') if x in con)] # hai giọng này hay đóng vai nên hiếm khi rảnh để kể
    g=con[int(hashlib.md5(c.encode()).hexdigest(),16)%len(con)]; return g,NU6[g]
# Chuyện tuổi thơ, truyện cổ: lời nhân vật nam nghe gần gũi, không vang như giữa sân điện; chuyện ghi loai: Đời sống hoặc Khoa học cũng vậy
EM=set('an-tiem lang-lieu nguyen-hien luong-the-vinh mu-rom so-gao xom-nho hom-nay con-rong-chau-tien'.split())
# Cả làng cùng hô một tiếng
HOP={('dien-hong',6,1),('dien-hong',6,2)}; DAM=['Thiền Tâm Đức','Thiện Minh','Xuân Vĩnh','Phạm Tuyên','Quốc Tuấn','Minh Đức','Hải Đăng']
HUNG=[('Thiện Minh',0.96),('Thiền Tâm Đức',0.99),('Phạm Tuyên',0.97),('Xuân Vĩnh',0.96),('Quốc Tuấn',0.9),('Minh Đức',0.9)]
def chiaGiong(vai,trang):
    """Mỗi vai một giọng theo tuổi và giới. Vai nam nào nói nhiều nhất chuyện thì được giọng hùng nhất; hai người lớn không trùng giọng khi còn giọng khác."""
    dem={}
    for t in trang:
        for ai,l in t['noi']: dem[ai]=dem.get(ai,0)+len(l)
    ra={}; nam=nu=tre=0
    for ai in sorted(dem,key=lambda x:-dem[x]):
        t=set(vai[ai].split()); la='nu' in t
        if any(x.startswith('thu:') for x in t): g=('Thiền Tâm Đức',0.84)
        elif 'be' in t: g=('Trúc Ly',1.13 if la else 1.06)
        elif 'gia' in t and la: g=('Mai Anh',0.89)
        elif la: g=[('Đoan Trang',0.95),('Mai Anh',0.98),('Quỳnh Anh',0.95)][nu%3]; nu+=1
        elif 'gia' in t and not any(v[0]=='Thiền Tâm Đức' for v in ra.values()): g=('Thiền Tâm Đức',0.93)
        elif 'tre' in t: g=[('Xuân Vĩnh',1.03),('Hải Đăng',0.97)][tre%2]; tre+=1
        else:
            dung={v[0] for v in ra.values()}; g=next((x for x in HUNG if x[0] not in dung),HUNG[nam%len(HUNG)]); nam+=1
        ra[ai]=g
    return ra
def docTep(p):
    vai={};trang=[]
    for l in open(p,encoding='utf-8').read().splitlines():
        l=l.strip()
        if not l or l[0] in '#@+*?': continue
        if l.startswith('vai '): a,b=l[4:].split('=',1); vai[a.strip()]=(b.split('|')+[''])[1]
        elif l.startswith('=='): trang.append({'ke':'','noi':[]})
        elif trang:
            m=re.match(r'([a-z0-9-]+)(?:\(\w+\))?>\s*(.+)$',l)
            if m: trang[-1]['noi'].append((m[1],m[2]))
            else: trang[-1]['ke']+=(' ' if trang[-1]['ke'] else '')+l
    return vai,trang
def viec():
    """Từng câu phải thu: chuyện, trang, câu, lời, giọng, có vang như giữa sân điện không."""
    for p in sorted(glob.glob(os.path.join(TRUYEN,'*.txt'))):
        c=os.path.basename(p)[:-4]; vai,trang=docTep(p); g=chiaGiong(vai,trang); loai=(re.findall(r'^loai: *(.+)$',open(p,encoding='utf-8').read(),re.M) or [''])[0]; ke=nguoiKe(c,loai,{x[0] for x in g.values()})
        for i,t in enumerate(trang):
            if t['ke']: yield c,i,0,t['ke'],ke,False
            for k,(ai,loi) in enumerate(t['noi'],1): yield c,i,k,loi,g[ai],c not in EM and not re.search('Đời sống|Khoa học',loai) and not {'nu','be'}&set(vai[ai].split())
def sach(s): return re.sub(r'\s+',' ',re.sub(r'[^\w\s]',' ',unicodedata.normalize('NFC',s).lower())).strip()
def bac(s):
    """Giọng Bắc đọc tr như ch, r và gi như d, s như x: những chỗ đó máy nghe ra chữ khác cũng không tính là sai."""
    return [re.sub(r'^s(?=[^aeiou]*[^\W\d])','x',re.sub(r'^(gi(?=[^\W\d])|r)','d',re.sub(r'^tr','ch',w))) for w in s.split()]
def khop(mau,n): return difflib.SequenceMatcher(None,bac(mau),bac(n)).ratio()
MOI='Này nhé. '
def bao(a,sr): e=np.sqrt(np.convolve(a.astype(np.float64)**2,np.ones(480)/480,'same')); return 20*np.log10(e/e.max()+1e-6)
def bo_moi(a,sr):
    """Bộ đọc hay vào câu quá gấp, nuốt phụ âm của chữ đầu. Cho nó đọc câu mồi trước rồi cắt câu mồi ở khoảng lặng dài nhất trong 1,8 giây đầu."""
    im=bao(a,sr)<-34; i,het,tot=int(.15*sr),min(len(a),int(1.8*sr)),(0,0)
    while i<het:
        j=i
        while j<len(a) and im[j]: j+=1
        if j-i>tot[1]-tot[0]: tot=(i,j)
        i=max(j,i+1)
    return a[max(tot[0],tot[1]-int(.09*sr)):].copy() if tot[1]-tot[0]>.07*sr else None
def vao_gap(a,sr): return int(np.argmax(bao(a,sr)>-38))<.012*sr
def lamTieng(a,sr,toc,hung,nhip=1.0):
    """Cắt lặng, đổi tốc độ băng, làm ấm, cân độ to. Trả về mp3 mono."""
    m=librosa.feature.rms(y=a,frame_length=960,hop_length=240)[0]; o=np.where(m>m.max()*0.03)[0]; a=a[max(0,o[0]*240-int(.03*sr)):min(len(a),o[-1]*240+int(.16*sr))]
    n=int(.02*sr); a[:n]*=np.linspace(0,1,n); n=int(.1*sr); a[-n:]*=np.linspace(1,0,n)
    vang=',aecho=0.9:0.6:28|47|71:0.09|0.06|0.04' if hung else ''
    loc=f'asetrate={int(sr*toc)},aresample={sr},atempo={nhip},highpass=f=65,bass=g=2.2:f=170:w=0.8,equalizer=f=2900:t=q:w=1.1:g=1.8,acompressor=threshold=-20dB:ratio=2.6:attack=6:release=120:makeup=1{vang}'
    b=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ac','1','-ar',str(sr),'-i','-','-af',loc,'-f','f32le','-'],input=a.astype(np.float32).tobytes(),capture_output=True,check=True).stdout,np.float32).copy()
    r=librosa.feature.rms(y=b,frame_length=1920,hop_length=480)[0]; b*=(0.15 if hung else 0.135)/np.sqrt((r[r>r.max()*0.25]**2).mean()); b=np.tanh(b*1.05)/1.05; return b
def ghi(b,sr,p):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','1','-ar',str(sr),'-i','-','-ar','32000','-c:a','libmp3lame','-b:a','56k','-map_metadata','-1',p],input=b.astype(np.float32).tobytes(),check=True)
def docSo(ra):
    """Sổ các câu đã thu. Mỗi tiến trình ghi nối vào tệp của mình, dòng nào mới hơn thì lấy; dừng giữa chừng cũng không mất."""
    so={}
    for f in glob.glob(os.path.join(ra,'so-*.json')): so.update(json.load(open(f,encoding='utf-8')))
    ds=[json.loads(l) for f in glob.glob(os.path.join(ra,'ghi-*.jsonl')) for l in open(f,encoding='utf-8') if l.endswith('\n')]
    for x in sorted(ds,key=lambda x:x['luc']): so[x.pop('khoa')]=x
    return so
if __name__=='__main__':
    from vieneu import Vieneu
    from vieneu_utils.phonemize_text import normalize_to_chunks_v3
    asr,ra=sys.argv[1:3]; phan,tong=map(int,(sys.argv[3] if len(sys.argv)>3 else '0/1').split('/')); chi=set(sys.argv[4:])
    r=sherpa_onnx.OfflineRecognizer.from_transducer(*[os.path.join(asr,f) for f in('encoder-epoch-12-avg-8.int8.onnx','decoder-epoch-12-avg-8.onnx','joiner-epoch-12-avg-8.int8.onnx','tokens.txt')],num_threads=1)
    v=Vieneu(precision='int8',threads=int(os.environ.get('LUONG','2'))); SR=48000
    def nghe(a):
        s=r.create_stream(); s.accept_waveform(16000,np.pad(librosa.resample(a,orig_sr=SR,target_sr=16000),(1600,max(4800,16000-len(a)//3)))); r.decode_stream(s); return sach(s.result.text) # thêm lặng, vì tiếng quá ngắn thì bộ nghe báo lỗi
    CAU=os.environ.get('CAU',''); LAI=float(os.environ.get('LAI','0')); CHI=json.load(open(os.environ['CHI'],encoding='utf-8')) if os.environ.get('CHI') else []; so=docSo(ra); soTep=open(os.path.join(ra,f'ghi-{phan}.jsonl'),'a',encoding='utf-8')
    def luu(khoa,x): soTep.write(json.dumps({'khoa':khoa,'luc':round(time.time()),**x},ensure_ascii=False)+'\n'); soTep.flush()
    for c,i,k,loi,(ten,toc),hung in viec():
        # chia việc theo tên câu, nên còn lại câu nào thì các tiến trình vẫn chia đều câu ấy
        if int(hashlib.md5(f'{c}/{i}-{k}'.encode()).hexdigest(),16)%tong!=phan or (chi and c not in chi): continue
        if CAU and (CAU=='ke')!=(k==0): continue
        khoa=f'{c}/{i}-{k}'; ma=hashlib.md5((f'{loi}|{ten}|{toc}'+'|hung'*hung).encode()).hexdigest()[:10]; p=os.path.join(ra,khoa+'.mp3')
        cu=so.get(khoa,{}); con=cu.get('ma')==ma and os.path.exists(p); diem=khop(cu['mau'],cu['nghe']) if con and cu['nghe'][0]!='(' else 1
        ep=khoa in CHI
        if con and not ep and (CHI or diem>=LAI): continue
        noi=loi.replace('…','.').replace('"',''); mau=sach(' '.join(normalize_to_chunks_v3(noi))); tot=None; muc=.96 if con else .93; can=CHI[khoa] if ep and isinstance(CHI,dict) else []
        if (c,i,k) in HOP:
            ds=[lamTieng(v.infer(noi,voice=g,apply_watermark=False),SR,x,True) for g,x in zip(DAM,(.95,.97,1.04,.98,1.0,.96,1.05))]; L=max(map(len,ds))+int(.3*SR); b=np.zeros(L,np.float32)
            for q,d in enumerate(ds): o=int(q*.021*SR); b[o:o+len(d)]+=d*.62
            b=np.tanh(b); tot=(1.0,b,'(cả điện cùng hô)')
        else:
            for lan in range(6 if con else 5):
                moi=ep or lan%2; a=np.asarray(v.infer((MOI if moi else '')+noi,voice=ten,apply_watermark=False,temperature=(.8,.7,.75,.6,.85)[lan%5])).ravel(); a=bo_moi(a,SR) if moi else a
                if a is None: continue
                n=nghe(a); d=khop(mau,n); am=len(mau.split())/max(.1,len(a)/SR)
                if am>7.2 or am<1.6: d-=.3 # nuốt chữ hoặc kéo dài bất thường
                if bac(n)[:1]!=bac(mau)[:1]: d-=.08
                if not moi and vao_gap(a,SR): d-=.2
                ro=all(bac(n).count(w)>=bac(mau).count(w) for w in can); d+=.1*(ro and bool(can))
                if not tot or d>tot[0]: tot=(d,a,n)
                if d>=muc and ro: break
            if con and (not tot or tot[0]<=diem-(.06 if ep and not can else 0)): print(f'{khoa:26}{diem:.2f} giữ bản cũ',flush=True); continue
            b=lamTieng(tot[1],SR,toc,hung,.95 if k==0 else .97) # người kể thong thả hơn người thoại
        ghi(b,SR,p); luu(khoa,{'ma':ma,'dung':round(min(1,tot[0]),3),'giay':round(len(b)/SR,2),'giong':ten,'nghe':tot[2],'mau':mau}); print(f'{khoa:26}{tot[0]:.2f} {len(b)/SR:5.1f}s {ten}',flush=True)
    print('XONG',phan)
