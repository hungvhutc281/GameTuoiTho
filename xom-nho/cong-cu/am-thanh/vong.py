# Tiếng nền lặp không mối nối: chồng đầu vào đuôi rồi nối thêm nửa giây hai đầu.
from hieu import *
RV='../ra/nen/'; os.makedirs(RV,exist_ok=True)
def vong(a,giay,cheo=2.0):
    """Lấy `giay` giây từ bản thu, hòa mép để lặp êm."""
    n=int(giay*SR); c=int(cheo*SR)
    if len(a)<n+c: # bản thu ngắn: nối chính nó với chỗ hòa mép
        o=a.copy(); 
        while len(o)<n+c: m=min(c,len(a)//3); w=np.sin(np.linspace(0,np.pi/2,m))[:,None]; o=np.concatenate([o[:-m],o[-m:]*np.sqrt(1-w**2)+a[:m]*w,a[m:]])
        a=o
    a=a[:n+c]; w=np.sin(np.linspace(0,np.pi/2,c))[:,None]; o=a[:n].copy(); o[:c]=a[:c]*w+a[n:n+c]*np.sqrt(1-w**2); return o.astype(np.float32)
def rms(a): return a*(.1/(np.sqrt((a**2).mean())+1e-9))
def nen_(a,t=.28): return np.tanh(rms(a)*1.6/t)*t # ghìm các tiếng nổ lách tách quá nhọn
def rai(b,n,ds,hat=1): # đặt vài tiếng rời vào nền, quấn vòng
    r=np.random.default_rng(hat); L_=len(b)
    for a,lan_,to in ds:
        for k in range(lan_):
            i=int((k+r.uniform(.1,.9))*L_/lan_); p=r.uniform(.35,1.65); x=a*np.array([min(1,p),min(1,2-p)],np.float32)*to; j=(np.arange(len(x))+i)%L_; b[j]+=x
    return b
D={
 'lang':lambda: rai(vong(rms(loc(nap(F+'chim_427085'),500)),18)*.8+vong(rms(loc(nap(F+'gio_85570'),200,6000)),18)*.25,0,[(rms(loc(ti(F+'thu_200330',3,2.2,vao=.2,ra=.6),300,4000)),2,.5),(rms(ti(F+'chim_431751',.1,1.6,vao=.05,ra=.5)),2,.5)]),
 'dong':lambda: rai(vong(rms(loc(nap(F+'gio_371719'),150,5000)),18)*.55+vong(rms(loc(nap(F+'chim_346302'),900)),18)*.3,0,[(rms(loc(ti(F+'thu_233128',0,1.9,-4,vao=.1,ra=.4),80,2500)),1,.5),(rms(loc(ti(F+'chim_431746',.2,1.6,vao=.05,ra=.5),900)),3,.45)],3),
 'dem':lambda: rai(vong(rms(loc(nap(F+'con_220281'),1200)),18)*.7,0,[(rms(loc(z,200,3500)),5,.4) for z in lan(F+'thu_149092',3,.6)],5),
 'suoi':lambda: vong(rms(loc(nap(F+'nuoc_412748'),200)),16),
 'bien':lambda: vong(rms(loc(nap(F+'nuoc_363117'),120)),20,3)*.7+vong(rms(loc(nap(F+'nuoc_333923'),120)),20,3)*.7,
 'mua':lambda: vong(rms(loc(nap(F+'nuoc_387225'),200)),16),
 'lua':lambda: vong(nen_(rms(loc(nap(F+'lua_371781'),60))),16)*.7+vong(nen_(rms(loc(nap(F+'lua_150359'),400))),16)*.45,
 'gio':lambda: vong(rms(loc(nap(F+'gio_371719'),100,3500)),16),
 'hoi':lambda: rai(vong(rms(loc(nap(F+'damdong_346685'),200,4500)),20,3)*.55+vong(rms(loc(nap(F+'treem_190894'),300,6000)),20,3)*.45,0,[(rms(loc(ti(N+'trongcai/EthnicLargeMallet_hit_mf_1.wav',0,1.2),60)),4,.35)],7),
 'san':lambda: vong(rms(loc(nap(F+'treem_190894'),250)),18)*.5+vong(rms(loc(nap(F+'treem_61503'),250,5000)),18)*.35+vong(rms(loc(nap(F+'chim_427085'),700)),18)*.4,
 've':lambda: vong(rms(loc(nap(F+'con_243044'),800,9000)),14)*.6+vong(rms(loc(nap(F+'gio_371719'),200,4000)),14)*.35,
 'tran':lambda: vong(rms(loc(doi(nap(F+'damdong_346685'),2**(-3/12)),100,3500)),18,3)*.7+vong(rms(loc(nap(F+'thu_175356'),100,3000)),18,1.5)*.35,
}
def xuat(t):
    a=D[t](); a=loc(np.concatenate([a,a,a]),60)[len(a):2*len(a)]
    x=a*(10**((-27-do_to(a))/20)); x=x*min(1,.8/np.abs(x).max()); n=SR//2; r=np.concatenate([x[-n:],x,x[:n]]); p=RV+t+'.mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-c:a','libmp3lame','-b:a','64k','-joint_stereo','1','-ar','32000','-map_metadata','-1',p],input=r.astype(np.float32).tobytes(),check=True)
    m=np.sqrt((x[:len(x)//4410*4410].reshape(-1,4410,2)**2).mean((1,2))); d=20*np.log10(m+1e-6); print(f"{t:6} {len(x)/SR:5.1f}s LUFS {do_to(x):.0f} đỉnh {np.abs(x).max():.2f} {os.path.getsize(p)//1024} KB dao động {d.min():.0f}..{d.max():.0f} |{''.join(' .:-=+*#%@'[int(min(9,max(0,(v-d.max()+24)/24*9)))] for v in np.array([q.mean() for q in np.array_split(d,48)]))}|",flush=True)
    open(RV+t+'.txt','w').write(f'{len(x)/SR:.6f}'); json.dump(sorted(dung),open(RV+t+'_nguon.json','w'))
if __name__=='__main__':
    for t in sys.argv[1:] or D: dung.clear(); xuat(t)
