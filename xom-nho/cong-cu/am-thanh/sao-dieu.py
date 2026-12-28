# Điệu Cò lả thoảng bên dưới tiếng sáo diều trong trò Thả diều, ra public/am/sao/co-la.mp3: một vòng 16 ô nhịp.
# Trái: sáo trúc hát giai điệu có luyến láy, phải: đàn tranh, tiêu và sáo bè đỡ bên dưới. Tiếng các ống sáo gắn trên diều thì ở ong-sao.py.
# Trò trộn theo độ cao của diều, xem src/am/sao-dieu.ts. Đổi tệp thì tăng số bản ở đó.
# Chạy: python sao-dieu.py <thư mục ra>. Cần bộ mẫu nhạc cụ ở ../tai/nhaccu hoặc biến NHACCU.
import os,random,sys
import mau
if os.environ.get('NHACCU'): mau.GOC=os.environ['NHACCU']
from soan import *
from dongdao import DAN_CA,dao,hoa_am
RA_=sys.argv[1]; os.makedirs(RA_,exist_ok=True); NHIP=74; PH=60/NHIP; L=int(round(16*PH*SR))*4
M,KH=DAN_CA['co-la'][1],DAN_CA['co-la'][0]; H=hoa_am(M,KH).split(); r=random.Random(5)
def not_ds(m,tu=0):
    x=tu; o=[]
    for w in m.replace('|',' ').split():
        n,d=w.split(':'); d=float(d); o.append((None if n=='-' else midi(n),x,d)); x+=d
    return o
THANG5=[k for k in range(36,100) if k%12 in(5,7,9,0,2)]
def bac_(m,k): return THANG5[max(0,min(len(THANG5)-1,min(range(len(THANG5)),key=lambda i:abs(THANG5[i]-m))+k))]
def hut(a,vt):
    """Đọc mẫu ở chỗ `vt` (số lẻ), nội suy Hermite."""
    vt=np.clip(vt,1,len(a)-3); i=vt.astype(int); f=(vt-i).astype(np.float32); p0,p1,p2,p3=a[i-1],a[i],a[i+1],a[i+2]; return p1+.5*f*(p2-p0+f*(2*p0-5*p1+4*p2-p3+f*(3*(p1-p2)+p3-p0)))
def hat_sao(ds,ten,cao,lay,dai_L,to=1.0):
    """Sáo hát liền hơi: nốt sau vuốt từ nốt trước sang, nốt dài có láy ở đầu và ngân dần."""
    o=np.zeros(dai_L+SR*3,np.float32); d_=dan(ten); truoc=None
    for i,(m,x,d) in enumerate(ds):
        if m is None: truoc=None; continue
        q=m+cao; k=min(d_.nut,key=lambda n:abs(n-q)); l=d_.ds[k]; d_.dem+=1; that,a=l[d_.dem%len(l)]; a=a.mean(1); lien=truoc is not None
        giay=d*PH; nha=.16 if i+1<len(ds) and ds[i+1][0] is not None else .3; N=int((giay+nha)*SR); t=np.arange(N)/SR
        b=np.zeros(N)
        if lien: b+=max(-3,min(3,truoc-m))*np.exp(-(t/.034)**1.6)
        if d>=1 and r.random()<lay: b+=(bac_(m,1)-m)*(1/(1+np.exp((t-.085)/.011)))*(1-np.exp(-(t/.02)**2)) # láy: chạm nốt trên rồi rơi về
        elif d>=1 and r.random()<lay: b+=(bac_(m,-1)-m)*np.exp(-(t/.09)**2) # luyến từ dưới lên
        ti=2**((q-that+b)/12); vt=np.cumsum(ti)+(.07*SR if lien else 0); s=hut(a,vt); s[vt>len(a)-4]=0
        e=np.minimum(1,t/(.03 if lien else .045))**1.3; k_=int(giay*SR); e[k_:]*=np.cos(np.linspace(0,np.pi/2,N-k_))**2
        e*=(.84+.16*np.sin(np.pi*np.minimum(1,t/giay)**.7))*(1.06 if x%4==0 else 1 if x%1==0 else .92)
        j=max(0,int(x*PH*SR+r.gauss(0,.006)*SR)-(int(.012*SR) if lien else 0)); o[j:j+N]+=s*e*to; truoc=m
    return o
