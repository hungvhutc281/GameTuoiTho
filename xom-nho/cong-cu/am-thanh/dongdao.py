# Mỗi trò chơi, mỗi món đồ chơi một bản nhạc riêng.
#   DAN_CA: giai điệu dân ca truyền khẩu (Bắc kim thang, Trống cơm, Lý ngựa ô, Lý kéo chài, Inh lả ơi, Cò lả, Đi cấy, Qua cầu gió bay, Xòe hoa, Lý cây bông, Lý lu là).
#   DONG_DAO: đồng dao, ca dao vốn chỉ đọc chứ không có nhạc; giai điệu đi theo thanh điệu của từng chữ, như trẻ con đọc lên bổng xuống trầm.
# Chạy: python dongdao.py [tên bản...]   ra ở ../ra/nhac. Cần bộ mẫu nhạc cụ, xem tai.sh.
import sys,os,random,unicodedata,soan
from soan import *
soan.RA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','ra','nhac'); os.makedirs(soan.RA,exist_ok=True)

# ---------- Dân ca: mỗi ô bốn phách, giọng Đô hay Fa ----------
DAN_CA={
'bac-kim-thang':('C',"E5:.5 D5:.5 C5:1 G4:.5 C5:.5 D5:.5 A4:.5|A4:.5 C5:.5 G4:1 G4:.5 A4:.5 C5:.5 G4:.5|E5:.5 E5:.5 G5:1 A5:.5 G5:.5 G5:.5 E5:.5|E5:.5 E5:.5 E5:1 A4:.5 A4:.5 A4:.25 C5:.25 D5:.5|D5:.5 D5:.5 D5:1 E5:.5 E5:.5 A4:.25 C5:.25 G4:.5|C5:.5 G4:.5 A4:1 C5:.5 G4:.5 E5:.5 C5:.5|G4:.5 C5:1.5 -:2|E5:.5 C5:.5 G4:.5 C5:1.5 -:1"),
'trong-com':('C',"G4:.5 G4:.5 C5:.5 C5:.5 D5:.25 C5:.25 C5:.5 G4:1|G4:.5 F4:.25 G4:.25 C5:.5 G4:.5 C5:.5 C5:.5 C5:.25 G4:.25 G4:.5|F4:.5 G4:1.5 C5:.5 C5:.5 C5:.25 G4:.25 G4:.5|F4:.5 G4:1.5 -:2|"
  "C5:.5 C5:.5 D5:.5 C5:.5 D5:.5 E5:1.5|C5:.5 C5:.5 D5:.5 C5:.5 D5:.5 E5:1.5|E5:.25 E5:.25 G4:.5 A4:.25 G4:.25 A4:.25 G4:.25 A4:.5 G4:.25 A4:.25 C5:1|C5:.5 C5:.5 A4:.5 G4:.5 A4:.5 C5:.5 G4:1|"
  "G4:.25 G4:.25 C5:.5 C5:.25 C5:.25 G4:.5 A4:.25 G4:.25 A4:.5 C5:1|G4:.25 G4:.25 C5:.5 C5:.25 C5:.25 G4:.5 A4:.25 G4:.25 A4:.5 C5:1|C5:.5 C5:.5 D5:.5 C5:.5 D5:.5 G4:1.5|G5:.5 A5:.5 G5:1 E5:.5 G5:.5 E5:.25 D5:.25 E5:.5|"
  "E5:.25 D5:.25 E5:.25 G5:.25 G5:.5 E5:.5 D5:.5 C5:.5 A4:.25 C5:.25 A4:.25 G4:.25|A4:.5 G4:.5 E4:.5 G4:.25 E4:.25 G4:.5 E4:.25 D4:.25 C4:1|A5:.5 G5:.5 E5:.5 G5:.25 E5:.25 G5:.5 E5:.25 D5:.25 C5:1|-:4"),
'ngua-o':('C',"E5:.25 D5:.25 C5:.5 G4:.5 A4:.25 C5:.25 D5:2|E5:.25 D5:.25 C5:.5 G4:.5 A4:.25 C5:.25 D5:2|A4:.25 C5:.25 D5:.5 E5:.5 G5:.5 E5:.5 G5:.5 A4:.25 C5:.25 D5:.5|E5:.25 D5:.25 C5:.25 E5:.25 D5:1 -:2|"
  "D5:.5 D5:.5 E5:.25 G5:.25 A4:.25 C5:.25 A4:.5 A4:.5 C5:.5 G4:.5|D5:.5 D5:.5 E5:.25 G5:.25 A4:.25 C5:.25 C5:.5 C5:.5 A4:.25 G4:.25 E5:.5|G5:.5 D5:.5 C5:.5 A4:.5 G4:.5 G4:1.5|"
  "D4:.5 A4:.5 D5:.25 C5:.25 A4:.5 G4:.5 D4:.5 A4:.5 G4:.25 D4:.25|A4:.5 G4:.5 F4:.5 C4:.5 G4:2|D4:.5 A4:.5 D5:.25 C5:.25 A4:.5 G4:.5 D4:.5 A4:.5 G4:.25 D4:.25|A4:.5 G4:.5 F4:.5 C4:.5 G4:2|-:4"),
'keo-chai':('Dm',"D5:.5 D5:.5 A4:.5 D5:.5 A4:.5 D5:.5 D5:.5 F5:.5|D5:.25 F5:.25 F4:.5 C5:.5 C5:.5 D5:.5 C5:.5 D5:1|D4:1 D5:3|D5:.5 A4:.5 A4:.5 C5:.5 C5:.5 A4:1.5|G4:.5 A4:1 F4:.5 D4:2|A4:.5 G4:.5 F4:.5 G4:.5 A4:2|G4:.5 A4:1 F4:.5 D4:2|C5:.5 C5:.5 D5:1 A4:2|D5:.5 C5:.5 A4:1 D5:.5 C5:.5 A4:1|G4:.5 C5:.5 D5:3"),
'inh-la':('Am',"A4:.5 E4:.25 G4:.25 A4:1 G4:.5 G4:.25 E4:.25 D4:1|A4:.5 E4:.5 D4:.5 E4:.5 A4:.5 A4:.25 G4:.25 E4:.25 G4:.75|D4:.5 E4:.5 A4:.5 E4:.5 G4:.5 G4:.25 E4:.25 D4:1|A4:.5 E4:.25 G4:.25 A4:1 G4:.5 G4:.25 E4:.25 G4:1|A4:.5 E4:.25 G4:.25 A4:1 G4:.5 E4:.5 A4:1"),
'co-la':('F',"C5:1 G4:.5 G4:.5 C5:.5 G4:.5 C5:.5 D5:.5|C5:1 G4:.5 C5:.5 C5:.5 A4:.25 G4:.25 A4:1|A4:.5 G4:.5 F4:.5 F4:.5 C4:.5 C4:.5 G4:.5 C5:.5|A4:1 A4:.25 G4:.25 A4:.25 G4:.25 A4:.5 C5:.5 F4:1|F4:.5 G4:.25 C5:.25 A4:.25 G4:.25 A4:.5 G4:.5 C5:.5 F4:1|G4:.5 F4:.5 F4:.5 G4:.25 A4:.25 G4:.5 F4:.5 G4:1|C4:.5 F4:.25 G4:.25 A4:1 G4:.25 C5:.25 A4:.25 G4:.25 F4:1|C4:.5 F4:.25 G4:.25 A4:1 G4:.25 C5:.25 A4:.25 G4:.25 F4:1"),
'di-cay':('C',"C5:.5 G4:.5 G4:.25 A4:.25 G4:.5 A4:.5 C5:1.5|C5:.5 G4:.5 G4:.25 A4:.25 G4:.5 A4:.5 C5:1.5|C5:.5 C5:.5 G4:.5 G4:.5 C5:.5 D5:.25 E5:.25 E5:.25 D5:.25 C5:.5|C5:.5 D5:.5 C5:1 D5:.5 B4:.5 B4:.5 C5:.5|D5:.5 B4:.5 B4:.5 C5:2.5|E5:.5 D5:.5 C5:.5 E5:.25 D5:.25 E5:.5 G5:.5 E5:.25 G5:.25 E5:.25 D5:.25|C5:1 E5:.5 G5:.5 E5:.5 D5:.5 C5:1|D5:.5 C5:.5 C5:.5 D5:.5 C5:.5 D5:.25 D5:.25 G5:.25 E5:.25 D5:.5|D5:.5 C5:.5 A4:.5 G4:.5 C5:2"),
'gio-bay':('Dm',"G5:1 G5:1 F5:.25 G5:.25 A5:.25 G5:.25 F5:.25 G5:.25 A5:.25 G5:.25|F5:.5 D5:.5 C5:.5 D5:2.5|D5:.5 C5:.5 D5:.25 F5:.25 G5:.25 F5:.25 D5:.5 D5:.5 G5:.25 F5:.25 G5:.25 A5:.25|G5:4|C5:.25 D5:.25 F5:.5 D5:.25 C5:.25 D5:.5 F5:.5 G4:1.5|G4:.5 G4:.5 G4:1 D5:.5 C5:.25 D5:.25 F5:.5 D5:.5|G4:.5 G4:.5 G4:1 D5:.5 C5:.25 D5:.25 F5:.5 D5:.5|D5:4"),
'xoe-hoa':('F',"C4:1 F4:1 A4:1 G4:1|G4:.5 G4:.5 A4:.5 D4:.5 F4:1 F4:1|G4:.5 A4:.5 G4:.5 F4:.5 D4:.5 C4:.5 C4:1|G4:.5 A4:.5 D4:.5 F4:.5 G4:.5 F4:.5 D4:1|G4:.5 A4:.5 G4:.5 F4:.5 D4:.5 C4:.5 F4:1"),
'cay-bong':('Dm',"D5:.25 C5:.25 D5:.5 D5:.5 C5:.25 D5:.25 F5:.5 A4:.5 C5:.5 A4:.5|C5:1 D5:.25 C5:.25 A4:.25 C5:.25 D5:2|D5:.5 D5:.5 C5:.5 F4:.5 C5:.5 A4:.25 C5:.25 D5:.25 C5:.25 A4:.25 C5:.25|D5:4|G4:.5 A4:.25 C5:.25 A4:.5 G4:.25 F4:.25 D4:1 F4:.5 C4:.5|D4:.25 F4:.25 G4:.25 A4:.25 G4:3|G4:.5 A4:.25 C5:.25 A4:.5 G4:.25 F4:.25 D4:1 F4:.5 C4:.5|D4:.25 F4:.25 G4:.25 A4:.25 D4:3"),
'lu-la':('Dm',"D5:.5 A4:.5 A4:.5 D5:.5 A4:.5 C5:.5 D5:1|D5:.5 D5:.5 C5:.5 F4:.5 C5:.5 A4:.5 D5:.5 A4:.5|D5:4|A4:.5 B4:.5 G4:.5 A4:.5 D4:.5 A4:.5 F4:.5 D5:.5|D5:4|A4:.5 B4:.5 G4:.5 A4:.5 D4:.5 A4:.5 F4:.5 A4:.5|D5:4"),
}
# ---------- Đồng dao, ca dao ----------
DONG_DAO={
'tron-tim-xom':'năm mười mười lăm hai mươi/hai lăm ba mươi ba lăm bốn mươi/đứa nào nấp bụi thì chui/đứa nào nấp cột cả xóm biết rồi',
'tat-lon':'tập tầm vông/tay không tay có/tập tầm vó/tay có tay không/mời các bạn đoán xem/tay nào có tay nào không/tay nào không tay nào có',
'nhay-day':'một ông sao sáng hai ông sáng sao/ba ông sao sáng bốn ông sáng sao/năm ông sao sáng sáu ông sáng sao/bảy ông sao sáng tám ông sáng sao',
'ban-bi':'chi chi chành chành/cái đanh thổi lửa/con ngựa đứt cương/ba vương ngũ đế/bắt dế đi tìm/ù à ù ập',
'rong-ran':'rồng rắn lên mây/có cây lúc lắc/hỏi thăm thầy thuốc/có nhà hay không/rồng rắn lên mây/có cây lúc lắc/thầy thuốc có nhà/xin khúc đuôi nào',
'danh-quay':'con công hay múa/nó múa làm sao/nó rụt cổ vào/nó xòe cánh ra/nó đỗ cành đa/nó kêu ríu rít/nó đỗ cành mít/nó kêu vịt chè',
'tron-tim':'nu na nu nống/cái cống nằm trong/cái ong nằm ngoài/củ khoai chấm mật/phật ngồi phật khóc/con cóc nhảy ra/con gà ú ụ/bà mụ thổi xôi',
'lo-co':'chồng đống chồng đe/con chim lè lưỡi/nó chỉ người nào/nó chỉ người này/chồng đống chồng đe/con chim lè lưỡi/nhảy lên một cái/nhảy qua hàng rào',
'bat-de':'con mèo mà trèo cây cau/hỏi thăm chú chuột đi đâu vắng nhà/chú chuột đi chợ đường xa/mua mắm mua muối giỗ cha con mèo',
'chuyen':'cái mốt cái mai/con trai cái hến/con nhện chăng tơ/quả mơ quả mít/chuột chít lên bàn đôi/đôi tôi đôi chị/đôi cành thị/đôi cành na',
'ca-kheo':'cái cò cái vạc cái nông/ba cái cùng béo vặt lông cái nào/vặt lông con vạc cho tao/hành răm nước mắm bỏ vào mà thuôn',
'bao-bo':'con cóc là cậu ông trời/hễ ai đánh nó thì trời đánh cho/con cóc nhảy nhót co ro/nhảy ba bốn cái ra bờ ao chơi',
'cuop-co':'nhong nhong nhong nhong/ngựa ông đã về/cắt cỏ bồ đề/cho ngựa ông ăn/nhong nhong nhong nhong/ngựa ông đã về/cắt cỏ bồ đề/cho ngựa ông ăn',
'dau-vat':'tháng giêng là tháng ăn chơi/tháng hai cờ bạc tháng ba hội hè/trống làng đánh rộn chân đê/trai làng thi vật bốn bề người xem',
'danh-phet':'dù ai đi ngược về xuôi/nhớ ngày giỗ tổ mùng mười tháng ba/dù ai buôn đâu bán đâu/nhớ ngày giỗ tổ rủ nhau mà về',
'dung-dang':'dung dăng dung dẻ/dắt trẻ đi chơi/đến ngõ nhà trời/lạy cậu lạy mợ/cho cháu về quê/cho dê đi học/cho cóc ở nhà/cho gà bới bếp',
'keo-cua':'kéo cưa lừa xẻ/ông thợ nào khỏe/về ăn cơm vua/ông thợ nào thua/về bú tí mẹ/kéo cưa lừa xẻ/làm ít ăn nhiều/nằm đâu ngủ đấy',
'o-an-quan':'hàng trầu hàng cau/là hàng con gái/hàng bánh hàng trái/là hàng bà già/hàng hương hàng hoa/là hàng cúng phật',
'treu-cho':'con mèo con chó có lông/bụi tre có mắt nồi đồng có quai/con chó nằm ngủ ngoài hè/cái tai vểnh dậy co giò chạy mau',
'be-ngo':'lúa ngô là cô đậu nành/đậu nành là anh dưa chuột/dưa chuột là ruột dưa gang/dưa gang cùng hàng dưa hấu/dưa hấu là cậu lúa ngô/lúa ngô là cô đậu nành',
'tam-song':'thả đỉa ba ba/chớ bắt đàn bà/phải tội đàn ông/cơm trắng như bông/gạo mềm như nước/đổ mắm đổ muối/đổ chuối hạt tiêu/đổ niêu nước chè',
'phao-giay':'xúc xắc xúc xẻ/nhà nào còn đèn còn lửa/mở cửa cho chúng tôi vào/bước lên giường cao/thấy đôi rồng ấp/bước xuống giường thấp/thấy đôi rồng chầu',
'nem-bun':'lạy trời mưa xuống/lấy nước tôi uống/lấy ruộng tôi cày/lấy đầy bát cơm/lấy rơm đun bếp/lạy trời mưa xuống/lấy nước tôi uống/lấy ruộng tôi cày',
'qua-cau-giay':'xỉa cá mè/đè cá chép/tay nào đẹp/đi bẻ ngô/tay nào to/đi dỡ củi/tay nào nhỏ/hái đậu đen',
'dien-thoai-ong-bo':'con kiến mà leo cành đa/leo phải cành cộc leo ra leo vào/con kiến mà leo cành đào/leo phải cành cộc leo vào leo ra',
'con-quay-bia':'gánh gánh gồng gồng/gánh sông gánh núi/gánh củi gánh cành/ta chạy cho nhanh/về xây nhà bếp/nấu nồi cơm nếp/chia ra năm phần',
'phao-dat':'thằng bờm có cái quạt mo/phú ông xin đổi ba bò chín trâu/bờm rằng bờm chẳng lấy trâu/phú ông xin đổi ao sâu cá mè',
'trau-la':'trâu ơi ta bảo trâu này/trâu ra ngoài ruộng trâu cày với ta/cấy cày vốn nghiệp nông gia/ta đây trâu đấy ai mà quản công',
'chong-chong':'lạy ông nắng lên/cho trẻ nó chơi/cho già bắt rận/cho tôi đi cày/lạy ông nắng lên/cho trẻ nó chơi/gió đưa chong chóng/quay tít vòng tròn',
'to-he':'con vỏi con voi/cái vòi đi trước/hai chân trước đi trước/hai chân sau đi sau/còn cái đuôi đi sau rốt/tôi xin kể nốt/cái chuyện con voi',
'tranh-dong-ho':'con gà cục tác lá chanh/con lợn ủn ỉn mua hành cho tôi/con chó khóc đứng khóc ngồi/mẹ ơi đi chợ mua tôi đồng riềng',
'mat-na':'thằng cuội ngồi gốc cây đa/bỏ trâu ăn lúa gọi cha ời ời/cha còn cắt cỏ trên trời/mẹ còn cưỡi ngựa đi mời quan viên',
'den-lon':'ông giẳng ông giăng/xuống chơi với tôi/có bầu có bạn/có ván cơm xôi/có nồi cơm nếp/có tệp bánh chưng/có lưng hũ rượu/có chiếu bám dù',
'keo-gau':'hỡi cô tát nước bên đàng/sao cô múc ánh trăng vàng đổ đi/hỡi cô tát nước đêm trăng/múc lên một nửa hay bằng gầu kia',
'dem-dan':'chim ri là dì sáo sậu/sáo sậu là cậu sáo đen/sáo đen là em tu hú/tu hú là chú bồ các/bồ các là bác chim ri',
'di-cho':'bà còng đi chợ trời mưa/cái tôm cái tép đi đưa bà còng/đưa bà qua quãng đường cong/đưa bà về tới ngõ trong nhà bà',
'cau-tre':'ví dầu cầu ván đóng đinh/cầu tre lắc lẻo gập ghình khó đi/khó đi mẹ dắt con đi/con đi trường học mẹ đi trường đời',
'chia-banh':'thịt mỡ dưa hành câu đối đỏ/cây nêu tràng pháo bánh chưng xanh/bánh chưng chia tám phần đều đặn/mời ông mời bà mời cả nhà',
'ga-gay':'gió đưa cành trúc la đà/tiếng chuông trấn vũ canh gà thọ xương/mịt mù khói tỏa ngàn sương/nhịp chày yên thái mặt gương tây hồ',
# Đồ chơi ngày Tết: ca dao, vè trái cây, thơ Tú Xương và Truyện Kiều; vài câu tự viết cho cây nêu, đầu lân
'bao-li-xi':'mùng một tết cha/mùng hai tết mẹ/mùng ba tết thầy/con cháu về đây/chúc ông chúc bà/sống lâu trăm tuổi/bao lì xì đỏ/cả nhà vui thay',
'canh-dao':'trước sau nào thấy bóng người/hoa đào năm ngoái còn cười gió đông/cỏ non xanh tận chân trời/cành lê trắng điểm một vài bông hoa',
'day-phao':'xuân từ trong ấy mới ban ra/xuân chẳng riêng ai khắp mọi nhà/đì đẹt ngoài sân tràng pháo chuột/om thòm trên vách bức tranh gà',
'mam-ngu-qua':'nghe vẻ nghe ve/nghe vè trái cây/dây ở trên mây/là trái đậu rồng/có vợ có chồng/là trái đu đủ/chặt ra nhiều mủ/là trái mít ướt',
'neu-nho':'cu kêu ba tiếng cu kêu/cho mau tới tết dựng nêu ăn chè/cây nêu ngả ngọn trước hè/leng keng khánh sứ gió về đầu xuân',
'dau-lan':'tùng dinh dinh cắc tùng dinh dinh/đầu lân gật gù mắt tròn lúng liếng/ông địa cười tươi cầm quạt phe phẩy/trẻ con cả xóm rộn ràng theo sau',
'banh-chung':'ai ơi bưng bát cơm đầy/dẻo thơm một hạt đắng cay muôn phần/cày đồng đang buổi ban trưa/mồ hôi thánh thót như mưa ruộng cày',
}
THANG={'C':'C D E G A','G':'G A B D E','F':'F G A C D','D':'D E Fs A B','Am':'A C D E G','Dm':'D F G A C','Em':'E G A B D'}
def thanh(tu):
    """Thanh điệu của một chữ: ngang, huyền, sắc, hỏi, ngã, nặng."""
    for k in unicodedata.normalize('NFD',tu):
        t={'\u0300':'huyen','\u0301':'sac','\u0309':'hoi','\u0303':'nga','\u0323':'nang'}.get(k)
        if t: return t
    return 'ngang'
