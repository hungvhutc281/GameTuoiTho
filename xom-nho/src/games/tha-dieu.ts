// Thả diều: làm con diều sáo của mình trước (xuong-dieu.ts), rồi ra đồng thả trong cảnh 3D xoay nhìn được khắp bốn phía.
// Nhả dây thì dây thõng xuống, chạy cho dây căng lại là diều vọt lên; giật dây thì diều nhấp nhả theo tay; lên cao vừa ý thì giữ cho diều đứng im. Luật ở luat-dieu.ts.
// Dọc đường có bụi tre, cọc, nhà nhỏ buộc được dây (cho-buoc.ts): buộc xong thì rảnh tay đi quanh, ngồi ngắm diều.
import { Color, Mesh, MeshBasicMaterial, SRGBColorSpace, Sprite, SpriteMaterial, Texture, TorusGeometry, Vector3 } from 'three';
import { saoDieu } from '../am/sao-dieu.ts';
import { nhacDoan } from '../am/phoi.ts';
import { INK, type Ctx } from '../art/figures.ts';
import { can, phat, sfx } from '../audio.ts';
import { choCan, co as coNut, le, veCan } from '../engine/can.ts';
import { mayYeu } from '../engine/loop.ts';
import { play, type Game, type Info, type Stage } from '../engine/shell.ts';
import { Joy, TAU, clamp, lerp } from '../engine/util.ts';
import { ThuSong } from '../thu/song.ts';
import { MAY, NOI, PHIEN_DIEU, dieuCua, veDieuMau } from './canh-dieu.ts';
import { choGan, veChoBuoc, type ChoBuoc } from './cho-buoc.ts';
import { DatXa } from './dat-xa.ts';
import { DenDem, veDen } from './den-dem.ts';
import { DieuBay } from './dieu-bay.ts';
import { BIEN, buiTre, denCua, khucDan, type Den, type Vung } from './duong-lang/canh.ts';
import { BAN_CHAY } from './duong-lang/cuoc-chay.ts';
import { KhungDuong, TROI, type VeKhuc } from './duong-lang/khung-duong.ts';
import { trong, veNutTron, type Nut } from './duong-lang/nut-bam.ts';
import type { Nguoi } from './duong-lang/nguoi3d.ts';
import { vatThat } from './duong-lang/vat-that-3d.ts';
import { hat } from './tron-tim-xom/mon.ts';
import { chuTo, vua } from './duong-lang/ve-tren.ts';
import { CAO_GIU, LuatDieu, MET, MUC_DIEU, TroiDieu, type VatTroi } from './luat-dieu.ts';
import { NhinDieu, chiNguoi } from './nhin-dieu.ts';
import { moXuong } from './xuong-dieu.ts';

const { PI, sin, cos, min, max, exp, hypot, atan2, abs, round, floor, sign, tan } = Math;
const gan = (a: number) => a - TAU * round(a / TAU), CHAM = matchMedia('(pointer: coarse)').matches;
const sao = saoDieu(() => nhacDoan({ nhac: 'tha-dieu', nen: 'gio' })); // không tải được tiếng sáo thì nghe nhạc nền như trước

/** Sân khấu giữ lại giữa các ván cho khỏi dựng lại làng. */
interface San { K: KhungDuong; be: Map<number, Nguoi>; canh: number; may: Texture | null; dieu: DieuBay | null; chim: ThuSong[]; cum: Sprite[]; vong: Mesh[]; cuon: ReturnType<typeof vatThat>; /** Mấy vòng dây quấn trên cọc. */ quan: Mesh; /** Chim, mây, vòng gió đã được máy nạp sẵn chưa. */ am: boolean; /** Đất ở xa, chỉ hiện khi nhìn từ trên con diều. */ xa: { canh: number; d: DatXa } | null; /** Đèn, trăng sao ban đêm, và chỗ từng ngọn đèn của mỗi khúc đường. */ den: DenDem | null; ngon: Map<string, Den[]> }
let san: San | null = null;
/** Đi sang hai bên được bao xa ở từng nơi. */
const LE = 2.35;
/** Góc máy lúc đầu: lệch sang bên một chút để thấy sợi dây võng xuống hay căng lên. */
const A0 = 0.34;

/** Mỗi nơi có mấy kiểu khúc đường. */
const soKieu = (id: string, v: Vung) => (id === 'tre' ? 4 : BIEN[v] ?? 6);
/** Nặn từng chút một, chỉ trong lúc nặn khúc này thì nhà cửa mới ghi đèn vào `ds`. */
function* gomDen(g: Generator<void>, ds: Den[]): Generator<void> { for (;;) { denCua.ds = ds; let q: IteratorResult<void>; try { q = g.next(); } finally { denCua.ds = null; } if (q.done) return; yield; } }
/** Bãi thả diều: cảnh quen của làng nhưng bỏ cột điện, dây cờ cho trời thoáng; bụi tre thì mọc lùi vào hai bên; có chỗ buộc dây ở mép đường. */
const khucDieu = (id: string, v: Vung, i: number, dem: Map<string, Den[]> | null): [string, VeKhuc] => { const n = soKieu(id, v), so = ((i % n) + n) % n; return [`bai-${dem ? 'dem-' : ''}${id}${so}`, function* (c) { if (dem) { const ds: Den[] = []; dem.set(id + so, ds); yield* gomDen(khucDan(c, v, so, true), ds); yield* veDen(c, id, so, hat(5081 + so * 37), ds); } else yield* khucDan(c, v, so, true); yield* veChoBuoc(c, id, so, hat(4177 + so * 29)); if (id !== 'tre') return; const r = hat(771 + so * 13); for (let k = 0; k < 6; k++) { buiTre(c, r, (k % 2 ? 1 : -1) * (6.6 + r() * 4.2), -2 - k * 3.7 - r() * 1.4, 5.2 + r() * 1.6); yield; } }]; };

