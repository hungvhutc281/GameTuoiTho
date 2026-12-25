# Nạp mẫu nhạc cụ thật thành numpy, dò cao độ, dựng "cây đàn" chơi được mọi nốt.
import os,re,subprocess,sys,glob,hashlib
import numpy as np
SR=44100
GOC=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','tai','nhaccu')
KHO=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','kho'); os.makedirs(KHO,exist_ok=True)
def doc(p,cat=True):
    """Đọc tệp thành mảng (n,2) float32; cắt lặng ở đầu."""
    k=os.path.join(KHO,hashlib.md5((os.path.abspath(p)+str(cat)+str(os.path.getmtime(p)*("ra" in p.replace("\\","/").split("/")))).encode()).hexdigest()+'.npy')
    if os.path.exists(k): return np.load(k)
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    a=np.frombuffer(r,np.float32).reshape(-1,2).copy()
    if cat and len(a):
        m=np.abs(a).max(1); nguong=max(m.max()*0.02,1e-5); i=int(np.argmax(m>nguong)); a=a[max(0,i-120):]
        n=min(60,len(a)); a[:n]*=np.linspace(0,1,n)[:,None]
    np.save(k,a); return a
def f0(a,lo=35,hi=2400):
    """Dò tần số gốc bằng tự tương quan trên đoạn vang nhất."""
    x=a.mean(1); s=min(len(x),int(SR*0.12)); x=x[s:s+int(SR*0.5)]
    if len(x)<4000: x=a.mean(1)[:int(SR*0.5)]
    x=x-x.mean(); n=1<<int(np.ceil(np.log2(len(x)*2))); X=np.fft.rfft(x*np.hanning(len(x)),n); r=np.fft.irfft(np.abs(X)**2,n)
    lo_=int(SR/hi); hi_=min(int(SR/lo),len(x)-1); r=r/(r[0]+1e-12); seg=r[lo_:hi_]; m=seg.max(); 
    # đỉnh đầu tiên gần bằng đỉnh cao nhất
    for i in range(1,len(seg)-1):
        if seg[i]>0.86*m and seg[i]>=seg[i-1] and seg[i]>=seg[i+1]:
            k=i+lo_; y0,y1,y2=r[k-1],r[k],r[k+1]; d=(y0-y2)/(2*(y0-2*y1+y2)+1e-12); return SR/(k+d)
    return SR/(int(np.argmax(seg))+lo_)
TEN={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(s):
    m=re.fullmatch(r'([A-Ga-g])([#sb]?)(-?\d)',s); v=TEN[m[1].upper()]+(1 if m[2] in('#','s') and m[2] else -1 if m[2]=='b' else 0); return v+12*(int(m[3])+1)
def doi(a,ti):
    """Đổi cao độ bằng nội suy Hermite."""
    if abs(ti-1)<1e-6: return a
    n=int((len(a)-4)/ti); x=np.arange(n)*ti+1; i=x.astype(int); f=(x-i)[:,None].astype(np.float32); p0,p1,p2,p3=a[i-1],a[i],a[i+1],a[i+2]
    return p1+0.5*f*(p2-p0+f*(2*p0-5*p1+4*p2-p3+f*(3*(p1-p2)+p3-p0)))
class Dan:
    """Nhạc cụ có cao độ. `mau` là biểu thức chọn tệp, nhóm 1 là tên nốt."""
    def __init__(s,thu,mau=r'.*?_([A-G]s?\d)[_.]',loc='.',san=1.0):
        s.ds={}; ho=[]
        for p in sorted(glob.glob(os.path.join(GOC,thu,'*'))):
            t=os.path.basename(p)
            if t.endswith('.tam') or not re.search(loc,t): continue
            m=re.match(mau,t)
            if not m: continue
            a=doc(p); g=midi(m[1]); f=f0(a); ho.append((g,69+12*np.log2(f/440),a,t))
        if not ho: raise SystemExit(f'khong co mau {thu}')
        lech=[round((x[1]-x[0])/12) for x in ho]; oc=max(set(lech),key=lech.count); s.oc=oc; s.lech=[]
        for g,do,a,t in ho:
            that=g+12*oc; c=do-that; c=c-12*round(c/12); s.lech.append((t,round(float(c)*100)))
            that+= c if abs(c)<0.6 else 0
            r=np.sqrt((a[:SR]**2).mean())+1e-9; s.ds.setdefault(round(that),[]).append((that,a*(0.12/r)*san))
        s.nut=sorted(s.ds); s.dem=0
    def not_(s,m,dai=None,to=1.0,nha=0.18,vao=0.0):
        k=min(s.nut,key=lambda n:abs(n-m)); l=s.ds[k]; s.dem+=1; that,a=l[s.dem%len(l)]; ti=2**((m-that)/12)
        n=len(a) if dai is None else min(len(a),int((dai+nha)*SR*ti)+8); b=doi(a[:n],ti).copy()
        if dai is not None:
            r=min(int(nha*SR),len(b)); d=int(dai*SR)
            if len(b)>d: e=np.ones(len(b),np.float32); q=len(b)-d; e[d:]=np.cos(np.linspace(0,np.pi/2,q))**2; b*=e[:,None]
            else: r=min(int(0.15*SR),len(b)); b[-r:]*=np.linspace(1,0,r)[:,None]
        if vao>0: r=min(int(vao*SR),len(b)); b[:r]*=np.linspace(0,1,r)[:,None]**1.5
        return b*to
def go(thu,loc): 
    ds=[]
    for p in sorted(glob.glob(os.path.join(GOC,thu,'*'))):
        if not p.endswith('.tam') and re.search(loc,os.path.basename(p)): a=doc(p); ds.append(a*(0.7/(np.abs(a).max()+1e-9)))
    if not ds: raise SystemExit(f'khong co {thu} {loc}')
    return ds
def vang(giay=1.8,toi=4200,lech=0.018,hat=3):
    """Tiếng vang sân đình: nhiễu tắt dần, trầm giữ lâu hơn cao."""
    r=np.random.default_rng(hat); n=int(giay*SR); t=np.arange(n)/SR; o=np.zeros((n+int(lech*SR),2),np.float32)
    for k in range(2):
        x=r.standard_normal(n); X=np.fft.rfft(x); fr=np.fft.rfftfreq(n,1/SR); a=np.fft.irfft(X/(1+(fr/toi)**2)*(fr>160),n); b=np.fft.irfft(X/(1+(fr/1200)**2)*(fr>160),n)
        o[int(lech*SR):,k]=(a*np.exp(-t*6.9/(giay*0.55))+b*np.exp(-t*6.9/giay))
    return o/np.sqrt((o**2).sum()/2)
def chap(a,ir):
    n=1<<int(np.ceil(np.log2(len(a)+len(ir)))); return np.stack([np.fft.irfft(np.fft.rfft(a[:,k],n)*np.fft.rfft(ir[:,k],n),n)[:len(a)+len(ir)] for k in range(2)],1).astype(np.float32)
