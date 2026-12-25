# Lập danh sách tải: nhạc cụ (VCSL, VSCO), hiệu ứng (lavender), tiếng đời thật (FSD50K, chỉ CC0)
import json,re,urllib.parse,sys
am='../am/'
def cay(f):
    t=json.load(open(am+f)); t=t['tree'] if isinstance(t,dict) else t
    return [x['path'] for x in t if x['path'].lower().endswith(('.wav','.ogg','.mp3','.flac'))]
V,O,A=cay('vcsl.json'),cay('vsco.json'),cay('tr_lav.json')
ra=[]
def them(kho,ds,mau,dich):
    n=0
    for p in ds:
        if re.search(mau,p):
            g={'V':'https://raw.githubusercontent.com/sgossner/VCSL/master/','O':'https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/','A':'https://raw.githubusercontent.com/lavenderdotpet/CC0-Public-Domain-Sounds/main/'}[kho]
            ten=re.sub(r'[^A-Za-z0-9._-]','_',p.split('/')[-1].replace('#','s'))
            if dich=='lav': ten=re.sub(r'[^A-Za-z0-9]+','_',p.split('/')[0])+'__'+ten; d=f'../tai/lav/{ten}'
            else: d=f'../tai/nhaccu/{dich}/{ten}'
            ra.append((g+urllib.parse.quote(p),d)); n+=1
    print(dich,mau[:60],n)