/** Một đám mây cắt từ tờ ảnh may.webp. */
function maySprite(S: San, k: keyof typeof MAY): Sprite {
  const [x, y, w, h] = MAY[k], m = new SpriteMaterial({ transparent: true, depthWrite: false, fog: false, opacity: 0 }), s = new Sprite(m); s.userData.ti = h / w; s.renderOrder = 2; s.frustumCulled = false; m.visible = false;
  const gan_ = (t: Texture) => { const q = t.clone(), H = (t.image as HTMLImageElement).height; q.offset.set(x / 1164, 1 - (y + h) / H); q.repeat.set(w / 1164, h / H); q.needsUpdate = true; m.map = q; m.needsUpdate = true; m.visible = true; m.opacity = 1; };
  if (S.may) gan_(S.may); else void taiMay(S).then((t) => t && gan_(t)); S.K.scene.add(s); return s;
}
let choMay: Promise<Texture | null> | null = null;
const taiMay = (S: San) => (choMay ??= new Promise((xong) => { const a = new Image(); a.onload = () => { const t = new Texture(a); t.colorSpace = SRGBColorSpace; t.needsUpdate = true; S.may = t; xong(t); }; a.onerror = () => { choMay = null; xong(null); }; a.src = `./img/dieu/may.webp?v=${PHIEN_DIEU}`; }));