def bac(thang,tam):
    """Các nốt của thang trong khoảng dùng được, `tam` là chỗ của thanh ngang."""
    ten=thang.split(); ds=sorted(m for q in range(3,7) for t in ten for m in [B[t]+12*(q+1)]); g=min(range(len(ds)),key=lambda i:abs(ds[i]-tam)); return ds,g
TEN_=['C','Cs','D','Eb','E','F','Fs','G','Ab','A','Bb','B']
ten_=lambda m: f'{TEN_[m%12]}{m//12-1}'
NHIP4=[([.5]*4,[.5,.25,.25,1]),([.5]*4,[.75,.25,.5,.5]),([.75,.25,.5,.5],[.5,.25,.25,1]),([.5]*4,[.25,.25,.5,1])]
def nhip_dong(n,cham,le=0,kieu=0):
    """Trường độ các chữ của một dòng; dòng nào cũng tròn hai hay bốn phách."""
    if n<=2: d=[1]*n
    elif n==3: d=[.5,.5,1]
    elif n==4: d=list(NHIP4[kieu%4][le])
    elif n==5: d=[.5,.5,.25,.25,.5]
    elif n==6: d=[.5]*5+[1.5]
    elif n==7: d=[.5]*6+[1]
    elif n==8: d=[.5]*8
    else: d=[.5]*n
    d=[x*(2 if cham else 1) for x in d]; du=-sum(d)%(4 if cham or n>5 else 2); d[-1]+=du if du<=2 else 0; return d,(du if du>2 else 0)