Z='Chordophones/Zithers/Dan Tranh/'
them('V',V,Z+r'Normal/.*_(mf|f)_1','tranh'); them('V',V,Z+r'Vibrato/.*_(mf|ff)_1','tranhrung'); them('V',V,Z+'Tremolo/','tranhve'); them('V',V,Z+'Gliss/','tranhvuot')
I='Idiophones/Struck Idiophones/'
them('V',V,I+'Slit Drum/','mo'); them('V',V,I+'Woodblock/','phach'); them('V',V,I+'Claps/','votay'); them('V',V,I+'Gong 1/','cong'); them('V',V,I+'Claves/','song'); them('V',V,I+'Finger Cymbals/','chum'); them('V',V,I+'Clash Cymbals 1/cymbal_crash1_(ff2|mf1|short1|mp1)','xoa'); them('V',V,I+'Balafon/Trad.*vl[23]','trung'); them('V',V,I+'Balafon/Soft.*vl2','trungmem')
them('V',V,I+'Cowbells/.*(Normal|Muted)','mochuong'); them('V',V,I+'Hand Chimes/','chuongtay'); them('V',V,I+'Ratchet/','coc'); them('V',V,I+'Slapstick/','quat'); them('V',V,I+'Guiro/','gao')
them('V',V,'Plucked Idiophones/Kalimba, Kenya/','kalimba'); them('V',V,'Struck Membranophones/Frame Drum/','trongcon'); them('V',V,'Baroque Tenor Recorder/SusVib','tieu'); them('V',V,'Ball Whistle/','coi'); them('V',V,'Ocarina, Typical/Sustains/SusVib','ocarina')
E='VSCO 1 Percussion/drums/other/ethnic/giant'
them('O',O,E,'trongcai'); them('O',O,'VSCO 1 Percussion/varMetal/Gong/gong_hit_(f|mf|mp|p|fff)\\.wav','chieng')
them('O',O,'F Horn/sus/.*_v[23]_','ken'); them('O',O,'F Horn/stac/.*_v[23]_rr1','kenngat'); them('O',O,'Trumpet/sus/.*_v3_','trum'); them('O',O,'Trumpet/susvib/.*_v2_','trumrung'); them('O',O,'Trumpet/stac/.*_v3_rr1','trumngat')
them('O',O,'Tenor Trombone/sus/.*_v[23]_','trom'); them('O',O,'Tenor Trombone/stac/.*_v3_rr1','tromngat'); them('O',O,'Brass/Tuba/sus/.*_v[23]_','tuba')
them('O',O,'Woodwinds/Flute/(susvib|expvib)/','sao'); them('O',O,'Woodwinds/Flute/susNV/.*_v1_','saothang'); them('O',O,'Woodwinds/Flute/stac/.*rr?1','saongat')
them('O',O,'Violin Section/susVib/.*_v2','vio'); them('O',O,'Violin Section/susVib/.*_v1','vionhe'); them('O',O,'Violin Section/Spic/.*_v2_rr[12]','viongat'); them('O',O,'Violin Section/Trem/.*_v2','violay'); them('O',O,'Violin Section/Pizz/.*_v1_rr1','viobung')
them('O',O,'Viola Section/susvib/.*_v1','viola'); them('O',O,'Cello Section/susvib/.*_v3','cel'); them('O',O,'Cello Section/susvib/.*_v1','celnhe'); them('O',O,'Cello Section/spic/.*_v2_RR[12]','celngat')
them('O',O,'Solo Contrabass/SusNV/.*_v3','bas'); them('O',O,'Solo Contrabass/Pizz/.*_v1_rr1','basbung'); them('O',O,'Solo Violin/Arco Vib/.*_[fp]\\.','nhi'); them('O',O,'Percussion/Timpani/.*(Hit_v[34]_rr1|Roll_v3)','dinhnhi'); them('O',O,'Strings/Harp/','hac')
them('O',O,'Cymbals/susp/.*(roll2_cresc|roll1|softmall_mp|softmall_f\\.)','lachxa'); them('O',O,'Cymbals/clash/','lachxa'); them('O',O,'drums/snare/drum3_marching/','trongquan'); them('O',O,'log_drum/.*','molon')
for m in ['^kenney_impactsounds/Audio/','^kenney_rpgaudio/Audio/','^kenney_interfacesounds/Audio/(back|bong|click|close|confirmation|drop|open|pluck|scratch|select|switch|tick|toggle|maximize|minimize)','^40-cc0-water','^75-cc0-breaking','^25-CC0-mud','^Micro Pack - Organic','^bb - Japanese','^bb - Books','^Micro Pack - Paper','^Micro Pack - Small Can','^100-CC0-wood-metal-SFX/(wood|hammer|tools)','^80-CC0-RPG-SFX/(blade|book|item_stone|item_wood|stones|wood|item_gem)','^100-CC0-SFX/(gong|pot|wooden|paper|bell|plop|splash)','^100-cc0-sfx-2/sfx100v2_(air|footstep|stones|wood|loop_water|thunder)','^bb - Bottle','^bb - Slide']: them('A',A,m,'lav')
info={**json.load(open(am+'dev_info.json',encoding='utf8')),**json.load(open(am+'eval_info.json',encoding='utf8'))}
dev=info and json.load(open(am+'dev_info.json',encoding='utf8'))
F={
 'treem':[36938,244331,244332,371342,428504,178419,244184,340962,190894,156200,423003,371344,397317,188209,416703,165898,350430,61503],
 'damdong':[346685,346689,139971,139973,81194,82800,340963,340964,340965,184416,252295,274516,333420,333411,45604,45605,45603],
 'votay':[277019,277020,277021,277022,242224,333386,138111,138114,241742,241985,432327,432330],
 'thu':[371216,294464,245830,240231,429706,233092,233095,233097,200330,155145,200333,188182,385913,253871,273911,103049,149092,414659,274216,344118,233128,233127,233130,233133,177253,149024,175356,165532,197212,171707,350413,350417,233120,400576],
 'con':[146033,220281,129678,162438,134772,243044,165564,268954,20062],
 'chim':[427085,431746,431748,431751,346302,334520,148155,241333,164475,164476,240469],
 'nuoc':[121351,394304,412748,146008,419929,403047,403048,403049,98454,363118,363117,333923,425072,425073,387225,323638,418099,202898,316585,320330,399577,381155,249911],
 'gio':[371717,371719,380941,386574,85570,379468,280205,382654,389170,95264],
 'cua':[237323,118031,404060,402557,9886,333288,419928,386222,386223,386224],
 'chan':[335176,335181,419931,274679,411148,397332,319224,319225,376797,74924,48248],
 'lua':[418274,150359,371781,234550,140715],
 'nguoi':[232472,324895,333398,333399,333402,249807,363586],
 'gio2':[59990,59992,59994,59995,60001,60002,60003,60004,60005,60007,60009,60011,395264,395265,395266,395336,395339,395341,395342,395352,395353,395368,389771,394178,394180,394185,427823,249160],
 'vo':[194682,194683,194684,194685,430702,367448],
 'go':[133123,349263,349265,144943,380642,380643,406274,354103,378287,406093,346695,346692,346693,389665],
 'cot':[125956,273466,95264,175410],
 'dong':[319631,362760,329031,218468,271626,131348,148849,271370,59992],
 'giay':[237317,394769,378393,397608,397609,418903,418905,211001,137256,335516,46624,46629,409608,270360,360786],
 'phao':[232285,276968,73538,367622],
}
ghi={}
for loai,ds in F.items():
    for k in ds:
        k=str(k)
        if k not in info: print('khong co',k); continue
        assert 'zero' in info[k]['license'],k
        t='dev' if k in dev else 'eval'
        ra.append((f'https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/{t}/{k}.wav',f'../tai/fsd/{loai}_{k}.wav')); ghi[k]=dict(ten=info[k]['title'],nguoi=info[k]['uploader'],gp=info[k]['license'],loai=loai)
json.dump(ghi,open('fsd_nguon.json','w',encoding='utf8'),ensure_ascii=False,indent=0)
print('tong',len(ra))
open('tai.tsv','w',encoding='utf8',newline='\n').write(''.join(f'{u}\t{d}\n' for u,d in dict.fromkeys(ra)))
