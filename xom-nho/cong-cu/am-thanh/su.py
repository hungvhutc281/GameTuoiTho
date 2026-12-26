# Nhạc riêng cho chuyện lịch sử: mười bản hào hùng, mỗi bản một thời. Giai điệu tự viết, không mượn bài có sẵn.
# Chạy: python su.py [tên bản...]  ra ở ../ra/su. Cần bộ mẫu nhạc cụ, xem tai.sh.
import sys,os,re,soan
from soan import *
soan.RA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','ra','su'); os.makedirs(soan.RA,exist_ok=True)
THANG={'D':'D F G A C','A':'A C D E G','G-':'G Bb C D F','Dt':'D E Fs A B','E':'E G A B D','G':'G A B D E','F':'F G A C D'}
def kt(m,p,th):
    """Soát giai điệu: đủ phách từng ô, đúng thang năm cung."""
    ok=set(THANG[th].split())
    for i,o in enumerate(m.split('|')):
        t=sum(float(w.split(':')[1]) for w in o.split()); assert abs(t-p)<1e-6,(i,o,t)
        for w in o.split():
            n=w.split(':')[0]; assert n=='-' or re.sub(r'\d','',n) in ok,(i,o,n)
    return m
def o(m,a,b): return '|'.join(m.split('|')[a:b])
def chay(s,H,tu=0,to=.36,mau=(0,0,7,0,12,0,7,0),buoc=.5,cao=0):
    """Dàn dây chạy đều phía dưới, đẩy nhạc đi tới."""
    for i,h in enumerate(H.split()):
        g=HOP(h,0)-12; g+=12 if g<36 else 0
        for j in range(int(s.p/buoc)):
            k=mau[j%len(mau)]; m=1.28 if j%4==0 else .82
            s.dat(dan('celngat').not_(g+k),tu+i*s.p+j*buoc,to*m,-.2); s.dat(dan('viongat').not_(g+24+k+cao),tu+i*s.p+j*buoc,to*.8*m,.25)
def tram(s,H,tu=0,to=.42,dai=.92):
    for i,h in enumerate(H.split()): g=HOP(h,0)-12; s.dat(dan('bas').not_(g if g<46 else g-12,s.p*dai*60/s.nhip,1,.2),tu+i*s.p,to)
def dong(s,m,tu,to=1.0,cao=0):
    """Cả dàn kèn đồng cùng cất giai điệu."""
    s.ca('trum',m,tu,.6*to,.15,cao,.94); s.ca('ken',m,tu,.52*to,-.22,cao,.96); s.ca('trom',m,tu,.4*to,.3,cao-12,.95)
def nhan(s,ds,th='D3+A3',ch='D4+A4',to=.6):
    """Kèn dập mạnh cùng trống cái."""
    for x in ds: s.ca('tromngat',f'{th}:.5',x,to,.2); s.ca('kenngat',f'{ch}:.5',x,to*.8,-.2); s.go('cai','9',x,.25/s.p*1.01,.55)
def mot(s,t,x,to,lech=0): s.go(t,'9',x,.25/s.p*1.01,to,lech)

