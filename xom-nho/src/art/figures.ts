// Nhân vật và đồ vật vẽ bằng lệnh Canvas. Mỗi hàm vẽ quanh gốc (0,0) sau khi đã dời và phóng.

import { THAT, datTay } from './nguoi-that.ts';
import type { TenVat } from '../nguoi/vat-3d.ts';
import { camVe, hinh, tiLe } from './vat-that.ts';

export type Ctx = CanvasRenderingContext2D;
export const INK = '#2b1d15';
const TAU = Math.PI * 2;

export interface KidLook { shirt: string; shorts: string; skin: string; tank?: boolean; star?: boolean; plaster?: boolean; bow?: boolean; hat?: 'non' | 'khan' | 'bitmat' | 'cobong' }

export const BI: KidLook = { shirt: '#1f8f8a', shorts: '#e08a2c', skin: '#f0c092', star: true };
export const TEO: KidLook = { shirt: '#f4f1e6', shorts: '#2f57a4', skin: '#c98a58', tank: true, plaster: true };
export const HOA: KidLook = { shirt: '#e0567a', shorts: '#3b3f63', skin: '#e9b486', bow: true };

/** Bọn trẻ trong xóm, mỗi đứa một màu áo. */
export const FRIENDS: KidLook[] = [
  HOA, TEO,
  { shirt: '#e8a530', shorts: '#4a5b3c', skin: '#dba574' },
  { shirt: '#7a5ba6', shorts: '#39344e', skin: '#efbd8f', bow: true },
  { shirt: '#4f9d4a', shorts: '#6b4a32', skin: '#c98a58' },
  { shirt: '#d9643a', shorts: '#2f57a4', skin: '#e3ae7e', hat: 'non' },
  { shirt: '#5aa5d6', shorts: '#8a4030', skin: '#d79c6a' },
];
/** Bạn đóng vai thầy thuốc: khăn xếp, áo the. */
export const DOCTOR: KidLook = { shirt: '#2c3352', shorts: '#efe9da', skin: '#dba574', hat: 'khan' };

export interface KidPose {
  view: 'front' | 'back';
  /** Nhịp chân; 0 khi đứng yên. */
  stride: number;
  running: boolean;
  arm: number;       // 0 buông, 1 giơ cao
  mood: 'vui' | 'lo' | 'cuoi' | 'thuong';
  barefoot?: boolean;
  blink?: boolean;
  /** Đang đi sang trái (-1) hay phải (1); 0 là đi thẳng về phía người xem hay thẳng ra xa. */
  huong?: number;
  /** Hai tay vịn vai bạn phía trước. */
  bam?: boolean;
  /** Đang nói hay đang hát. */
  noi?: boolean;
  cam?: CamTay;
  /** Món cầm tay to gấp mấy, cho những món nhỏ quá khó thấy. */
  camTo?: number;
  /** Hai tay bưng một món trước bụng, phóng to mấy lần so với ngoài đời. */
  bung?: readonly [TenVat, number];
  /** Hai nắm tay siết lại, khi đang cầm dây, cầm gậy. */
  siet?: boolean;
}
/** Món nắm trong bàn tay trái, tay phải (nhìn từ phía người xem). */
export type CamTay = readonly [TenVat | null, TenVat | null];

