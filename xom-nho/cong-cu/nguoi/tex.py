"""Vẽ tờ da mỗi dáng (mặt, tay, chân; không có phần thân) và tờ tóc."""
import sys
sys.argv.append('im')
from goc import *
from PIL import Image,ImageFilter,ImageDraw
import json
H=os.path.dirname(os.path.abspath(__file__)); RA=H+'/ra'
src=open(H+'/dung.py',encoding='utf8').read(); ns={}
i0=src.index('O=dict('); i1=src.index('# mảng của từng mặt'); exec(src[i0:i1],globals())
N=1024
uv=np.load(RA+'/da_uv.npy');tg=np.load(RA+'/da_tg.npy');vg=np.load(RA+'/da_vg.npy');tt=json.load(open(RA+'/chung.json'))
def raster(P,C,n=N,nen=None):
    """P: tam giác (m,3,2) theo điểm ảnh; C: (m,3,k). Trả về ảnh k kênh và mặt nạ."""
    k=C.shape[2];o=np.zeros((n,n,k)) if nen is None else nen;m=np.zeros((n,n),bool)
    for p,c in zip(P,C):
        x0,y0=np.floor(p.min(0)-1).astype(int);x1,y1=np.ceil(p.max(0)+1).astype(int);x0=max(x0,0);y0=max(y0,0);x1=min(x1,n-1);y1=min(y1,n-1)
        if x1<x0 or y1<y0: continue
        X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5); a,b,d=p; z=(b[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(b[1]-a[1])
        if abs(z)<1e-9: continue
        w1=((X-a[0])*(d[1]-a[1])-(d[0]-a[0])*(Y-a[1]))/z;w2=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/z;w0=1-w1-w2; e=-.08; s=(w0>=e)&(w1>=e)&(w2>=e)
        o[y0:y1+1,x0:x1+1][s]=(w0[s,None]*c[0]+w1[s,None]*c[1]+w2[s,None]*c[2]); m[y0:y1+1,x0:x1+1]|=s
    return o,m
DN=len(uv); nuv=np.load(RA+'/nu_da.npy'); gocnu=np.load(RA+'/nu_goc.npy')
# đường nối giữa mảng mặt, tay, chân với mảng da trơn: tính khoảng cách để hoà màu
da=O['da'];tron=(np.abs(uv[:,0]-(da[0]+da[2])/2)<1e-4)&(np.abs(uv[:,1]-(da[1]+da[3])/2)<1e-4); la_da=np.isin(np.arange(DN),tg[vg<10].ravel())
from scipy.spatial import cKDTree
T=cKDTree(nuv[tron&la_da]); dd,_=T.query(nuv); HOA=np.clip((dd-.02)/.42,0,1); HOA=HOA*HOA*(3-2*HOA)
o_lo=lambda k:(uv[:,0]>=O[k][0]-1e-6)&(uv[:,0]<=O[k][2]+1e-6)&(uv[:,1]>=O[k][1]-1e-6)&(uv[:,1]<=O[k][3]+1e-6)
for k in('mieng','lo'): HOA[o_lo(k)]=1
tdau=tg[[bool(a) for a in (~tron[tg]).all(1)&(vg<10)]]
mask,mm=raster(uv[tdau]*N,HOA[tdau][:,:,None])
def toc_o(f):
    o=doc_mhclo(f);v,t,fs,_=doc_obj(os.path.join(os.path.dirname(f),o['obj']));o['vt']=t;o['f']=fs;return o
S4=toc_o(K+'/hair/short04/short04.mhclo');S2=toc_o(K+'/hair/short02/short02.mhclo')
def dadau(ten):
    g=np.load(f'{RA}/{ten}_goc.npy');p=np.load(f'{RA}/{ten}_da.npy'); T=cKDTree(mac(S2,g)); d,_=T.query(p); y=np.clip((.30-d)/.17,0,1); y[tron]=0
    k=tt['dang'][ten]['khop']; trc=(p[:,2]>k['matT'][2]-.25)&(p[:,1]<k['matT'][1]+.62); y[trc]=0; y[p[:,1]<k['dau'][1]-.1]=0
    y[(p[:,1]<k['matT'][1]-.12)&(p[:,2]>k['dau'][2]-.25)]=0
    q=NG['dau'];r=O['dau']
    for ey in(.375,.658):
        cx=r[0]+(.846-q[0])/(q[2]-q[0])*(r[2]-r[0]);cy=r[1]+(ey-q[1])/(q[3]-q[1])*(r[3]-r[1]); e=np.hypot((uv[:,0]-cx)*1.0,(uv[:,1]-cy)*.85); y*=np.clip((e-.04)/.025,0,1)
    return raster(uv[tdau]*N,y[tdau][:,:,None])[0][:,:,0]
def may(ten,kieu,mau,dam):
    o=toc_o(f'{K}/eyebrows/{kieu}/{kieu}.mhclo'); a=np.asarray(Image.open(glob.glob(f'{K}/eyebrows/{kieu}/*.png')[0]).convert('RGBA'),float)/255
    # toạ độ UV của ba đỉnh mặt mà lông mày bám vào
    b2=json.load(open(RA+'/b2uv.json')); b2={int(k):v for k,v in b2.items()}
    P=[];C=[]
    q=[]
    for (i,w,_) in o['verts']:
        us=[b2.get(x) for x in i]; ok=[u for u in us if u]; q.append(np.sum([np.array(u)*ww for u,ww in zip(us,w) if u],0)/max(1e-6,sum(ww for u,ww in zip(us,w) if u)) if ok else None)
    for f,t in o['f']:
        for j in range(1,len(f)-1):
            id_=[0,j,j+1]; pp=[q[f[x]] for x in id_]
            if any(x is None for x in pp): continue
            P.append(np.array(pp)*N);C.append([[o['vt'][t[x]][0],1-o['vt'][t[x]][1]] for x in id_])
    r,m=raster(np.array(P),np.array(C)); h,w=a.shape[:2]; x=np.clip(r[:,:,0]*w,0,w-1).astype(int);y=np.clip(r[:,:,1]*h,0,h-1).astype(int)
    al=np.asarray(Image.fromarray(np.uint8(a[:,:,3]*255)).filter(ImageFilter.GaussianBlur(w/420)),float)/255
    return np.where(m,al[y,x],0)*dam
CH={'betrai':('young_asian_female','eyebrow001','#2a1c15',.8,0),'begai':('young_asian_female','eyebrow010','#2a1c15',.7,0),'nam':('young_asian_male','eyebrow009','#1c1410',.95,1),'nu':('young_asian_female','eyebrow006','#241812',.95,1),'ong':('old_asian_male','eyebrow009','#cfc8bd',.8,2),'ba':('old_asian_female','eyebrow010','#8d857b',.7,2)}
hexa=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],float)/255
eye=Image.open(G+'/eyes/materials/brown_eye.png').convert('RGB'); print('mat',eye.size)
# bảng tra đỉnh gốc -> UV mới của mảng mặt
import re
if not os.path.exists(RA+'/b2uv.json'):
    o={}
    for (f,t),g in zip(F,TEN):
        if g!='body': continue
        for a,b in zip(f,t):
            x,y=VT[b][0],1-VT[b][1]
            if NG['dau'][0]<=x<=NG['dau'][2] and NG['dau'][1]<=y<=NG['dau'][3]: q,r=NG['dau'],O['dau']; o[a]=(r[0]+(x-q[0])/(q[2]-q[0])*(r[2]-r[0]),r[1]+(y-q[1])/(q[3]-q[1])*(r[3]-r[1]))
    json.dump(o,open(RA+'/b2uv.json','w'))