def lac_hong():  # Hùng Vương, Thánh Gióng, An Dương Vương: trống đồng, cồng chiêng, tù và
    s=Bai('su-lac-hong',100,20,vang_=.34,hat=21)
    H='Dm3 Dm3 C3 Dm3 Dm3 F3 C3 Dm3 Gm3 Dm3 C3 Am3 Dm3 F3 Gm3 C3 Bb3 C3 Dm3 Dm3'
    M=kt('D4:3 A4:1|D5:3 -:1|C5:1.5 D5:.5 A4:2|D4:4|D4:1 F4:.5 G4:.5 A4:2|C5:1 A4:.5 G4:.5 F4:2|G4:1 A4:.5 C5:.5 G4:1 F4:1|D4:3 -:1|D5:1.5 C5:.5 D5:1 F5:1|A4:1.5 C5:.5 D5:2|C5:1 A4:.5 C5:.5 G4:1 C5:1|A4:3 A4:.5 C5:.5|D5:1.5 C5:.5 D5:1 F5:1|A5:1.5 G5:.5 F5:1 D5:1|G5:1 F5:.5 D5:.5 F5:1 D5:1|C5:2 A4:1 C5:1|D5:1.5 F5:.5 D5:1 C5:1|G4:1 A4:1 C5:2|D5:4|D4:2 A4:2',4,'D')
    s.ca('ken',o(M,0,4),0,.62,-.1,0,1,vao=.03); s.ca('trom',o(M,0,4),0,.4,.2,-12,1)
    s.ca('saothang',o(M,4,8),16,.36,-.15,12,.95); s.ca('tranh',o(M,4,8),16,.6,.3); s.ca('ken',o(M,4,8),16,.34,-.2,-12,.95)
    dong(s,o(M,8,19),32,1.0); s.ca('vio',o(M,8,19),32,.36,-.3,0,1.02,vao=.04); s.ca('ken',o(M,19,20),76,.5,-.1)
    s.nen('viola',H,0,4,.16,.2,.2,.4); s.nen('celnhe',H,0,4,.2,-.15,.2,.4,(0,2),-12); tram(s,H); chay(s,' '.join(H.split()[8:19]),32,.3)
    s.go('cai','9...6...7.6.....',0,4,.62); s.go('vanh','....7.......7.7.',0,8,.42,.3); s.go('cai','9..6..7.9..6..77',16,4,.55); s.go('cai','9..6..7.9.6.8.88',32,11,.66); s.go('conto','9...8...9...8.8.',32,11,.42,-.2); s.go('que','6345 6345 6345 6666',32,11,.34,-.3); s.go('cai','9...7...5...9.99',76,1,.6)
    for x in(0,8,16,32,48,64): mot(s,'cong',x,.55)
    for x in(4,12,24,40,56): mot(s,'chieng',x,.36,.3)
    for x in(28,44,60): s.go('dang','7',x,.0625,.34)
    for x in(32,48,64): mot(s,'xoato',x,.26)
    s.xong(-15.5,sang=6.5)
def me_linh():  # Hai Bà Trưng, Bà Triệu: trống trận Mê Linh, tranh vê, đàn dây réo rắt
    s=Bai('su-me-linh',132,24,vang_=.24,hat=22)
    H='Am3 Am3 G3 Am3 Am3 C3 G3 Am3 F3 G3 Am3 Am3 F3 G3 C3 Em3 Am3 C3 G3 Em3 F3 G3 Am3 Am3'
    M=kt('A4:1.5 C5:.5 D5:1 E5:1|G5:1.5 E5:.5 D5:1 C5:1|D5:1 E5:.5 D5:.5 C5:1 A4:1|A4:3 -:1|A4:1.5 C5:.5 D5:1 E5:1|G5:1 A5:1 G5:1 E5:1|D5:1 E5:.5 G5:.5 D5:1 C5:1|A4:3 E5:1|A5:2 G5:1 E5:1|D5:1.5 E5:.5 G5:2|E5:1 G5:.5 E5:.5 D5:1 C5:1|A4:2 C5:1 D5:1|A5:2 G5:1 E5:1|D5:1.5 E5:.5 G5:1 A5:1|C6:1.5 A5:.5 G5:1 E5:1|G5:3 E5:1|A5:1.5 G5:.5 E5:1 G5:1|C6:1 A5:.5 G5:.5 E5:2|D5:1 E5:.5 G5:.5 D5:1 E5:1|G5:2 E5:1 D5:1|C5:1 D5:1 E5:1 A5:1|G5:1 E5:.5 D5:.5 G5:2|A5:4|A4:1 A4:.5 A4:.5 A4:1 -:1',4,'A')
    s.ca('vio',o(M,0,8),0,.5,-.2,0,.98,vao=.03); s.ca('nhinhe',o(M,0,8),0,.42,.25,0,1,vao=.04); s.ca('ken',o(M,4,8),16,.4,-.1,-12,.95)
    s.ca('trum',o(M,8,16),32,.6,.12,-12,.93); s.ca('vio',o(M,8,16),32,.46,-.3,0,1,vao=.04); s.ca('ken',o(M,8,16),32,.44,-.2,-12,.96)
    dong(s,o(M,16,24),64,1.0,-12); s.ca('vio',o(M,16,24),64,.5,-.3,0,1,vao=.03); s.ca('saothang',o(M,16,23),64,.26,.3,0,.95)
    s.ca('tranh','|'.join(['A4:.25 A4:.25 C5:.25 A4:.25 D5:.25 C5:.25 A4:.25 G4:.25 A4:.5 C5:.5 D5:.5 E5:.5','E5:.25 E5:.25 D5:.25 E5:.25 G5:.25 E5:.25 D5:.25 C5:.25 D5:.5 C5:.5 A4:1'])+'|'+'|'.join(['A4:.25 A4:.25 C5:.25 A4:.25 D5:.25 C5:.25 A4:.25 G4:.25 A4:.5 C5:.5 D5:.5 E5:.5','G5:.25 E5:.25 D5:.25 C5:.25 D5:.25 C5:.25 A4:.25 G4:.25 A4:1 A4:1']),16,.5,.35)
    chay(s,H,0,.32,(0,0,12,0,7,0,12,7)); tram(s,H,0,.4); s.nen('trom',' '.join(H.split()[8:16]),32,4,.15,.3,.08,.3,(0,2))
    s.go('con','9.696.9.9.6966.6',0,8,.5,.2); s.go('cai','9.....9...9.....',0,8,.6); s.go('conto','9..9..9.9..9.999',32,16,.5,-.2); s.go('con','9696 9.96 9696 9999',64,8,.46,.2); s.go('cai','9..7..9.7.9.9.77',32,16,.62); s.go('que','6345 6345 6345 7777',32,16,.34,-.3)
    for x in(0,32,64,88): mot(s,'cong',x,.55); mot(s,'xoato',x,.28)
    for x in(28,60): s.go('dang','8',x,.0625,.36)
    s.xong(-15,sang=7)