/** Vẽ một đứa trẻ cao `h` điểm ảnh, bàn chân đặt tại (x, y). */
export function kid(c: Ctx, x: number, y: number, h: number, look: KidLook, pose: KidPose) {
  for (const i of [0, 1] as const) datTay(i, (i ? 1 : -1) * (17 + (1 - (i ? pose.arm : 0)) * 3), -38 - (i ? pose.arm : 0) * 48);
  if (THAT.v?.kid(c, x, y, h, look, pose)) return;
  const s = h / 100;
  const sw = pose.running ? Math.sin(pose.stride) : 0;
  const bob = pose.running ? Math.abs(Math.cos(pose.stride)) * 3 : 0;
  const back = pose.view === 'back';
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.lineCap = 'round';
  c.lineJoin = 'round';

  // Chân
  for (const side of [-1, 1]) {
    const lift = pose.running ? Math.max(0, sw * side) * 11 : 0;
    const fx = side * 7;
    const fy = -3 - lift;
    c.strokeStyle = INK; c.lineWidth = 9.5;
    c.beginPath(); c.moveTo(side * 6, -32 - bob); c.lineTo(fx, fy); c.stroke();
    c.strokeStyle = look.skin; c.lineWidth = 6.5;
    c.beginPath(); c.moveTo(side * 6, -32 - bob); c.lineTo(fx, fy); c.stroke();
    if (look.plaster && side === 1 && !back) {
      c.fillStyle = '#f7e3c4';
      c.fillRect(fx - 4, -20 - lift * 0.6, 8, 4.5);
    }
    c.fillStyle = pose.barefoot && side === 1 ? look.skin : '#d9a13c';
    c.strokeStyle = INK; c.lineWidth = 1.8;
    c.beginPath(); c.ellipse(fx, fy + 1.5, 6.5, 3.4, 0, 0, TAU); c.fill(); c.stroke();
  }

  c.translate(0, -bob);

  quan(c, look);

  // Tay
  for (const side of [-1, 1]) {
    const up = side === 1 ? pose.arm : 0;
    const hx = side * (17 + (1 - up) * 3);
    const hy = pose.running ? -44 - sw * side * 9 : -38 - up * 48;
    for (const [col, w] of [[INK, 8.5], [look.skin, 5.6]] as const) {
      c.strokeStyle = col; c.lineWidth = w;
      c.beginPath(); c.moveTo(side * 11, -57); c.quadraticCurveTo(side * 20, -52 - up * 14, hx, hy); c.stroke();
    }
    camVe(c, pose.cam?.[side === 1 ? 1 : 0], hx, hy, side, 1.4 * (pose.camTo ?? 1));
  }
  if (pose.bung) camVe(c, pose.bung[0], 0, -36, 0, pose.bung[1]);

  ao(c, look, back);
  dau(c, look, pose);
  c.restore();
}

/** Quần, áo, đầu tách riêng để người dẻo trong nguoi-deo.ts dùng lại. Hệ tọa độ cao 100, chân ở 0. */
export function quan(c: Ctx, look: KidLook) {
  c.fillStyle = look.shorts; c.strokeStyle = INK; c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(-13, -40); c.lineTo(13, -40); c.lineTo(14, -24); c.lineTo(2, -24); c.lineTo(0, -29); c.lineTo(-2, -24); c.lineTo(-14, -24);
  c.closePath(); c.fill(); c.stroke();
}

export function ao(c: Ctx, look: KidLook, back = false) {
  c.fillStyle = look.shirt; c.strokeStyle = INK; c.lineWidth = 2.2;
  c.beginPath();
  if (look.tank) { c.moveTo(-9, -64); c.quadraticCurveTo(-8, -56, -13, -52); }
  else { c.moveTo(-10, -64); c.lineTo(-18, -54); c.lineTo(-13, -50); }
  c.lineTo(-13, -37); c.lineTo(13, -37); c.lineTo(13, look.tank ? -52 : -50);
  if (look.tank) { c.quadraticCurveTo(8, -56, 9, -64); }
  else { c.lineTo(18, -54); c.lineTo(10, -64); }
  c.closePath(); c.fill(); c.stroke();
  if (look.star && !back) {
    c.fillStyle = '#ffd23f';
    star(c, 0, -49, 6); c.fill();
  }
}

