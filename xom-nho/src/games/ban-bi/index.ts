// Bắn bi bốn kiểu: ăn bi trong vòng, bắn vào lỗ, đánh tam giác, chạm bi bạn. Một người đấu máy, hoặc 2 đến 4 người thay phiên trên một sân.
import { tayO } from '../../art/nguoi-that.ts';
import { coHinh } from '../../art/vat-that.ts';
import { phat, sfx } from '../../audio.ts';
import { BI, DOCTOR, FRIENDS, HOA, INK, TEO, kid, type Ctx, type KidLook } from '../../art/figures.ts';
import { paintCourt, shade } from '../../art/props.ts';
import { NGUOI } from '../../engine/nguoi.ts';
import { play, type Game, type Info, type Stage } from '../../engine/shell.ts';
import { TAU, clamp, lerp } from '../../engine/util.ts';
import { TAY_MAY, bung, chay, doiCho, ngam, nhamThu, quang, run, sangLuot, taiVach, taoVan, vanToc, type Bi, type Cu, type Kieu, type Viec } from './luat.ts';
import { RUOT, biCai, bongBi, bongDo, hoDa, loDat, ranh, saoChua, tayBung, thanBi, vet } from './ve.ts';

interface Vai { ten: string; look: KidLook; mau: string }
const MAY: (Vai & { note: string })[] = [
  { ten: 'Tí', note: 'mới tập búng bi', look: FRIENDS[4], mau: '#4f9d4a' },
  { ten: 'Tèo', note: 'búng mạnh mà hay lệch', look: TEO, mau: '#2f57a4' },
  { ten: 'Hoa', note: 'ngắm kỹ rồi mới bắn', look: HOA, mau: '#e0567a' },
  { ten: 'Ông Ba', note: 'trạng bi của làng', look: DOCTOR, mau: '#7a5ba6' },
];