def bach_dang():  # Ngô Quyền, Lê Hoàn, Trần Hưng Đạo: nhịp sóng 6/8, kèn trầm dâng theo con nước
    s=Bai('su-bach-dang',276,32,6,.3,23)
    H='Gm3 Gm3 F3 Gm3 Gm3 Bb3 F3 Gm3 Eb3 F3 Gm3 Dm3 Eb3 F3 Gm3 Gm3 Gm3 Bb3 F3 Dm3 Eb3 Bb3 F3 Gm3 Eb3 F3 Gm3 Bb3 Eb3 F3 Gm3 Gm3'
    M=kt('G4:3 Bb4:2 C5:1|D5:4 -:2|C5:2 Bb4:1 C5:2 F4:1|G4:5 -:1|G4:3 Bb4:2 C5:1|D5:3 F5:3|C5:2 D5:1 C5:2 Bb4:1|G4:5 D5:1|G5:4 F5:1 D5:1|C5:2 D5:1 F5:3|D5:2 C5:1 Bb4:2 G4:1|D5:5 D5:1|G5:4 F5:1 D5:1|C5:2 D5:1 F5:2 C5:1|D5:6|G4:3 D5:3|G5:3 D5:2 G5:1|Bb5:3 F5:3|C5:2 F5:1 C5:2 Bb4:1|D5:5 C5:1|Bb4:2 C5:1 D5:2 G5:1|F5:3 D5:3|C5:2 D5:1 C5:2 F5:1|G5:5 D5:1|G5:4 F5:1 G5:1|C5:2 D5:1 F5:3|G5:2 F5:1 D5:2 Bb4:1|D5:3 F5:3|G5:2 F5:1 G5:2 Bb5:1|C5:2 F5:1 C5:3|G5:6|G4:3 -:3',6,'G-')
    s.ca('ken',o(M,0,8),0,.6,-.15,0,1); s.ca('trom',o(M,4,8),24,.42,.25,-12,1); s.ca('cel',o(M,0,8),0,.34,.1,-12,1.02,vao=.05)
    s.ca('vio',o(M,8,16),48,.5,-.25,0,1.02,vao=.05); s.ca('ken',o(M,8,16),48,.52,-.1,-12,1); s.ca('trum',o(M,8,16),48,.36,.2,0,.96)
    dong(s,o(M,16,32),96,1.0); s.ca('vio',o(M,16,31),96,.44,-.3,0,1.02,vao=.04)
    for i,h in enumerate(H.split()): # sóng: rải lên rồi đổ xuống
        for j,k in enumerate((0,1,2,3,2,1)): s.dat(dan('celngat').not_(HOP(h,k)-12 if HOP(h,k)-12>=36 else HOP(h,k)),i*6+j,.44*(1.3 if j in(0,3) else .85),-.2); s.dat(dan('viobung' if i<16 else 'viongat').not_(HOP(h,k)+12),i*6+j,.3*(1.2 if j in(0,3) else .8),.25)
    tram(s,H,0,.44); s.nen('viola',H,0,6,.17,.2,.3,.5); s.nen('trom',' '.join(H.split()[16:]),96,6,.15,.3,.1,.3,(0,2))
    s.go('cai','9..6..',0,8,.55,buoc=1); s.go('cai','9.66.7',48,8,.6,buoc=1); s.go('cai','9.79.7 9.7999',96,16,.68,buoc=1); s.go('conto','9..8.8',48,24,.42,-.2,1); s.go('que','745745',96,16,.36,-.3,1); s.go('quan','9..5559..555',96,16,.24,.2,.5)
    for x in(0,48,96,144): s.go('cong','9',x,1/6*1.01,.55,buoc=1); s.go('xoato','8',x,1/6*1.01,.3,buoc=1)
    for x in(42,90,138): s.go('dang','8',x,1/6*1.01,.38,buoc=1)
    s.xong(-15.2,sang=6.5)