def quanh(a,n):
    v=a[:n].copy(); d=a[n:]
    while len(d): v[:min(n,len(d))]+=d[:n]; d=d[n:]
    return v
def vang_quanh(v,giay,toi,to,hat):
    """Tiếng vang ngoài đồng, tính vòng tròn cho khớp chỗ nối."""
    ir=vang(giay,toi,.03,hat).mean(1); n=len(v); k=np.zeros(n); m=min(n,len(ir)); k[:m]=ir[:m]; return v+np.fft.irfft(np.fft.rfft(v)*np.fft.rfft(k),n)*to
def chinh_(v,bang):
    """Chỉnh âm sắc: các cặp (tần số, dB), nội suy theo quãng."""
    n=len(v); fr=np.maximum(np.fft.rfftfreq(n,1/SR),1); g=np.interp(np.log2(fr),[np.log2(f) for f,_ in bang],[d for _,d in bang]); return np.fft.irfft(np.fft.rfft(v)*10**(g/20),n)
def can_bang(v,lufs,dinh=.9):
    w=np.stack([v,v],1); m=np.sqrt(np.convolve(v**2,np.ones(2205)/2205,'same'))+1e-6; ng=np.percentile(m,80); v=v*np.where(m>ng,(m/ng)**-.4,1); v=v*10**((lufs-do_to(np.stack([v,v],1)))/20); v=np.tanh(v*1.05)/1.05; k=np.abs(v).max(); return v*(dinh/k) if k>dinh else v
def ghi(ten,a,b,bit):
    v=np.stack([a,b],1); n=SR//2; q=np.concatenate([v[-n:],v,v[:n]]).astype(np.float32); p=os.path.join(RA_,ten+'.mp3')
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-c:a','libmp3lame','-b:a',bit,'-joint_stereo','0','-map_metadata','-1',p],input=q.tobytes(),check=True)
    print(ten,f'{len(v)/SR:.6f} giay',*(f'LUFS {do_to(np.stack([x,x],1)):.1f} dinh {np.abs(x).max():.2f} noi {abs(x[0]-x[-1]):.4f}' for x in (a,b)),os.path.getsize(p)//1024,'KB',flush=True)
# ---- Cò lả ----
m1=not_ds(M); q2=dao(M,random.Random(11)); m2=not_ds(q2)
a=hat_sao(m1+[(m,x+32,d) for m,x,d in m2],'sao',12,.55,L); a+=hat_sao(m1+[(m,x+32,d) for m,x,d in m2],'saothang',12,0,L,.28)
a=vang_quanh(quanh(a,L),2.6,4200,.03,3)
s=Bai('dem',NHIP,16,hat=9); hh=' '.join(H*2)
s.rai('tranh',hh,'0123 4321',0,4,.52,0,.5); s.rai('tranh',' '.join(H),'..4...5.',32,4,.34,0,.5,12); s.nen('viola',hh,0,4,.13,0,.6,1.0); s.nen('celnhe',hh,0,4,.2,0,.5,1.0,(0,2),-12)
# Tiêu đi bè chậm bên dưới: mỗi hai phách một nốt của hợp âm, gần nốt trước nhất
bt=[]; cu=69
for v in range(2):
    for i,h in enumerate(H):
        for j in(0,2):
            hop=[HOP(h,k)+12*o for k in range(3) for o in(0,1,2)]; k=min((c for c in hop if 62<=c<=76),key=lambda c:abs(c-cu)+(1.5 if c==cu else 0)+r.random()); bt.append((k,v*32+i*4+j,2)); cu=k
b=s.kho.mean(1)*1.0; b=np.pad(b,(0,max(0,L+SR*3-len(b))))[:L+SR*3]; b+=hat_sao(bt,'tieu',0,.3,L,.62)
# Sáo thứ hai hát bè thấp hơn hai bậc ở lượt sau, chỉ những nốt từ nửa phách trở lên
b+=hat_sao([(bac_(m,-2) if m else None,x+32,d) for m,x,d in m1],'sao',12,.2,L,.62)
b=vang_quanh(quanh(b,L),2.6,3800,.03,5)
a=can_bang(chinh_(a,[(100,-20),(300,-3),(700,0),(1500,1.5),(3000,3),(6000,3),(12000,0)]),-18); b=can_bang(chinh_(b,[(50,-20),(120,-4),(300,-1),(1000,0),(3000,2.5),(7000,3),(12000,0)]),-20)
ghi('co-la',a,b,'80k')
