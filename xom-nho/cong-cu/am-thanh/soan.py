# Soạn và dựng nhạc nền Xóm Nhỏ từ mẫu nhạc cụ thật. Giai điệu tự viết trên thang năm cung.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mau import *
RA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','ra','nhac'); os.makedirs(RA,exist_ok=True)
_dan={}
MAU={'tranh':(r'([A-Ga-g]s?\d)_','.'),'tranhrung':(r'([A-G]s?\d)_','.'),'tranhve':(r'([A-G]s?\d)_','.'),'kalimba':(r'.*Spirit_([A-G]s?\d)_','.'),'trung':(r'.*tradM_([A-G]s?\d)_','.'),'trungmem':(r'.*_([A-G]s?\d)_vl','.'),'chuongtay':(r'sus_([A-G]s?\d)_','.'),'cel':(r'susvib_([A-G]s?\d)_','.'),'celnhe':(r'susvib_([A-G]s?\d)_','.'),'celngat':(r'spic_([A-G]s?\d)_','.'),'nhi':(None,'_f'),'nhinhe':(None,'_p'),'sao':(None,'susvib'),'saoto':(None,'expvib')}
def dan(t):
    if t not in _dan:
        m,l=MAU.get(t,(None,'.')); th={'nhinhe':'nhi','saoto':'sao'}.get(t,t); _dan[t]=Dan(th,m or r'.*?_([A-G]s?\d)[_.]',l)
    return _dan[t]
GO={'cai':('trongcai','Mallet_hit_(f|ff|mf)'),'cainhe':('trongcai','Mallet_hit_(pp|mf)|Hand_hit_(mp|p)_'),'vanh':('trongcai','rimshot'),'que':('trongcai','Sticks_hit_(mf|f)_'),'con':('trongcon','HDrumS_Hit_v3'),'conto':('trongcon','HDrumL_Hit_v3'),'conbit':('trongcon','HDrumS_HitMuted_v[23]'),'cong':('cong','gong_(f|mf)\\.'),'congnhe':('cong','gong_p\\.|gong_2_mp'),'chieng':('chieng','.'),'chum':('chum','.'),'xoa':('xoa','short|mp1'),'xoato':('lachxa','crash_hit_ff_(loose|tight)|ff2'),'dang':('lachxa','roll2_cresc'),'phach':('phach','click_(f_|mp)|click3_vl2'),'song':('song','Claves1.*v2|claves_mf'),'mo':('mo','v[23]'),'quan':('trongquan','.'),'vo':('votay','Clap_rr'),'dinh1':('dinhnhi','Timpani[23]_Hit_v3'),'gao':('gao','.')}
_go={}
def tiengGo(t):
    if t not in _go: a,b=GO[t]; _go[t]=go(a,b)
    return _go[t]
