"""Tờ nếp vải màu xám: bóng của áo, quần để app nhuộm màu."""
from goc import *
from PIL import Image,ImageFilter
H=os.path.dirname(os.path.abspath(__file__)); N=1024; p=K+'/clothes/male_casualsuit02/male_casualsuit02_'
f=lambda s,m:np.asarray(Image.open(p+s+'.png').convert(m).resize((N,N),Image.LANCZOS),float)/255
ao=f('ao','L');n=f('normal','RGB')*2-1;d=f('diffuse','L'); mo=lambda a,r:np.asarray(Image.fromarray(np.uint8(np.clip(a,0,1)*255)).filter(ImageFilter.GaussianBlur(r)),float)/255
nep=np.clip(.5+(n[:,:,0]*.55-n[:,:,1]*.75)*.55,0,1); hp=np.clip(.5+(d-mo(d,14))*1.6,0,1)
yy=np.arange(N)[:,None]/N; xx=np.arange(N)[None,:]/N; quan=(yy>.408)&(xx<.79)
# nếp nhăn thêm cho thân áo và tay áo: sóng chéo mảnh, loãng dần
rng=np.random.default_rng(3); s=np.zeros((N,N))
for k in range(46):
    x,y=rng.uniform(0,1,2);a=rng.uniform(-.5,.5)+(1.2 if rng.random()<.5 else -1.2);l=rng.uniform(.05,.14);w=rng.uniform(.006,.013); u=(xx-x)*np.cos(a)+(yy-y)*np.sin(a);v=-(xx-x)*np.sin(a)+(yy-y)*np.cos(a)+.8*u*u; s+=np.exp(-(u/l)**2)*(-v/w)*np.exp(-(v/w)**2)*rng.uniform(.4,1)
o=np.where(quan,(.35+.65*np.clip(ao*1.15,0,1))*(.62+.76*(nep-.5)+.3),(.45+.55*ao)*(.93+.16*s))
o=np.where(quan&(yy<.52),np.maximum(o,.62+.76*(nep-.5)),o); o=np.clip(o,0,1); Image.fromarray(np.uint8(o*255)).resize((512,512),Image.LANCZOS).save(H+'/ra/vai.webp',quality=72,method=6)
import shutil; shutil.copy(H+'/ra/vai.webp',H+'/../../public/nguoi/vai.webp'); print(os.path.getsize(H+'/ra/vai.webp')//1024,'KB')