def tu_loi(loi,khoa,hat,cham=False,tam=None):
    """Dựng giai điệu từ lời: chữ lên giọng thì nốt lên, chữ xuống giọng thì nốt xuống."""
    r=random.Random(hat); thang=THANG[khoa]; chu=khoa.rstrip('m'); goc=B[chu]; tam=tam or {'C':67,'G':71,'F':69,'D':69,'Am':69,'Dm':69,'Em':71}[khoa]; ds,g=bac(thang,tam); dong=[d.split() for d in loi.split('/')]; ra=[]; cu=g; lap=0
    LECH={'ngang':[0,0,1],'huyen':[-2,-1],'sac':[2,1,3],'hoi':[-1,-2],'nga':[2,1],'nang':[-2,-3]}
    for di,tu in enumerate(dong):
        dai,nghi=nhip_dong(len(tu),cham,di%2,hat);
        for i,(t,d) in enumerate(zip(tu,dai)):
            th=thanh(t); cuoi=i==len(tu)-1; ung=[]
            for l in LECH[th]:
                k=g+l; m=ds[k]; diem=abs(k-cu)*.55+(2.2 if k==cu and lap>=1 else 0)+(abs(k-cu)>3)*3+r.random()*1.1
                if cuoi: diem+=0 if m%12==goc else .8 if m%12 in((goc+7)%12,(goc+4)%12) else 1.6
                ung.append((diem,k))
            if cuoi and di==len(dong)-1: k=min((k for k in range(len(ds)) if ds[k]%12==goc),key=lambda k:abs(k-cu)+.1*abs(k-g))
            else: k=min(ung)[1]
            lap=lap+1 if k==cu else 0
            # luyến: chữ sắc, ngã dài thì vuốt từ dưới lên; chữ huyền, nặng dài thì ngả xuống
            if d>=1 and k>0 and r.random()<(.75 if cham else .4) and not(cuoi and di==len(dong)-1): ra.append((ds[k-1] if th in('sac','nga','ngang') else ds[k+1],.25)); ra.append((ds[k],d-.25))
            else: ra.append((ds[k],d))
            cu=k
        if nghi: ra.append((None,nghi))
    tong=sum(d for _,d in ra); du=-tong%4
    if du: ra.append((None,du)) if du>=2 else ra.__setitem__(-1,(ra[-1][0],ra[-1][1]+du))
    # cắt thành từng ô bốn phách
    o=[[]]; x=0
    for m,d in ra:
        while d>1e-6:
            c=min(d,4-x); o[-1].append(f"{'-' if m is None else ten_(m)}:{c:g}"); x+=c; d-=c
            if x>=4-1e-6: x=0; o.append([])
    return '|'.join(' '.join(q) for q in o if q)