IR=vang(2.4,3600); IRg=vang(1.1,5200,0.008,5)
# Cân lại độ to từng loại đàn (đo ở vùng loa điện thoại nghe rõ), để giai điệu luôn nổi hơn phần đệm
CAN={'trum':1.9,'trumrung':1.9,'ken':1.6,'trom':1.2,'kenngat':.6,'tromngat':.55,'vio':1.7,'vionhe':1.5,'viongat':.75,'sao':2.1,'saoto':2.2,'saothang':2.3,'ocarina':1.5,'tieu':1.5,'nhinhe':1.3,'cel':1.5,'tranh':.85,'viola':.55,'celnhe':.8}
CANGO={'cong':.42,'congnhe':.6,'chieng':.6,'dang':.8,'xoato':.8,'cai':1.75,'cainhe':1.1,'vanh':.9,'que':1.8,'dinh1':1.3}
class Bai:
    def __init__(s,ten,nhip,o,phach=4,vang_=0.22,hat=1):
        s.ten,s.nhip,s.o,s.p=ten,nhip,o,phach; s.L=int(round(o*phach*60/nhip*SR)); s.kho=np.zeros((s.L+SR*7,2),np.float32); s.uot=np.zeros_like(s.kho); s.v=vang_; s.r=np.random.default_rng(hat)
    def dat(s,b,luc,to,lech=0.0,uot=1.0):
        """Đặt âm `b` tại phách `luc`."""
        i=int(luc*60/s.nhip*SR+s.r.normal(0,0.004)*SR); i=max(0,i); n=min(len(b),len(s.kho)-i); 
        if n<=0: return
        g=np.array([min(1,1-lech),min(1,1+lech)],np.float32)*to*(1+s.r.normal(0,0.05)); x=b[:n]*g; s.kho[i:i+n]+=x; s.uot[i:i+n]+=x*uot
    def ca(s,t,not_,tu=0,to=0.5,lech=0.0,len_=0,lien=1.0,uot=1.0,vao=0.0,nha=0.18,nhan=0.08):
        """Giai điệu: 'D5:1.5 F5:.5 -:1'. `len_` dịch quãng, `lien` độ liền tiếng."""
        x=tu; to=to*CAN.get(t,1)
        for w in not_.replace('|',' ').split():
            n,d=w.split(':'); d=float(d)
            if n!='-':
                manh=1+nhan*(1 if (x%s.p)==0 else 0.3 if (x%1)==0 else -0.6)
                for q in n.split('+'): s.dat(dan(t).not_(midi(q)+len_,d*60/s.nhip*lien,1,nha,vao),x,to*manh,lech,uot)
            x+=d
        return x
    def go(s,t,mau,tu,o,to=0.5,lech=0.0,buoc=0.25,uot=0.8):
        """Hàng gõ: mỗi ký tự một `buoc` phách; số 1-9 là độ mạnh, '.' là nghỉ. Lặp cho đủ `o` ô nhịp."""
        mau=mau.replace(' ','').replace('|',''); n=int(o*s.p/buoc); ds=tiengGo(t); to=to*2.7*CANGO.get(t,1)
        for i in range(n):
            k=mau[i%len(mau)]
            if k!='.': s.dat(ds[int(s.r.integers(len(ds)))],tu+i*buoc,to*int(k)/9,lech,uot)
    def nen(s,t,hop,tu,moi=4,to=0.3,lech=0.0,vao=0.25,nha=0.5,q=(0,1,2),cao=0):
        """Hợp âm ngân: mỗi hợp âm dài `moi` phách."""
        to=to*CAN.get(t,1)
        for i,h in enumerate(hop.split()):
            for k in q: s.dat(dan(t).not_(HOP(h,k)+cao,moi*60/s.nhip,1,nha,vao),tu+i*moi,to,lech)
    def rai(s,t,hop,mau,tu,moi=4,to=0.3,lech=0.0,buoc=0.5,cao=0,dai=None,uot=1.0):
        """Rải: `mau` là chuỗi bậc hợp âm, '.' nghỉ."""
        mau=mau.replace(' ','')
        for i,h in enumerate(hop.split()):
            for j in range(int(moi/buoc)):
                k=mau[(j)%len(mau)]
                if k!='.': s.dat(dan(t).not_(HOP(h,int(k))+cao,dai,1,0.25),tu+i*moi+j*buoc,to*(1.15 if j%int(1/buoc*2 or 1)==0 else 0.9),lech,uot)
    def xong(s,lufs=-17.0,bit='88k',sang=5.0):
        w=chap(s.uot,IR)[:len(s.kho)]; a=s.kho+w*s.v*0.05
        L=s.L; v=a[:L].copy(); d=a[L:]; 
        while len(d): v[:min(L,len(d))]+=d[:L]; d=d[L:]
        # chỉnh âm sắc trên cả vòng lặp: bớt ù, thêm sáng cho loa điện thoại; thu hẹp hai bên để loa đơn không mất tiếng
        fr=np.fft.rfftfreq(L,1/SR); g=10**((-2.5/(1+(fr/110)**2)-2.0*np.exp(-(np.log2(np.maximum(fr,1)/230)/0.7)**2)+sang/(1+(1600/np.maximum(fr,1))**2))/20)*(fr>32)
        giua,ben=v.mean(1),(v[:,0]-v[:,1])/2; ben_=np.fft.rfft(ben)*(0.55*(fr/(fr+160))); giua=np.fft.irfft(np.fft.rfft(giua)*g,L); ben=np.fft.irfft(ben_*g,L); v=np.stack([giua+ben,giua-ben],1).astype(np.float32)
        # nén nhẹ rồi chuẩn hóa độ to
        m=np.sqrt(np.convolve((v**2).mean(1),np.ones(2205)/2205,'same'))+1e-6; ng=np.percentile(m,75); g=np.where(m>ng,(m/ng)**-0.35,1); v*=g[:,None].astype(np.float32)
        v*=10**((lufs-do_to(v))/20); v=np.tanh(v*1.02)/1.02
        dinh=np.abs(v).max(); 
        if dinh>0.93: v*=0.93/dinh
        n=SR//2; r=np.concatenate([v[-n:],v,v[:n]]); p=os.path.join(RA,s.ten+'.mp3')
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-c:a','libmp3lame','-b:a',bit,'-joint_stereo','1','-map_metadata','-1',p],input=r.astype(np.float32).tobytes(),check=True)
        print(f'{s.ten:12} {L/SR:6.2f}s  LUFS {do_to(v):.1f} dinh {np.abs(v).max():.2f} mep {np.abs(v[0]-v[-1]).max():.3f} {os.path.getsize(p)//1024} KB',flush=True)
        open(os.path.join(RA,s.ten+'.txt'),'w').write(f'{L/SR:.6f}')
def do_to(v):
    r=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af','ebur128','-f','null','-'],input=v.astype(np.float32).tobytes(),capture_output=True).stderr.decode('utf8','ignore'); return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1])
B={'C':0,'Cs':1,'D':2,'Eb':3,'E':4,'F':5,'G':7,'Ab':8,'A':9,'Bb':10,'B':11,'Fs':6}
def HOP(h,k):
    """Nốt bậc `k` của hợp âm `h`, trải từ quãng ba: 'Dm3', 'G4', 'C5' (số cuối là quãng). Hợp âm năm: 'D5p'."""
    m=re.fullmatch(r'([A-G][sb]?)(m|p|a)?(\d)',h); g=B[m[1]]+12*(int(m[3])+1); q={'m':[0,3,7],'p':[0,7,12],'a':[0,4,7,9],None:[0,4,7]}[m[2]]; n=len(q); return g+q[k%n]+12*(k//n)
