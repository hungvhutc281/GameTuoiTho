"""Dựng dữ liệu người: ra/*.npy và ra/chung.json cho bước đóng gói (goi.mjs)."""
from mat import *
from PIL import Image,ImageFilter
import sys
RA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'ra'); os.makedirs(RA,exist_ok=True)
DANG={'betrai':('male',.125,dict(can=.1)),'begai':('female',.125,dict(can=.0)),'nam':('male',.5,dict(tile=.6,can=-.1)),'nu':('female',.5,dict(tile=.6,can=-.1)),'ong':('male',.93,dict(can=-.3,tile=.3)),'ba':('female',.93,dict(can=-.1,tile=.3))}
NB=13380
# ----- Xương gộp -----
XG=['hong','lung','bung','nguc','co','dau','matT','matP']+[f'{x}{s}' for s in 'TP' for x in('don','bap','khuyu','tay','cai1','cai2','tro1','tro2','ngon1','ngon2','dui','goi','chan')]
def gop(k):
    s='T' if k.endswith('.L') else 'P' if k.endswith('.R') else ''; b=k[:-2] if s else k
    for a,r in (('root','hong'),('pelvis','hong'),('spine05','hong'),('spine04','lung'),('spine03','lung'),('spine02','bung'),('breast','nguc'),('spine01','nguc'),('neck','co')):
        if b.startswith(a): return r
    if b=='eye': return 'mat'+s
    for a,r in (('clavicle','don'),('shoulder01','don'),('upperarm','bap'),('lowerarm','khuyu'),('wrist','tay'),('metacarpal','tay'),('finger1-1','cai1'),('finger1','cai2'),('finger2-1','tro1'),('finger2','tro2'),('upperleg','dui'),('lowerleg','goi'),('foot','chan'),('toe','chan')):
        if b.startswith(a): return r+s
    if b.startswith('finger'): return ('ngon1' if b.endswith('-1') else 'ngon2')+s
    return 'dau'
WG=np.zeros((19158,len(XG)))
for k,l in W.items():
    c=XG.index(gop(k))
    for i,w in l: WG[i,c]+=w
WG/=np.maximum(WG.sum(1,keepdims=True),1e-9)
# ----- Các mảnh -----
def manh(f):
    o=doc_mhclo(f); v,t,fs,_=doc_obj(os.path.join(os.path.dirname(f),o['obj'])); o['vt']=t;o['f']=fs; return o
MAT=manh(G+'/eyes/low-poly/low-poly.mhclo'); MI=manh(K+'/eyelashes/eyelashes01/eyelashes01.mhclo'); MAY={x:manh(f'{K}/eyebrows/{x}/{x}.mhclo') for x in('eyebrow001','eyebrow009','eyebrow010','eyebrow006')}; AO=manh(K+'/clothes/male_casualsuit02/male_casualsuit02.mhclo')
def wg_mac(o):
    i=np.array([x[0] for x in o['verts']]);w=np.clip(np.array([x[1] for x in o['verts']],float),0,None);w/=np.maximum(w.sum(1,keepdims=True),1e-9); return (WG[i]*w[:,:,None]).sum(1)
# ----- Vải UV trong bản đồ da mới (đơn vị phần của tờ 1024) -----
O=dict(dau=(0,0,.545,1.0),tay=(.56,.0,1,.23),chan=(.56,.24,.94,.42),mieng=(.56,.43,.72,.55),lo=(.74,.43,.90,.53),mat=(.56,.57,.74,.75),da=(.78,.57,.98,.75),rang=(.56,.78,.66,.86),luoi=(.70,.78,.80,.86))
NG=dict(dau=(.640,.180,.996,.853),tay=(.358,.798,.768,.998),chan=(.018,.826,.368,.994),mieng=(.754,.858,.928,.992),lo=(.006,.362,.156,.456))
def dao(t):
    x,y=t[0],1-t[1]
    for k,(a,b,c,d) in NG.items():
        if a<=x<=c and b<=y<=d:
            if k=='chan' and y<.86 and .1<x<.3 and False: continue
            return k
    return 'da'
# mảng của từng mặt theo cụm UV liền nhau
def cum():
    import collections
    cha=list(range(len(VT)))
    def r(a):
        while cha[a]!=a: cha[a]=cha[cha[a]];a=cha[a]
        return a
    for (f,t),g in zip(F,TEN):
        if g=='body':
            for a in t[1:]: cha[r(a)]=r(t[0])
    n=collections.defaultdict(list)
    for i,((f,t),g) in enumerate(zip(F,TEN)):
        if g=='body': n[r(t[0])].append(i)
    o={}
    for l in n.values():
        ts=np.array([VT[a] for i in l for a in F[i][1]]); c=((ts.min(0)+ts.max(0))/2); k=dao(c) if len(l)<9000 else 'da'
        big=(ts.max(0)-ts.min(0)).max()>.6 and ts.min(0)[0]<.1
        for i in l: o[i]='da' if big else k
        print('cum',len(l),ts.min(0).round(3),ts.max(0).round(3),'da' if big else k)
    return o