HOA={'C':['C3','Am3','F3','G3','Em3'],'G':['G3','Em3','C3','D3','Am3'],'F':['F3','Dm3','Bb3','C3','Am3'],'D':['D3','Bm3','G3','A3'],'Am':['Am3','C3','G3','Dm3','F3'],'Dm':['Dm3','F3','C3','Gm3','Bb3'],'Em':['Em3','G3','D3','Am3','C3']}
def hoa_am(m,khoa):
    """Chọn hợp âm cho từng ô: hợp với nốt ngân lâu và nốt đầu phách, đầu cuối về chủ âm."""
    ds=HOA[khoa]; o=m.split('|'); ra=[]
    for i,b in enumerate(o):
        x=0; nang={}
        for w in b.split():
            n,d=w.split(':'); d=float(d)
            if n!='-': p=midi(n)%12; nang[p]=nang.get(p,0)+d*(1.6 if x%2==0 else 1)
            x+=d
        diem=[]
        for h in ds:
            c={HOP(h,k)%12 for k in range(3)}; v=sum(q if p in c else -.35*q for p,q in nang.items())-(.7 if ra and ra[-1]==h else 0)+(1.6 if h==ds[0] and i in(0,len(o)-1) else 0); diem.append((v,-ds.index(h),h))
        ra.append(max(diem)[2])
    return ' '.join(ra)
