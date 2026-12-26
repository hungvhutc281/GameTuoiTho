// Nạp mã nguồn của app trong Node, không cần trình duyệt: những thứ chỉ có trên trình duyệt được thay bằng vật giả.
import { createServer } from 'vite';
const gia = () => new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : gia()), apply: () => gia(), construct: () => gia(), set: () => true });
const G = globalThis, dat = (k, v) => { try { Object.defineProperty(G, k, { value: v, configurable: true, writable: true }); } catch { /* đã có sẵn */ } };
export async function moApp() {
  const rong = () => {}; for (const k of ['addEventListener', 'removeEventListener', 'requestAnimationFrame']) dat(k, rong);
  dat('window', G); dat('location', { hash: '', href: 'http://x/', search: '' }); dat('localStorage', { getItem: () => null, setItem: rong, removeItem: rong }); dat('matchMedia', () => ({ matches: false, addEventListener: rong }));
  for (const k of ['document', 'Path2D', 'Image', 'AudioContext', 'ResizeObserver', 'HTMLElement']) dat(k, gia());
  const v = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
  return { nap: (p) => v.ssrLoadModule(p), dong: () => v.close() };
}
