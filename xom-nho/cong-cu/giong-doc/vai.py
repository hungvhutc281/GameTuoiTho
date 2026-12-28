"""Chia vai cho phần chuyện kể: chuyện nào ai kể, nhân vật nào giọng ai, và xử lý tiếng riêng của phần này. Phần thu ở cong-cu/giong/thu.py.
Lời diễn riêng của từng câu thoại nằm ở dien.txt. Sửa chữ trong truyen/*.txt hay sửa dien.txt thì chạy lại thu.py, câu nào không đổi thì được bỏ qua."""
import os,re,glob,hashlib,subprocess
import numpy as np, librosa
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
    ra={}; nam=nu=tre=be=0
    for ai in sorted(dem,key=lambda x:-dem[x]):
        t=set(vai[ai].split()); la='nu' in t
        if any(x.startswith('thu:') for x in t): g=('Thiền Tâm Đức',0.84)
        elif 'be' in t: g=('Bé gái' if la else 'Bé trai',(1,.955,1.045)[be%3]); be+=1
        elif 'gia' in t and la: g=('Bà',1.0)
        elif la: g=[('Đoan Trang',0.95),('Mai Anh',0.98),('Quỳnh Anh',0.95)][nu%3]; nu+=1
        elif 'gia' in t and not any(v[0]=='Ông' for v in ra.values()): g=('Ông',.98)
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
def loaiCua(c): return (re.findall(r'^loai: *(.+)$',open(os.path.join(TRUYEN,c+'.txt'),encoding='utf-8').read(),re.M) or [''])[0]
def viec():
    """Từng câu phải thu: chuyện, trang, câu, lời, giọng, có vang như giữa sân điện không."""
    for p in sorted(glob.glob(os.path.join(TRUYEN,'*.txt'))):
        c=os.path.basename(p)[:-4]; vai,trang=docTep(p); g=chiaGiong(vai,trang); loai=loaiCua(c); ke=nguoiKe(c,loai,{x[0] for x in g.values()})
        for i,t in enumerate(trang):
            if t['ke']: yield c,i,0,t['ke'],ke,False
            for k,(ai,loi) in enumerate(t['noi'],1): yield c,i,k,loi,g[ai],c not in EM and not re.search('Đời sống|Khoa học',loai) and not {'nu','be'}&set(vai[ai].split())
def bac(s):
    """Giọng Bắc đọc tr như ch, r và gi như d, s như x: những chỗ đó máy nghe ra chữ khác cũng không tính là sai. `s` là danh sách chữ."""
    return [re.sub(r'^s(?=[^aeiou]*[^\W\d])','x',re.sub(r'^(gi(?=[^\W\d])|r)','d',re.sub(r'^tr','ch',w))) for w in s]
def lamTieng(a,sr,toc,hung,nhip=1.0,to=0.):
    """Cắt lặng, đổi tốc độ băng, làm ấm, cân độ to; to là số dB to nhỏ hơn câu thường, để câu thì thầm vẫn nhỏ và câu quát vẫn to. Nén nhẹ thôi, nén mạnh thì lời nào cũng đều đều."""
    m=librosa.feature.rms(y=a,frame_length=960,hop_length=240)[0]; o=np.where(m>m.max()*0.03)[0]; a=a[max(0,o[0]*240-int(.03*sr)):min(len(a),o[-1]*240+int(.16*sr))]
    n=int(.02*sr); a[:n]*=np.linspace(0,1,n); n=int(.1*sr); a[-n:]*=np.linspace(1,0,n)
    vang=',aecho=0.9:0.6:28|47|71:0.09|0.06|0.04' if hung else ''
    loc=f'asetrate={int(sr*toc)},aresample={sr},atempo={nhip},highpass=f=65,bass=g=2.2:f=170:w=0.8,equalizer=f=2900:t=q:w=1.1:g=1.8,acompressor=threshold=-18dB:ratio=1.6:attack=8:release=160:makeup=1{vang}'
    b=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ac','1','-ar',str(sr),'-i','-','-af',loc,'-f','f32le','-'],input=a.astype(np.float32).tobytes(),capture_output=True,check=True).stdout,np.float32).copy()
    r=librosa.feature.rms(y=b,frame_length=1920,hop_length=480)[0]; b*=(0.15 if hung else 0.135)*10**(to/20)/np.sqrt((r[r>r.max()*0.25]**2).mean()); b=np.tanh(b*1.05)/1.05; return b
def ghi(b,sr,p):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','1','-ar',str(sr),'-i','-','-ar','32000','-c:a','libmp3lame','-b:a','56k','-map_metadata','-1',p],input=b.astype(np.float32).tobytes(),check=True)