def dem_o(m): return len(m.split('|'))
def dao(m,r):
    """Lần thứ hai: thêm nốt láy ở vài chỗ cho khỏi giống hệt lần đầu."""
    ra=[]
    for b in m.split('|'):
        w=b.split(); q=[]
        for i,x in enumerate(w):
            n,d=x.split(':'); d=float(d)
            if n!='-' and d==.5 and i+1<len(w) and w[i+1].split(':')[0]!='-' and r.random()<.22: q+= [f'{n}:.25',f"{w[i+1].split(':')[0]}:.25"]
            else: q.append(x)
        ra.append(' '.join(q))
    return '|'.join(ra)
def dich(m,k): return '|'.join(' '.join(w if w[0]=='-' else f"{ten_(midi(w.split(':')[0])+k)}:{w.split(':')[1]}" for w in b.split()) for b in m.split('|'))

# ---------- Cách phối: mỗi kiểu một dàn nhạc, một nhịp gõ ----------
DAN_={ # tên: (độ to, quãng dịch, lệch trái phải, tham số phát)
'trung':(.6,0,.2,dict(nha=.4)),'trungmem':(.6,0,.2,dict(nha=.5)),'kalimba':(.55,0,.15,{}),'tranh':(.6,0,.25,{}),'sao':(.42,0,-.15,dict(lien=1.02,vao=.05,nha=.25)),'saothang':(.38,12,-.2,dict(lien=.85)),'saongat':(.4,12,-.2,dict(lien=.8)),'nhi':(.4,0,-.1,dict(lien=1.02,vao=.06,nha=.25)),'nhinhe':(.42,0,-.1,dict(lien=1.05,vao=.08,nha=.3)),'ocarina':(.45,0,-.15,dict(lien=.92,vao=.03,nha=.2)),'tieu':(.5,0,-.15,dict(lien=1.02,vao=.05,nha=.3)),'viongat':(.5,0,.2,{}),'kenngat':(.42,0,-.1,{}),'ken':(.5,-12,-.2,dict(lien=.95)),'trumrung':(.34,0,.1,dict(lien=.88)),'trum':(.48,0,.15,dict(lien=.92)),'chuongtay':(.4,0,-.2,dict(nha=.4)),'tromngat':(.4,-12,.2,{}),'tuba':(.4,-24,0,dict(lien=.8)),'hac':(.5,0,.2,{})}
def ca2(s,t,m,tu,k=1.0,cao=0):
    to,q,l,o=DAN_[t]; s.ca(t,m,tu,to*k,l,len_=q+cao,**o)
def nen_dongdao(s,H,tu,o):
    s.rai('viobung',H,'.1.2.1.3',tu,4,.4,-.3,.5,12); s.rai('basbung',H,'0.2.',tu,4,.58,0,1,-12); s.go('phach','6..3..6...6.3...',tu,o,.3,.35); s.go('conbit','5...7...5...7.4.',tu,o,.35,-.1); s.go('mo','........6.......',tu,o,.3,-.35)
def nen_hoi(s,H,tu,o):
    s.rai('viobung',H,'.1.2',tu,4,.38,.25,.5,12); s.rai('basbung',H,'0..2',tu,4,.55,0,1,-12); s.go('con','9..69.6.9..69.66',tu,o,.48,.15); s.go('conto','9.......7.7.....',tu,o,.48,-.1); s.go('cai','9.......6.......',tu,o,.4); s.go('chum','....6.......6...',tu,o,.2,.35); s.go('cong','8',tu,.0625,.4)
def nen_vat(s,H,tu,o):
    s.rai('celngat',H,'0020 0230',tu,4,.46,-.15,.5,-12); s.rai('basbung',H,'0..0',tu,4,.55,0,1,-12); s.go('cai','9..6..7.9..6.77.',tu,o,.58); s.go('con','6.46 6.46 6.46 6666',tu,o,.36,.2); s.go('vanh','....8.......8...',tu,o,.35,-.3); s.go('cong','8',tu,.0625,.42)
def nen_hanh(s,H,tu,o):
    for i,h in enumerate(H.split()):
        g=HOP(h,0)-12
        for j,k in enumerate([0,7,0,7]): s.dat(dan('basbung').not_(g+k if g+k<55 else g+k-12),tu+i*4+j,.55,0); s.dat(dan('viobung').not_(g+24+[4 if 'm' not in h else 3,12,7,12][j]),tu+i*4+j+.5,.34,.3)
    s.go('quan','9.3.6.346.3.6666',tu,o,.36,.1); s.go('mo','9.99 9.99 9.99 9.99',tu,o,.3,-.3); s.go('phach','..5...5...5...5.',tu,o,.35,.3)
def nen_que(s,H,tu,o):
    s.rai('tranh',H,'0123 4321',tu,4,.36,.35,.5); s.nen('viola',H,tu,4,.1,.2,.5,.9); s.nen('celnhe',H,tu,4,.16,-.2,.4,.9,(0,2),-12); s.go('mo','....4.......3...',tu,o,.22,-.35); s.go('phach','....3.......3.2.',tu,o,.2,.4)