def nam_quoc():  # Bài thơ Như Nguyệt, chiếu dời đô, Bình Ngô đại cáo: chậm, trang nghiêm, dâng dần
    s=Bai('su-nam-quoc',76,15,vang_=.42,hat=24)
    H='D3 A3 Bm3 A3 G3 D3 Em3 A3 D3 Bm3 G3 A3 Bm3 A3 D3'
    M=kt('D4:2 A4:2|B4:1.5 A4:.5 E4:2|Fs4:1 A4:1 B4:2|A4:4|B4:1.5 D5:.5 B4:1 A4:1|Fs4:1 A4:1 D5:2|E5:1.5 D5:.5 B4:1 E5:1|A4:3 A4:1|D5:2 E5:1 Fs5:1|D5:1.5 B4:.5 Fs5:2|E5:1 D5:1 B4:1 D5:1|E5:3 E5:1|Fs5:1.5 E5:.5 D5:1 B4:1|A4:1 B4:.5 D5:.5 E5:2|D5:4',4,'Dt')
    s.ca('ken',o(M,0,8),0,.6,-.15,0,1.02,vao=.04); s.ca('trom',o(M,0,8),0,.4,.2,-12,1.02,vao=.03); s.ca('cel',o(M,4,8),16,.4,0,-12,1.03,vao=.06)
    dong(s,o(M,8,15),32,1.05); s.ca('vio',o(M,8,15),32,.5,-.3,0,1.04,vao=.06); s.ca('vio',o(M,8,15),32,.24,.3,12,1.04,vao=.08)
    s.nen('viola',H,0,4,.24,.2,.35,.7); s.nen('celnhe',H,0,4,.26,-.15,.35,.7,(0,2),-12); tram(s,H,0,.5,.98); s.nen('trom',' '.join(H.split()[8:]),32,4,.18,.3,.15,.4,(0,1,2)); s.rai('tranh',' '.join(H.split()[8:]),'0.2.3.2.',32,4,.42,.35,.5); s.rai('hac',H,'0123 4321',0,4,.34,-.4,.5)
    for i,h in enumerate(H.split()[8:]): g=HOP(h,0)-12; s.dat(dan('tuba').not_(g if g>=34 else g+12,3.4*60/76,1,.3),32+i*4,.42)
    s.go('cai','9.......6.......',0,8,.55); s.go('dinh1','8.......8...6.66',0,8,.4); s.go('cai','9...6...8...6.66',32,7,.66); s.go('dinh1','9...9...9.9.9999',32,7,.42)
    for x in(0,16,32,48): mot(s,'cong',x,.6)
    for x in(28,44,52): s.go('dang','9',x,.0625,.42)
    for x in(32,48,56): mot(s,'xoato',x,.34)
    s.xong(-15.5,sang=6)
