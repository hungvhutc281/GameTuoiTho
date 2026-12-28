# Bốn liên khúc dân ca cho phần "Mang đi khắp làng", mỗi cảnh một bài, ra public/am/su:
#   su-lang-que   Đồng quê: Lý cây bông, Bắc kim thang, Trống cơm
#   su-lang-den   Đêm rước đèn: Trống cơm, Lý ngựa ô, có trống múa lân
#   su-lang-trang Đêm trăng sao: Cò lả, Qua cầu gió bay, êm như lời ru
#   su-lang-dong  Cánh đồng: Đi cấy, Inh lả ơi
# Giai điệu truyền khẩu lấy ở dongdao.py, phần phối viết ở đây. Đổi tệp thì chép độ dài sang src/dao/nhac-lang.ts và tăng số bản ở đó.
# Chạy: python lang.py <thư mục ra> [que|den|trang|dong ...]. Cần bộ mẫu nhạc cụ ở ../tai/nhaccu hoặc biến NHACCU.
import os,random,sys
import mau
if os.environ.get('NHACCU'): mau.GOC=os.environ['NHACCU']
import soan
from dongdao import *
soan.RA=os.path.abspath(sys.argv[1]); os.makedirs(soan.RA,exist_ok=True)
def o_(ten,a=0,b=None): k,m=DAN_CA[ten]; return '|'.join(m.split('|')[a:b]),k
def khuc(ten,nhip,ds,lufs,bit='64k',sang=5.0,vang_=.24,noi=True):
    """Nối các bài: mỗi mục là (giai điệu, giọng, kiểu đệm, đàn hát, có láy hay không). Cuối mỗi bài đánh một câu trống nhỏ để sang bài sau."""
    n=[dem_o(m) for m,*_ in ds]; s=Bai(ten,nhip,sum(n),vang_=vang_,hat=sum(map(ord,ten))); r=random.Random(ten); tu=0
    for (m,k,kieu,dan_,lay),so in zip(ds,n):
        H=hoa_am(m,k); NEN[kieu](s,H,tu,so); q=dao(m,r) if lay else m
        for t in dan_.split('+'):
            t,v=(t.split('*')+['1'])[:2]; c=12 if t.endswith('^') else -12 if t.endswith('_') else 0; ca2(s,t.rstrip('^_'),q,tu,float(v),c)
        if noi: s.go('phach','6.6.6666',tu+so*4-2,.5,.32,.3); s.go('con','5.7.7899',tu+so*4-2,.5,.34,-.1); s.go('chum','6',tu,.0625,.26,.35)
        tu+=so*4
    return s,lufs,bit,sang
def que():
    s,*x=khuc('su-lang-que',104,[(*o_('cay-bong'),'que','sao+tranh*.7',False),(*o_('bac-kim-thang'),'dongdao','trung+saothang*.55',False),(*o_('trong-com',4,12),'hoi','saothang+tranh*.8+trumrung*.4',True)],-18.5); s.xong(*x)
def den():
    s,*x=khuc('su-lang-den',116,[(*o_('trong-com',4,12),'mua','saothang+trung*.7',False),(*o_('ngua-o',0,8),'mua','trumrung+tranh*.8',False),(*o_('trong-com',8,16),'mua','saothang+tranh*.7+chuongtay*.5',True)],-17.5,sang=5.5)
    s.go('vo','....6.......6...',64,8,.28,.2); s.xong(*x)
def trang():
    s,*x=khuc('su-lang-trang',74,[(*o_('co-la'),'ru','tieu*1.1+kalimba*.45',False),(*o_('gio-bay'),'ru','sao*.75+nhinhe*.55+tranh*.5',False)],-20,vang_=.34,noi=False)
    H=hoa_am(o_('gio-bay')[0],'Dm'); s.rai('tranh',H,'..2...4.',32,4,.22,.35,.5,12); s.go('chum','4',0,.0625,.2,.35); s.go('chum','4',32,.0625,.2,.35); s.xong(*x)
def dong():
    m,k=o_('di-cay'); s,*x=khuc('su-lang-dong',100,[(m,k,'que','saothang*.9+trung*.6',False),(*o_('inh-la'),'nui','sao^*.8+trung^*.6',False),(*o_('inh-la'),'nui','saothang+trung^*.7+tranh*.5',True)],-18.5); s.xong(*x)
if __name__=='__main__':
    for t in sys.argv[2:] or ['que','den','trang','dong']: globals()[t]()
