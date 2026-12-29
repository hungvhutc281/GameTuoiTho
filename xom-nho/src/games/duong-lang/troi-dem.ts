// Hai tấm hình của trời đêm, dùng chung cho phần đi khắp làng và trò Thả diều: quầng sáng của đèn, của sao, và mặt trăng rằm.
import { CanvasTexture } from 'three';

let quangT: CanvasTexture | null = null;
export const anhQuang = () => { if (quangT) return quangT; const el = document.createElement('canvas'); el.width = el.height = 64; const g = el.getContext('2d')!, q = g.createRadialGradient(32, 32, 1, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.25, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return (quangT = new CanvasTexture(el)); };
/** Trăng rằm: mặt trăng có vệt xám như chú Cuội ngồi gốc đa, quanh trăng một quầng sáng. */
export const anhTrang = () => {
  const el = document.createElement('canvas'); el.width = el.height = 256; const g = el.getContext('2d')!, q = g.createRadialGradient(128, 128, 40, 128, 128, 128); q.addColorStop(0, 'rgba(255,240,190,.75)'); q.addColorStop(0.45, 'rgba(255,232,170,.22)'); q.addColorStop(1, 'rgba(255,232,170,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256);
  const m = g.createRadialGradient(114, 112, 8, 128, 128, 58); m.addColorStop(0, '#fffdf0'); m.addColorStop(0.75, '#ffeeb8'); m.addColorStop(1, '#f6d98a'); g.fillStyle = m; g.beginPath(); g.arc(128, 128, 56, 0, Math.PI * 2); g.fill(); g.clip(); g.fillStyle = 'rgba(196,160,96,.34)'; for (const [x, y, a, b, r] of [[148, 112, 24, 15, 0.5], [156, 134, 13, 17, 0], [138, 98, 13, 9, -0.4], [110, 146, 20, 11, 0.3], [98, 118, 9, 12, 0], [130, 160, 13, 7, 0], [122, 126, 7, 9, 0.6]]) { g.beginPath(); g.ellipse(x, y, a, b, r, 0, Math.PI * 2); g.fill(); } return new CanvasTexture(el);
};
