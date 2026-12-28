// Chụp đồ vật 3D rồi xếp chung với ảnh chụp đã tách nền (cong-cu/vat/anh) thành một tờ: public/vat/vat.webp và vat.json
import { AmbientLight, DirectionalLight, type Group, HemisphereLight, OrthographicCamera, Scene, WebGLRenderer } from 'three';
import { TOP_COLORS } from '../../../src/art/props.ts'; import { dungVat, taiVat } from '../../../src/nguoi/vat-3d.ts'; import { Dieu3D, napDieu } from '../../../src/nguoi/dieu-3d.ts';
await taiVat(['coca', 'bohuc', 'quay', 'ngoi', 'nieu', 'cuon']);
const hinh = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), S = 1400; hinh.setSize(S, S); hinh.setClearColor(0, 0);
type M = { k: string; el: HTMLCanvasElement; w: number; h: number }; const manh: M[] = [];
function cat(k: string, el: HTMLCanvasElement, dai: number) { // cắt sát mép rồi thu cho cạnh dài nhất bằng `dai`
  const c = el.getContext('2d')!, { width: W, height: H } = el, d = c.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let i = 3, p = 0; i < d.length; i += 4, p++) if (d[i] > 10) { const x = p % W, y = (p / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, s = Math.min(1, dai / Math.max(w, h)); let a = document.createElement('canvas'); a.width = w; a.height = h; a.getContext('2d')!.drawImage(el, -x0, -y0);
  while (a.width * 0.5 > w * s) { const b = document.createElement('canvas'); b.width = a.width >> 1; b.height = a.height >> 1; const q = b.getContext('2d')!; q.imageSmoothingQuality = 'high'; q.drawImage(a, 0, 0, b.width, b.height); a = b; }
  const b = document.createElement('canvas'); b.width = Math.round(w * s); b.height = Math.round(h * s); const q = b.getContext('2d')!; q.imageSmoothingQuality = 'high'; q.drawImage(a, 0, 0, b.width, b.height); manh.push({ k, el: b, w: b.width, h: b.height }); if (k === 'dieu') console.info('dieu: tam anh cao hon goc', (H / 2 - (y0 + y1) / 2) / (w / 2), 'nua sai canh');
}
/** `chuc`: máy nhìn chúc xuống bao nhiêu độ; `xoay`: xoay vật quanh trục đứng. */
function chup(k: string, g: Group, co: number, dai: number, chuc = 16, xoay = 0, tam = 0.5) {
  const canh = new Scene(), a = (chuc * Math.PI) / 180, may = new OrthographicCamera(-co, co, co, -co, 0.01, 10), key = new DirectionalLight('#fff4de', 2.5), ven = new DirectionalLight('#dbe8ff', 0.9); canh.add(new HemisphereLight('#ffffff', '#c9a27c', 1.7), new AmbientLight('#fff', 0.25), key, ven); key.position.set(-0.8, 1.3, 1.1); ven.position.set(1.2, 0.4, 0.3); g.rotation.y += xoay; canh.add(g); const y = tam * co; may.position.set(0, y + Math.sin(a) * 3, Math.cos(a) * 3); may.lookAt(0, y, 0); if (chuc === 90) { may.up.set(0, 0, -1); may.position.set(0, 3, 0); may.lookAt(0, 0, 0); }
  hinh.render(canh, may); const el = document.createElement('canvas'); el.width = el.height = S; el.getContext('2d', { willReadFrequently: true })!.drawImage(hinh.domElement, 0, 0); cat(k, el, dai);
}
chup('coca', dungVat('coca'), 0.075, 260, 15, 0, 0.8); chup('bohuc', dungVat('bohuc'), 0.062, 230, 15, 0, 0.75);
{ const d = dungVat('dep'); d.rotation.y = Math.PI; chup('dep', d, 0.13, 230, 90); }
TOP_COLORS.forEach((m, i) => chup('quay' + i, dungVat('quay', { mau: m as [string, string] }), 0.06, 170, 20, 0.4, 0.75));
chup('ngoi', dungVat('ngoi'), 0.045, 110, 48, 0.3, 0); chup('nieu', dungVat('nieu'), 0.12, 230, 17, 0.4, 0.6); chup('buoi', dungVat('buoi'), 0.045, 110, 14, 0.5, 0);
{ const q = dungVat('que'); q.rotation.z = Math.PI / 2; chup('que', q, 0.11, 240, 0, 0, 0); }
chup('cuon', dungVat('cuon'), 0.09, 130, 10, 0, 0);
{ await napDieu(); const d = new Dieu3D(); d.dat(0.3, 0.45); d.root.rotation.x = -0.1; chup('dieu', d.root, 1.1, 470, 0, 0, 0); } // con diều đang bay trong trò Thả diều
for (const [k, u] of Object.entries(import.meta.glob('../../vat/anh/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>)) { const a = new Image(); a.src = u; await a.decode(); const el = document.createElement('canvas'); el.width = a.width; el.height = a.height; el.getContext('2d', { willReadFrequently: true })!.drawImage(a, 0, 0); cat(k.split('/').at(-1)!.replace('.webp', ''), el, 9999); }
manh.sort((a, b) => b.h - a.h); const W = 1024; let x = 0, y = 0, cao = 0; const cho: number[][] = []; for (const m of manh) { if (x + m.w + 3 > W) { x = 0; y += cao + 3; cao = 0; } cho.push([x, y]); x += m.w + 3; cao = Math.max(cao, m.h); }
const to = document.createElement('canvas'); to.width = W; to.height = y + cao; const c = to.getContext('2d')!; manh.forEach((m, i) => c.drawImage(m.el, cho[i][0], cho[i][1])); document.body.append(to);
(window as any).kq = { n: manh.length, json: JSON.stringify(Object.fromEntries(manh.map((m, i) => [m.k, [cho[i][0], cho[i][1], m.w, m.h]]))), webp: to.toDataURL('image/webp', 0.88) }; document.title = 'xong';
