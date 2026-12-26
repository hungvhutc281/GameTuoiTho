// Bài hát hợp với từng chuyện. Nhạc của người ta thì không chép về: bấm nghe là mở trình phát nhúng chính thức của YouTube, ca sĩ vẫn được tính lượt xem.
import { ngungNhac } from '../audio.ts';
import { chuyenDaTai } from './kich-ban.ts';

/** Mã video, tên bài, người hát. Chọn kênh của ca sĩ hoặc đài truyền hình; đã thử từng bài là cho nhúng. */
type Bai = readonly [ma: string, ten: string, ai: string];
const LAC_HONG: Bai = ['vfn6Vb8b_JQ', 'Dòng máu Lạc Hồng', 'Truyền hình Hà Tĩnh'], ONG_CHA: Bai = ['pgmUCOKu9iY', 'Dòng máu Lạc Hồng', 'Đan Trường'];
const BACH_DANG: Bai = ['lEDzHvQ6i9U', 'Bạch Đằng Giang', 'Truyền hình Quảng Ninh'], DIEN_HONG: Bai = ['XA2ljDT3O-c', 'Hội nghị Diên Hồng', 'Phạm Ngọc Lân'];
const BAI: Record<string, Bai> = {
  'con-rong-chau-tien': LAC_HONG, 'van-lang': LAC_HONG, 'co-loa': ONG_CHA, 'ba-trieu': ONG_CHA, 'van-xuan': ONG_CHA, 'phung-hung': ONG_CHA, 'dinh-bo-linh': ONG_CHA, 'ham-nghi': ONG_CHA,
  'thanh-giong': ['yocHBdzjb_0', 'Phù Đổng Thiên Vương', 'Đức Phúc'], 'hai-ba-trung': ['ZJUyhVitqwk', 'Dòng Hát Giang nhớ mãi', 'nhóm Mắt Ngọc'],
  'ngo-quyen': BACH_DANG, 'le-hoan': BACH_DANG, 'tran-hung-dao': BACH_DANG, 'dien-hong': DIEN_HONG, 'tran-quoc-toan': DIEN_HONG,
  'doi-do': ['d8IabSUJQ_M', 'Người Hà Nội', 'Đài Hà Nội'], 'nhu-nguyet': ['dDY6oFk_7Rs', 'Nam quốc sơn hà', 'DTAP, Erik, Phương Mỹ Chi'], 'le-loi': ['1EMjke7-0kM', 'Truyền thuyết Hồ Gươm', 'Đăng Dương'],
  'quang-trung': ['l_HeE2cL9MY', 'Vua Quang Trung đại phá quân Thanh', 'nhạc Hoàng Thi Thơ'], 'kinh-thanh-hue': ['BVj-C6HIM_8', 'Huế thương', 'Vân Khánh'], 'hoang-sa': ['IK8lClTiyC4', 'Nơi đảo xa', 'Trọng Tấn'],
  'kim-dong': ['_ul3hii6kYc', 'Nhớ con Kim Đồng', 'An Hiếu'], 'ba-dinh': ['wMNlubEz3zs', 'Ba Đình nắng', 'Đăng Dương'], 'dien-bien-phu': ['Ip5akPL_e0o', 'Hò kéo pháo', 'Văn công Quân đội'],
  'mu-rom': ['V7lnrwHd1Ew', 'Ai yêu Bác Hồ Chí Minh hơn thiếu niên nhi đồng', 'Nhà Văn hóa Thanh niên'], 'thong-nhat': ['T2G4LTzgC2A', 'Như có Bác trong ngày đại thắng', 'Thanh Hoa'],
  'so-gao': ['YchlPyUJhPY', 'Hạt gạo làng ta', 'Voi TV'], 'hom-nay': ['S5TtIKDrqAo', 'Việt Nam ơi', 'Minh Beta'],
};

/** Chuyện viết sau thì ghi bài hát ở dòng hat: trong tệp chuyện. */
const baiCua = (id: string): Bai | undefined => BAI[id] ?? chuyenDaTai(id)?.hat;

export const nutHat = (id: string) => (baiCua(id) ? `<button class="btn nut-hat" data-hat><i aria-hidden="true">♪</i> Bài hát: ${baiCua(id)![1]}</button>` : '');

/** Mở trình phát, nhạc của app nghỉ cho tới khi đóng lại. */
export function moHat(id: string, xong: () => void) {
  const [ma, ten, ai] = baiCua(id)!, d = document.createElement('dialog'); d.className = 'hat'; d.setAttribute('aria-label', `Bài hát ${ten}`);
  d.innerHTML = `<div class="hat-khung"><iframe src="https://www.youtube-nocookie.com/embed/${ma}?autoplay=1&playsinline=1&rel=0" title="${ten}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
    <div class="hat-duoi"><p><b>${ten}</b><small>${ai} · <a href="https://www.youtube.com/watch?v=${ma}" target="_blank" rel="noopener">Mở trên YouTube</a></small></p><button class="btn main">Nghe xong</button></div>`;
  ngungNhac(true); d.querySelector('button')!.onclick = () => d.close();
  d.onclose = () => { d.remove(); ngungNhac(false); xong(); };
  document.body.append(d); d.showModal(); return () => { if (d.open) d.close(); };
}