def nen_ru(s,H,tu,o):
    s.rai('hac',H,'01234321',tu,4,.3,-.3,.5); s.nen('celnhe',H,tu,4,.16,-.15,.4,.8,(0,2),-12); s.nen('viola',H,tu,4,.08,.2,.4,.8); s.rai('kalimba',H,'..4...5.',tu,4,.25,.35,.5,12)
def nen_nghich(s,H,tu,o):
    for i,h in enumerate(H.split()):
        g=HOP(h,0)-12
        for j,k in enumerate([0,7,0,5]): s.dat(dan('tuba').not_(g+k if g+k<50 else g+k-12,.5*60/s.nhip,1,.1),tu+i*4+j,.34 if j%2==0 else .26,-.15)
    s.rai('viongat',H,'.1.2.1.2',tu,4,.34,.3,.5,12); s.go('que','4.6.4.6.4.6.4.66',tu,o,.3,-.3); s.go('conbit','7..4..7...7.4...',tu,o,.36,.1); s.go('mo','..6...6...6..66.',tu,o,.3,.35); s.go('xoa','..4...4...4...4.',tu,o,.18,-.35)
def nen_len(s,H,tu,o):
    """Rón rén: chỉ có dây búng và mõ khẽ."""
    s.rai('basbung',H,'0.2.0.1.',tu,4,.56,0,.5,-12); s.rai('viobung',H,'...2..1.',tu,4,.34,.3,.5,12); s.go('phach','5.....3...5...3.',tu,o,.26,.4); s.go('mo','....5.......4.4.',tu,o,.26,-.35); s.go('conbit','4.......4.......',tu,o,.26)
def nen_nuoc(s,H,tu,o):
    s.rai('hac',H,'0.123.21',tu,4,.36,-.35,.5); s.rai('basbung',H,'0.1.',tu,4,.45,0,1,-12); s.rai('viobung',H,'.1.2',tu,4,.26,-.25,.5,12); s.go('phach','..4...4...4..4..',tu,o,.18,.35)
def nen_nghe(s,H,tu,o):
    s.rai('tranh',H,'0.2.4.2.',tu,4,.24,-.3,.5); s.nen('celnhe',H,tu,4,.12,.1,.5,.9,(0,2),-12); s.rai('basbung',H,'0...',tu,4,.36,0,1,-12); s.go('phach','....3.....3.....',tu,o,.2,.4); s.go('mo','........3.......',tu,o,.2,-.4)
def nen_nui(s,H,tu,o):
    s.rai('trung',H,'0.24.42.',tu,4,.26,.35,.5); s.rai('basbung',H,'0.0.',tu,4,.55,0,1,-12); s.go('cai','8...5.5.8...5...',tu,o,.42); s.go('cong','7...............',tu,o,.34,-.2); s.go('chieng','........6.......',tu,o,.26,.25); s.go('song','6.6...6.6.6...6.',tu,o,.26,.35)
def nen_lon(s,H,tu,o):
    """Trống lon: đồ gõ nhặt quanh bếp."""
    s.rai('basbung',H,'0.2.',tu,4,.5,0,1,-12); s.go('conbit','9..66.9.9..66.66',tu,o,.44,.1); s.go('song','8.8.8.888.8.8.88',tu,o,.26,.35); s.go('vanh','....8.......8..8',tu,o,.36,-.3); s.go('gao','6.4.6.4.6.4.6.44',tu,o,.22,.3)
def nen_mua(s,H,tu,o):
    """Rước đèn: trống múa lân tùng dinh dinh cắc tùng dinh dinh."""
    s.go('cai','9.....9.....9...',tu,o,.56); s.go('con','..7.7...7.7...7.',tu,o,.42,.15); s.go('vanh','.....8.....8....',tu,o,.36,-.25); s.go('chum','9.......7.......',tu,o,.22,.35); s.rai('basbung',H,'0.2.',tu,4,.5,0,1,-12); s.rai('viobung',H,'.1.2',tu,4,.34,.25,.5,12); s.go('cong','8',tu,.0625,.36)
NEN={k[4:]:v for k,v in list(globals().items()) if k.startswith('nen_')}

def dung(ten,m,khoa,kieu,nhip,dan1,dan2,vong=2,lufs=-19.0,sang=5.0,vang_=.22,cao=0,mo_=0,them=None):
    """Dựng một bản: lần một `dan1` hát, lần hai `dan2` hát có láy, `mo_` ô dạo giữa cho đàn tranh rải."""
    if cao: m=dich(m,cao)
    n=dem_o(m); r=random.Random(ten); H=hoa_am(m,khoa) if not cao else hoa_am(dich(m,-cao),khoa); s=Bai(ten,nhip,n*vong+mo_,vang_=vang_,hat=sum(map(ord,ten)))
    if cao: H=' '.join(f'{ten_hop(h,cao)}' for h in H.split())
    for v in range(vong):
        tu=v*n*4+(mo_*4 if v else 0); d=dan1 if v%2==0 else dan2; q=m if v==0 else dao(m,r); NEN[kieu](s,H,tu,n)
        for i,t in enumerate(d.split('+')):
            t,k=(t.split('*')+['1'])[:2]; c=0
            if t.endswith('^'): t,c=t[:-1],12
            if t.endswith('_'): t,c=t[:-1],-12
            ca2(s,t,q,tu,float(k),c)
    if mo_: Hm=' '.join(H.split()[-mo_:]); NEN[kieu](s,Hm,n*4,mo_); s.rai('tranh',Hm,'01234543',n*4,4,.5,.3,.25,12)
    if them: them(s,n,H)
    s.xong(lufs,'72k',sang)
def ten_hop(h,c):
    x=re.fullmatch(r'([A-G][sb]?)(m|p|a)?(\d)',h); return TEN_[(B[x[1]]+c)%12].replace('Ab','Ab')+(x[2] or '')+x[3]
soan.B.update({'Bb':10,'Eb':3,'Ab':8,'Fs':6,'Cs':1})