def dong_a():  # Diên Hồng, Trần Quốc Toản: cả dàn dập như tiếng hô "Đánh!"
    s=Bai('su-dong-a',120,22,vang_=.24,hat=25)
    H='Em3 Em3 D3 Em3 Em3 G3 D3 Em3 C3 D3 Em3 Bm3 C3 D3 Em3 Em3 G3 D3 C3 D3 Em3 Em3'
    M=kt('E4:1 E4:.5 G4:.5 A4:1 B4:1|D5:1.5 B4:.5 A4:1 G4:1|A4:1 A4:.5 B4:.5 A4:1 D4:1|E4:2 -:2|E4:1 E4:.5 G4:.5 A4:1 B4:1|D5:1 E5:1 D5:1 B4:1|A4:1 B4:.5 A4:.5 G4:1 A4:1|E4:2 -:1 B4:1|E5:1.5 D5:.5 E5:1 G5:1|D5:1 A4:1 D5:1.5 E5:.5|G5:1.5 E5:.5 D5:1 B4:1|D5:3 B4:1|E5:1.5 D5:.5 E5:1 G5:1|A5:1 G5:.5 E5:.5 D5:1 A5:1|B5:3 G5:1|E5:2 -:2|G5:1 G5:.5 A5:.5 B5:1 G5:1|A5:1 A5:.5 G5:.5 D5:2|E5:1 E5:.5 G5:.5 E5:1 D5:1|A4:1 B4:1 D5:1 A5:1|E5:1 -:1 E5:1 -:1|E5:3 -:1',4,'E')
    s.ca('ken',o(M,0,8),0,.64,-.2,0,.9); s.ca('trom',o(M,0,8),0,.42,.25,-12,.9); s.ca('trum',o(M,4,8),16,.42,.1,0,.9)
    dong(s,o(M,8,16),32,.95); s.ca('vio',o(M,8,16),32,.44,-.3,0,1,vao=.04); dong(s,o(M,16,22),64,1.05); s.ca('vio',o(M,16,22),64,.4,-.3,0,1,vao=.03); s.ca('saothang',o(M,16,20),64,.26,.3,0,.9)
    chay(s,H,0,.34,(0,0,0,7,12,0,7,0)); tram(s,H,0,.42)
    for x in(12,28,60,80): nhan(s,(x+2,x+3) if x<80 else (80,82,84),'E3+B3','E4+B4',.62)
    s.go('quan','9.669.669.669666',0,22,.34,.12); s.go('cai','9...7...9...7.7.',0,8,.6); s.go('cai','9..7..9.7..79.77',32,12,.64); s.go('conto','9...9...9.9.9.99',32,14,.44,-.2)
    for x in(0,32,64,84): mot(s,'cong',x,.52); mot(s,'xoato',x,.3)
    for x in(28,60): s.go('dang','8',x,.0625,.36)
    s.xong(-15,sang=7)
def lam_son():  # Lê Lợi, Lý Nam Đế, Phùng Hưng, Đinh Bộ Lĩnh: từ tiếng sáo núi rừng thành đoàn quân
    s=Bai('su-lam-son',104,20,vang_=.3,hat=26)
    H='G3 Em3 C3 D3 G3 C3 D3 G3 Em3 C3 G3 D3 C3 G3 Em3 D3 C3 D3 G3 G3'
    M=kt('D5:1.5 E5:.5 D5:1 B4:1|G4:1 A4:.5 B4:.5 E4:2|G4:1 A4:1 B4:1 D5:1|A4:3 -:1|G4:1 G4:.5 A4:.5 B4:1 D5:1|E5:1.5 D5:.5 E5:1 G5:1|D5:1 B4:.5 A4:.5 D5:1 A4:1|G4:3 D5:1|G5:1.5 E5:.5 D5:1 B4:1|E5:1 D5:.5 E5:.5 G5:2|D5:1.5 E5:.5 D5:1 B4:1|A4:3 D5:1|E5:1.5 D5:.5 E5:1 G5:1|B5:1.5 A5:.5 G5:1 D5:1|E5:1 G5:.5 E5:.5 D5:1 B4:1|D5:2 A4:1 D5:1|E5:1 G5:1 A5:1 G5:1|A5:1.5 G5:.5 E5:1 D5:1|G5:3 D5:1|G4:3 -:1',4,'G')
    s.ca('sao',o(M,0,4),0,.5,-.1,0,1.02,vao=.05); s.rai('tranh',o('G3|Em3|C3|D3',0,4).replace('|',' '),'0.2.3.4.',0,4,.44,.3,.5)
    s.ca('ken',o(M,4,8),16,.6,-.2,0,.96); s.ca('saothang',o(M,4,8),16,.26,.2,12,.92); s.ca('trom',o(M,4,8),16,.36,.25,-12,.95)
    dong(s,o(M,8,19),32,1.0); s.ca('vio',o(M,8,19),32,.44,-.3,0,1.02,vao=.04); s.ca('ken',o(M,19,20),76,.5,-.2)
    h=H.split(); s.nen('viola',H,0,4,.16,.2,.2,.45); chay(s,' '.join(h[4:19]),16,.3,(0,0,7,0,12,0,7,12)); tram(s,' '.join(h[4:]),16,.42)
    s.go('cainhe','6.......5.......',0,4,.4); s.go('quan','9.3.6.346.3.6666',16,16,.34,.1); s.go('cai','9...6...8...6.6.',16,4,.56); s.go('cai','9..6..8.9..6.888',32,11,.66); s.go('conto','9...8...9...8.8.',32,11,.4,-.2)
    for x in(16,32,48,64): mot(s,'cong',x,.5)
    for x in(12,28,44,60): s.go('dang','7',x,.0625,.34)
    for x in(32,48,64): mot(s,'xoato',x,.28)
    s.xong(-15.4,sang=6.5)
