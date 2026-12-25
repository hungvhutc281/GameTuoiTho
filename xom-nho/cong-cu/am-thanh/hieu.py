# Cắt, ghép tiếng thật thành các tệp hiệu ứng. Mỗi tệp mp3 chứa nhiều tiếng nối nhau, kèm bảng chỗ bắt đầu và độ dài.
import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from soan import *
T='../tai/'; L=T+'lav/'; F=T+'fsd/'; N=T+'nhaccu/'; RAH='../ra/tieng/'; os.makedirs(RAH,exist_ok=True)
K=L+'kenney_impactsounds__'; R=L+'kenney_rpgaudio__'; G=L+'kenney_interfacesounds__'; W=L+'100_CC0_wood_metal_SFX__'; Q=L+'80_CC0_RPG_SFX__'; H=L+'75_cc0_breaking_falling_hit_sfx__'; S=L+'40_cc0_water_splash_slime_sfx__'; X=L+'100_cc0_sfx_2__sfx100v2_'; O=L+'Micro_Pack_Organic_Wooshes__'; P=L+'bb_Books_Paper_Writing_Jan_2021___'; C=L+'Micro_Pack_Small_Can__'; MU=L+'25_CC0_mud_sfx__'
dung=set()
def nap(p):
    fs=sorted(glob.glob(p)) or sorted(glob.glob(p+'.*'))
    if not fs: raise SystemExit('khong thay '+p)
    dung.add(os.path.relpath(fs[0],T).replace('\\','/')); return doc(fs[0]).copy()
