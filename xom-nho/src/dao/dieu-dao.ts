// Con diều sáo mang đi khắp làng, dùng chung cho trò Thả diều và món Diều sáo Việt Nam. Luật dây, giật, giữ yên lấy từ games/luat-dieu.ts.
// Tới gần gốc cây, cột, bụi tre hay tường nhà thì buộc dây vào đó được, rồi thong thả đi quanh mà ngắm.
import { Mesh, MeshBasicMaterial, TorusGeometry, Vector3 } from 'three';
import { saoDieu } from '../am/sao-dieu.ts';
import { phat } from '../audio.ts';
import { dieuCua } from '../games/canh-dieu.ts';
import { DieuBay } from '../games/dieu-bay.ts';
import { vatThat } from '../games/duong-lang/vat-that-3d.ts';
import { LuatDieu, MUC_DIEU } from '../games/luat-dieu.ts';
import { NhinDieu } from '../games/nhin-dieu.ts';
import { lan, muot, nenDat, type Loai } from './do-cam.ts';
import { GioDieu } from './gio-dieu.ts';

const { PI, abs, atan2, exp, hypot, max, min, sin } = Math, TAU = PI * 2;
const lechGoc = (a: number) => a - TAU * Math.round(a / TAU);
/** Với tay buộc được vật cách chừng này mét; buộc rồi thì đi quanh được chừng này mét. */
const TAM_BUOC = 1.9, TAM_DI = 15;
/** Hình trên các nút phụ của con diều: buộc dây vào cọc, diều đứng im, và giật dây lên xuống. */
const HINH_BUOC = '<svg viewBox="0 0 32 32" stroke="#2b1d15" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M8 2h7v28H8z" fill="#b98350"/><path d="M6 13q5 4 11 0M6 18q5 4 11 0M17 14Q25 13 30 3M17 17q7 3 5 11" fill="none" stroke="#c23a24" stroke-width="3.200"/></svg>', HINH_GIU = '<svg viewBox="0 0 32 32" fill="#e5432c" stroke="#2b1d15" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M2 17Q8 4 16 4t14 13q-8-3-14 2-6-5-14-2z"/><path d="M12.500 23v6M19.500 23v6" stroke-width="3.500"/></svg>', HINH_GIAT = '<svg viewBox="0 0 32 32" fill="#1f6f63" stroke="#2b1d15" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M16 2l7 8h-4v4h-6v-4H9zM16 30l7-8h-4v-4h-6v4H9z"/></svg>';
const HINH_NHIN = '<svg viewBox="0 0 32 32" stroke="#2b1d15" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M2 21Q16 7 30 21 16 35 2 21z" fill="#fffdf6"/><circle cx="16" cy="21" r="5" fill="#1f6f63"/><circle cx="16" cy="22" r="1.500" fill="#2b1d15"/><path d="M5 9q5-7 11-7t11 7q-7-1-11 2-4-3-11-2z" fill="#e5432c"/></svg>';