export function create(s: Stage): Game {
  const kieu = s.kieu as Kieu, nhieu = s.nguoi > 1, muc = s.practice ? 0 : s.level;
  const vai: Vai[] = nhieu ? NGUOI.slice(0, s.nguoi) : [{ ten: s.ten, look: BI, mau: '#1f8f8a' }, MAY[muc]], tay = TAY_MAY[kieu][muc];
  const V = taoVan(s.w, s.h, kieu, muc, vai.length, s.practice), { u } = V;
  V.toi = s.practice ? 0 : Math.floor(Math.random() * vai.length); // bốc thăm ai bắn trước

  let clock = 0, cho = s.practice ? 0.2 : 1.1, over = false, bat = 1, batX = 0, batY = 0, batA = 0, batI = 0, luotThu = 0, daBan = 0;
  let aiming = false, sx = 0, sy = 0, ax = 0, ay = -1, power = 0;
  let nghi = 0, hay: Cu | null = null, soNham = 0, cu: { ax: number; ay: number; p: number } | null = null;
  const vui = vai.map(() => 0), buon = vai.map(() => 0), pull = Math.min(170, s.h * 0.2);
  const cua = (i: number) => !nhieu && i === 1; // máy cầm
  const ta = () => V.nguoi[V.toi].bi;

  // Ảnh bi vẽ sẵn cho từng màu và cỡ
  const kho = new Map<string, HTMLCanvasElement>();
  const anh = (k: string, r: number, ve: (c: Ctx) => void) => { let a = kho.get(k); if (!a) kho.set(k, a = s.layer(r * 2 + 4, r * 2 + 4, (c) => { c.translate(r + 2, r + 2); ve(c); })); return a; };
  const ruot = (b: Bi): [string, string, string] => (b.chu < 0 ? RUOT[b.mau % RUOT.length] : biCai(vai[b.chu].mau));
  const veBi = (c: Ctx, b: Bi, x = b.x, y = b.y, r = b.r) => {
    const m = ruot(b), k = `${m[0]}${b.r.toFixed(1)}${+coHinh()}`, d = r * 2 + 4;
    c.save(); c.translate(x, y); c.rotate(b.roll); c.drawImage(anh(k, b.r, (g) => thanBi(g, b.r, m)), -d / 2, -d / 2, d, d); c.restore();
    c.drawImage(anh(`b${b.r.toFixed(1)}`, b.r, (g) => bongBi(g, b.r)), x - d / 2, y - d / 2, d, d);
    if (b.chua) saoChua(c, x, y, r);
  };

  const ghiBang = () => s.bang(vai.slice(0, s.practice ? 1 : vai.length).map((v, i) => ({ ten: v.ten, mau: v.mau, diem: V.nguoi[i].diem })), V.toi);
  ghiBang();
  const goi = (truoc = '') => { const v = vai[V.toi]; s.float(`${truoc}${nhieu || !V.toi ? `Đến lượt ${v.ten}!` : `${v.ten} bắn nhé!`}`, s.w / 2, s.h * 0.62, '#fff', 25, 1.25); };
  if (!s.practice) goi();

  const ket = () => {
    if (over) return;
    over = true; const d = V.nguoi.map((p) => p.diem), don = kieu === 0 || kieu === 2 ? 'viên' : 'điểm';
    if (s.practice) s.finish(d[0], undefined, 1, d[0] >= V.dich);
    else if (nhieu) s.tongKet(d, undefined, 1.5);
    else s.finish(d[0], `${d[0] > d[1] ? 'Thắng' : d[0] === d[1] ? 'Hòa' : 'Thua'} ${vai[1].ten} ${d[0]} : ${d[1]} ${don}`, 1.6, d[0] > d[1]);
  };

  const bao = (e: Viec) => {
    const i = V.toi, giua = s.w / 2, y = s.h * 0.62;
    if (e.t === 'cham') sfx.clack(e.luc);
    else if (e.t === 'doi') sfx.slap(0.15);
    else if (e.t === 'an') { sfx.pickup(); vui[i] = 1.4; s.float(e.bi.chua ? 'Bi chúa! +2' : '+1', e.bi.x, e.bi.y - 16, '#ffd23f', e.bi.chua ? 28 : 23, 0.85); ghiBang(); }
    else if (e.t === 'lo') { sfx.home(); phat('soi', { to: 0.6, cao: -6 }); vui[e.i] = 1.6; s.puff(V.lo.x, V.lo.y, 9, 5 * u, '#e6bd86'); s.float(e.giup ? `Đẩy hộ bi ${vai[e.i].ten} vào lỗ rồi!` : 'Vào lỗ! +1', giua, V.lo.y - 50 * u, '#ffd23f', e.giup ? 20 : 28, 1.3); ghiBang(); }
    else if (e.t === 'trung') { sfx.right(); vui[i] = 1.5; buon[e.ke] = 1.4; const q = V.nguoi[e.ke].bi; s.puff(q.x, q.y, 7, 4 * u); s.float(`Trúng bi ${vai[e.ke].ten}! +${e.diem}`, q.x, q.y - 20, '#ffd23f', 24, 1.1); ghiBang(); }
    else {
      if (e.so >= 3) { sfx.clap(); sfx.reo(); s.float(`${e.so} viên một cú!`, giua, y - 40 * u, '#b9f07c', 28, 1.4); }
      if (e.het) { ghiBang(); ket(); return; }
      if (e.tiep) { s.float(kieu === 1 && V.nguoi[i].quyen ? 'Có quyền bắn bi bạn!' : 'Được bắn tiếp!', giua, y, '#b9f07c', 23, 1.1); cho = 0.35; }
      else if (e.du) s.float('Đủ 3 cú, nhường bạn nhé!', giua, y - 34 * u, '#b9f07c', 20, 1.1);
      else if (!e.so) { sfx.miss(); buon[i] = 1; }
      if (kieu === 1 && !e.tiep && !e.so && !e.du) s.float('Chưa vào', giua, y - 34 * u, '#ffb0a0', 19, 0.9);
    }
  };

  /** Bi vừa dừng: nếu đã sang người khác thì gọi tên, ván thử thì bạn máy nhường luôn. */
  let truoc = V.toi;
  const doiLuot = () => {
    if (over || V.lan) return;
    if (V.het) { ket(); return; }
    if (s.practice && V.toi === 1) { sangLuot(V); if (++luotThu >= 9) { ket(); return; } }
    if (V.toi !== truoc) { truoc = V.toi; ghiBang(); cho = s.practice ? 0.25 : 0.95; if (!s.practice) goi(); }
    hay = null; soNham = 0; cu = null; nghi = 0;
  };

  const shoot = (x: number, y: number, p: number) => {
    const b = ta(); bat = 0; batX = b.x; batY = b.y; batA = Math.atan2(y, x); batI = V.toi; daBan++;
    bung(V, x, y, p); sfx.clack(0.4 + p * 0.4);
  };

  /** Bạn máy: đứng ngắm một chút, giơ tay kéo rồi mới búng. */
  const mayBan = (dt: number) => {
    nghi += dt;
    const run1 = { ...tay, goc: tay.goc * (1 + 0.35 * s.nhuong), luc: tay.luc * (1 + 0.35 * s.nhuong) };
    if (tay.nham && soNham < tay.nham) { const c = nhamThu(V, tay); if (!hay || c.loi > hay.loi) hay = c; soNham++; return; }
    if (nghi < 0.5) return;
    if (!cu) { if (hay) { if (taiVach(V) && Math.abs(ta().x - hay.x) > 0.5) doiCho(V, hay.x); cu = run(hay, run1); } else cu = ngam(V, run1); nghi = 0.5; }
    ax = cu.ax; ay = cu.ay; power = cu.p * clamp((nghi - 0.5) / 0.55, 0, 1);
    if (nghi > 1.2) { const c = cu; cu = null; shoot(c.ax, c.ay, c.p); }
  };

  const veDa = (c: Ctx) => {
    for (const p of V.da) {
      if (p.uot) { c.fillStyle = '#7d6a4a'; c.beginPath(); c.ellipse(p.x, p.y, p.r * 1.08, p.r * 0.86, 0, 0, TAU); c.fill(); c.fillStyle = '#6fa9b5'; c.beginPath(); c.ellipse(p.x, p.y, p.r * 0.95, p.r * 0.74, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(p.x - p.r * 0.3, p.y - p.r * 0.25, p.r * 0.3, p.r * 0.09, -0.3, 0, TAU); c.fill(); }
      else hoDa(c, p.x, p.y, p.r);
    }
  };

  /** Đường ngắm. Kiểu vào lỗ và chạm bi thì chỉ luôn chỗ bi sẽ dừng, mức càng cao chỉ càng ngắn. */
  const veNgam = (c: Ctx, may: boolean) => {
    const b = ta(), dai = quang(V, vanToc(V, power)), ngan = [1, 0.72, 0.46, 0.3][muc], L0 = kieu === 1 || kieu === 3 ? dai * ngan : Math.min(dai, (130 + power * 130) * u * [1.1, 0.95, 0.72, 0.5][muc]);
    let L = L0;
    if (!may) for (const q of [...V.gop, ...V.nguoi.map((p) => p.bi)]) { if (q === b || q.an || q.lo || ((kieu === 0 || kieu === 2) && q.chu >= 0)) continue; const t = (q.x - b.x) * ax + (q.y - b.y) * ay, o = Math.abs((q.x - b.x) * ay - (q.y - b.y) * ax); if (t > 0 && o < q.r + b.r) L = Math.min(L, t - Math.sqrt((q.r + b.r) ** 2 - o * o)); }
    if (!may) {
      c.strokeStyle = '#fff3c4'; c.lineWidth = 4; c.lineCap = 'round'; c.setLineDash([2, 11]); c.beginPath(); c.moveTo(b.x + ax * b.r * 1.4, b.y + ay * b.r * 1.4); c.lineTo(b.x + ax * L, b.y + ay * L); c.stroke(); c.setLineDash([]);
      if (muc < 2 && (kieu === 1 || kieu === 3) && L === L0) { c.strokeStyle = '#fff3c4'; c.lineWidth = 3; c.beginPath(); c.arc(b.x + ax * L, b.y + ay * L, b.r * 0.8, 0, TAU); c.stroke(); }
    }
    c.strokeStyle = power > 0.75 ? '#e5482f' : power > 0.4 ? '#f3b52f' : '#7cc04f'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(b.x, b.y, b.r + 10, -Math.PI / 2, -Math.PI / 2 + TAU * power); c.stroke();
  };

  const loi = () => {
    if (over || V.lan || cho > 0 || cua(V.toi)) return '';
    if (aiming) return daBan < 2 && s.fresh ? 'Kéo ra xa rồi thả tay để búng' : '';
    const q = V.nguoi[V.toi].quyen;
    if (s.fresh && daBan === 0) return 'Kéo ngược hướng muốn bắn rồi thả';
    if (s.fresh && taiVach(V) && daBan > 0 && daBan < 4 && kieu !== 1) return 'Chạm lên vạch để dời chỗ bắn';
    if (kieu === 1 && daBan < 8) return q ? 'Có quyền rồi, nhắm bi của bạn!' : s.fresh || daBan < 3 ? 'Đưa bi vào lỗ trước đã' : '';
    return '';
  };

  /** Đang kéo ngắm thì cảnh đứng yên. */
  const nhinO: [number, number] = [s.w / 2, s.h * 0.6];
  return {
    paint(c, w, h) {
      paintCourt(c, w, h, h * 0.13, 'nau', 14 + kieu);
      if (kieu === 0) { c.fillStyle = 'rgba(255,232,190,.2)'; c.beginPath(); c.arc(V.vong.x, V.vong.y, V.vong.r, 0, TAU); c.fill(); ranh(c, () => c.arc(V.vong.x, V.vong.y, V.vong.r, 0, TAU)); }
      if (kieu === 2) { const duong = () => { V.tam.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }; c.fillStyle = 'rgba(255,232,190,.2)'; c.beginPath(); duong(); c.fill(); ranh(c, duong); }
      if (kieu === 1) loDat(c, V.lo.x, V.lo.y, V.lo.r);
      if (kieu !== 3) ranh(c, () => { c.moveTo(w * 0.07, V.vach + 1); c.quadraticCurveTo(w / 2, V.vach - 3, w * 0.93, V.vach + 2); }, 5);
      veDa(c);
    },
    frame(dt, c) {
      clock += dt; bat = Math.min(1.6, bat + dt * 5);
      for (const a of [vui, buon]) for (let i = 0; i < a.length; i++) a[i] = Math.max(0, a[i] - dt);
      if (V.lan) { chay(V, dt, bao); if (!V.lan) doiLuot(); }
      else if (cho > 0) cho -= dt;
      else if (!over && dt > 0 && cua(V.toi)) mayBan(dt);
      for (const b of V.gop) if (b.an && b.tan > 0) b.tan -= dt;

      // Cả nhóm đứng quanh sân, ai tới lượt thì vẫy tay
      const co = Math.min(s.h * 0.092, s.w * 0.17), n = s.practice ? 1 : vai.length;
      for (let i = 0; i < n; i++) {
        const x = s.w * (n === 1 ? 0.16 : n === 2 ? [0.16, 0.84][i] : (i + 0.5) / n), y = s.h * 0.212, toi = V.toi === i && !over, nhay = vui[i] > 0 ? Math.abs(Math.sin(clock * 11)) * co * 0.12 : 0;
        shade(c, x, y, co * 0.24);
        if (toi) { c.strokeStyle = vai[i].mau; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y + 1, co * (0.34 + Math.sin(clock * 5) * 0.03), co * 0.1, 0, 0, TAU); c.stroke(); }
        kid(c, x, y - nhay, co, vai[i].look, { view: 'front', stride: 0, running: false, arm: vui[i] > 0 ? 1 : toi ? 0.45 + Math.sin(clock * 5) * 0.2 : 0.1, mood: vui[i] > 0 ? 'cuoi' : buon[i] > 0 ? 'lo' : 'vui' });
        if (toi || vui[i] > 0) { const [hx, hy] = tayO(x, y - nhay, co, 1); c.save(); c.translate(hx, hy - co * 0.03); thanBi(c, co * 0.065, biCai(vai[i].mau)); bongBi(c, co * 0.065); c.restore(); } // cầm sẵn viên bi của mình
      }

      const b = ta(), may = cua(V.toi), ngamNgam = !V.lan && !over && (aiming || (may && !!cu)) && power > 0.04;
      if (ngamNgam) veNgam(c, may);
      const ds = [...V.gop.filter((x) => !x.an || x.tan > 0), ...(kieu === 1 || kieu === 3 ? V.nguoi.map((p) => p.bi) : [b])];
      for (const x of ds) { if (x.lo) continue; c.globalAlpha = x.an ? clamp(x.tan / 0.4, 0, 1) : 1; bongDo(c, x.x, x.y, x.r, ruot(x)[0]); vet(c, x.x, x.y, x.vx, x.vy, x.r); }
      c.globalAlpha = 1;
      const da = (i: number) => vai[i].look.skin;
      if (!V.lan && !over && cho <= 0) tayBung(c, b.x, b.y, b.r, ngamNgam ? Math.atan2(ay, ax) : -Math.PI / 2, ngamNgam ? power : 0, 0, da(V.toi), vai[V.toi].mau);
      else if (bat < 1.5 && V.lan) { c.globalAlpha = clamp((1.5 - bat) * 2, 0, 1); tayBung(c, batX, batY, V.nguoi[batI].bi.r, batA, 1 - Math.min(1, bat * 4), Math.min(1, bat * 4), da(batI), vai[batI].mau); c.globalAlpha = 1; }
      for (const x of ds) {
        if (x.lo) { c.save(); c.beginPath(); c.arc(V.lo.x, V.lo.y, V.lo.r * 1.05, 0, TAU); c.clip(); veBi(c, x, V.lo.x + (x.chu - 1.5) * 1.5 * u, V.lo.y + 2 * u, x.r * 0.88); c.restore(); continue; }
        c.globalAlpha = x.an ? clamp(x.tan / 0.4, 0, 1) : 1; veBi(c, x);
      }
      c.globalAlpha = 1;
      if (kieu === 1) for (let i = 0; i < vai.length; i++) if (V.nguoi[i].quyen && !(s.practice && i)) { const q = V.nguoi[i].bi; saoChua(c, q.x + q.r * 0.9, q.y - q.r * 1.1, 13 * u); } // có quyền bắn thì đeo sao
      if (!V.lan && !aiming && !over && cho <= 0 && !may) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, b.r + 8 + Math.sin(clock * 4) * 3, 0, TAU); c.stroke(); }
      if (taiVach(V) && !aiming && !over && cho <= 0 && !may && kieu !== 1) for (const d of [-1, 1]) { const x = b.x + d * (b.r + lerp(24, 29, 0.5 + Math.sin(clock * 5) / 2) * u); c.fillStyle = '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 2.4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + d * 9 * u, b.y); c.lineTo(x - d * 3 * u, b.y - 8 * u); c.lineTo(x - d * 3 * u, b.y + 8 * u); c.closePath(); c.fill(); c.stroke(); }
      s.prompt(loi());
    },
    tam: () => { if (!aiming) { const q = V.lan ? V.nguoi[batI].bi : ta(); if (!q.lo) { nhinO[0] = q.x; nhinO[1] = q.y - (V.lan ? 0 : 60 * u); } } return nhinO; },
    down(x, y) { if (!V.lan && !over && cho <= 0 && !cua(V.toi)) { aiming = true; sx = x; sy = y; power = 0; } },
    move(x, y) {
      if (!aiming) return;
      const dx = sx - x, dy = sy - y, d = Math.hypot(dx, dy);
      power = clamp((d * (s.man(1, 0)[0] - s.man(0, 0)[0])) / pull, 0, 1);
      if (d > 2) { ax = dx / d; ay = dy / d; }
    },
    up(x, y, ok) {
      if (aiming && ok) {
        if (power > 0.08) shoot(ax, ay, power);
        else if (taiVach(V) && Math.abs(y - V.vach) < 46 * u && Math.abs(x - ta().x) > ta().r) { doiCho(V, x); sfx.tap(); }
      }
      aiming = false; power = 0;
    },
  };
}

