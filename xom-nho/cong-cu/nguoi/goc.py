"""Đọc lưới gốc, dáng, khung xương của MakeHuman (CC0)."""
import numpy as np, json, os, glob
TAI=os.environ.get('NGUOI_TAI') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'tai') # nơi để bộ mẫu tải về, xem tai.mjs
G=os.path.join(TAI,'goc'); K=os.path.join(TAI,'kho')
def doc_obj(f):
    v=[];t=[];fs=[];g='';ten=[]
    for l in open(f,encoding='utf8',errors='ignore'):
        p=l.split()
        if not p: continue
        if p[0]=='v': v.append([float(x) for x in p[1:4]])
        elif p[0]=='vt': t.append([float(x) for x in p[1:3]])
        elif p[0]=='g': g=p[1] if len(p)>1 else ''
        elif p[0]=='f':
            q=[x.split('/') for x in p[1:]]; fs.append(([int(x[0])-1 for x in q],[int(x[1])-1 if len(x)>1 and x[1] else 0 for x in q])); ten.append(g)
    return np.array(v,float),np.array(t,float),fs,ten
def doc_target(f,n=19158):
    d=np.zeros((n,3))
    for l in open(f):
        if l.startswith('#') or not l.strip(): continue
        p=l.split(); d[int(p[0])]=[float(x) for x in p[1:4]]
    return d
V0,VT,F,TEN=doc_obj(G+'/3dobjs/base.obj')
RIG=json.load(open(G+'/rigs/default.mhskel')); W=json.load(open(G+'/rigs/default_weights.mhw'))['weights']
def dang(gt,tuoi,co=0,can=0,chung=1.0,cao=0.0,tile=0.0):
    """gt: male|female; tuoi theo thang 0..1 của MakeHuman; can: -1..1 gầy béo; cao: -1..1; tile: -1..1."""
    m=G+'/targets/macrodetails/'
    if tuoi<0.5: bb=max(0,1-tuoi*5.333); tre=max(0,(tuoi-0.1875)*3.2); ch=max(0,min(1,5.333*tuoi)-tre); gia=0
    else: gia=max(0,tuoi*2-1); tre=1-gia; bb=ch=0
    r=V0.copy()
    for a,w in (('baby',bb),('child',ch),('young',tre),('old',gia)):
        if w<=0: continue
        r+=w*doc_target(f'{m}asian-{gt}-{a}.target')
        for cc,wc in (('averageweight',1-abs(can)),('maxweight' if can>0 else 'minweight',abs(can))):
            if wc>0: r+=w*wc*doc_target(f'{m}universal-{gt}-{a}-averagemuscle-{cc}.target')
        if a!='baby':
            if cao: r+=w*abs(cao)*doc_target(f"{m}height/{gt}-{a}-averagemuscle-averageweight-{'max' if cao>0 else 'min'}height.target")
            if tile: r+=w*abs(tile)*doc_target(f"{m}proportions/{gt}-{a}-averagemuscle-averageweight-{'ideal' if tile>0 else 'uncommon'}proportions.target")
    return r
def khop(v): return {k:v[np.array(i)].mean(0) for k,i in RIG['joints'].items()}
def xuong(v):
    j=khop(v); return {k:(j[b['head']],j[b['tail']],b['parent']) for k,b in RIG['bones'].items()}
def doc_mhclo(f):
    o=dict(verts=[],xoa=set(),tex=None); che=''
    for l in open(f,encoding='utf8',errors='ignore'):
        p=l.split()
        if not p or l[0]=='#': continue
        if p[0] in('x_scale','y_scale','z_scale'): o[p[0]]=(int(p[1]),int(p[2]),float(p[3])); continue
        if p[0]=='verts': che='v'; continue
        if p[0]=='delete_verts': che='x'; continue
        if p[0]=='obj_file': o['obj']=p[1]; continue
        if che=='v' and (p[0].lstrip('-').isdigit()):
            if len(p)==1: o['verts'].append(([int(p[0])]*3,[1,0,0],[0,0,0]))
            else: o['verts'].append(([int(x) for x in p[:3]],[float(x) for x in p[3:6]],[float(x) for x in p[6:9]] if len(p)>=9 else [0,0,0]))
        elif che=='x':
            q=l.replace('-',' - ').split(); i=0
            while i<len(q):
                if not q[i].isdigit(): break
                if i+2<len(q) and q[i+1]=='-': o['xoa'].update(range(int(q[i]),int(q[i+2])+1)); i+=3
                else: o['xoa'].add(int(q[i])); i+=1
        elif not p[0][0].isdigit() and p[0]!='material': che=''
    return o
def mac(o,v):
    """Khoác một món (tóc, áo) lên dáng v."""
    i=np.array([x[0] for x in o['verts']]);w=np.array([x[1] for x in o['verts']]);d=np.array([x[2] for x in o['verts']]); s=np.ones(3)
    for k,a in enumerate(('x_scale','y_scale','z_scale')):
        if a in o: s[k]=abs(v[o[a][0],k]-v[o[a][1],k])/o[a][2]
    return (v[i]*w[:,:,None]).sum(1)+d*s