CUM=cum()
def uvmoi(k,t):
    x,y=t[0],1-t[1]
    if k=='da': a=O['da']; return ((a[0]+a[2])/2,(a[1]+a[3])/2)
    a,b=NG[k],O[k]; return (b[0]+(x-a[0])/(a[2]-a[0])*(b[2]-b[0]),b[1]+(y-a[1])/(a[3]-a[1])*(b[3]-b[1]))
# ----- Vùng da để giấu dưới áo -----
VG=['dau','co','baptay','cangtay','bantay','than','duitren','duiduoi','cang','banchan','mat','rang','mi']
nuV=dang('female',.5); XN=xuong(nuV)
def vung(f):
    w=WG[f].mean(0); g=lambda *a:sum(w[XG.index(x+s)] if x+s in XG else 0 for x in a for s in('T','P')); c=nuV[f].mean(0)
    if w[XG.index('dau')]+w[XG.index('matT')]+w[XG.index('matP')]>.55: return 'dau'
    if g('tay','cai1','cai2','tro1','tro2','ngon1','ngon2')>.5: return 'bantay'
    if g('khuyu')>.5: return 'cangtay'
    if g('bap')>.55: return 'baptay'
    if g('chan')>.5: return 'banchan'
    if g('goi')>.5: return 'cang'
    if g('dui')>.5:
        a=XN['upperleg01.L'][0][1];b=XN['lowerleg01.L'][0][1]; return 'duitren' if (c[1]-b)/(a-b)>.42 else 'duiduoi'
    return 'co' if w[XG.index('co')]>.35 else 'than'
# ----- Làm mượt nhãn vùng: ô lẻ loi theo nhãn của đa số hàng xóm -----
import collections
NHAN={i:vung(f) for i,((f,t),g) in enumerate(zip(F,TEN)) if g=='body'}
CANH=collections.defaultdict(list)
for i in NHAN:
    f=F[i][0]
    for a,b in zip(f,f[1:]+f[:1]): CANH[(min(a,b),max(a,b))].append(i)
KE=collections.defaultdict(list)
for l in CANH.values():
    for a in l:
        for b in l:
            if a!=b: KE[a].append(b)
for _ in range(6):
    m={}
    for i,k in NHAN.items():
        c=collections.Counter(NHAN[j] for j in KE[i]); t,n=c.most_common(1)[0] if c else (k,0); m[i]=t if t!=k and n>=max(2,len(KE[i])-1) else k
    NHAN=m
# bỏ các đảo nhỏ bị vùng khác vây quanh
xet=set()
for i in list(NHAN):
    if i in xet: continue
    ds=[i];xet.add(i);bien_=collections.Counter()
    for a in ds:
        for b in KE[a]:
            if NHAN[b]==NHAN[i]:
                if b not in xet: xet.add(b);ds.append(b)
            else: bien_[NHAN[b]]+=1
    if len(ds)<60 and bien_:
        for a in ds: NHAN[a]=bien_.most_common(1)[0][0]
        print('dao',len(ds),NHAN[i])
# ----- Gộp đỉnh -----
dinh={};DN=[];TG=[];TV=[]   # DN: (loai,chi so,u,v)
def them(loai,i,u,v):
    k=(loai,i,round(u,5),round(v,5))
    if k not in dinh: dinh[k]=len(DN);DN.append(k)
    return dinh[k]
def quat(a,vg):
    for j in range(1,len(a)-1): TG.append((a[0],a[j],a[j+1]));TV.append(VG.index(vg))
for i,((f,t),g) in enumerate(zip(F,TEN)):
    if g=='body': k=CUM[i]; quat([them('b',a,*uvmoi(k,VT[b])) for a,b in zip(f,t)],NHAN[i])
    elif g in('helper-upper-teeth','helper-lower-teeth','helper-tongue'): a=O['rang' if 'teeth' in g else 'luoi']; quat([them('b',x,(a[0]+a[2])/2,(a[1]+a[3])/2) for x in f],'rang')