def tay_son():  # Quang Trung thần tốc: trống trận dồn, kèn ngắn, nhạc phi như ngựa
    s=Bai('su-tay-son',156,28,vang_=.2,hat=27)
    H='Dm3 Dm3 Dm3 Dm3 Dm3 F3 C3 Dm3 Dm3 F3 C3 Am3 Gm3 Dm3 C3 Dm3 Bb3 F3 C3 Dm3 Bb3 F3 C3 Dm3 Gm3 C3 Dm3 Dm3'
    M=kt('-:4|-:4|-:4|-:3 A4:1|D5:1 D5:.5 C5:.5 D5:1 F5:1|A5:1.5 G5:.5 F5:1 D5:1|C5:1 D5:.5 C5:.5 A4:1 C5:1|D5:3 A4:1|D5:1 D5:.5 C5:.5 D5:1 F5:1|A5:1.5 C6:.5 A5:1 G5:1|G5:1 F5:.5 D5:.5 C5:1 G5:1|A5:3 -:1|G5:1 G5:.5 A5:.5 G5:1 F5:1|D5:1 F5:.5 D5:.5 A4:2|C5:1 D5:.5 F5:.5 G5:1 C5:1|D5:3 A4:1|D5:2 F5:1 D5:1|C5:1.5 D5:.5 F5:2|G5:1.5 F5:.5 G5:1 C6:1|A5:3 F5:1|D5:1 F5:1 G5:1 F5:1|A5:2 C6:1 A5:1|G5:1 F5:.5 G5:.5 C5:1 G5:1|A5:2 F5:1 D5:1|G5:1 A5:.5 G5:.5 F5:1 D5:1|C5:1 D5:1 F5:1 G5:1|D5:1 -:1 D5:1 -:1|D5:2 -:2',4,'D')
    s.ca('trum',o(M,3,8),12,.56,.12,-12,.86); s.ca('ken',o(M,3,8),12,.54,-.2,-12,.88); dong(s,o(M,8,28),32,1.0,-12); s.ca('vio',o(M,8,28),32,.46,-.3,0,.98,vao=.02); s.ca('saothang',o(M,16,26),64,.28,.3,0,.9)
    h=H.split(); chay(s,' '.join(h[2:]),8,.34,(0,0,12,0,0,12,0,7)); tram(s,' '.join(h[2:]),8,.42); s.nen('trom',' '.join(h[16:26]),64,4,.15,.3,.08,.3,(0,2)); s.nen('viola',' '.join(h[8:]),32,4,.12,.2,.1,.3)
    s.go('cai','9...9...9.9.9...',0,1,.75); s.go('cai','9.9.9.9.99999999',4,1,.7); s.go('cai','9..9..9.9..9..99',8,26,.62); s.go('con','9669 6696 6966 9999',0,28,.44,.22); s.go('conto','9...9.9.9...9.99',8,26,.46,-.22); s.go('vanh','..8...8...8.8.8.',0,8,.36,.3); s.go('que','6345 6345 6666 7777',32,20,.34,-.3)
    nhan(s,(104,106),'D3+A3','D4+A4',.6)
    for x in(0,16,32,64,96): mot(s,'cong',x,.5); mot(s,'xoato',x,.3)
    for x in(12,28,60,92): s.go('dang','8',x,.0625,.36)
    s.xong(-14.8,sang=7)
