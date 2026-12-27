# Đưa âm thanh đã dựng vào app: chép mp3 sang public/am, sinh bảng src/am/bang.ts và tệp ghi nguồn NGUON.txt.
import sys,os,json,glob,hashlib,shutil,subprocess
import numpy as np
RA=os.path.abspath(sys.argv[1]); APP=os.path.abspath(sys.argv[2]); LAM=os.path.dirname(os.path.abspath(__file__))
AM=os.path.join(APP,'public','am'); os.makedirs(os.path.join(APP,'src','am'),exist_ok=True)
h=hashlib.sha1()
for loai in ('nhac','nen','tieng'):
    d=os.path.join(AM,loai); os.makedirs(d,exist_ok=True); co=set()
    for f in sorted(glob.glob(os.path.join(RA,loai,'*.mp3'))): shutil.copyfile(f,os.path.join(d,os.path.basename(f))); co.add(os.path.basename(f)); h.update(open(f,'rb').read())
    for f in glob.glob(os.path.join(d,'*.mp3')):
        if os.path.basename(f) not in co: os.remove(f)
def giai(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar','44100','-'],capture_output=True,check=True).stdout,np.float32)
def dau(p): x=np.abs(giai(p)); return round(int(np.argmax(x>x[:44100].max()*.25))/44100,4)
doc=lambda t: json.load(open(t,encoding='utf-8'))
BO=['chung','san','nghe','thu','not']; bang={b:doc(f'{RA}/tieng/{b}.json') for b in BO}
ten=[t for b in BO for t in bang[b]]; assert len(ten)==len(set(ten)),'trùng tên tiếng'
dai=lambda loai: {os.path.basename(f)[:-4]:round(float(open(f).read()),4) for f in sorted(glob.glob(f'{RA}/{loai}/*.txt'))}
j=lambda o: json.dumps(o,separators=(',',':'))
kv=lambda o: '{ '+', '.join(f"'{k}': {j(v)}" for k,v in o.items())+' }'
s=f"""// Bảng này do cong-cu/am-thanh/duavao.py sinh ra, đừng sửa tay.
/** Đổi theo nội dung tệp, để máy người chơi không dùng nhầm bản cũ. */
export const BAN = '{h.hexdigest()[:8]}';
/** Độ dài đúng một vòng lặp, tính bằng giây. */
export const NHAC = {kv(dai('nhac'))} as const;
export const NEN = {kv(dai('nen'))} as const;
/** Lúc tiếng đầu tiên cất lên trong mỗi tệp, để bù độ trễ của bộ giải mã. */
export const DAU: Record<Bo, number> = {kv({b:dau(f'{RA}/tieng/{b}.mp3') for b in BO})};
export type Bo = {' | '.join(f"'{b}'" for b in BO)};
/** Mỗi tên có vài bản thu: [bắt đầu, dài]. */
export const TIENG = {{
"""+''.join(f"  {b}: {{\n"+''.join(f"    {k}: {j(v)},\n" for k,v in bang[b].items())+'  },\n' for b in BO)+"} as const;\n"
open(os.path.join(APP,'src','am','bang.ts'),'w',encoding='utf-8',newline='\n').write(s)
# Ghi nguồn
dung=set(); 
for b in BO: dung|=set(doc(f'{RA}/tieng/{b}_nguon.json'))
for f in glob.glob(f'{RA}/nen/*_nguon.json'): dung|=set(doc(f))
fsd=doc(os.path.join(LAM,'fsd_nguon.json')); ds=[]
for p in sorted(dung):
    if p.startswith('fsd/'):
        i=p.split('_')[-1].split('.')[0]; f=fsd[i]; ds.append(f"  {f['ten']}  |  {f['nguoi']}  |  https://freesound.org/s/{i}/")
lav=sorted({os.path.basename(p).split('__')[0].replace('_',' ') for p in dung if p.startswith('lav/')})
open(os.path.join(AM,'NGUON.txt'),'w',encoding='utf-8',newline='\n').write(f"""ÂM THANH CỦA XÓM NHỎ

Nhạc nền ({len(dai('nhac'))+len(glob.glob(os.path.join(AM,'su','*.mp3')))} bản) do Xóm Nhỏ tự soạn và tự phối, chơi bằng mẫu nhạc cụ thật.
Mỗi trò chơi, mỗi món đồ chơi, mỗi bài toán một bài riêng. Một số bài dựa trên dân ca, là vốn chung của mọi người: Trống cơm, Lý ngựa ô, Lý kéo chài,
Inh lả ơi, Cò lả, Đi cấy, Qua cầu gió bay, Xòe hoa, Lý cây bông, Lý lu là, Bắc kim thang, và các câu đồng dao, ca dao, thơ cổ đọc theo dấu giọng.
Bài của đèn ông sao là bài rước đèn tự soạn, không phải bài hát thiếu nhi đang còn bản quyền.
Tiếng động và tiếng nền được cắt, ghép, chỉnh từ các bản thu dưới đây. Tất cả đều thuộc phạm vi công cộng (CC0 1.0).

GIỌNG ĐỌC
  VieNeu-TTS v3 Turbo, giọng Ngọc Linh và các giọng miền Bắc đi kèm  |  https://github.com/pnnbao97/VieNeu-TTS  |  Apache 2.0

NHẠC CỤ (đàn tranh, đàn nhị, sáo, trống, chiêng, cồng, phách, mõ, dàn dây, kèn đồng...)
  VCSL và VSCO 2 Community Edition, Versilian Studios  |  https://github.com/sgossner  |  CC0 1.0

TIẾNG ĐỘNG
  Bộ sưu tập CC0 do lavenderdotpet tập hợp  |  https://github.com/lavenderdotpet/CC0-Public-Domain-Sounds  |  CC0 1.0
{chr(10).join('    '+x for x in lav)}

TIẾNG THU NGOÀI TRỜI (Freesound, CC0 1.0), lấy qua bộ dữ liệu FSD50K
  FSD50K: Eduardo Fonseca, Xavier Favory, Jordi Pons, Frederic Font, Xavier Serra (Đại học Pompeu Fabra), CC BY 4.0, https://zenodo.org/record/4060432
{chr(10).join(ds)}
""")
print('tiếng',len(ten),'| nguồn Freesound',len(ds),'| lav',lav)