def mem(a,vao=.003,ra=.04):
    n=min(int(vao*SR),len(a)//2); m=min(int(ra*SR),len(a)//2); a=a.copy(); a[:n]*=np.linspace(0,1,n)[:,None]; a[-m:]*=(np.linspace(1,0,m)[:,None])**1.5; return a
def ti(p,tu=0,dai=None,cao=0,vao=.003,ra=.05): # một khúc, đổi cao độ theo nửa cung
    a=nap(p) if isinstance(p,str) else p; a=a[int(tu*SR):None if dai is None else int((tu+dai)*SR)]
    return mem(doi(a,2**(cao/12)) if cao else a,vao,ra)
def loc(a,thap=None,cao=None):
    n=len(a); X_=np.fft.rfft(a,axis=0); fr=np.fft.rfftfreq(n,1/SR); g=np.ones(len(fr))
    if thap: g=g*(fr**4/(fr**4+thap**4))
    if cao: g=g/(1+(fr/cao)**4)
    return np.fft.irfft(X_*g[:,None],n,axis=0).astype(np.float32)
def chong(*ds): # (âm, giây trễ, độ to)
    n=max(len(a)+int(t*SR) for a,t,_ in ds); o=np.zeros((n,2),np.float32)
    for a,t,v in ds: i=int(t*SR); o[i:i+len(a)]+=a*v
    return o
def chuan(a): return a*(.5/(np.abs(a).max()+1e-9))
def lan(p,n,dai,truoc=.015,cach=.12,cao=0,ra=.06): # tự tìm n tiếng rời nhau to nhất trong một bản thu
    a=nap(p); x=np.abs(a).max(1); k=int(.01*SR); m=x[:len(x)//k*k].reshape(-1,k).max(1); ds=[]; con=m.copy()
    for _ in range(n):
        i=int(np.argmax(con)); 
        if con[i]<m.max()*.15: break
        j=i
        while j>0 and m[j-1]>m[i]*.12 and i-j<12: j-=1
        ds.append(max(0,j*k-int(truoc*SR))); con[max(0,j-int(cach/.01)):j+int(max(dai,cach)/.01)]=0
    return [ti(a[i:i+int(dai*SR)],cao=cao,ra=ra) for i in sorted(ds)]
def nhac(ds,giay,vang_=.12): # câu nhạc ngắn: [(đàn, 'nốt', phút giây, độ to)]
    b=Bai('_',60,max(1,int(np.ceil((giay+2)/4))),vang_=vang_); 
    for t,no,luc,to in ds:
        if t=='go': b.dat(tiengGo(no)[0],luc,to)
        else: b.dat(dan(t).not_(midi(no),None,1,.3),luc,to)
    w=chap(b.uot,IRg)[:len(b.kho)]; a=(b.kho+w*b.v*.05)[:int(giay*SR)]; return mem(a,.002,.5)
def nhieu(mau,ds,**k): return [ti(mau.format(i),**k) for i in ds]

def chung():
    b={}
    b['tap']=[ti(N+'phach/wood_click_mp.wav',0,.16),ti(N+'phach/wood_click_mp.wav',0,.16,1)]
    b['tick']=[ti(N+f'phach/wood_click_pp_rr{i}.wav',0,.14,3) for i in(1,2)]
    b['phach']=[ti(N+f'phach/{x}.wav',0,.3) for x in('wood_click_f_rr1','wood_click_f_rr2','wood_click_ff')]
    b['song']=[ti(N+f'song/{x}.wav',0,.35) for x in('claves_mf','claves_mf_3','claves_ff')]
    b['mo']=[ti(N+f'mo/LogDrum{x}_MedM_v3_rr1_Sum.wav',0,.55) for x in('Hi','Lo')]
    b['trong']=[chong((ti(N+f'trongcai/EthnicLargeMallet_hit_{x}.wav',0,1.3),0,1),(chuan(ti(N+'trongcai/EthnicLargeSticks_hit_f_1.wav',0,.3)),0,.25)) for x in('f_1','ff_1','ff_2')]
    b['trongcon']=[ti(N+f'trongcon/HDrumS_Hit_v3_rr{i}_Sum.wav',0,.6) for i in(1,2)]
    b['tang']=[ti(N+f'trongcai/EthnicLargeStick_rimshot_{i}.wav',0,.35) for i in(1,2,3)]
    b['cong']=[ti(N+'cong/gong_f.wav',0,3.4,ra=1.6)]
    b['chum']=[ti(N+'xoa/cymbal_crash1_short1.wav',0,.7),ti(N+'xoa/cymbal_crash1_mf1.wav',0,1.3,ra=.7)]
    b['dung']=[nhac([('tranh','D4',0,.5),('tranh','A4',.09,.55),('tranh','D5',.18,.62),('chuongtay','D6',.18,.22)],1.3)]
    b['sai']=[nhac([('trungmem','E4',0,.6),('trungmem','C4',.15,.6)],.8)]
    b['nhat']=[nhac([('tranh','G4',0,.5),('tranh','D5',.07,.6)],.8),nhac([('tranh','A4',0,.5),('tranh','E5',.07,.6)],.8)]
    b['ve']=[nhac([('tranh','G4',0,.55),('tranh','B4',.08,.55),('tranh','D5',.16,.6),('go','con',.16,.5)],1.2)]
    b['thang']=[nhac([('tranh','G4',0,.55),('tranh','B4',.07,.55),('tranh','D5',.14,.6),('tranh','E5',.21,.6),('tranh','G5',.28,.7),('chuongtay','G5',.28,.3),('go','cai',0,.4),('go','con',.14,.5),('go','cai',.28,.8),('go','xoa',.28,.3)],2.4,.2)]
    b['truot']=[nhac([('trungmem','G4',0,.6),('trungmem','E4',.11,.55),('trungmem','C4',.22,.55)],.9)]
    b['bat']=[nhac([('trung','E5',0,.5),('trung','A4',.1,.55),('go','conto',.2,.9)],1.0)]
    b['het']=[nhac([('tranh','A4',0,.55),('tranh','G4',.2,.5),('tranh','E4',.4,.5),('tranh','D4',.62,.55),('tranh','G4',.95,.6)],2.6,.2)]
    b['votay']=[ti(F+'votay_333386',.1,1.5,ra=.5),ti(F+'votay_277022',1.6,1.6,vao=.05,ra=.5),ti(F+'votay_138114',1.0,1.6,vao=.05,ra=.5)]
    b['reo']=[ti(F+'treem_340962',5.2,2.4,vao=.1,ra=.9),ti(F+'damdong_184416',.3,2.6,vao=.05,ra=.9),ti(F+'damdong_333420',.1,2.2,ra=.8)]
    b['cuoi']=[ti(F+'treem_178419',.1,1.1,ra=.2),ti(F+'treem_244184',.7,1.1,vao=.05,ra=.25),ti(F+'treem_371342',.7,1.2,vao=.04,ra=.3),ti(F+'treem_36938',.0,1.3,vao=.04,ra=.3)]
    b['oa']=[ti(F+'treem_397317',.0,1.7,ra=.3),ti(F+'treem_397317',2.1,1.7,ra=.3)]
    b['troi']=[ti(F+'nguoi_333399',.3,1.8,vao=.05,ra=.6),ti(F+'nguoi_333398',.2,1.8,vao=.05,ra=.6)]
    b['vut']=[ti(F+f'gio2_{i}') for i in(59994,60001,60004,60009,60007)]
    b['ne']=[ti(O+f'Swish_{i}.wav',0,.5) for i in(1,3,5)]
    b['buoc']=[ti(K+f'footstep_grass_00{i}.ogg') for i in range(5)]
    b['buocgach']=[ti(K+f'footstep_concrete_00{i}.ogg') for i in range(5)]
    b['dap']=[chong((chuan(ti(K+f'impactSoft_heavy_00{i}.ogg')),0,1),(chuan(ti(K+f'impactPunch_medium_00{i}.ogg')),0,.7),(chuan(ti(K+f'impactGeneric_light_00{i}.ogg')),0,.45)) for i in range(4)]
    b['roi']=[ti(F+'go_346692',.0,.7),ti(F+'go_346695',.0,.7),ti(F+'go_346693',.0,.7)]
    b['lat']=[ti(R+'bookFlip1.ogg',.49,.21),ti(R+'bookFlip2.ogg'),ti(P+'Page_Turn_3.wav',1.0,.9,vao=.04,ra=.2)]
    b['coi']=[ti(N+'coi/Main_BallWhistle_Short-001.wav',0,.5),ti(N+'coi/Main_BallWhistle_Long-001.wav',0,1.1)]
    return b
def san():
    b={}
    b['lon']=[chong((chuan(ti(K+f'impactTin_medium_00{i}.ogg')),0,1),(chuan(ti(C+f'Small_Crushed_Can_-_Clatter{x}.wav',0,.9)),.12,.4)) for i,x in((0,''),(2,'_2'),(4,'_3'))]
    b['lonnho']=[chuan(ti(K+f'impactTin_medium_00{i}.ogg',0,.25,3)) for i in(1,3)]+[ti(C+'Small_Can_-_Flick.wav')]
    b['bi']=[ti(K+f'impactGlass_light_00{i}.ogg',0,.3,2) for i in range(5)]
    b['soi']=[ti(Q+f'item_stone_0{i}.ogg') for i in(2,4)]+[ti(Q+f'stones_0{i}.ogg') for i in(1,2,3)]
    b['boc']=[ti(X+'stones_01.ogg'),ti(X+'stones_02.ogg'),ti(X+'stones_03.ogg')]
    b['vo']=[ti(F+f'vo_{i}',0,1.5,ra=.5) for i in(194683,194684,194685)]
    b['nuoc']=[ti(S+f'splash_0{i}.ogg',0,1.1) for i in(4,5,7,8)]
    b['ket']=[ti(R+f'creak{i}.ogg') for i in(1,2,3)]+[ti(W+'wood_squeak_01.ogg')]
    b['dut']=[chong((chuan(z),0,1),(chuan(ti(W+f'wood_cracking_0{i}.ogg')),0,.7)) for i,z in zip((2,4),lan(F+'go_406093',2,.4,cach=.5))]
    b['ga']=[ti(F+'thu_233095',.2,.55),ti(F+'thu_233097',.55,.8),*lan(F+'thu_200330',2,.7)]
    b['de']=lan(F+'thu_200333',4,.95,cach=.8,ra=.15)
    b['tre']=[ti(K+f'impactPlank_medium_00{i}.ogg') for i in(0,1,3)]+[ti(W+'wood_hit_07.ogg')]
    b['khep']=[chong((chuan(ti(N+'song/claves_ff.wav',0,.4,-5)),0,.8),(chuan(ti(K+f'impactWood_medium_00{i}.ogg')),0,1)) for i in(0,2,4)]
    b['cau']=[chong((chuan(ti(K+f'impactSoft_medium_00{i}.ogg',cao=4)),0,1),(chuan(loc(ti(R+'handleCoins.ogg',0,.2,5),3000)),.0,.28)) for i in(0,1,3)]
    b['bao']=[chong((chuan(ti(R+f'cloth{i}.ogg')),0,.7),(chuan(ti(K+f'impactSoft_heavy_00{i}.ogg',cao=-2)),.05,1)) for i in(1,2,4)]
    b['got']=[ti(W+'wood_hit_05.ogg'),ti(W+'wood_hit_09.ogg'),ti(W+'wood_hammer_02.ogg')] # cà kheo chạm đất
    b['khang']=[chong((chuan(ti(F+f'go_{i}')),0,1),(chuan(ti(N+f'song/claves_ff.wav',0,.3,j)),0,.6)) for i,j in((380642,-2),(380643,0),(406274,-4))]
    b['gay']=[chong((chuan(ti(K+f'impactWood_heavy_00{i}.ogg')),0,1),(chuan(ti(W+f'wood_hit_0{j}.ogg')),0,.9)) for i,j in((0,3),(1,8),(2,1),(3,4))]
    b['vatnga']=[chong((chuan(ti(F+f'go_{i}',.0,.8)),0,1),(chuan(ti(R+'dropLeather.ogg')),.03,.6)) for i in(346692,346695,389665)]
    b['ao']=[ti(R+f'cloth{i}.ogg') for i in(1,2,3,4)]
    b['du']=[ti(F+'cot_175410',0,1.0,-3,ra=.3),ti(F+'cot_125956',4.0,1.0,-2,vao=.05,ra=.3),ti(R+'creak2.ogg',cao=-4)]
    b['co']=[ti(F+'gio_389170'),ti(L+'Micro_Pack_Paper_Cutter__Paper_Flutter.wav',0,.6)]
    b['cuakeo']=[ti(F+'cua_333288',1.35,.42,vao=.03,ra=.12),ti(F+'cua_333288',2.0,.42,vao=.03,ra=.12)]
    b['trot']=[ti(F+'chan_419931',.6,.5,vao=.02,ra=.2),ti(F+'chan_74924',.6,.5,vao=.02,ra=.2)]
    b['quay']=[ti(F+'dong_319631',.1,1.1,-7,vao=.05,ra=.3)]
    b['tron']=[ti(L+'bb_Slide_Whistle_Aug_2021___Fast_Drop_1.wav' if glob.glob(L+'bb_Slide_Whistle_Aug_2021___Fast_Drop_1.wav') else L+'bb_Slide_Whistle_Aug_2021___Fast_Drop.wav',0,.7)]
    b['bupbe']=[ti(F+'dong_131348',0,2.2,-5,ra=1.0)]
    return b
def nghe():
    b={}
    b['cat']=lan(F+'giay_237317',4,.4)+[ti(F+'giay_397609',.05,.6)]
    b['xe']=[ti(F+'giay_211001',.7,.7),ti(F+'giay_137256',.2,.6),ti(F+'giay_418903',.0,.7)]
    b['gap']=[ti(L+f'100_CC0_SFX__paper_0{i}.ogg') for i in(1,2,4)]
    b['ho']=[ti(S+f'slime_{i}.ogg') for i in('03','06','09')]
    b['chai']=[ti(F+'giay_409608',.1,.6,vao=.03,ra=.15),ti(P+'Thicc_Tip_Lines_1.wav',0,.35,vao=.02,ra=.12),ti(P+'Fine_Felt_Tip_Scribbles_1.wav',0,.7,ra=.15)]
    b['but']=[ti(P+'Mech_Pencil_Scribbles.wav',0,.5,ra=.1),ti(P+'Mech_Pencil_Lines_1.wav',.1,.6,ra=.12),ti(P+'Pen_Writing_1.wav',.4,.6,vao=.02,ra=.12)]
    b['bua']=[ti(W+f'hammer_0{i}.ogg') for i in(1,2,4)]
    b['cua']=[ti(F+'cua_333288',1.35,.5,vao=.03,ra=.12),ti(F+'cua_333288',2.0,.5,vao=.03,ra=.12),ti(F+'cua_333288',2.6,.5,vao=.03,ra=.12)]
    b['nan']=[ti(MU+f'mud_{i}.ogg') for i in('03','07','11','15')]
    b['duc']=[ti(L+'Micro_Pack_Paper_Cutter__Lid_Snap.wav'),ti(F+'giay_360786',.05,.3)]
    b['dong']=[chuan(ti(R+'bookPlace1.ogg')),chuan(ti(R+'bookPlace3.ogg'))]
    b['chatre']=[ti(F+'cua_386223',0,.7),ti(F+'cua_386224',0,.7)]
    b['day']=[ti(R+'handleSmallLeather.ogg'),ti(R+'handleSmallLeather2.ogg')]
    b['xoay']=[ti(O+'Twirl_1.wav',0,1.0,ra=.3),ti(O+'Twirl_3.wav',0,1.0,ra=.3)]
    b['lua']=[ti(F+'nguoi_249807',9,.1)] if False else [ti(F+'lua_140715',.0,1.0,ra=.5)]
    return b
def thu():
    b={}
    b['gagay']=[ti(F+'thu_371216',.05,1.9,ra=.2),ti(F+'thu_245830',1.2,3.0,vao=.05,ra=.4)]
    b['trau']=[ti(F+'thu_233128',.0,1.9,-4,ra=.2),ti(F+'thu_233133',.4,1.9,-4,ra=.2)]
    b['cho']=lan(F+'thu_400576',3,.5,cach=.6)
    b['ech']=lan(F+'thu_149092',3,.45)
    b['nguahi']=[ti(F+'thu_149024',3.0,2.6,vao=.05,ra=.4)]
    b['nguaphi']=[ti(F+'thu_175356',1.0,2.6,vao=.15,ra=.5)]
    b['voi']=[ti(F+'thu_350417',0,1.5,ra=.2)]
    b['chimbay']=[ti(F+'chim_164475',.8,1.4,ra=.4)]
    b['chimhot']=[ti(F+'chim_431751',.1,1.6,vao=.03,ra=.4),ti(F+'chim_431746',.2,1.6,vao=.03,ra=.4)]
    b['songbien']=[ti(F+'nuoc_333923',1.0,3.2,vao=.4,ra=1.4)]
    b['sam']=[ti(X+'thunder_01.ogg',.4,4.2,vao=.1,ra=1.5)]
    b['chimgo']=[]
    b['guom']=[chong((chuan(ti(K+f'impactMetal_medium_00{i}.ogg',cao=5)),0,.7),(chuan(ti(R+f'drawKnife{j}.ogg')),0,.8)) for i,j in((0,1),(2,2),(3,3))]
    b['ten']=[ti(F+'gio2_394178'),ti(F+'gio2_394180')]
    b['quanreo']=[loc(ti(F+'damdong_82800',.3,3.2,-3,vao=.05,ra=1.2),120,5000),loc(ti(F+'damdong_346689',9,3.4,-2,vao=.2,ra=1.2),120,5000)]
    b['no']=[ti(F+'phao_73538',.0,3.2,ra=1.8),ti(F+'phao_367622',.0,2.6,ra=1.2)]
    b['phaohoa']=[ti(F+'phao_232285',2.9,2.6,vao=.05,ra=1.0),ti(F+'phao_232285',18.6,2.8,vao=.05,ra=1.0)]
    b['cheo']=[ti(F+'nuoc_316585',.1,1.2,vao=.04,ra=.4)]
    b['go2']=[ti(F+'cua_419928',4.0,.8,ra=.2),ti(F+'cua_419928',5.2,.8,ra=.2)]
    b.pop('chimgo'); return b
def not_():
    b={}
    for t,ds in (('tranh','G3 B3 D4 F#4 A4 C#5 E5 G5'),('trung','F4 A4 C5 F5 A5'),('sao','C4 E4 A4 C5 E5 A5'),('chuong','G4 C5 F5 C6'),('ken','C3 F3 A3 D4')):
        for no in ds.split():
            m=midi(no); d={'chuong':'chuongtay','ken':'ken'}.get(t,t); dai={'tranh':1.6,'trung':.9,'sao':1.1,'chuong':1.4,'ken':1.6}[t]
            a=dan(d).not_(m,dai-.3,1,.3) if t in('sao','ken') else dan(d).not_(m)[:int(dai*SR)]; b[f'{t}{m}']=[mem(a,.004,.35)]
    return b
KENH={'cong':1,'not':1}
def dong(ten,b,bit='64k'):
    """Nối các tiếng, chuẩn hóa độ to theo 50 ms to nhất, xuất mp3 mono và bảng."""
    o=[np.zeros(int(.12*SR),np.float32)]; t=.12; bang={}
    for k,ds in b.items():
        bang[k]=[]
        for a in ds:
            x=a.mean(1); q=np.abs(x); q=np.sqrt(np.convolve(q**2,np.ones(441)/441,'same')); cuoi=int(np.nonzero(q>q.max()*.006)[0][-1])+1; x=x[:cuoi]; z=min(300,len(x)); x=np.concatenate([x[:-z],x[-z:]*np.linspace(1,0,z)])
            tai=loc(np.stack([x,x],1),300)[:,0]; n=min(2205,len(x)); f=lambda y: np.sqrt(np.convolve(y**2,np.ones(n)/2205,'same')).max(); m=.75*f(tai)+.25*f(x); v=min(.2/(m+1e-9),.92/(np.abs(x).max()+1e-9)); x=x*v
            bang[k].append([round(t,3),round(len(x)/SR,3)]); n_=int(.13*SR); n2=int(np.ceil((t+len(x)/SR+.13)*SR/441)*441)-int(round(t*SR))-len(x); o+= [x.astype(np.float32),np.zeros(n2,np.float32)]; t=round((int(round(t*SR))+len(x)+n2)/SR,6)
    y=np.concatenate(o); p=RAH+ten+'.mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','1','-ar',str(SR),'-i','-','-c:a','libmp3lame','-b:a',bit,'-map_metadata','-1',p],input=y.tobytes(),check=True)
    print(f'{ten:6} {len(y)/SR:5.1f}s {os.path.getsize(p)//1024} KB, {sum(map(len,bang.values()))} tiếng, {len(bang)} tên'); return bang
if __name__=='__main__':
    ra={}
    if 'soi' in sys.argv: sys.argv.remove('soi'); SOI=True
    else: SOI=False
    for ten,f in (('chung',chung),('san',san),('nghe',nghe),('thu',thu),('not',not_)):
        if len(sys.argv)>1 and ten not in sys.argv[1:]: continue
        b=f(); ra[ten]=dong(ten,b)
        for k,ds in b.items():
            for i,a in enumerate(ds):
                x=a.mean(1); pk=np.abs(x).max(); 
                if len(x)<800 or pk<1e-4: print('   !! ngan/lang',ten,k,i,len(x),pk)
        json.dump(ra[ten],open(RAH+ten+'.json','w')); json.dump(sorted(dung),open(RAH+ten+'_nguon.json','w'))