def ruoc_den():
    """Đèn ông sao: điệu rước đèn tự viết, không lấy bài nào; phần gõ là trống múa lân."""
    A='G4:.5 G4:.5 C5:1 C5:.5 D5:.5 E5:1|D5:.5 E5:.5 D5:.5 C5:.5 A4:2|G4:.5 A4:.5 C5:1 E5:.5 D5:.5 C5:1|D5:.5 C5:.5 A4:.5 C5:.5 G4:2|G4:.5 G4:.5 C5:1 C5:.5 D5:.5 E5:1|G5:.5 E5:.5 D5:.5 E5:.5 G5:2|A5:.5 G5:.5 E5:1 D5:.5 E5:.5 A4:1|C5:.5 D5:.5 G4:.5 A4:.5 C5:2'
    C_='E5:1.5 G5:.5 E5:1 D5:1|C5:.5 D5:.5 E5:.5 C5:.5 A4:2|D5:1.5 E5:.5 D5:1 A4:1|G4:.5 A4:.5 C5:.5 D5:.5 E5:2|G5:1.5 A5:.5 G5:1 E5:1|D5:.5 E5:.5 G5:.5 E5:.5 D5:2|C5:.5 C5:.5 D5:.5 E5:.5 G5:1 A5:1|G5:.5 E5:.5 D5:.5 E5:.5 C5:2'
    H1,H2=hoa_am(A,'C'),hoa_am(C_,'C'); s=Bai('den-ong-sao',112,24,vang_=.24,hat=77)
    for i,(m,H,d) in enumerate([(A,H1,'saothang+tranh*.8'),(C_,H2,'trung+sao*.8'),(A,H1,'saothang+tranh*.8+trumrung*.7+chuongtay*.6')]):
        nen_mua(s,H,i*32,8); s.nen('viola',H,i*32,4,.09,.2,.3,.6)
        for t in d.split('+'): t,k=(t.split('*')+['1'])[:2]; ca2(s,t,m,i*32,float(k))
    s.go('vo','....6.......6...',64,8,.3,.2); s.xong(-17.5,'80k',5.5)