const AN: Info['titles'] = ['Hết bi rồi', 'Túi bi rủng rỉnh', 'Bắn đâu trúng đó', 'Tay bắn thần sầu', 'Trạng bi cả làng'];
const nen = (c: Ctx, w: number, h: number) => { c.fillStyle = '#cf9659'; c.fillRect(0, 0, w, h); };
const vien = (c: Ctx, x: number, y: number, r: number, i: number, mau?: string) => { bongDo(c, x, y, r, '#fff'); c.save(); c.translate(x, y); c.rotate(i); thanBi(c, r, mau ? biCai(mau) : RUOT[i % 8]); c.rotate(-i); bongBi(c, r); c.restore(); };

export const info: Info = {
  id: 'ban-bi', stats: ['viên', 'điểm'], auto: false, lead: 'Tớ ăn được', unit: 'viên bi',
  goals: [1, 1, 1, 1], goalText: (_n, l) => `Thắng ${MAY[l].ten}, ${MAY[l].note}`, titles: AN,
  chung: [2, 3, 4], luatMot: 'Đấu với một bạn trong xóm do máy điều khiển. Mức càng cao, bạn ấy bắn càng chuẩn. Hơn điểm là thắng.',
  luatChung: (n) => `${n === 2 ? 'Hai bạn' : 'Cả nhóm'} chơi chung một sân, thay phiên nhau búng. Máy bốc thăm ai bắn trước.`,
  mucNhom: (l) => ['Bi to, sân phẳng', 'Có một hòn đá', 'Thêm vũng nước', 'Bi nhỏ, nhiều đá'][l],
  nhuongText: (l) => `Ván sau ${MAY[l].ten} nhường bạn một chút`,
  kieu: [
    { ten: 'Ăn bi', loi: 'Bắn viên nào văng khỏi vòng thì ăn viên đó và được bắn tiếp, mỗi lượt nhiều nhất 3 cú. Hết bi thì đếm.', lead: 'Bắn bi trong vòng, tớ ăn được', unit: 'viên bi',
      hinh: (c, w, h) => { nen(c, w, h); ranh(c, () => c.ellipse(w * 0.52, h * 0.46, w * 0.3, h * 0.36, 0, 0, TAU), 4); [[0.44, 0.36], [0.6, 0.34], [0.52, 0.6]].forEach(([x, y], i) => vien(c, w * x, h * y, h * 0.11, i)); vien(c, w * 0.17, h * 0.8, h * 0.14, 0.5, '#1f8f8a'); } },
    { ten: 'Vào lỗ', loi: 'Đưa bi vào lỗ được 1 điểm và có quyền bắn. Bắn trúng bi bạn được 2 điểm, rồi lại đi tìm lỗ.', lead: 'Bắn bi vào lỗ, tớ được', unit: 'điểm', titles: ['Lỗ ở đâu ta', 'Vào lỗ ngọt xớt', 'Lỗ nào cũng vào', 'Tay búng êm ru', 'Trạng bi cả làng'],
      hinh: (c, w, h) => { nen(c, w, h); loDat(c, w * 0.62, h * 0.42, h * 0.2); vien(c, w * 0.62, h * 0.45, h * 0.12, 0); vien(c, w * 0.26, h * 0.7, h * 0.14, 0.8, '#e0567a'); } },
    { ten: 'Tam giác', loi: 'Xếp bi vào tam giác. Mỗi lượt bắn một cú từ vạch, viên nào văng ra là của mình.', lead: 'Đánh tam giác, tớ ăn được', unit: 'viên bi',
      hinh: (c, w, h) => { nen(c, w, h); ranh(c, () => { c.moveTo(w * 0.5, h * 0.07); c.lineTo(w * 0.8, h * 0.76); c.lineTo(w * 0.2, h * 0.76); c.closePath(); }, 4); [[0.5, 0.32], [0.43, 0.5], [0.57, 0.5], [0.36, 0.67], [0.5, 0.67], [0.64, 0.67]].forEach(([x, y], i) => vien(c, w * x, h * y, h * 0.088, i)); } },
    { ten: 'Chạm bi', loi: 'Mỗi người một viên trên sân. Chạm bi bạn được 1 điểm và bắn tiếp, mỗi lượt nhiều nhất 3 cú. Đủ điểm trước thì thắng.', lead: 'Bắn chạm bi, tớ được', unit: 'điểm', titles: ['Bi bạn né hay quá', 'Chạm cái cốp', 'Ngắm đâu dính đó', 'Không ai thoát', 'Trạng bi cả làng'],
      hinh: (c, w, h) => { nen(c, w, h); vien(c, w * 0.3, h * 0.66, h * 0.16, 0.4, '#1f8f8a'); vien(c, w * 0.66, h * 0.36, h * 0.16, 1.2, '#e8a530'); c.strokeStyle = '#fff3c4'; c.lineWidth = 3; c.lineCap = 'round'; c.setLineDash([1, 7]); c.beginPath(); c.moveTo(w * 0.4, h * 0.58); c.lineTo(w * 0.56, h * 0.45); c.stroke(); c.setLineDash([]); } },
  ],
};
export const mount = (root: HTMLElement) => play(root, info, create);