/** `quay` từ -1 đến 1 là mặt ngó sang trái hay phải. */
export function dau(c: Ctx, look: KidLook, pose: Pick<KidPose, 'view' | 'mood' | 'blink'>, quay = 0) {
  const back = pose.view === 'back';
  c.fillStyle = look.skin; c.strokeStyle = INK; c.lineWidth = 2.2;
  for (const side of [-1, 1]) { c.beginPath(); c.arc(side * 17, -78, 4, 0, TAU); c.fill(); c.stroke(); }
  c.beginPath(); c.ellipse(0, -80, 17, 16.5, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#241a17';
  c.beginPath();
  if (back) {
    c.ellipse(0, -82, 17.5, 16.5, 0, 0, TAU);
  } else {
    c.moveTo(-17.5, -79);
    c.bezierCurveTo(-20, -103, 20, -103, 17.5, -79);
    c.quadraticCurveTo(13, -89, 7, -88);
    c.lineTo(4, -84); c.lineTo(0, -89); c.lineTo(-5, -84); c.lineTo(-8, -89);
    c.quadraticCurveTo(-14, -88, -17.5, -79);
  }
  c.fill();
  c.strokeStyle = '#241a17'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(-2, -97); c.lineTo(-5, -102); c.moveTo(2, -97); c.lineTo(4, -103); c.stroke();
  if (look.bow) {
    c.fillStyle = '#d3262f'; c.strokeStyle = INK; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(11, -94); c.lineTo(20, -99); c.lineTo(20, -88); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(11, -94); c.lineTo(3, -100); c.lineTo(3, -89); c.closePath(); c.fill(); c.stroke();
  }
  if (!back) { c.save(); c.translate(quay * 5.5, 0); face(c, pose); c.restore(); }
  if (look.hat) hat(c, look.hat, back);
}

function hat(c: Ctx, kind: NonNullable<KidLook['hat']>, back: boolean) {
  c.strokeStyle = INK; c.lineWidth = 2;
  if (kind === 'non') {
    c.fillStyle = '#ecd9a0';
    c.beginPath(); c.moveTo(-27, -84); c.lineTo(0, -112); c.lineTo(27, -84); c.quadraticCurveTo(0, -75, -27, -84); c.closePath(); c.fill(); c.stroke();
    c.lineWidth = 1; c.beginPath(); c.moveTo(-18, -91); c.quadraticCurveTo(0, -84, 18, -91); c.moveTo(-9, -101); c.quadraticCurveTo(0, -97, 9, -101); c.stroke();
  } else if (kind === 'khan') {
    c.fillStyle = '#1e2238';
    c.beginPath(); c.ellipse(0, -93, 19, 8, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, -93, 14, 4, 0, 0, Math.PI); c.stroke();
  } else {
    c.fillStyle = '#d3262f';
    c.beginPath(); c.roundRect(-18, -83, 36, 10, 3); c.fill(); c.stroke();
    if (back) { c.beginPath(); c.moveTo(0, -77); c.lineTo(-8, -64); c.lineTo(-2, -66); c.closePath(); c.moveTo(0, -77); c.lineTo(9, -65); c.lineTo(3, -65); c.closePath(); c.fill(); c.stroke(); }
  }
}

function face(c: Ctx, pose: Pick<KidPose, 'mood' | 'blink'>) {
  c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 2;
  for (const side of [-1, 1]) {
    c.beginPath();
    if (pose.mood === 'cuoi') { c.arc(side * 6.5, -77, 3, Math.PI, TAU); c.stroke(); }
    else if (pose.blink) { c.moveTo(side * 6.5 - 2.6, -77.5); c.lineTo(side * 6.5 + 2.6, -77.5); c.stroke(); }
    else { c.ellipse(side * 6.5, -77.5, 2.1, 2.9, 0, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(226,92,70,.35)';
    c.beginPath(); c.ellipse(side * 11, -71.5, 3.2, 2, 0, 0, TAU); c.fill();
    c.fillStyle = INK;
  }
  c.beginPath();
  if (pose.mood === 'cuoi') { c.moveTo(-6, -72); c.quadraticCurveTo(0, -62, 6, -72); c.closePath(); c.fillStyle = '#8c2f2a'; c.fill(); c.stroke(); }
  else if (pose.mood === 'lo') { c.ellipse(0, -69.5, 2.6, 3.4, 0, 0, TAU); c.fillStyle = '#8c2f2a'; c.fill(); }
  else if (pose.mood === 'vui') { c.moveTo(-5, -71); c.quadraticCurveTo(0, -66.5, 5, -71); c.stroke(); }
  else { c.moveTo(-4, -69.5); c.lineTo(4, -70.5); c.stroke(); }
}

export function star(c: Ctx, x: number, y: number, r: number) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.42 : r;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
}

/** Lon nước: đứng thì tâm đáy ở (x, y); khi văng thì xoay quanh thân. Ảnh chụp lon thật, chưa tải kịp thì vẽ lon sữa bò. */
export type LoaiLon = 'coca' | 'bohuc';
export function can(c: Ctx, x: number, y: number, h: number, rot: number, dented = false, loai: LoaiLon = 'coca') {
  { // lon móp thì lùn đi, hơi vẹo
    const nam = Math.abs(Math.sin(rot)), w = h * tiLe(loai), cao = h * (dented ? 0.93 : 1); c.save(); if (dented) c.transform(1, 0, 0.05, 1, -0.05 * y, 0);
    const co = hinh(c, loai, x, y - (cao / 2) * (1 - nam) - (w / 2) * nam, cao, rot); c.restore(); if (co) return;
  }
  const w = h * 0.72, e = w * 0.16;
  c.save();
  c.translate(x, y - h / 2);
  c.rotate(rot);
  c.lineJoin = 'round';
  c.lineWidth = Math.max(1.4, h * 0.035);
  c.strokeStyle = INK;

  c.beginPath();
  c.moveTo(-w / 2, -h / 2);
  if (dented) c.quadraticCurveTo(-w * 0.36, 0, -w / 2, h / 2); else c.lineTo(-w / 2, h / 2);
  c.ellipse(0, h / 2, w / 2, e, 0, Math.PI, 0, true);
  c.lineTo(w / 2, -h / 2);
  c.closePath();
  c.fillStyle = '#bfc7c9'; c.fill();
  c.save();
  c.clip();
  c.fillStyle = '#f7f2e4'; c.fillRect(-w, -h * 0.36, w * 2, h * 0.8);
  c.fillStyle = '#c9352b'; c.fillRect(-w, -h * 0.36, w * 2, h * 0.13); c.fillRect(-w, h * 0.34, w * 2, h * 0.1);
  cow(c, 0, h * 0.06, h * 0.2);
  c.fillStyle = 'rgba(43,29,21,.16)'; c.fillRect(w * 0.24, -h, w, h * 2);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-w * 0.38, -h, w * 0.09, h * 2);
  c.restore();
  c.stroke();
  c.beginPath(); c.ellipse(0, -h / 2, w / 2, e, 0, 0, TAU); c.fillStyle = '#e3e8e8'; c.fill(); c.stroke();
  c.beginPath(); c.ellipse(0, -h / 2, w * 0.36, e * 0.62, 0, 0, TAU); c.fillStyle = '#9aa5a8'; c.fill();
  c.restore();
}

function cow(c: Ctx, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.fillStyle = '#3a2a22';
  for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * 0.95, -r * 0.45, r * 0.42, r * 0.2, s * 0.35, 0, TAU); c.fill(); }
  c.beginPath(); c.ellipse(0, 0, r * 0.72, r * 0.95, 0, 0, TAU); c.fill();
  c.fillStyle = '#f7f2e4'; c.beginPath(); c.ellipse(0, -r * 0.25, r * 0.22, r * 0.62, 0, 0, TAU); c.fill();
  c.fillStyle = '#eaa49a'; c.beginPath(); c.ellipse(0, r * 0.6, r * 0.55, r * 0.36, 0, 0, TAU); c.fill();
  c.restore();
}

