"""Nét mặt: đọc các cử động cơ mặt (face-poseunits.bvh) rồi áp lên từng dáng."""
from goc import *
def doc_bvh(f):
    ten=[];cha=[];chong=[];kenh=[];L=open(f).read().split('\n');i=0
    while not L[i].startswith('MOTION'):
        p=L[i].split()
        if p and p[0] in('ROOT','JOINT'): ten.append(p[1]);cha.append(chong[-1] if chong else -1);chong.append(len(ten)-1)
        elif p and p[0]=='End': chong.append(-2)
        elif p and p[0]=='}': chong.pop()
        elif p and p[0]=='CHANNELS': kenh.append(p[2:])
        i+=1
    return ten,cha,kenh,[[float(x) for x in l.split()] for l in L[i+3:] if l.strip()]
BT,BC,BK,BF=doc_bvh(G+'/poseunits/face-poseunits.bvh'); DV=json.load(open(G+'/poseunits/face-poseunits.json'))['framemapping']
def rx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ry(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
Z2Y=np.array([[1,0,0],[0,0,1],[0,-1,0]],float)   # tep BVH: truc z huong len
def xoay(khung):
    r={};k=0
    for t,ch in zip(BT,BK):
        m=np.eye(3)
        for c in ch:
            x=khung[k];k+=1
            if c.endswith('rotation'): m=m@{'X':rx,'Y':ry,'Z':rz}[c[0]](np.radians(x))
        r[t]=Z2Y@m@Z2Y.T
    return r
XD=[xoay(f) for f in BF]
def vec(m):
    a=np.arccos(np.clip((np.trace(m)-1)/2,-1,1))
    if a<1e-7: return np.zeros(3)
    return a/(2*np.sin(a))*np.array([m[2,1]-m[1,2],m[0,2]-m[2,0],m[1,0]-m[0,1]])
def mu(v):
    a=np.linalg.norm(v)
    if a<1e-9: return np.eye(3)
    x,y,z=v/a;K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
NEN=XD[0]
def tron(ds):
    """Trộn nhiều cử động: {'JawDrop':.6,...} thành góc xoay từng xương."""
    r={}
    for t in BT:
        v=np.zeros(3)
        for k,w in ds.items(): v+=w*vec(XD[DV.index(k)][t]@NEN[t].T)
        r[t]=mu(v)
    return r
THU=[k for k in RIG['bones']];
def bien(v,ds):
    """Vị trí mọi đỉnh của dáng v khi làm nét mặt ds."""
    X=xuong(v);q=tron(ds);M={}
    def g(k):
        if k in M: return M[k]
        h,_,c=X[k]; R=q.get(k,np.eye(3)); 
        if c is None: M[k]=(R,h-R@h)
        else: RP,tp=g(c); RR=RP@R; hh=RP@h+tp; M[k]=(RR,hh-RR@h)
        return M[k]
    o=np.zeros_like(v);tw=np.zeros(len(v))
    for k,l in W.items():
        if not l: continue
        R,t=g(k); i=np.array([a for a,_ in l]);w=np.array([b for _,b in l]); o[i]+=(v[i]@R.T+t)*w[:,None]; tw[i]+=w
    z=tw<1e-6; o[z]=v[z]; o[~z]/=tw[~z][:,None]; return o
HAI=lambda a,w:{f'Left{a}':w,f'Right{a}':w}
def MIENG(a,w): return {f'MouthLeft{a}':w,f'MouthRight{a}':w}
NET={'nham':{**HAI('UpperLidClosed',1),**HAI('LowerLidUp',.25)},
 'cuoi':{**MIENG('PullUp',.75),**MIENG('PullSide',.35),**HAI('CheekUp',.6),'NasolabialDeepener':.4},
 'ha':{'JawDrop':.85,'lowerLipDown':.25,'UpperLipUp':.2},
 'tron':{'LipsKiss':.95,'JawDrop':.22},
 'be':{**MIENG('PullSide',.7),'JawDrop':.18,'UpperLipUp':.35,'lowerLipDown':.4},
 'maylen':{**HAI('OuterBrowUp',.9),**HAI('InnerBrowUp',.9),**HAI('UpperLidOpen',.35)},
 'maycau':{**HAI('BrowDown',1),'NoseWrinkler':.25,**HAI('LowerLidUp',.3)},
 'maybuon':{**HAI('InnerBrowUp',1.1),**HAI('UpperLidClosed',.12)},
 'buon':{**MIENG('PullDown',.9),'lowerLipUp':.35},
 'momat':{**HAI('UpperLidOpen',1.0)},
 'nheo':{**HAI('LowerLidUp',.9),**HAI('CheekUp',.6),**HAI('UpperLidClosed',.32)}}