D=DAN_CA; L=lambda t,k,**o: (tu_loi(DONG_DAO[t],k,sum(map(ord,t))+o.pop('hat',0),**o),k)
def bai_(ten,nguon,kieu,nhip,a,b,**o): return lambda: dung(ten,nguon[1] if nguon[0] in THANG else nguon[0],nguon[0] if nguon[0] in THANG else nguon[1],kieu,nhip,a,b,**o)
TAT={
# Trò dân gian
'tron-tim-xom':bai_('tron-tim-xom',L('tron-tim-xom','Am'),'len',104,'ocarina','trungmem+ocarina*.5'),
'tat-lon':bai_('tat-lon',L('tat-lon','C'),'lon',116,'trung+saothang*.6','saothang+trung*.6',vong=3),
'nhay-day':bai_('nhay-day',L('nhay-day','G'),'hoi',118,'saothang+tranh*.7','trung+saothang*.6'),
'dap-nieu':bai_('dap-nieu',D['trong-com'],'hoi',112,'saothang+tranh*.8','trumrung+tranh*.7',vong=1,lufs=-17.5),
'ban-bi':bai_('ban-bi',L('ban-bi','C'),'dongdao',108,'trung+ocarina*.5','kalimba^*.8+trung*.6',vong=4),
'tha-dieu':bai_('tha-dieu',D['co-la'],'que',74,'sao^*.9','nhinhe+sao^*.4',vang_=.32,lufs=-19.5),
'rong-ran':bai_('rong-ran',L('rong-ran','F'),'dongdao',112,'saothang+trung*.6','tranh+trung*.7',vong=3),
'danh-quay':bai_('danh-quay',L('danh-quay','D'),'dongdao',120,'viongat^+trung*.5','saothang+viongat*.5',vong=3),
'co-lau':bai_('co-lau',D['ngua-o'],'hanh',116,'saothang+tranh*.7','trumrung+saothang*.6',lufs=-17.5),
'tron-tim':bai_('tron-tim',L('tron-tim','Dm'),'len',98,'trungmem','ocarina+trungmem*.6',vong=3),
'keo-co':bai_('keo-co',D['keo-chai'],'vat',118,'ken^*.9+tranh*.7','trum+ken^*.6',lufs=-17),
'lo-co':bai_('lo-co',L('lo-co','G'),'dongdao',124,'kalimba^','saongat+kalimba^*.6',vong=3),
'bat-de':bai_('bat-de',L('bat-de','C'),'len',112,'saongat+tranh*.6','trung+saongat*.5'),
'chuyen':bai_('chuyen',L('chuyen','F'),'nghe',104,'trung+saothang*.6','kalimba+trung*.5',vong=3),
'danh-khang':bai_('danh-khang',D['di-cay'],'dongdao',108,'saothang+tranh*.6','trung+saothang*.5'),
'da-cau':bai_('da-cau',D['cay-bong'],'dongdao',112,'tranh+saothang*.6','trung+tranh*.6'),
'ca-kheo':bai_('ca-kheo',L('ca-kheo','G'),'nghich',106,'saothang','kenngat+saothang*.6'),
'bao-bo':bai_('bao-bo',L('bao-bo','C'),'nghich',120,'viongat^+trung*.5','kenngat+trung*.6'),
'cuop-co':bai_('cuop-co',L('cuop-co','Am'),'vat',126,'trumrung+tranh*.6+saothang*.5','saothang+trumrung*.6',vong=3,lufs=-17.5),
'nhay-sap':bai_('nhay-sap',D['inh-la'],'nui',108,'trung^+saothang*.5','saothang+trung^*.6',vong=4,lufs=-18),
'danh-du':bai_('danh-du',D['gio-bay'],'hoi',92,'nhi+tranh*.6','sao+nhi*.5',vang_=.28,lufs=-18.5),
'dau-vat':bai_('dau-vat',L('dau-vat','Dm'),'vat',112,'ken^*.9+tranh*.7','trum+tranh*.6',lufs=-17),
'day-gay':bai_('day-gay',D['xoe-hoa'],'nui',112,'saothang+trung*.6','trumrung+trung*.7',vong=4,lufs=-17.5),
'danh-phet':bai_('danh-phet',L('danh-phet','G'),'vat',122,'trumrung+tranh*.7','saothang+ken^*.5',lufs=-17),
'dung-dang':bai_('dung-dang',L('dung-dang','C'),'dongdao',104,'saothang','trung+saothang*.6',vong=3),
'keo-cua':bai_('keo-cua',L('keo-cua','F'),'nghe',96,'nhi*1.35','trung+nhi*.5',vong=3),
'bac-kim-thang':bai_('bac-kim-thang',D['bac-kim-thang'],'dongdao',108,'trung+saothang*.5','tranh+saothang*.7'),
'o-an-quan':bai_('o-an-quan',L('o-an-quan','Am'),'nghe',86,'tranh','kalimba+tranh*.5',vong=4,lufs=-20),
# Game 9x, 2k
'treu-cho':bai_('treu-cho',L('treu-cho','C'),'nghich',116,'kenngat+viongat*.6','saongat+kenngat*.5'),
'trom-oi':bai_('trom-oi',D['lu-la'],'len',96,'viongat+kalimba*.5','ocarina+viongat*.4'),
'be-ngo':bai_('be-ngo',L('be-ngo','G'),'len',102,'saongat','kalimba+saongat*.5'),
'tam-song':bai_('tam-song',L('tam-song','D'),'nuoc',108,'trungmem+saothang*.4','saothang+trungmem*.6',vong=3),
'phao-giay':bai_('phao-giay',L('phao-giay','C'),'hoi',122,'saothang+trung*.6','trumrung+saothang*.5',vong=3,lufs=-17.5),
'nem-bun':bai_('nem-bun',L('nem-bun','F'),'nghich',124,'trung+kenngat*.5','saothang+trung*.5',vong=3),
# Làm đồ chơi
'qua-cau-giay':bai_('qua-cau-giay',L('qua-cau-giay','G'),'nghe',96,'kalimba+ocarina*.6','trung+kalimba*.5',vong=4,lufs=-20.5),
'thuyen-giay':bai_('thuyen-giay',D['keo-chai'],'nuoc',80,'sao+trungmem*.7','sao+trungmem*.5',lufs=-20.5,vang_=.28),
'dien-thoai-ong-bo':bai_('dien-thoai-ong-bo',L('dien-thoai-ong-bo','C'),'nghe',92,'trung*.8+ocarina*.7','ocarina+trung*.5',lufs=-20.5),
'con-quay-bia':bai_('con-quay-bia',L('con-quay-bia','D'),'nghe',104,'tranh','kalimba+tranh*.5',vong=3,lufs=-20.5),
'trong-lon':bai_('trong-lon',D['trong-com'],'lon',104,'trung+saothang*.4','trung',vong=1,lufs=-19),
'phao-dat':bai_('phao-dat',L('phao-dat','F'),'nghich',96,'ocarina','trung+ocarina*.5',lufs=-20),
'trau-la':bai_('trau-la',L('trau-la','G'),'que',78,'sao','tranh+sao*.5',lufs=-20.5,vang_=.3),
'chong-chong':bai_('chong-chong',L('chong-chong','C'),'nuoc',100,'kalimba^','saothang*.8+kalimba^*.6',vong=3,lufs=-20.5),
'to-he':bai_('to-he',L('to-he','F'),'dongdao',96,'ocarina','saothang+ocarina*.5',vong=3,lufs=-20),
'tranh-dong-ho':bai_('tranh-dong-ho',L('tranh-dong-ho','Dm'),'nghe',84,'tranh','nhinhe+tranh*.5',lufs=-20.5,vang_=.28),
'mat-na':bai_('mat-na',L('mat-na','Am'),'mua',104,'saothang','trung+saothang*.6',lufs=-19.5),
'dieu-giay':bai_('dieu-giay',D['co-la'],'nghe',80,'sao+kalimba*.6','ocarina+kalimba*.5',lufs=-20.5,vang_=.3),
'den-lon':bai_('den-lon',L('den-lon','C'),'ru',84,'kalimba+ocarina*.5','sao+kalimba*.5',lufs=-20.5,vang_=.3,vong=3),
'den-ong-sao':ruoc_den,
# Đồ chơi ngày Tết
'bao-li-xi':bai_('bao-li-xi',L('bao-li-xi','G'),'dongdao',104,'tranh+saothang*.5','trung+tranh*.6',vong=3,lufs=-20),
'canh-dao':bai_('canh-dao',L('canh-dao','Dm'),'que',76,'sao','nhinhe*1.2+sao*.4',lufs=-20.5,vang_=.3),
'day-phao':bai_('day-phao',L('day-phao','F'),'hoi',118,'viongat^+saothang*.6','trumrung+trung*.6',vong=4,lufs=-18.5),
'mam-ngu-qua':bai_('mam-ngu-qua',L('mam-ngu-qua','Am'),'nghich',102,'kalimba+ocarina*.6','trung+kalimba*.5',vong=3,lufs=-20),
'neu-nho':bai_('neu-nho',L('neu-nho','D'),'hoi',96,'nhi*1.2+tranh*.6','sao+tranh*.5',lufs=-19.5,vang_=.26),
'qua-con':bai_('qua-con',D['xoe-hoa'],'nui',98,'trung^+ocarina*.5','saothang+trung^*.6',vong=3,cao=2,lufs=-19),
'dau-lan':bai_('dau-lan',L('dau-lan','C'),'mua',116,'trumrung+saothang*.7','saothang+chuongtay*.6+trumrung*.4',vong=3,lufs=-18),
'banh-chung':bai_('banh-chung',L('banh-chung','F'),'ru',80,'tranh+ocarina*.6','sao+kalimba*.4',lufs=-20.5,vang_=.3),
# Học toán
'keo-gau':bai_('keo-gau',L('keo-gau','D'),'nuoc',92,'trungmem+saothang*.55','sao+trungmem*.6',lufs=-20.5),
'dem-dan':bai_('dem-dan',L('dem-dan','G'),'dongdao',96,'trung+ocarina*.5','saothang*.8+trung*.6',vong=2,lufs=-20.5),
'di-cho':bai_('di-cho',L('di-cho','F'),'dongdao',98,'tranh','ocarina+tranh*.5',lufs=-20.5),
'cau-tre':bai_('cau-tre',L('cau-tre','Dm',cham=True),'ru',88,'nhinhe*1.5','sao+nhinhe*.4',vong=1,lufs=-20.5,vang_=.35),
'chia-banh':bai_('chia-banh',L('chia-banh','C'),'nghe',94,'chuongtay+kalimba*.6','trung+chuongtay*.5',vong=3,lufs=-20.5),
'ga-gay':bai_('ga-gay',L('ga-gay','G'),'que',82,'sao','trungmem+sao*.4',lufs=-20.5,vang_=.3),
}
if __name__=='__main__':
    a=sys.argv[1:]
    if a and a[0]=='xem':
        for t in DONG_DAO: print(t, tu_loi(DONG_DAO[t],'C',sum(map(ord,t))))
        sys.exit()
    if a and re.fullmatch(r'\d/\d',a[0]): i,n=map(int,a[0].split('/')); a=list(TAT)[i::n]
    for t in a or TAT: TAT[t]()