/** Dép tổ ong nhìn từ trên xuống; `flat` là độ dẹt theo góc nhìn. */
export function dep(c: Ctx, x: number, y: number, len: number, rot: number, flat: number) {
  if (hinh(c, 'dep', x, y, len * 1.02, rot, flat)) return;
  const L = len / 100;
  c.save();
  c.translate(x, y);
  c.scale(1, flat);
  c.rotate(rot);
  c.scale(L, L);
  c.lineJoin = 'round';
  const sole = () => {
    c.beginPath();
    c.moveTo(0, -50);
    c.bezierCurveTo(24, -52, 26, -24, 20, -4);
    c.bezierCurveTo(16, 12, 21, 26, 18, 38);
    c.bezierCurveTo(14, 53, -14, 53, -18, 38);
    c.bezierCurveTo(-21, 26, -16, 12, -20, -4);
    c.bezierCurveTo(-26, -24, -24, -52, 0, -50);
    c.closePath();
  };
  c.save(); c.translate(0, 7); sole(); c.fillStyle = '#8a5a17'; c.fill(); c.restore();
  sole(); c.fillStyle = '#e2ac44'; c.fill();
  c.lineWidth = 3.4; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#b57c22';
  for (let r = 0; r < 8; r++) {
    for (let k = -1; k <= 1; k++) {
      const px = k * 9 + (r % 2 ? 4.5 : 0) - 2;
      c.beginPath(); c.arc(px, -34 + r * 10.5, 2.7, 0, TAU); c.fill();
    }
  }
  c.beginPath();
  c.moveTo(-23, -8); c.quadraticCurveTo(0, -36, 23, -8); c.lineTo(21, 8); c.quadraticCurveTo(0, -16, -21, 8); c.closePath();
  c.fillStyle = '#c98f2f'; c.fill(); c.stroke();
  c.restore();
}