export function create(s: Stage): Game {
  const S = (san ??= ((): San => { const K = new KhungDuong(s.khung), quan = new Mesh(new TorusGeometry(1, 0.16, 8, 22), new MeshBasicMaterial({ color: new Color('#e9dfc6') })); quan.visible = false; quan.rotation.x = PI / 2; K.scene.add(quan); return { K, quan, be: new Map(), canh: -1, may: null, dieu: null, chim: [], cum: [], vong: [], cuon: vatThat('cuon', 1.5), am: false, xa: null, den: null, ngon: new Map() }; })()), { K } = S;
  const noi = NOI[s.canh] ?? NOI[0], cho = noi.demCua ?? noi.id, dem = !!noi.demCua, yeu = mayYeu(), muc = s.practice ? 0 : min(3, s.level), L = new LuatDieu(MUC_DIEU[muc]), T = new TroiDieu(L), mau = dieuCua(s.luot), gach = cho === 'dinh';
  K.co(s.w, s.h); K.anDuong = K.anSau = false; K.datDuong(null); K.doiTroi(noi.gio3d, true); K.anhLua(0); K.xoay = { a: 0 }; if (S.canh !== s.canh) { S.canh = s.canh; K.datNguon((i) => khucDieu(cho, noi.vung, i, dem ? S.ngon : null)); K.sapXay(-3, 4, true); }
  const iBe = s.luot % BAN_CHAY.length; let ng = S.be.get(iBe); if (!ng) { ng = K.nguoi(BAN_CHAY[iBe].dang); S.be.set(iBe, ng); } for (const n of S.be.values()) n.hien(false); const be = ng; be.hien(true); be.thang(); be.root.rotation.set(0, PI, 0); K.nhanVat = be; K.tamNhin = null;
  S.dieu?.don(); const D = (S.dieu = new DieuBay(K.scene, mau, yeu)); D.toi = dem || noi.gio3d === 1; if (dem) { D.thapDen(); S.den ??= new DenDem(K.scene, yeu); } S.den?.hien(dem, !!noi.domdom); if (S.cuon.parent !== K.scene) K.scene.add(S.cuon);
  while (S.chim.length < (yeu ? 3 : 5)) { const c = new ThuSong('chim', { cao: 0.95, boc: (m) => { (m as { fog?: boolean }).fog = false; return m; }, nhe: true }); c.viec = 'bay'; K.scene.add(c.root); S.chim.push(c); } if (!S.may) void taiMay(S); for (const c of S.chim) c.root.visible = false; for (const c of [...S.cum, ...S.vong]) c.visible = false; S.quan.visible = false;
  // ---- Người thả ----
  const G = new Vector3(0, 0, 0), P = new Vector3(), Tt = new Vector3(), Q = new Vector3(); let h = PI, v = 0, vx = 0, vz = 0, di = 0, t = 0, lives = 3, best = 0, started = false, over = false, keu = 0, cham = 0, cuonQ = 0, dungT = 0;
  // ---- Buộc dây vào cọc, bụi tre, nhà ven đường: `cot` là chỗ đang buộc, `toiCot` là chỗ đang đi tới để buộc hay để cởi, `kB` là nút buộc đã chuyển từ tay sang cọc mấy phần ----
  const soK = soKieu(cho, noi.vung), nutB = new Vector3(), treo = new Vector3(), goc = new Vector3(), chanC = new Vector3(), Pd = new Vector3(), Td = new Vector3(); let cot: ChoBuoc | null = null, toiCot: ChoBuoc | null = null, canh_: ChoBuoc | null = null, kB = 0, diT = 0, buocT = 0, rBuoc = 0, daBuoc = false; const XA_BUOC = 3.1, XA_DI = 16;
  // ---- Tay người chơi: mỗi ngón một việc ----
  const joy = new Joy(); let jPhim: [number, number] = [0, 0], nNha = 0, nGiat = 0, nXoay = 0, nhaPhim = false, giatX = 0, giatY = 0, mocX = 0, mocY = 0, mocT = 0, daGiat = false, xX = 0, xY = 0, daXoay = 0;
  // ---- Máy quay ----
  let a = A0, ngua = 0, a0 = 0, tuVe = 0, khoiDong = true, aDat = A0, nguaDat = 0, aTroi = PI, nguaTroi = 0, daNhin = false; const N = new NhinDieu(), thuDat = () => (s.w > s.h ? 0.7 : 1); /* `aDat` là góc máy lúc rời mặt đất, `aTroi` là góc máy lúc rời con diều */ const cp = new Vector3(), ct = new Vector3();
  void can('thu'); sao.tai(mau.so, true); L.rong = s.w > s.h ? 0.7 : 0.4;

  const nuts = () => { const { w, h: H } = s, r = coNut(w, H), l = le(w), R = r * 1.3, x = w - l - R, y = H - R - 20, ngang = w > H || H < 480; return { nha: { x, y, r: R } as Nut, giat: ngang ? { x: x - R - r - 12, y: y + R - r, r } : { x, y: y - R - r - 14, r }, giu: ngang ? { x: x, y: y - R - r - 10, r } : { x: x - R - r - 6, y: y - R * 0.55, r }, buoc: ngang ? { x: x - R - r - 12, y: y - R - r - 10, r } : { x, y: y - R - r * 3 - 28, r }, nhin: ngang ? { x: x - R - r * 3 - 24, y: y + R - r, r } : { x, y: y - R - r * 5 - 42, r }, can: choCan(w, H, 34) }; };
  const batDau = () => { if (!started) { started = true; sao.vao(); L.chung = 0.15; } };
  const bao = (chu: string, mau_ = '#ffe79a') => s.float(chu, s.w / 2, s.h * 0.34, mau_, 24, 1.2);
  /** Buộc dây vào chỗ gần nhất, hoặc cởi ra. Bạn nhỏ tự bước tới cọc rồi mới buộc. */
  const bamBuoc = () => {
    if (over || toiCot) return; batDau(); if (cot) { toiCot = cot; diT = 0; return; }
    const q = choGan(cho, soK, G.x, G.z, XA_BUOC); if (!q) { sfx.wrong(); bao('Chạy tới cọc thắt dải đỏ nhé!'); return; } if (!L.giuYen(true)) { sfx.wrong(); bao('Cho diều lên cao đã nhé!'); return; } toiCot = q; diT = 0; nNha = 0;
  };
  /** Đã đứng cạnh cọc: buộc vào, hay cởi ra cầm lại tay. */
  const xongBuoc = (q: ChoBuoc) => { toiCot = null; phat('day', { to: 0.4 }); phat('tre', { to: 0.4, tre: 0.12 }); if (cot) { cot = null; L.giuYen(false); L.chung = 0.05; bao('Cởi dây rồi, diều bay tiếp!'); return; } cot = q; daBuoc = true; rBuoc = buocT = 0; const k = sign(q.x); nutB.set(q.x - k * (q.r + 0.03), q.cao, q.z); treo.set(q.x - k * (q.r + 0.09), q.cao - 0.3, q.z + 0.03); chanC.set(q.x, 0, q.z); S.quan.position.set(q.x, q.cao + 0.085, q.z); S.quan.scale.set(q.r + 0.012, q.r + 0.012, 0.16); bao(`Buộc chắc vào ${q.ten} rồi!`, '#b9f07c'); };
  const bamNha = () => { if (cot) { bamBuoc(); return; } toiCot = null; batDau(); if (L.yen) { L.giuYen(false); phat('tre', { to: 0.4 }); } };
  const giat = (x: number, y: number, k: number) => { if (over) return; if (cot && hypot(G.x - cot.x, G.z - cot.z) > 2.4) { bao('Lại gần cọc mới giật dây được'); return; } batDau(); L.giat(x, y, k); phat('vut', { to: 0.3 + k * 0.4, cao: -5 + k * 3 }); phat('day', { to: 0.35 * k }); };
  const bamGiu = () => { if (over || toiCot) return; if (cot) { bao('Dây đang buộc ở cọc rồi'); return; } batDau(); if (L.yen) { L.giuYen(false); phat('tre', { to: 0.4 }); s.float('Diều bay tiếp!', s.w / 2, s.h * 0.34, '#ffe79a', 26, 0.9); } else if (L.giuYen(true)) { phat('nhat', { to: 0.6 }); s.float('Diều đứng im!', s.w / 2, s.h * 0.34, '#b9f07c', 30, 1.1); } else { sfx.wrong(); s.float('Cho diều lên cao đã nhé!', s.w / 2, s.h * 0.34, '#ffe79a', 24, 1.1); } };
  /** Rời góc này sang góc khác: nhớ lại góc đang vuốt để máy bay đi, bay về cho êm. */
  const roiGoc = () => { if (N.kieu) { aTroi = a; nguaTroi = ngua; } else { aDat = a; nguaDat = ngua; } tuVe = 0; }, toiGoc = () => { if (N.kieu) { a = N.a; ngua = 0; } else { a = aDat; ngua = nguaDat; } };
  const doiNhin = () => { if (over) return; roiGoc(); const ten = N.doi(); toiGoc(); daNhin = true; phat('vut', { to: 0.35, cao: N.kieu ? 3 : -2 }); bao(ten, '#cfeeff'); };
  const end = (why: string) => { if (N.kieu) { roiGoc(); N.xuong(); toiGoc(); } over = true; nNha = nGiat = 0; L.kx = L.ky = 0; sao.roi(); s.finish(round(best), why, 1.6); };

  /** Hướng cần điều khiển đổi ra hướng trong cảnh, theo góc máy quay đang đứng. */
  const huong = (): [number, number] => { const jx = joy.on ? joy.x : jPhim[0], jy = joy.on ? joy.y : jPhim[1], d = max(1, hypot(jx, jy)), c = cos(a), q = sin(a); let x = (jx * c + jy * q) / d, z = (jy * c - jx * q) / d; const m = hypot(x, z); if (m > 0.01) { const g = atan2(abs(x), abs(z)), e = max(0, (g - 0.42) / (PI / 2 - 0.42)) * (PI / 2); x = sign(x) * sin(e) * m; z = sign(z) * cos(e) * m; } return [x, z]; }; // gần như chạy dọc đường thì cho chạy thẳng, khỏi lạng dần ra mép
  const buoc = (dt: number) => {
    t += dt; let [mx, mz] = over ? [0, 0] : huong();
    if (toiCot && !over) { const q = toiCot, dx = sign(q.x) * 2.1 - G.x, dz = q.z + 0.16 - G.z, d = hypot(dx, dz); diT += dt; if (d < 0.16 || diT > 7) { mx = mz = 0; xongBuoc(q); } else { const k = min(1, 0.22 + d * 0.7) / d; mx = dx * k; mz = dz * k; } }
    kB = clamp(kB + (cot ? dt : -dt) / 0.6, 0, 1); buocT += dt; canh_ = cot || toiCot || over ? null : choGan(cho, soK, G.x, G.z, 15); const m = hypot(mx, mz), dich = m > 0.12 ? 4.3 * min(1, m * 1.1) : 0, k = 1 - exp(-dt / (dich ? 0.12 : 0.09)); vx += ((m > 0.12 ? (mx / m) * dich : 0) - vx) * k; vz += ((m > 0.12 ? (mz / m) * dich : 0) - vz) * k; if (dich && !started) batDau();
    const x0 = G.x, z0 = G.z; G.x = clamp(G.x + vx * dt, -LE, LE); G.z += vz * dt; if (cot) G.z = clamp(G.z, cot.z - XA_DI, cot.z + XA_DI); const that = hypot(G.x - x0, G.z - z0) / max(dt, 1e-4); v += (that - v) * min(1, dt * 14); if (v < 0.12) v = 0; const toi = cot && kB < 1 ? atan2(cot.x - G.x, cot.z - G.z) : cot ? atan2(D.tam.x - G.x, D.tam.z - G.z) : PI; // con diều luôn ở phía gió thổi tới
    if (v > 0.35 && dich) h += gan(atan2(vx, vz) - h) * min(1, dt * 11); else h += gan(toi - h) * min(1, dt * 5);
    // Tiếng chân: mỗi sải một tiếng, chạy càng nhanh càng dồn
    di += v * dt; if (v > 0.6 && di > 0.62 + v * 0.055) { di = 0; phat(gach ? 'buocgach' : 'buoc', { to: 0.2 + v * 0.055, cao: Math.random() * 2.4 - 1.2, ben: clamp(G.x * 0.06, -0.3, 0.3) }); }
    if (started && !over) {
      const chay = min(1, v / 4.1), nha = (!!nNha || nhaPhim) && !cot; L.buoc(dt, { nha: nha && !L.yen, chay, xa: v > 0.2 ? clamp(vz / max(0.5, hypot(vx, vz)), -1, 1) : 0, ngang: clamp(mx, -1, 1) * (dich ? 1 : 0) }, (e) => {
        if (e === 'giogiat') { if (!phat('vut', { cao: -7 })) sfx.whoosh(); phat('co', { to: 0.8, tre: 0.1 }); s.float('Gió giật!', s.w / 2, s.h * 0.3, '#ffb0a0', 28, 1.3); }
        else if (e === 'dut') { D.dut(); sfx.snap(); s.shake(0.2); s.float('Đứt dây rồi!', s.w / 2, s.h * 0.4, '#ffb0a0', 34, 1.3); end('căng quá đứt dây'); }
        else if (e === 'matgio') s.float('Diều mất gió!', s.w / 2, s.h * 0.34, '#ffb0a0', 28, 1.2);
        else if (e === 'chamdat') { lives--; s.lives(lives); s.shake(0.15); phat('roi', { to: 0.6 }); s.float('Diều rơi rồi!', s.w / 2, s.h * 0.36, '#ffb0a0', 28, 1.2); const q = D.tam; for (let i = 0; i < 14; i++) K.tron.them(q.x + Math.random() - 0.5, 0.2, q.z + Math.random() - 0.5, Math.random() * 2 - 1, 1 + Math.random(), Math.random() * 2 - 1, 0.2, '#d8c39a', 0.7, 2); if (lives <= 0) end('diều rơi ba lần'); else L.tungLai(); }
      });
      if (!over) T.buoc(dt, (q) => { D.diem(L, goc, q.x, (q.cao - L.cao) * MET, Q); const [px, py] = K.chieu(Q.x, Q.y, Q.z); if (q.k === 'vong') { sfx.pickup(); s.float('Gió êm!', px, py - 26, '#b9f07c', 21, 0.9); return; } lives--; s.lives(lives); s.shake(0.2); if (q.k === 'chim') { if (!phat('chimbay')) sfx.cluck(); } else if (!phat('sam')) sfx.drum(1); s.float(q.k === 'chim' ? (dem ? 'Đụng vạc!' : 'Đụng cò!') : 'Mây giông!', px, max(s.h * 0.3, py + 34), '#ffb0a0', 26); if (lives <= 0) end('va chạm ba lần'); });
      best = max(best, L.cao); s.stat(0, round(best)); if (L.cang > 74 && (keu -= dt) < 0) { keu = 0.25 - (L.cang - 74) * 0.005; sfx.creak(); } if (L.cao > 60 && (cham -= dt) < 0) { cham = 1.3; phat('co', { to: 0.04 + min(0.08, L.cang * 0.001), cao: L.cang / 25 }); }
      const len = clamp(L.cao / min(Number.isFinite(s.goal) ? s.goal : 300, 420), 0, 1), dx = D.tam.x - K.cam.position.x, dz = D.tam.z - K.cam.position.z; sao.chinh(len, clamp(0.25 + L.luong * 0.5 + abs(L.ny) * 0.2 - L.chung * 0.25, 0, 1), clamp(sin(gan(atan2(dx, -dz) + a)) * 0.8, -0.8, 0.8));
    } else if (!started) { L.x = sin(t * 0.8) * 0.03; L.ny = sin(t * 1.3) * 0.12; L.cao = 6 + sin(t * 0.5) * 0.6; }
    cuonQ += (nNha || nhaPhim) && !L.yen && !over ? dt * 17 : 0;
  };
  /** Đặt người, diều, chim, mây vào chỗ. */
  const bay = (dt: number) => {
    const ranh = !!cot && kB >= 1; rBuoc = ranh && v < 0.25 ? rBuoc + dt : 0; be.dat(G.x, 0, G.z, h, 1, 1); if (v > 0.25) { be.chay(dt, v); dungT = 0; } else { if (rBuoc > 6) be.cuChi(dt, t, 'ngoi'); else be.dung(dt, t, ranh ? 'chong' : 'yen'); dungT += dt; }
    const theo = gan(PI - h); if (ranh) { if (v < 0.25) be.dau.rotation.x = -0.42 + sin(t * 0.7) * 0.05; } else if (cot) { for (const i of [0, 1]) be.tay[i].rotation.set(-1.32 + sin(t * 17 + i * 2) * 0.16, 0, (i ? 1 : -1) * -0.22); be.dau.rotation.x = 0.1; } else if (!over || !L.dut) D.tay(be, L, dt, v > 0.25 ? 1 : 0, theo); else be.net('buon' as 'vui'); if (!over) be.net(L.cang > 74 || L.lau > 0.6 ? ('lo' as 'vui') : L.yen || L.cao > 60 ? 'cuoi' : 'vui');
    be.root.updateMatrixWorld(); const n = be.that; if (n) { n.long('P', P); n.long('T', Tt); } else { const c = cos(h), q = sin(h); P.set(G.x - 0.24 * c + 0.3 * q, 1.25, G.z + 0.24 * q + 0.3 * c); Tt.set(G.x + 0.24 * c + 0.3 * q, 0.75, G.z - 0.24 * q + 0.3 * c); } { const e = kB * kB * (3 - 2 * kB); Pd.lerpVectors(P, nutB, e); Td.lerpVectors(Tt, treo, e); goc.lerpVectors(G, chanC, e); S.quan.visible = kB > 0.5; S.cuon.position.copy(Td); S.cuon.rotation.set(0, kB > 0.5 ? PI / 2 : h + cuonQ, PI / 2); }
    let nc = 0, nm = 0, nv = 0; for (const q of T.ds) { if (!q.on) continue; D.diem(L, goc, q.x, (q.cao - L.cao) * MET, Q); if (Q.y < 0.8 || Q.y > D.tam.y + 17 || (N.k > 0.1 && Q.distanceTo(K.cam.position) < 7)) continue; if (q.k === 'chim') { const c = S.chim[nc]; if (c) { nc++; c.root.visible = true; c.root.position.copy(Q); c.root.rotation.y += gan((q.vx > 0 ? PI / 2 : -PI / 2) - c.root.rotation.y) * min(1, dt * 6 + (dt ? 0 : 1)); c.v = 4; c.tick(t + q.cao, dt); } } else if (q.k === 'giong') veGiong(nm++, q); else veVong(nv++, q); }
    for (; nc < S.chim.length; nc++) S.chim[nc].root.visible = false; for (; nm < S.cum.length; nm++) S.cum[nm].visible = false; for (; nv < S.vong.length; nv++) S.vong[nv].visible = false;
  };
  const veGiong = (i: number, q: VatTroi) => { const m = (S.cum[i] ??= maySprite(S, 'giong')); m.visible = true; m.position.copy(Q); m.scale.set(3.4, 3.4 * m.userData.ti, 1); const loe = sin(t * 1.9 + q.cao * 1.7) + sin(t * 5.3 + q.cao); (m.material as SpriteMaterial).color.setScalar(loe > 1.5 ? 1.7 : 0.92); };
  const veVong = (i: number, q: VatTroi) => {
    let m = S.vong[i]; if (!m) { m = S.vong[i] = new Mesh(new TorusGeometry(1, 0.085, 10, 40), new MeshBasicMaterial({ color: new Color('#ffcf33'), transparent: true, fog: false })); m.frustumCulled = false; const c = maySprite(S, 'b'); m.add(c); c.scale.set(2.5, 2.5 * c.userData.ti, 1); c.position.set(0, -0.1, -0.15); K.scene.add(m); }
    const k = q.qua ? min(1, q.qua / 0.9) : 0; m.visible = true; m.position.copy(Q); m.rotation.set(0, 0, sin(t * 1.4 + q.cao) * 0.1); m.scale.set(0.95 * (1 + k), 0.72 * (1 + k), 1); (m.material as MeshBasicMaterial).opacity = 1 - k; (m.children[0] as Sprite).material.opacity = 0.95 * (1 - k);
  };
  /** Máy quay vòng quanh người thả: chân người ở mép dưới, con diều ở phía trên; xoay đi hướng khác thì nhìn cảnh ở hướng ấy. */
  const quay = (dt: number) => {
    const tren = N.kieu > 0, aM = tren ? aDat : a, nM = tren ? nguaDat : ngua, ngang = s.w > s.h, R = (ngang ? 5.4 : 4.7) * (1 - 0.22 * max(0, nM)), len = 1.75 + max(-0.95, nM * 3.1), fov = max(ngang ? 54 : 46, K.gocNhin(11, 20)), c = cos(aM), q = sin(aM); a0 = a;
    cp.set(clamp(G.x + q * R, -noi.xoayRong, noi.xoayRong), max(0.55, len), G.z + c * R); K.xoay!.a = a; { const d = hypot(cp.x - G.x, cp.z - G.z); if (d < 3.3) cp.y = max(cp.y, 0.9 + Math.sqrt(10.9 - d * d)); } // chỗ hẹp không lùi ra được thì nhìn từ trên cao xuống
    const hf = tan((fov * PI) / 360) * (s.w / s.h), dxB = G.x - cp.x, dzB = G.z - cp.z, dB = hypot(dxB, dzB) || 1, yB = atan2(dxB, dzB), dxD = D.tam.x - cp.x, dzD = D.tam.z - cp.z, dD = hypot(dxD, dzD) || 1, lech = gan(atan2(dxD, dzD) - yB), thay = clamp(1.5 - abs(lech) / 0.75, 0, 1), f = (fov * PI) / 180;
    const yaw = yB + clamp(lech, -hf * 0.42, hf * 0.42) * thay, chan = atan2(0.05 - cp.y, dB), dinh = atan2(D.tam.y + 1 - cp.y, dD), ho = chan + f * (ngang ? 0.4 : 0.345), pitch = lerp(chan + f * 0.33, max(ho, dinh - f * 0.4), thay) - nM * 0.12; ct.set(cp.x + sin(yaw) * cos(pitch) * 9, cp.y + sin(pitch) * 9, cp.z + cos(yaw) * cos(pitch) * 9);
    const mo = N.may(dt, cp, ct, fov, D.tam, G, tren ? a : aTroi, tren ? ngua : nguaTroi, !ngang); K.tamNhin = N.k > 0.5 ? [D.tam.x, D.tam.y, D.tam.z] : null; K.nhinTren(N.k); K.nhin([cp.x, cp.y, cp.z], [ct.x, ct.y, ct.z], mo, dt, khoiDong ? 0 : 11); khoiDong = false; const ve = tren ? N.a : A0; if (tuVe) { const e = 1 - exp(-dt * 5); a -= gan(a - ve) * e; ngua -= ngua * e; if (abs(gan(a - ve)) < 0.02) { a = ve; tuVe = 0; } }
  };
  /** Vẽ sẵn chim, mây, vòng gió bé tí trước máy một lần lúc còn ở bảng chọn, để giữa ván lần đầu hiện ra không bị khựng. */
  const namSan = () => { K.cam.getWorldDirection(Q).multiplyScalar(6).add(K.cam.position); for (const c of S.chim) { c.root.visible = true; c.root.position.copy(Q); c.root.scale.setScalar(0.002); } const q: VatTroi = { on: true, k: 'giong', x: 0, cao: 0, vx: 0, qua: 0 }; veGiong(0, q); veVong(0, q); S.cum[0].scale.setScalar(0.002); S.vong[0].scale.setScalar(0.002); };
  const dungXa = () => { if (S.xa?.canh === s.canh) return; S.xa?.d.don(); S.xa = { canh: s.canh, d: new DatXa(K.scene, noi.vung, dem) }; };
  const canh = (dt: number) => { N.buoc(dt); D.doc = lerp(0.45, 0.9, N.k); D.thu = lerp(thuDat(), 1, N.k); D.tiLe = 1 - (s.w > s.h ? 0.3 : 0.56) * N.k; T.nghi = N.k > 0.15; S.xa?.d.bay(N.k > 0.02, G.z); bay(dt); if (dt > 0 || khoiDong) D.buoc(dt, L, goc, Pd, Td, K.cam); quay(dt); K.xayTu(3); if (dem) S.den?.ve(dt, K.cam, G, N.k, (i) => (K.thayKhuc(i) ? S.ngon.get(cho + (((i % soK) + soK) % soK)) ?? null : null)); K.uonDuong(0, dt, -0.0011 * N.k); const nap = !S.am && !!S.may; if (nap) namSan(); K.ve(-G.z, dt); if (nap) { S.am = true; for (const c of S.chim) { c.root.visible = false; c.root.scale.setScalar(1); } S.cum[0].visible = S.vong[0].visible = false; } };

  /* ---- Nút và dấu chỉ ---- */
  const chiCot = (c: Ctx) => { // chỗ buộc dây gần nhất: mũi tên nhún trên đầu cọc, tới sát thì to và sáng hẳn lên
    const q = canh_; if (!q || !started || L.cao < CAO_GIU) return; const xa = hypot(G.x - q.x, G.z - q.z), sat = xa < XA_BUOC; if ((daBuoc && !L.yen && !sat) || (N.k > 0.3 && !sat)) return; const [px, py, ok] = K.chieu(q.x, q.cao + 0.62, q.z); if (!ok || px < 0 || px > s.w || py < 60) return; const y = py + sin(t * 6) * 5, k = sat ? 1.25 : 0.9; c.save(); c.globalAlpha = clamp((15 - xa) / 3, 0, 1); c.fillStyle = sat ? '#ffd23f' : '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(px, y); c.lineTo(px - 11 * k, y - 15 * k); c.lineTo(px + 11 * k, y - 15 * k); c.closePath(); c.fill(); c.stroke(); const chu = 'Buộc dây ở đây'; chuTo(c, chu, clamp(px, 70, s.w - 70), y - 15 * k - 13, vua(c, chu, sat ? 17 : 14, 150), sat ? '#ffd23f' : '#fffdf6'); c.restore();
  };
  const chiDieu = (c: Ctx) => { // diều khuất ngoài khung hình thì chỉ hướng
    const [px, py, ok] = K.chieu(D.tam.x, D.tam.y, D.tam.z), { w, h: H } = s; if (ok && px > 10 && px < w - 10 && py > 0 && py < H) return false; const g = gan(atan2(D.tam.x - K.cam.position.x, -(D.tam.z - K.cam.position.z)) + a), phai = g > 0, x = phai ? w - 44 : w > H ? 44 : 100, y = H * (w > H ? 0.42 : 0.52); /* máy dọc thì chừa chỗ hai nút phóng to, thu nhỏ */ mui = { x, y, r: 34 }; c.save(); c.fillStyle = 'rgba(255,253,246,.94)'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 31, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ffd23f'; c.beginPath(); const q = phai ? 1 : -1; c.moveTo(x + q * 42, y); c.lineTo(x + q * 27, y - 12); c.lineTo(x + q * 27, y + 12); c.closePath(); c.fill(); c.stroke(); c.restore(); veDieuMau(c, x, y - 2, 22, mau, sin(t * 2) * 0.12); return true;
  };
  const chiBe = (c: Ctx) => { if (N.k < 0.6) return; const [px, py, ok] = K.chieu(G.x, 1.75, G.z); if (!ok || px < 0 || px > s.w || py < 30 || py > s.h) return; chiNguoi(c, s.ten, px, py, s.w, N.k, t); };
  let mui: Nut | null = null;
  const veNut = (c: Ctx) => {
    const n = nuts(), moi = !started, chung = L.chung > 0.5 && !L.yen; joy.o = n.can; veCan(c, n.can, joy.on ? joy.x : jPhim[0], joy.on ? joy.y : jPhim[1], joy.on || !!(jPhim[0] || jPhim[1]), (started && chung) || (s.fresh && moi && t > 5), t);
    veNutTron(c, n.nha, { hinh: 'cuon', chu: cot ? 'Cởi dây' : L.yen ? 'Bay tiếp' : 'Nhả dây', bam: !!nNha || nhaPhim, sang: moi || (L.cang > 74 && !nNha), mau: '#e5432c', mauChu: '#fff', phim: CHAM ? undefined : 'Dấu cách' }, t);
    veNutTron(c, { x: n.giat.x + L.kx * 7, y: n.giat.y + L.ky * 7, r: n.giat.r }, { hinh: 'giat', chu: 'Giật', bam: !!nGiat, sang: chung && L.lau > 0.4, mo: !!cot && hypot(G.x - cot.x, G.z - cot.z) > 2.4, phim: CHAM ? undefined : 'Shift' }, t); const tay = L.yen && !cot; veNutTron(c, n.giu, { hinh: 'giu', chu: tay ? 'Đang giữ' : 'Giữ yên', bam: tay, mau: tay ? '#8fd46a' : undefined, mo: !!cot || (!L.yen && L.cao < CAO_GIU), phim: CHAM ? undefined : 'E' }, t);
    const sat = !!canh_ && L.cao >= CAO_GIU && hypot(G.x - canh_.x, G.z - canh_.z) < XA_BUOC; veNutTron(c, n.buoc, { hinh: 'buoc', chu: cot ? 'Cởi dây' : 'Buộc dây', bam: !!cot || !!toiCot, mau: cot ? '#8fd46a' : undefined, sang: sat && started && (!daBuoc || L.yen), mo: !cot && !toiCot && !sat, phim: CHAM ? undefined : 'Ctrl' }, t);
    veNutTron(c, n.nhin, { hinh: 'nhin', chu: 'Góc nhìn', bam: N.kieu > 0, mau: N.kieu ? '#a9dcf0' : undefined, sang: started && s.fresh && !daNhin && best > 32 && !L.lau && t % 6 < 3, phim: CHAM ? undefined : 'V' }, t);
  };
  const gioBay = (c: Ctx) => { const { w, h: H } = s, m = min(1, L.con * 2, (2.4 - L.con) * 4), U = min(w, H * 0.66); c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const r = (n: number) => { const x = sin(n * 127.1 + 11.7) * 43758.5453; return x - floor(x); }, k = (t * (0.9 + r(i) * 0.6) + i * 0.29) % 1, d = U * (0.16 + r(i + 20) * 0.16), ben = L.huong * (cos(a) < 0 ? -1 : 1), gx = ben > 0 ? k * (w + d * 2) - d : w + d - k * (w + d * 2), yy = H * (0.2 + i * 0.06), q = ben * d; c.strokeStyle = `rgba(255,255,255,${0.55 * m * sin(k * PI)})`; c.lineWidth = 1.4 + r(i + 9) * 1.8; c.beginPath(); c.moveTo(gx - q / 2, yy); c.bezierCurveTo(gx - q / 6, yy - U * 0.024, gx + q / 6, yy + U * 0.02, gx + q / 2, yy); c.stroke(); } };
  const loiNhac = () => { return over ? '' : !started ? 'Giữ nút Nhả dây cho diều bay ra' : toiCot ? '' : cot ? (buocT > 6 ? '' : 'Dây buộc chắc rồi, thong thả ngắm diều thôi!') : L.yen ? 'Diều đang đứng im giữa trời' : L.cang > 74 ? 'Dây sắp đứt! Nhả dây ra' : L.lau > 0.3 || L.chung > 0.72 ? 'Dây thõng rồi! Chạy cho dây căng' : s.fresh && best < 45 && L.chung > 0.35 ? 'Kéo cần chạy, dây căng là diều vọt lên' : !daBuoc && L.cao > CAO_GIU + 6 && canh_ && hypot(G.x - canh_.x, G.z - canh_.z) < XA_BUOC ? 'Có chỗ buộc dây kìa, bấm Buộc dây!' : s.fresh && !daNhin && best > 32 && best <= 50 ? 'Bấm Góc nhìn để ngắm làng từ trên con diều' : s.fresh && !daXoay && best > 50 && best < 80 ? 'Vuốt màn hình để ngắm bốn phía' : ''; };

  let duHinh = false, truoc = 0;
  return {
    nhieuNgon: true, phong(z) { K.phong = z; },
    layout() { K.co(s.w, s.h); L.rong = s.w > s.h ? 0.7 : 0.4; khoiDong = true; },
    doiNhin, paint(c, w, h2) { const g = c.createLinearGradient(0, 0, 0, h2), o = TROI[noi.gio3d]; g.addColorStop(0, o.tren); g.addColorStop(0.6, o.chan); g.addColorStop(1, dem ? '#2c3d44' : '#9bb865'); c.fillStyle = g; c.fillRect(0, 0, w, h2); },
    frame(dt, c) {
      if (!dt) { const now = performance.now(); if (!K.xayDan() || now - truoc < 40) { if (truoc) return; } const d = truoc ? min(0.1, (now - truoc) / 1000) : 0.04; truoc = now; t += d; if (!started) { L.x = sin(t * 0.8) * 0.03; L.cao = 26 + sin(t * 0.5) * 2; L.dai = 40; L.buoc(0, { nha: false, chay: 0, xa: 0, ngang: 0 }); } canh(d); return; }
      if (!duHinh) { while (!K.xayDan()); dungXa(); duHinh = true; if (!started) { L.cao = 6; L.dai = 9; } } truoc = 0;
      buoc(dt); canh(dt); if (L.con > 0 && !L.yen) gioBay(c); mui = null; if (!over) { const khuat = chiDieu(c); chiCot(c); chiBe(c); veNut(c); const [px, py, ok] = K.chieu(D.tam.x, D.tam.y - 1.5, D.tam.z); if (started && ok && !khuat && L.cao > 16) { const x = clamp(px, 62, s.w - 62), y = max(150, py + 10); chuTo(c, `cao ${round(L.cao)} m`, x, y, 17, L.yen ? '#b9f07c' : '#fffdf6'); chuTo(c, `dây ${round(L.dai)} m`, x, y + 19, 14, '#ffe79a'); } }
      s.prompt(loiNhac(), !over && (L.cang > 74 || L.lau > 0.3));
    },
    bu(dt) { if (!duHinh) return; K.khongVe = true; buoc(dt); canh(dt); K.khongVe = false; },
    down(x, y, n) {
      if (over) return; const q = nuts(); if (mui && trong(mui, x, y)) { tuVe = 1; sfx.tap(); return; } if (trong(q.nha, x, y)) { nNha = n; bamNha(); return; }
      if (trong(q.giat, x, y)) { nGiat = n; giatX = mocX = x; giatY = mocY = y; mocT = performance.now(); daGiat = false; return; } if (trong(q.giu, x, y)) { bamGiu(); return; } if (trong(q.buoc, x, y)) { bamBuoc(); return; } if (trong(q.nhin, x, y)) { doiNhin(); return; }
      joy.o = q.can; if (joy.down(x, y, n)) return; nXoay = n; xX = x; xY = y;
    },
    move(x, y, n) {
      joy.move(x, y, n);
      if (n === nGiat) { L.kx = clamp((x - giatX) / 55, -1, 1); L.ky = clamp((y - giatY) / 55, -1, 1); const dx = x - mocX, dy = y - mocY, d = hypot(dx, dy), gio = performance.now(); if (d > 24) { giat(dx, dy, clamp((d / max(30, gio - mocT)) * 0.9, 0.25, 1)); daGiat = true; mocX = x; mocY = y; mocT = gio; } else if (gio - mocT > 260) { mocX = x; mocY = y; mocT = gio; } }
      else if (n === nXoay) { a = gan(a - (x - xX) * 0.0072); ngua = clamp(ngua + (y - xY) * 0.0052, -0.32, 0.95); daXoay += abs(x - xX); xX = x; xY = y; tuVe = 0; }
    },
    up(_x, _y, ok, n) { joy.up(n); if (n === nNha) nNha = 0; if (n === nXoay) nXoay = 0; if (n === nGiat) { nGiat = 0; L.kx = L.ky = 0; if (!daGiat && ok) giat(0, 1, 0.65); } },
    space(d) { nhaPhim = d && !over; if (nhaPhim) bamNha(); }, phim(x, y) { jPhim = [x, y]; }, phu(k, d) { if (!d) return; if (k === 'nhanh') giat(jPhim[0], jPhim[0] ? 0.4 : 1, 0.75); else if (k === 'them') bamGiu(); else bamBuoc(); },
    chup(c, w, h2) { K.chup(c, w, h2); }, cham() { K.cham(); },
    soi: () => ({ luat: L, nhin: N.kieu, k: N.k, may: [...K.cam.position.toArray()], mat: K.tam, lenh: K.lenh, cot, kB, toiCot, canhCot: canh_, dayTu: [...Pd.toArray()], nuts: nuts(), cao: L.cao, dai: L.dai, chung: L.chung, cang: L.cang, x: L.x, yen: L.yen, ny: L.ny, nx: L.nx, lives, over, started, a: a0, v, g: [G.x, G.z], nut: [...D.nut.toArray()], tam: [...D.tam.toArray()], dang: h, dungT, vat: T.ds.filter((q) => q.on).map((q) => [q.k, q.x, q.cao]), xa: D.xa, h: sign(L.vx) }),
  };
}