def can_vuong():  # Hàm Nghi, Kim Đồng, Bà Triệu hy sinh: bi tráng, nhị và cello rồi kèn đứng thẳng dậy
    s=Bai('su-can-vuong',84,16,vang_=.4,hat=28)
    H='Am3 Em3 F3 G3 Am3 C3 G3 Am3 F3 C3 G3 Am3 F3 G3 Am3 Am3'
    M=kt('A4:2 C5:1 D5:1|E5:3 D5:1|C5:1.5 D5:.5 A4:2|G4:3 G4:1|A4:1 C5:1 E5:1.5 D5:.5|E5:1 G5:1 E5:2|D5:1.5 E5:.5 D5:1 C5:1|A4:3 E5:1|A5:2 G5:1 E5:1|G5:1.5 E5:.5 C5:2|D5:1 E5:.5 G5:.5 D5:1 G5:1|E5:3 E5:1|A5:1.5 G5:.5 E5:1 C5:1|D5:1 E5:1 G5:2|A5:4|A4:3 -:1',4,'A')
    s.ca('nhinhe',o(M,0,4),0,.56,-.1,0,1.05,vao=.08,nha=.35); s.ca('cel',o(M,0,8),0,.42,.1,-12,1.04,vao=.06); s.ca('ken',o(M,4,8),16,.5,-.2,-12,1.02); s.ca('vio',o(M,4,8),16,.4,-.25,0,1.03,vao=.06)
    dong(s,o(M,8,15),32,.95,-12); s.ca('vio',o(M,8,15),32,.52,-.3,0,1.04,vao=.05); s.ca('nhinhe',o(M,8,15),32,.26,.3,0,1.04,vao=.06); s.ca('cel',o(M,15,16),60,.4,.1,-12)
    s.nen('viola',H,0,4,.2,.2,.35,.7); s.nen('celnhe',H,0,4,.24,-.15,.35,.7,(0,2),-12); tram(s,H,0,.46,.98); s.rai('tranhrung',H,'0..2..3.',0,4,.34,.35,.5); chay(s,' '.join(H.split()[8:15]),32,.24)
    s.go('cai','9.......7.......',0,8,.56); s.go('quan','6.....6.6...6666',16,4,.2,.1); s.go('cai','9...7...9...7.77',32,7,.64); s.go('quan','9...6.669...6666',32,7,.3,.1); s.go('dinh1','9.......9...9.9.',32,7,.4); mot(s,'cai',60,.5)
    for x in(0,16,32,48): mot(s,'cong',x,.5)
    s.go('dang','8',28,.0625,.38); mot(s,'xoato',32,.3); mot(s,'xoato',48,.28); s.xong(-15.8,sang=6)
def viet_nam():  # Ba Đình, Điện Biên, thống nhất: hành khúc kèn đồng, trống nhỏ
    s=Bai('su-viet-nam',116,22,vang_=.24,hat=29)
    H='F3 F3 Bb3 C3 F3 Dm3 C3 F3 Bb3 F3 Gm3 C3 Dm3 Bb3 C3 C3 F3 Dm3 Bb3 C3 F3 F3'
    M=kt('F4:1 A4:.5 C5:.5 D5:1 C5:1|A4:1.5 G4:.5 F4:2|D4:1 F4:1 G4:1 A4:1|C5:3 -:1|F4:1 A4:.5 C5:.5 D5:1 F5:1|A4:1.5 C5:.5 D5:2|C5:1 A4:.5 G4:.5 C5:1 G4:1|F4:3 C5:1|D5:1.5 C5:.5 D5:1 F5:1|A5:1 G5:.5 F5:.5 C5:2|D5:1 F5:1 G5:1 D5:1|C5:3 C5:1|F5:1.5 G5:.5 A5:1 F5:1|G5:1 F5:.5 D5:.5 F5:2|G5:1 A5:1 C6:1 A5:1|G5:3 C5:1|F5:1 F5:.5 G5:.5 A5:1 C6:1|A5:1.5 G5:.5 F5:1 D5:1|F5:1 G5:.5 F5:.5 D5:1 F5:1|C5:1 F5:1 G5:1 A5:1|F5:2 C5:1 F5:1|F5:3 -:1',4,'F')
    s.ca('trum',o(M,0,8),0,.62,.12,0,.9); s.ca('ken',o(M,0,8),0,.44,-.2,0,.93); s.ca('trom',o(M,0,8),0,.32,.3,-12,.92); s.ca('saothang',o(M,4,8),16,.24,.3,12,.86)
    s.ca('vio',o(M,8,16),32,.52,-.3,0,1.02,vao=.04); s.ca('ken',o(M,8,16),32,.5,-.15,-12,.97); s.ca('trum',o(M,12,16),48,.44,.15,-12,.93); dong(s,o(M,16,22),64,1.05,-12); s.ca('vio',o(M,16,22),64,.52,-.3,0,1.02,vao=.03); s.ca('trum',o(M,16,22),64,.34,.2,0,.92)
    s.nen('trom',H,0,4,.13,.3,.08,.3,(0,1,2)); s.nen('viola',H,0,4,.13,.2,.1,.35)
    for i,h in enumerate(H.split()):
        g=HOP(h,0)-12; g=g if g>=34 else g+12; q=g+7 if g+7<56 else g-5
        for j,n in enumerate((g,q,g,q)): s.dat(dan('tuba').not_(n,.8*60/116,1,.12),i*4+j,.44 if j%2==0 else .32); s.dat(dan('basbung').not_(n-12 if n-12>=28 else n,None),i*4+j,.4)
        for j in(1,3): s.dat(dan('viongat').not_(HOP(h,1)+12),i*4+j+.5,.3,.2); s.dat(dan('viongat').not_(HOP(h,2)+12),i*4+j,.34,.25)
    s.go('quan','9.669.669.669666',0,22,.36,.1); s.go('cai','9.......8.......',0,16,.52); s.go('cai','9...7...9...7.7.',64,6,.62); s.go('xoa','....6.......6...',0,22,.18,.3)
    for x in(0,32,64,84): mot(s,'xoato',x,.32); mot(s,'cong',x,.34)
    for x in(28,60): s.go('dang','8',x,.0625,.36)
    s.xong(-15,sang=6.5)
