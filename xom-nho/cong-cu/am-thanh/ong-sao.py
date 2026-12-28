# Chín ống sáo của con diều trong trò Thả diều, mỗi ống một tệp public/am/sao/ong1.mp3 (to, trầm nhất) tới ong9.mp3 (nhỏ, cao nhất).
# Tiếng do máy tính dựng theo số đo từ bản thu diều sáo Việt Nam thật (chỉ đo, không cắt tiếng nào từ đó):
#   - tiếng gần như thuần một nốt, họa âm rất nhỏ; ống to thì họa âm rõ hơn;
#   - mỗi ống bịt giữa thành hai ngăn, hai miệng lệch nhau chút xíu nên ngân "u u", ống to đập chừng 1 đến 3 lần một giây;
#   - gió làm tiếng to nhỏ liên tục, phần lớn chậm hơn 1 lần một giây; cao độ rung chừng 20 phần trăm nửa cung, gió mạnh thì nhích lên.
# Mỗi tệp dài một khác nên các ống không bao giờ lặp lại cùng lúc. Trò trộn chúng theo số ống và độ cao, xem src/am/sao-dieu.ts.
# Chạy: python ong-sao.py <thư mục ra>. Cần numpy và ffmpeg. Đổi tệp thì tăng BAN ở sao-dieu.ts.
import os,subprocess,sys
import numpy as np
SR=44100
#      nốt    hertz    giây   đập/giây  họa âm 2, 3, 4, 5 (dB)      hơi gió (dB)
ONG=[('fa3', 174.614, 13.1, 1.15, (-13,-10,-24,-22), -25),
     ('do4', 261.626, 11.9, 1.55, (-16,-13,-28,-26), -25),
     ('fa4', 349.228, 12.7, 1.95, (-20,-17,-34,-30), -25),
     ('la4', 440.000, 10.7, 2.30, (-23,-20,-38,-34), -26),
     ('do5', 523.251, 11.3, 1.40, (-25,-23,-42,-38), -26),
     ('fa5', 698.456,  9.7, 1.75, (-28,-26,-46,-44), -27),
     ('la5', 880.000, 10.1, 2.10, (-30,-29,-50,-50), -27),
     ('do6',1046.502,  9.1, 1.25, (-32,-32,-54,-54), -28),
     ('fa6',1396.913,  8.7, 1.60, (-34,-36,-60,-60), -28)]
def ngau(g,n,dai):
    """Đường ngẫu nhiên khép kín, mỗi dải (từ, tới, phần) góp một phần, độ lệch chuẩn bằng 1."""
    fr=np.fft.rfftfreq(n,1/SR); v=np.zeros(n)
    for lo,hi,p in dai:
        X=np.zeros(len(fr),complex); k=(fr>=lo)&(fr<hi)&(fr>0); X[k]=g.standard_normal(k.sum())+1j*g.standard_normal(k.sum()); x=np.fft.irfft(X,n); v+=np.sqrt(p)*x/(x.std()+1e-12)
    return v/v.std()
def dai_hep(g,n,f,q,to):
    fr=np.fft.rfftfreq(n,1/SR); X=np.fft.rfft(g.standard_normal(n)); h=np.fft.irfft(X/(1+((fr-f)/(f/q/2))**2),n); return h/np.sqrt((h**2).mean())*10**(to/20)
def ong(i):
    ten,f,giay,dap,ha,hoi=ONG[i]; g=np.random.default_rng(40+i); n=int(round(giay*SR)); T=n/SR; t=np.arange(n)/SR; tram=f<300
    gio=ngau(g,n,[(.07,.35,.44),(.35,1,.24),(1,2,.08),(2,4.5,.16 if tram else .09),(4.5,9,.06),(9,20,.03)])
    e=np.exp(.42*gio-.09); e=.2+.8*e/np.sqrt((e**2).mean()); e/=np.sqrt((e**2).mean()) # gió lùa: to nhỏ mà không tắt hẳn
    cent=11*ngau(g,n,[(.1,1,.5),(1,5,.35),(5,12,.15)])+7*np.clip(gio,-2,2)           # cao độ rung, gió mạnh thì nhích lên
    o=np.zeros(n)
    for m,(lech,phan) in enumerate(((0,.73),(dap,.27))):                              # hai miệng của một ống
        fk=round((f+lech)*T)/T; d=np.cumsum(fk*(2**((cent+3*ngau(g,n,[(.2,3,1)]))/1200)-1))/SR; d-=np.linspace(0,1,n)*d[-1]; pha=2*np.pi*(fk*t+d)+m
        o+=phan*(np.sin(pha)+sum(10**(a/20)*np.clip(e,.3,1.7)**.7*np.sin((k+2)*pha+k*1.3) for k,a in enumerate(ha)))
    o/=np.sqrt((o**2).mean())
    h=dai_hep(g,n,f*1.01,14,hoi)+dai_hep(g,n,f*3.02,7,hoi-9)+dai_hep(g,n,2600,.9,hoi-15) # hơi gió qua miệng ống
    v=(o+h*np.clip(e,.4,2)**.6)*e
    # Đồng trống: vọng rất nhẹ từ mặt đất và rặng tre, tính vòng tròn cho khớp chỗ nối
    m=int(1.5*SR); r=g.standard_normal(m)*10**(-3*np.arange(m)/SR/1.5); R=np.fft.rfft(r,n)/np.sqrt((r**2).sum()); fr=np.fft.rfftfreq(n,1/SR); R*=1/(1+(fr/2200)**2); v+=np.fft.irfft(np.fft.rfft(v)*R,n)*.2
    v/=np.sqrt((v**2).mean()); return np.tanh(v*.11/.9)*.9 # hiệu dụng khoảng -19 dB
if __name__=='__main__':
    RA=sys.argv[1]; os.makedirs(RA,exist_ok=True)
    for i in range(9):
        v=ong(i); n=len(v); p=SR//2; q=np.concatenate([v[-p:],v,v[:p]]).astype(np.float32); f=os.path.join(RA,f'ong{i+1}.mp3')
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','1','-ar',str(SR),'-i','-','-ar','32000','-c:a','libmp3lame','-b:a','48k','-map_metadata','-1',f],input=q.tobytes(),check=True)
        print(ONG[i][0],f'{n/SR:.6f} giay, hieu dung {20*np.log10(np.sqrt((v**2).mean())):.1f} dB, dinh {np.abs(v).max():.2f}, moi noi {abs(v[0]-v[-1]):.4f}, {os.path.getsize(f)//1024} KB',flush=True)