export const info: Info = {
  id: 'tha-dieu', stats: ['mét'], lives: 3, lead: 'Diều của tớ lên cao', unit: 'mét',
  goals: [150, 230, 350, 540], thu: 50, goalText: (n) => `Đưa diều lên cao ${n} mét`,
  titles: ['Mới rời bờ đê', 'Diều đã no gió', 'Sáo diều vang xa', 'Diều chạm mây', 'Trạng nguyên thả diều'],
  xuong: { nut: 'Sửa diều', nutBan: (ten) => `Làm diều cho ${ten}`, mo: (el, o, xong) => moXuong(el, { ...o, sao }, xong) },
  canh: NOI.map((n) => n.ten), nen: (canh) => NOI[canh].nen,
};
export const mount = (root: HTMLElement) => {
  try { const thoi = play(root, info, create); return () => { thoi(); sao.tat(); if (san) { san.dieu?.don(); for (const c of san.chim) c.don(); for (const m of san.vong) { m.geometry.dispose(); (m.material as MeshBasicMaterial).dispose(); } for (const m of [...san.cum, ...san.vong.map((q) => q.children[0] as Sprite)]) { m.material.map?.dispose(); m.material.dispose(); } san.quan.geometry.dispose(); (san.quan.material as MeshBasicMaterial).dispose(); san.may?.dispose(); san.xa?.d.don(); san.den?.don(); san.K.stop(); san = null; choMay = null; } }; }
  catch (e) { console.warn(e); san = null; root.innerHTML = '<main class="page"><h1>Thả diều</h1><p class="lead">Máy này chưa mở được cảnh 3D. Mình ra sân đình chơi trò khác nhé, vui không kém!</p><a class="btn main" href="#/san-dinh">Ra sân đình</a></main>'; }
};