export function chicken(c: Ctx, x: number, y: number, h: number, dir: number, t: number, flap: boolean, mai = false, gay = false) {
  if (THAT.v?.thu(c, x, y, h * (mai ? 0.92 : 1.06), dir, { ten: mai ? 'gamai' : 'ga', viec: flap ? 'chay' : undefined, mieng: gay ? 1 : undefined, gio: gay ? 1 : undefined, tinh: !t || undefined })) return;
  const s = h / 50;
  c.save();
  c.translate(x, y);
  c.scale(s * dir, s);
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.strokeStyle = '#d98a1f'; c.lineWidth = 2.6;
  const st = Math.sin(t * 16) * 5;
  c.beginPath(); c.moveTo(-2, -12); c.lineTo(-2 + st, 0); c.moveTo(3, -12); c.lineTo(3 - st, 0); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 2;
  c.fillStyle = '#27424a';
  c.beginPath(); c.moveTo(-13, -22); c.quadraticCurveTo(-30, -44, -24, -20); c.quadraticCurveTo(-22, -12, -10, -14); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#b4522a';
  c.beginPath(); c.moveTo(-16, -20); c.bezierCurveTo(-14, -4, 12, -6, 13, -22); c.lineTo(15, -38); c.bezierCurveTo(10, -46, 4, -38, 3, -28); c.quadraticCurveTo(-8, -28, -16, -20); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#8d3a1c';
  c.beginPath();
  if (flap) { c.moveTo(-8, -20); c.quadraticCurveTo(-14, -46 + Math.sin(t * 40) * 9, 4, -22); }
  else { c.moveTo(-9, -22); c.quadraticCurveTo(-3, -10, 6, -20); }
  c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#d3262f';
  c.beginPath(); c.arc(8, -45, 3, 0, TAU); c.arc(12, -44, 2.6, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(15, -33, 2, 3.4, 0, 0, TAU); c.fill();
  c.fillStyle = '#f0b429'; c.beginPath(); c.moveTo(15, -40); c.lineTo(22, -37); c.lineTo(15, -35); c.closePath(); c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(11.5, -39.5, 1.5, 0, TAU); c.fill();
  c.restore();
}