export const DIEU_DAO: Loai = {
  nut: 'Nhả dây', hinh: 'dieu', moi: 'Giữ nút đỏ để nhả dây, rồi chạy cho dây căng lại, diều sẽ vọt lên!', dieu: true, tuHat: true, cao: 0.6, xa: 1.18, goc: 0.3, sau: true, vat: ['cuon'], phu: [{ ten: 'Buộc dây', hinh: HINH_BUOC }, { ten: 'Giữ yên', hinh: HINH_GIU }, { ten: 'Giật', hinh: HINH_GIAT }, { ten: 'Góc nhìn', hinh: HINH_NHIN }],
  tao(d) {
    const loi = lan(['Nhả thêm dây, diều bay xa nữa nào!', 'Chạy đi cho dây căng lên!', 'Nghe kìa, tiếng sáo vi vu!']);
    return (c) => {
      const mau = dieuCua(0), L = new LuatDieu({ ...MUC_DIEU[0], cang: 0.5, chiu: 12 }), D = new DieuBay(d.K.scene, mau, d.yeu, 1.05), sao = saoDieu(() => {}), cuon = d.nhom(1, vatThat('cuon', 1.4)), G = new GioDieu(), N = new NhinDieu(); let nha = false, dayT = 0, ben = 1;
      const nutB = new Vector3(), treo = new Vector3(), chan = new Vector3(), goc = new Vector3(), P = new Vector3(), T = new Vector3(), vong = d.them(new Mesh(new TorusGeometry(0.055, 0.017, 7, 16), new MeshBasicMaterial({ color: '#efe6d0' }))); let buoc = false, kB = 0, lai = 0, nhac = 0, soi = 0, gan = false, daChi = false; vong.visible = false; d.khiDon.push(() => { vong.geometry.dispose(); (vong.material as MeshBasicMaterial).dispose(); });
      const buocDay = (q: typeof c) => {
        if (buoc) { if (hypot(q.x - nutB.x, q.z - nutB.z) > TAM_BUOC + 0.9) { d.chu('Lại gần chỗ buộc rồi cởi nhé!'); return; } buoc = false; lai = 4; L.giuYen(false); phat('day', { to: 0.4 }); d.chu('Cởi dây rồi, diều bay tiếp!'); return; }
        const g = d.choBuoc(q.x, 1.12, q.z, TAM_BUOC); if (!g) { d.chu('Lại gần gốc cây, cái cột rồi buộc nhé!'); return; } if (!L.giuYen(true)) { d.chu('Cho diều lên cao đã nhé!'); return; }
        const dx = q.x - g.x, dz = q.z - g.z, l = hypot(dx, dz) || 1; nutB.set(g.x + (dx / l) * 0.03, g.y, g.z + (dz / l) * 0.03); treo.set(g.x + (dx / l) * 0.08, g.y - 0.28, g.z + (dz / l) * 0.08); chan.set(g.x, nenDat(g.x), g.z); vong.position.copy(nutB); vong.rotation.set(0, atan2(dx, dz), 0); buoc = true; nha = false; phat('day', { to: 0.4 }); phat('tre', { to: 0.4, tre: 0.15 }); d.chu('Buộc chắc rồi, thong thả ngắm diều thôi!', '#b9f07c');
      }; D.thu = 0.46; D.nhanh = 2.4; L.dai = 30; L.cao = 22; D.toi = d.dem; D.bam = 1; L.rong = 0.3; sao.tai(mau.so, true); sao.vao(); d.khiDon.push(() => { sao.tat(); D.don(); });
      return {
        troi: D.tam, nhin: { N, huong: () => D.gio },
        tu: (q) => { if (buoc && kB < 1) { for (const i of [0, 1]) q.ng.tay[i].rotation.set(-1.32 + sin(d.t * 17 + i * 2) * 0.16, 0, i ? -0.22 : 0.22); } else if (buoc) { if (q.v < 0.25) q.ng.dau.rotation.x = -0.36; } else D.tay(q.ng, L, d.dt, q.v > 0.25 ? 1 : 0, lechGoc(D.gio - q.h)); },
        tenPhu: () => [buoc ? 'Cởi dây' : 'Buộc dây', L.yen && !buoc ? 'Bay tiếp' : 'Giữ yên', 'Giật', 'Góc nhìn'],
        sangPhu: () => (gan && !buoc ? 0 : -1),
        tick(q) {
          if (buoc && abs(q.z - nutB.z) > TAM_DI) { q.z = nutB.z + (q.z > nutB.z ? TAM_DI : -TAM_DI); if (d.t > nhac) { nhac = d.t + 5; d.chu('Dây còn buộc ở kia, cởi ra rồi hãy đi tiếp nhé!'); } }
          if ((soi -= d.dt) <= 0) { soi = 0.3; gan = !buoc && L.cao >= 12 && !!d.choBuoc(q.x, 1.12, q.z, TAM_BUOC); if (gan && !daChi) { daChi = true; d.chu('Buộc dây vào đây được này!', '#ffd23f'); } }
          G.buoc(d, q); lai = max(0, lai - d.dt); if (!buoc) D.gio += lechGoc(G.gio - D.gio) * (lai ? 1 - exp(-d.dt / 0.7) : 1); // buộc rồi thì gió thổi nguyên một chiều, cởi ra mới xoay dần theo bé
          kB = max(0, min(1, kB + (buoc ? d.dt : -d.dt) / 0.6)); const e = muot(kB); goc.lerpVectors(G.goc, chan, e); P.lerpVectors(q.P, nutB, e); T.lerpVectors(q.T, treo, e); vong.visible = kB > 0.6; const chay = min(1, q.v / 3); L.buoc(d.dt, { nha: nha && !L.yen && L.dai < 260, chay, xa: max(-0.3, G.xa), ngang: 0 }, (e) => { if (e === 'chamdat') { L.tungLai(); d.chu('Tung diều lên lại nào!'); } });
          L.x += (0 - L.x) * min(1, d.dt * 0.6); N.buoc(d.dt); D.thu = 0.46 + 0.4 * N.k; D.doc = 0.45 + 0.4 * N.k; D.tiLe = 1 - 0.25 * N.k; D.buoc(d.dt, L, goc, P, T, d.K.cam); dayT += nha && !L.yen ? d.dt * 15 : 0; cuon.position.copy(T); cuon.rotation.set(0, kB > 0.5 ? PI / 2 : q.h + dayT, PI / 2);
          const g = d.K.cam.position; sao.chinh(min(1, 0.2 + L.cao / 150), min(1, 0.25 + L.luong * 0.5 + abs(L.ny) * 0.2), max(-0.8, min(0.8, (D.tam.x - g.x) / 9)));
        },
        giu(nhan) { if (buoc) { if (nhan) d.chu('Cởi dây ra đã nhé!'); return; } nha = nhan; if (nhan && L.yen) L.giuYen(false); },
        kich() { if (buoc) return; phat('vut', { to: 0.3, cao: -6 }); return loi(); },
        phu(i, nhan, q) {
          if (i === 0) { if (nhan) buocDay(q); return; }
          if (i === 3) { if (nhan) { d.chu(N.doi(), '#cfeeff'); phat('vut', { to: 0.35, cao: N.kieu ? 3 : -2 }); } return; }
          if (i === 2) { if (buoc && hypot(q.x - nutB.x, q.z - nutB.z) > TAM_BUOC + 0.9) { if (nhan) d.chu('Lại gần chỗ buộc mới giật được dây'); return; } if (nhan) { ben = -ben; L.ky = 0.7; L.giat(ben * 0.7, 1, 0.8); phat('vut', { to: 0.55, cao: -3 }); phat('day', { to: 0.3 }); } else { L.ky = 0; L.giat(0, -1, 0.35); } return; }
          if (!nhan) return; if (buoc) { d.chu('Dây đang buộc rồi, diều đứng im đấy!'); return; } if (L.yen) { L.giuYen(false); d.chu('Diều bay tiếp!'); } else if (L.giuYen(true)) { phat('nhat', { to: 0.6 }); d.chu('Diều đứng im!', '#b9f07c'); } else d.chu('Cho diều lên cao đã nhé!');
        },
      };
    };
  },
};
