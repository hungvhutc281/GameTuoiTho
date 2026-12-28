"""Tóc: khoác các bộ tóc MakeHuman (CC0) lên từng dáng, đổi về màu xám để app nhuộm."""
from goc import *
from PIL import Image,ImageFilter
import sys,collections
H=os.path.dirname(os.path.abspath(__file__)); RA=H+'/ra'
BO={'ngan':('short04',['betrai','nam']),'day':('short02',['betrai','nam','ong']),'bob':('bob02',['begai','nu']),'duoi':('ponytail01',['begai','nu','ba']),'bim':('braid01',['begai','nu']),'xoa':('long01',['nu','begai'])}
for ten,(m,ds) in [x for x in BO.items() if len(sys.argv)<2 or x[0]==sys.argv[1]]:
    f=f'{K}/hair/{m}/{m}.mhclo';o=doc_mhclo(f);v,t,fs,_=doc_obj(os.path.join(os.path.dirname(f),o['obj']))
    cha=list(range(len(v)))
    def r(a):
        while cha[a]!=a: cha[a]=cha[cha[a]];a=cha[a]
        return a
    for q,_ in fs:
        for a in q[1:]: cha[r(a)]=r(q[0])
    D={};N_=[];TG=[];CU=[]
    cum=collections.Counter(r(q[0]) for q,_ in fs); thu={c:i for i,(c,_) in enumerate(cum.most_common())}
    for q,u in fs:
        a=[]
        for x,y in zip(q,u):
            if (x,y) not in D: D[(x,y)]=len(N_);N_.append((x,y))
            a.append(D[(x,y)])
        for j in range(1,len(a)-1): TG.append((a[0],a[j],a[j+1]));CU.append(thu[r(q[0])])
    np.save(f'{RA}/toc-{ten}_tg.npy',np.array(TG,np.uint32));np.save(f'{RA}/toc-{ten}_uv.npy',np.array([(t[y][0],1-t[y][1]) for _,y in N_],np.float32))
    KP=json.load(open(RA+'/chung.json'))['dang']
    for d in ds:
        g=np.load(f'{RA}/{d}_goc.npy'); q=mac(o,g)
        if ten=='bob': # mái ngang trên lông mày, không che mắt
            k=KP[d]['khop'];my=k['matT'][1]+.2;ex=k['matT'][0]; mk=np.clip((q[:,2]-(k['matT'][2]-.5))/.25,0,1)*np.clip((ex*2.35-np.abs(q[:,0]))/.14,0,1)*(q[:,1]<my)
            q[:,1]+=mk*(my-.03*np.sin(q[:,0]*23)-q[:,1])*.95; q[:,2]+=mk*.02
        np.save(f'{RA}/toc-{ten}_{d}.npy',q[[x for x,_ in N_]].astype(np.float32))
    np.save(f'{RA}/toc-{ten}_cu.npy',np.array(CU,np.uint16))
    im=Image.open(f'{K}/hair/{m}/{m}_diffuse.png').convert('RGBA'); a=np.asarray(im.resize((1024,1024),Image.LANCZOS),float)/255; l=(a[:,:,:3]*[.3,.59,.11]).sum(2); al=a[:,:,3]
    m_=al>.6; lo,hi=np.percentile(l[m_],[4,99]); g=np.clip((l-lo)/(hi-lo+1e-6),0,1); mu=g[m_].mean(); g=np.clip(g**(np.log(.5)/np.log(max(.05,mu))),0,1)
    G_=Image.fromarray(np.uint8(np.where(m_,g,.45)*255)); B=np.asarray(G_.filter(ImageFilter.GaussianBlur(6)),float)/255; g=np.where(m_,g,B)
    o_=np.dstack([g,g,g,al]); Image.fromarray(np.uint8(o_*255)).resize((384,384),Image.LANCZOS).save(f'{RA}/toc-{ten}.webp',quality=62,method=6,exact=True)
    print(ten,m,'dinh',len(N_),'tam giac',len(TG),'cum',len(cum),[c for _,c in cum.most_common(8)],os.path.getsize(f'{RA}/toc-{ten}.webp')//1024,'KB',flush=True)
