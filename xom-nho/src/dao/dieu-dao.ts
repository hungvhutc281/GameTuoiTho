// Con diều sáo mang đi khắp làng, dùng chung cho trò Thả diều và món Diều sáo Việt Nam. Luật dây, giật, giữ yên lấy từ games/luat-dieu.ts.
import { Vector3 } from 'three';
import { saoDieu } from '../am/sao-dieu.ts';
import { phat } from '../audio.ts';
import { dieuCua } from '../games/canh-dieu.ts';
import { DieuBay } from '../games/dieu-bay.ts';
import { vatThat } from '../games/duong-lang/vat-that-3d.ts';
import { LuatDieu, MUC_DIEU } from '../games/luat-dieu.ts';
import { lan, type Loai } from './do-cam.ts';

const { PI, abs, max, min, exp } = Math, TAU = PI * 2;
const lechGoc = (a: number) => a - TAU * Math.round(a / TAU);
/** Hình trên hai nút phụ của con diều: diều đứng im, và giật dây lên xuống. */
const HINH_GIU = '<svg viewBox="0 0 32 32" fill="#e5432c" stroke="#2b1d15" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M2 17Q8 4 16 4t14 13q-8-3-14 2-6-5-14-2z"/><path d="M12.500 23v6M19.500 23v6" stroke-width="3.500"/></svg>', HINH_GIAT = '<svg viewBox="0 0 32 32" fill="#1f6f63" stroke="#2b1d15" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M16 2l7 8h-4v4h-6v-4H9zM16 30l7-8h-4v-4h-6v4H9z"/></svg>';

export const DIEU_DAO: Loai = {
  nut: 'Nhả dây', hinh: 'dieu', moi: 'Giữ nút đỏ để nhả dây, rồi chạy cho dây căng lại, diều sẽ vọt lên!', dieu: true, tuHat: true, cao: 0.6, xa: 1.18, goc: 0.3, sau: true, vat: ['cuon'], phu: [{ ten: 'Giữ yên', hinh: HINH_GIU }, { ten: 'Giật', hinh: HINH_GIAT }],
  tao(d) {
    const loi = lan(['Nhả thêm dây, diều bay xa nữa nào!', 'Chạy đi cho dây căng lên!', 'Nghe kìa, tiếng sáo vi vu!']);
    return (c) => {
      const mau = dieuCua(0), L = new LuatDieu({ ...MUC_DIEU[0], cang: 0.5, chiu: 12 }), D = new DieuBay(d.K.scene, mau, d.yeu, 1.05), sao = saoDieu(() => {}), cuon = d.nhom(1, vatThat('cuon', 1.4)), G = new Vector3(); let nha = false, dayT = 0, ben = 1; D.thu = 0.46; D.nhanh = 2.4; L.dai = 30; L.cao = 22; D.toi = d.dem; D.gio = c.h; L.rong = 0.3; sao.tai(mau.so, true); sao.vao(); d.khiDon.push(() => { sao.tat(); D.don(); });
      return {
        tu: (q) => D.tay(q.ng, L, d.dt, q.v > 0.25 ? 1 : 0, lechGoc(D.gio - q.h)),
        tick(q) {
          D.gio += lechGoc(q.h - D.gio) * (1 - exp(-d.dt * (q.v > 0.4 ? 1.1 : 0.5))); const chay = min(1, q.v / 3); L.buoc(d.dt, { nha: nha && !L.yen && L.dai < 260, chay, xa: 0.5, ngang: 0 }, (e) => { if (e === 'chamdat') { L.tungLai(); d.chu('Tung diều lên lại nào!'); } });
          L.x += (0 - L.x) * min(1, d.dt * 0.6); G.set(q.x, 0, q.z); D.buoc(d.dt, L, G, q.P, q.T, d.K.cam); dayT += nha && !L.yen ? d.dt * 15 : 0; cuon.position.copy(q.T); cuon.rotation.set(0, q.h + dayT, PI / 2);
          const g = d.K.cam.position; sao.chinh(min(1, 0.2 + L.cao / 150), min(1, 0.25 + L.luong * 0.5 + abs(L.ny) * 0.2), max(-0.8, min(0.8, (D.tam.x - g.x) / 9)));
        },
        giu(nhan) { nha = nhan; if (nhan && L.yen) L.giuYen(false); },
        kich() { phat('vut', { to: 0.3, cao: -6 }); return loi(); },
        phu(i, nhan) {
          if (i === 1) { if (nhan) { ben = -ben; L.ky = 0.7; L.giat(ben * 0.7, 1, 0.8); phat('vut', { to: 0.55, cao: -3 }); phat('day', { to: 0.3 }); } else { L.ky = 0; L.giat(0, -1, 0.35); } return; }
          if (!nhan) return; if (L.yen) { L.giuYen(false); d.chu('Diều bay tiếp!'); } else if (L.giuYen(true)) { phat('nhat', { to: 0.6 }); d.chu('Diều đứng im!', '#b9f07c'); } else d.chu('Cho diều lên cao đã nhé!');
        },
      };
    };
  },
};