def lam(ten):
    da_,kieu,mau,dam,ho=CH[ten]; s=Image.open(glob.glob(f'{K}/skins/{da_}/*.png')[0]).convert('RGB'); S=s.size[0]; im=np.zeros((N,N,3))
    a=np.asarray(s,float)/255; phang=np.median(a[int(.12*S):int(.2*S),int(.04*S):int(.15*S)].reshape(-1,3),0); im[:]=phang
    for k in NG:
        r,q=NG[k],O[k]; w,h=round((q[2]-q[0])*N),round((q[3]-q[1])*N); m=np.asarray(s.crop([round(x*S) for x in r]).resize((w,h),Image.LANCZOS),float)/255; x,y=round(q[0]*N),round(q[1]*N); im[y:y+h,x:x+w]=m
    if ten=='ong': NGA=np.array([.98,1.09,1.13]); xam=im.mean(2,keepdims=True); im=np.clip((im*.8+xam*.2)*NGA,0,1); phang=np.clip((phang*.8+phang.mean()*.2)*NGA,0,1)
    M=mask*1.0; mr=np.asarray(Image.fromarray(np.uint8(mm*255)).filter(ImageFilter.MaxFilter(9)))>0; M[mr&~mm]=1; M[~mr]=0; lx=np.zeros((N,N),bool); q=O['da']; lx[int(q[1]*N):int(q[3]*N),int(q[0]*N):int(q[2]*N)]=1
    im=im*M+phang*(1-M); im[lx]=phang
    if ho==0: # trẻ con: da mịn, má hồng
        b=np.asarray(Image.fromarray(np.uint8(im*255)).filter(ImageFilter.GaussianBlur(2.2)),float)/255; im=im*.45+b*.55; im=im*.93+.07
    sc=dadau(ten); 
    if ten not in('ong',): im=im*(1-.86*sc[:,:,None])+hexa('#1b1411' if ho<2 else '#a59d93')*.86*sc[:,:,None]
    m=may(ten,kieu,mau,dam)[:,:,None]; im=im*(1-m)+hexa(mau)*m
    q=O['mat'];w,h=round((q[2]-q[0])*N),round((q[3]-q[1])*N);e=np.asarray(eye.resize((w,h),Image.LANCZOS),float)/255; e=e*np.array([.86,.9,.95]); im[round(q[1]*N):round(q[1]*N)+h,round(q[0]*N):round(q[0]*N)+w]=e  # cham sang
    q=O['rang'];im[int(q[1]*N):int(q[3]*N),int(q[0]*N):int(q[2]*N)]=hexa('#f1e9da' if ho<2 else '#e2d3b4')
    q=O['luoi'];im[int(q[1]*N):int(q[3]*N),int(q[0]*N):int(q[2]*N)]=hexa('#c4645c')
    r=Image.fromarray(np.uint8(np.clip(im,0,1)*255)); r.save(f'{RA}/da-{ten}.png'); r.resize((640,640) if ten in('ong','ba') else (768,768),Image.LANCZOS).save(f'{RA}/da-{ten}.webp',quality=74 if ten in('ong','ba') else 80,method=6); print(ten,os.path.getsize(f'{RA}/da-{ten}.webp')//1024,'KB',(phang*255).round())
for t in [x for x in sys.argv[1:] if x!='im'] or CH: lam(t)