def bien_dao():  # Đội Hoàng Sa: sóng biển 6/8 rộng, sáo gọi, kèn và dàn dây dâng lên
    s=Bai('su-bien-dao',204,25,6,.36,30)
    H='G3 C3 G3 D3 Em3 C3 G3 D3 C3 G3 Em3 D3 C3 D3 G3 Em3 C3 G3 D3 Em3 C3 G3 D3 G3 G3'
    M=kt('D5:3 E5:2 D5:1|G5:3 E5:3|D5:2 B4:1 A4:2 G4:1|A4:5 -:1|B4:3 D5:2 E5:1|G5:2 E5:1 D5:3|B4:2 D5:1 B4:2 G4:1|A4:5 D5:1|E5:3 G5:2 E5:1|D5:3 B4:2 D5:1|E5:2 D5:1 B4:2 G4:1|A4:3 D5:3|E5:3 G5:2 A5:1|A5:2 G5:1 D5:2 A5:1|B5:5 G5:1|E5:3 G5:3|G5:3 E5:2 G5:1|D5:3 B4:3|D5:2 E5:1 D5:2 A4:1|B4:3 E5:3|G5:2 A5:1 G5:2 E5:1|D5:3 G5:3|A5:2 G5:1 E5:2 D5:1|G5:6|G4:3 D5:3',6,'G')
    s.ca('sao',o(M,0,8),0,.48,-.1,0,1.03,vao=.06); s.ca('ken',o(M,4,8),24,.4,.2,-12,1.02); s.ca('vio',o(M,8,24),48,.5,-.25,0,1.03,vao=.05); s.ca('ken',o(M,8,24),48,.52,-.15,-12,1.02); s.ca('trum',o(M,12,24),72,.42,.15,-12,.98); s.ca('trom',o(M,12,24),72,.34,.3,-24+12,.98); s.ca('sao',o(M,16,24),96,.3,.25,0,1.02,vao=.05); s.ca('sao',o(M,24,25),144,.4,-.1)
    s.rai('hac',H,'012343',0,6,.44,-.35,1); s.rai('tranh',H,'..2.4.',0,6,.4,.35,1); s.nen('viola',H,0,6,.18,.2,.35,.6); s.nen('celnhe',H,0,6,.22,-.15,.35,.6,(0,2),-12); tram(s,H,0,.46,.98)
    for i,h in enumerate(H.split()[8:24]):
        for j,k in enumerate((0,2,3,4,3,2)): s.dat(dan('celngat').not_(HOP(h,k)-12 if HOP(h,k)-12>=36 else HOP(h,k)),48+i*6+j,.32*(1.3 if j in(0,3) else .85),-.2)
    s.go('cainhe','8..5..',0,8,.4,buoc=1); s.go('cai','9..6..9..6.6',48,16,.58,buoc=1); s.go('dinh1','9..6.6',72,12,.36,buoc=1); s.go('conto','9..7..9.77.7',72,12,.34,-.2,1)
    for x in(0,48,96): s.go('cong','8',x,1/6*1.01,.45,buoc=1)
    for x in(42,66,90): s.go('dang','8',x,1/6*1.01,.36,buoc=1)
    for x in(48,72,96): s.go('xoato','8',x,1/6*1.01,.26,buoc=1)
    s.xong(-15.8,sang=6)
if __name__=='__main__':
    ds=dict(lac_hong=lac_hong,me_linh=me_linh,bach_dang=bach_dang,nam_quoc=nam_quoc,dong_a=dong_a,lam_son=lam_son,tay_son=tay_son,can_vuong=can_vuong,viet_nam=viet_nam,bien_dao=bien_dao)
    for t in sys.argv[1:] or ds: ds[t]()