for f,t in MAT['f']: a=O['mat']; quat([them('m',x,a[0]+MAT['vt'][y][0]*(a[2]-a[0]),a[3]-MAT['vt'][y][1]*(a[3]-a[1])) for x,y in zip(f,t)],'mat')
MI0=len(TG)
for f,t in MI['f']: quat([them('l',x,MI['vt'][y][0],1-MI['vt'][y][1]) for x,y in zip(f,t)],'mi')
AOD={};AON=[];AOT=[];AOM=[]
AOW=wg_mac(AO); aov=mac(AO,nuV)
for f,t in AO['f']:
    a=[]
    for x,y in zip(f,t):
        k=(x,y)
        if k not in AOD: AOD[k]=len(AON);AON.append(k)
        a.append(AOD[k])
    for j in range(1,len(a)-1): AOT.append((a[0],a[j],a[j+1]))
print('da: dinh',len(DN),'tam giac',len(TG),' ao: dinh',len(AON),'tam giac',len(AOT))
MATW=wg_mac(MAT);MIW=wg_mac(MI)
RNG=sorted({x for (f,t),g in zip(F,TEN) if g in('helper-upper-teeth','helper-lower-teeth','helper-tongue') for x in f})
def lay(v):
    v=v.copy();v[RNG,2]-=.07;m=mac(MAT,v);l=mac(MI,v); return np.array([v[i] if k=='b' else m[i] if k=='m' else l[i] for k,i,_,_ in DN])
W1=np.array([WG[i] if k=='b' else MATW[i] if k=='m' else MIW[i] for k,i,_,_ in DN])
def bon(w):
    i=np.argsort(-w,1)[:,:4];x=np.take_along_axis(w,i,1);x/=x.sum(1,keepdims=True);return i.astype(np.uint8),x.astype(np.float32)
def nap(ten,a): np.save(f'{RA}/{ten}.npy',a)
a,b=bon(W1);nap('da_xi',a);nap('da_xw',b);nap('da_uv',np.array([(u,v) for _,_,u,v in DN],np.float32));nap('da_tg',np.array(TG,np.uint32));nap('da_vg',np.array(TV,np.uint8))
a,b=bon(np.array([AOW[x] for x,_ in AON]));nap('ao_xi',a);nap('ao_xw',b);nap('ao_uv',np.array([(AO['vt'][y][0],1-AO['vt'][y][1]) for _,y in AON],np.float32));nap('ao_tg',np.array(AOT,np.uint32))
KH=dict(hong='pelvis',dau='head',co='neck')
tt=dict(xuong=XG,vung=VG,net=list(NET),dang={})
def kich(v):
    X=xuong(v);h=lambda k:X[k][0].tolist();e=lambda k:X[k][1].tolist();o={}
    o['hong']=h('spine05');o['lung']=h('spine04');o['bung']=h('spine02');o['nguc']=h('spine01');o['co']=h('neck01');o['dau']=h('head');o['dinh']=[0,float(v[:NB,1].max()),0]
    for s,q in(('T','.L'),('P','.R')):
        o['mat'+s]=h('eye'+q);o['don'+s]=h('clavicle'+q);o['bap'+s]=h('upperarm01'+q);o['khuyu'+s]=h('lowerarm01'+q);o['tay'+s]=h('wrist'+q)
        o['cai1'+s]=h('finger1-1'+q);o['cai2'+s]=h('finger1-2'+q);o['cai3'+s]=e('finger1-3'+q);o['tro1'+s]=h('finger2-1'+q);o['tro2'+s]=h('finger2-2'+q);o['tro3'+s]=e('finger2-3'+q);o['ngon1'+s]=h('finger4-1'+q);o['ngon2'+s]=h('finger4-2'+q);o['ngon3'+s]=e('finger4-3'+q);o['giua'+s]=h('finger3-1'+q);o['ut'+s]=h('finger5-1'+q)
        o['dui'+s]=h('upperleg01'+q);o['goi'+s]=h('lowerleg01'+q);o['chan'+s]=h('foot'+q);o['mui'+s]=e('toe1-2'+q) if 'toe1-2'+q in X else e('foot'+q)
    o['day']=[0,float(v[:NB,1].min()),0]; return o
for ten,(gt,tuoi,them_) in DANG.items():
    v=dang(gt,tuoi,**them_); nap(f'{ten}_da',lay(v).astype(np.float32)); av=mac(AO,v); nap(f'{ten}_ao',av[[x for x,_ in AON]].astype(np.float32)); nap(f'{ten}_goc',v.astype(np.float32))
    ms=[]
    for k,ds in NET.items(): ms.append(lay(bien(v,ds))-lay(v))
    nap(f'{ten}_net',np.array(ms,np.float32)); tt['dang'][ten]=dict(khop=kich(v)); print(ten,round((v[:NB,1].max()-v[:NB,1].min())*10),'cm','net',[round(float(np.abs(m).max()),2) for m in ms])
json.dump(tt,open(RA+'/chung.json','w'))
