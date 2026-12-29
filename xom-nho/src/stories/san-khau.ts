// Sân khấu 3D: một bộ vẽ duy nhất, mỗi trang dựng cảnh mới, máy quay tự canh theo diễn viên.
import { Color, DirectionalLight, Fog, HemisphereLight, PCFShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { batBong, datCo, khoiSoat } from '../engine/do-hoa.ts';
import { createLoop, mayYeu, nacVe, net3D } from '../engine/loop.ts';
import { clamp } from '../engine/util.ts';
import { CANH } from './canh.ts';
import { nhaChung } from '../nguoi/kho.ts';
import { dungChung, ink } from './clay.ts';
import { dienVien, type DienVien, type Net } from './dien-vien.ts';
import { DONG, DO_VAT, damDong } from './do-vat.ts';
import { animal } from './dien-vien.ts';
import { datThoi } from './nguoi-chuyen.ts';
import { conCuoi, DO_SONG } from './thu-chuyen.ts';
import type { Chuyen, Trang } from './kich-ban.ts';
import { Kit, type Cam } from './kit.ts';
import { GatChe, dungQuanh, thayCanh } from './quanh.ts';

type Sky = [string, string];
const GIO: Record<string, Sky> = { sang: ['#6fc4de', '#fdf0cc'], trua: ['#58b4de', '#e6f6ee'], chieu: ['#e8855a', '#ffdca0'], som: ['#efa39c', '#ffe6ba'], dem: ['#18264d', '#51639a'], am: ['#6d818d', '#bccad0'], vang: ['#f0b24f', '#fff0c0'] };
const CAO: Record<string, number> = { ngua: 0.84, voi: 1.48, trau: 0.74, ho: 0.52, rong: 0.06, rua: 0.4, chim: 0.1, ca: 0.1 };
const TIN: Partial<Record<string, Sky>> = { nha: ['#6b4a34', '#8a6040'], phu: ['#5a3020', '#7a4630'], cung: ['#4a1f18', '#6a2f22'], hang: ['#3a3632', '#57524c'], lop: ['#a98a58', '#d8c48c'], ham: ['#4a3422', '#6d4c30'], xuong: ['#4a4038', '#6f6252'], hoinghi: ['#5a2f26', '#8a5a48'], phongthi: ['#6f8a88', '#b9d0cc'], nguc: ['#2f2c2a', '#4a4642'], diadao: ['#3a2216', '#5f3a26'], vutru: ['#0b1230', '#1c2a5a'], lo: ['#3a2a20', '#5f4230'], thuycung: ['#1f6f9a', '#6fc4d0'], troi: ['#6fb8e8', '#ffeed2'] };

/** Gắn thêm đồ vào cảnh trước khi gom lưới; trả về khung nhìn nếu cần rộng hơn mức tự canh. */
export type Them = (k: Kit, ai: DienVien[]) => { rong?: number; cao?: number; x?: number; y?: number; z?: number } | void;
export interface SanKhau { mo(c: Chuyen, trang: number, sa?: (k: Kit) => Cam[], them?: Them): void; noi(id: string | null, net?: Net, chu?: string): void; /** Câu đang nói vừa vang lên tiếng thật: khớp miệng theo độ to nhỏ. */ khop(chu: string, giay: number, song: Float32Array): void; /** Vị trí đầu người nói trên màn hình, tính từ góc trên trái khung. */ cho(id: string): [number, number] | null; stop(): void; chup(w: number, h: number, kieu?: string): string; /** Cảnh chơi đồ chơi: máy quay tự đi một vòng quanh các bé. */ vong(): void; /** Đang nhìn từ hướng nào, tính bằng độ. */ readonly goc: number; readonly tam: number; onFrame: () => void }

export function sanKhau(canvas: HTMLCanvasElement, still = false): SanKhau {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = new WebGLRenderer({ canvas, antialias: still || !mayYeu(), alpha: true, powerPreference: 'low-power' });
  khoiSoat(gl); gl.shadowMap.enabled = still || nacVe() < 2; gl.shadowMap.type = PCFShadowMap; gl.shadowMap.autoUpdate = false;
  ink.visible = still || nacVe() < 3;
  const scene = new Scene(), cam = new PerspectiveCamera(30, 1, 0.3, 80), fog = new Fog('#fff', 20, 40), at = new Vector3(), p = new Vector3();
  const sun = new DirectionalLight('#fff', 2), air = new HemisphereLight('#fff', '#ccc', 1.6);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.025; scene.add(sun, air, sun.target); scene.fog = fog;
  let kit: Kit | null = null, ai: DienVien[] = [], sky: Sky = GIO.sang, beat = 0, dio = false;
  let base: Cam = [0, 9, 7, 0, 0.8, 0], now: Cam = [...base], turn = 0, tilt = 0, zoom = 1, t = 0, n = 0, idle = 0, who: DienVien | null = null, rong = 3, caoNhat = 1.2, gan = false, dirty = true, W = 1, H = 1;
  /** Chỉ cảnh chơi đồ chơi mới dựng đủ bốn phía và xoay trọn vòng. */ let gat: GatChe | null = null, thoang = 2, conVong = 0;

  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; W = w; H = h; datCo(gl, w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const xa = (w: number, a: number) => { const tan = Math.tan((cam.fov * Math.PI) / 360); return Math.max(w / 2 / (tan * a), (gan ? Math.max(1.58, caoNhat * 1.4) : Math.max(1.7, caoNhat * 1.38)) / 2 / tan); };
  const aim = (dt: number) => {
    if (conVong > 0) { const d = Math.min(conVong, dt * 62); conVong -= d; turn += d; }
    const to = [...base] as Cam; if (!dio && gan) { // ai nói thì máy quay tiến lại người đó; màn hình dọc thì ngước lên một chút, bớt khoảng đất trống
      const wx = who ? who.root.position.x - base[3] : 0, w = who ? Math.min(rong, Math.max(1.12 + (who.be ?? 0.33) * 0.6, rong * 0.6)) : rong; to[2] = xa(w, cam.aspect); if (who) { to[3] += wx * Math.min(0.66, Math.max(0, (rong - w) / rong) * 1.9); to[2] = Math.max(to[2] * 0.86, w / 2 / (Math.tan((cam.fov * Math.PI) / 360) * cam.aspect)); }
      to[4] += Math.max(0, 2 * to[2] * Math.tan((cam.fov * Math.PI) / 360) - 1.62) * 0.2;
    } else if (!dio) { to[2] = xa(rong, cam.aspect); if (who) { to[3] += clamp(who.root.position.x - base[3], -1.2, 1.2) * 0.16; to[2] *= 0.965; } } else to[2] *= Math.max(1, 1.12 / cam.aspect);
    const k = still ? 1 : 1 - Math.exp(-dt * 2.8);
    for (let i = 0; i < 6; i++) { let d = to[i] - now[i]; if (i === 0) d = ((((d + 180) % 360) + 360) % 360) - 180; now[i] += d * k; }
    const sway = calm || still ? 0 : Math.sin(idle * 0.35) * (dio ? 6 : 2.4), az = ((now[0] + turn + sway) * Math.PI) / 180, el = (clamp(now[1] + tilt, 3, 78) * Math.PI) / 180, d = now[2] * zoom;
    at.set(now[3], now[4], now[5]); cam.position.set(at.x + Math.sin(az) * Math.cos(el) * d, at.y + Math.sin(el) * d, at.z + Math.cos(az) * Math.cos(el) * d); cam.lookAt(at); gat?.tick(cam.position, at, thoang);
    fog.near = d + (dio ? 5 : 4); fog.far = d + (dio ? 25 : 19); ink.uniforms.near.value = fog.near; ink.uniforms.far.value = fog.far;
  };
  const tick = (dt: number) => { t += dt; idle += dt; if (!kit) return; for (const { o, f } of kit.ticks) f(o, t, beat, dt); for (const [i, a] of ai.entries()) { const kia = who && who !== a ? who : ai.length > 1 ? ai[(i + 1 + (Math.floor(t / 7) % (ai.length - 1))) % ai.length] : null; a.nhin?.(kia && kia !== a && !(a === who && Math.sin(t * 0.9) > 0.35) ? kia.dau : cam.position); a.tick(t, dt); } };
  const draw = (dt: number) => { tick(dt); if (dirty || n++ % 3 === 0) { gl.shadowMap.needsUpdate = sun.shadow.intensity > 0; dirty = false; } aim(dt); gl.render(scene, cam); api.onFrame(); };
  const loop = createLoop((dt) => draw(dt), () => { if (net3D(W, H) !== gl.getPixelRatio()) size(); ink.visible = nacVe() < 3; batBong(gl, sun, nacVe() < 2, false); });

  function mo(c: Chuyen, i: number, sa?: (k: Kit) => Cam[], them?: Them) {
    const g: Trang = c.trang[i], k = new Kit(), the = g.the, dem = the.includes('dem'); if (kit) { scene.remove(kit.root); kit.drop(); } gat?.don(); gat = null; conVong = 0;
    datThoi(c.nam); for (const a of ai) a.don?.(); kit = k; ai = []; who = null; turn = tilt = 0; zoom = 1; idle = 0; dirty = true; k.night = dem; dio = !!sa && g.sa >= 0;
    if (dio) { k.night = false; const cams = sa!(k); beat = g.sa; base = [...(cams[beat] ?? cams[0])] as Cam; sky = k.sky; }
    else {
      beat = 0; ((them && thayCanh(g.canh)) || CANH[g.canh] || CANH.lang)(k); if (them) thoang = dungQuanh(k, g.canh); sky = TIN[g.canh] ?? GIO[the.find((x) => x in GIO) ?? 'sang'];
      for (const d of g.do) { const song = DO_SONG[d.ten]; if (song?.[1](k, d.x, d.z, (d.quay * Math.PI) / 180, d.s, d.y + k.y(d.x, d.z))) continue; if (DONG[d.ten]) DONG[d.ten](k, d.x, d.z, (d.quay * Math.PI) / 180, d.s, d.y + (d.y ? 0 : k.y(d.x, d.z))); else k.put(d.x, d.z, (d.quay * Math.PI) / 180, d.s, DO_VAT[d.ten], d.y + k.y(d.x, d.z)); }
      for (const d of g.dam) damDong(k, d.kieu, d.n, d.x, d.z, d.rong, (d.quay * Math.PI) / 180);
      const xs = g.ai.map((a) => a.x), giua = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : 0;
      for (const a of g.ai) {
        const v = c.vai[a.id], o = dienVien(a.id, v, a.net ?? 'binh', a.cuoi ? [...a.dang, 'cuoi'] : a.dang), r = a.quay === null && a.cuoi ? 0.95 : a.quay === null ? clamp((giua - a.x) * 0.42, -0.6, 0.6) : (a.quay * Math.PI) / 180; let y = a.y || k.y(a.x, a.z);
        if (a.cuoi) { const h = conCuoi(k, a.cuoi, a.x, y, a.z, r, a.dang.includes('chay'), a.mau); if (h === null) k.put(a.x, a.z, r, 1.15, (q) => animal(q, a.cuoi!, a.mau), y); y += h ?? CAO[a.cuoi]; }
        o.root.position.set(a.x, y, a.z); o.root.rotation.y = r; if (a.s !== 1) o.root.scale.setScalar(a.s); k.root.add(o.root); ai.push(o); if (v.thu !== 'rong') o.root.traverse((m) => { m.castShadow = m.castShadow && true; });
      }
      const cao = Math.max(1, ...ai.map((a, j) => g.ai[j].y + (g.ai[j].cuoi ? CAO[g.ai[j].cuoi!] : 0) + a.cao)), hep = the.includes('gan') ? 0.82 : the.includes('xa') ? 1.36 : 1;
      caoNhat = cao; rong = Math.max(1.7, xs.length ? Math.max(...xs) - Math.min(...xs) + 1.12 : 4.4, cao * 1.42) * hep;
      gan = !them && ai.length > 0 && ai.every((a) => a.be); let xg = giua; // người thật thon hơn, đầu nhỏ hơn: đứng gần lại cho thấy mặt
      if (gan) { const nua = (j: number) => Math.max(ai[j].be!, g.ai[j].cuoi ? 0.8 : 0) * g.ai[j].s, l = Math.min(...ai.map((_, j) => xs[j] - nua(j))), r = Math.max(...ai.map((_, j) => xs[j] + nua(j))); xg = (l + r) / 2; rong = Math.max(1.2, r - l + 0.12, cao * 1.05) * hep; }
      base = [the.includes('trai') ? -20 : the.includes('phai') ? 20 : 0, the.includes('cao') ? 24 : the.includes('thap') ? 4 : 9, 7, xg, gan ? 0.25 + cao * 0.4 : 0.5 + cao * 0.34, 0.1];
      if (the.includes('mua')) { k.dust(240, 0.05, '#dff2fa', (j) => [Math.sin(j * 12.9) * 5, ((j * 0.37) % 5), Math.cos(j * 7.3) * 4 - 0.6], (q, j, _t, dt) => { q[j + 1] -= dt * 7; if (q[j + 1] < 0) q[j + 1] = 5; }); }
      if (the.includes('hoa')) k.dust(46, 0.13, '#ffb8c8', (j) => [Math.sin(j * 12.9) * 4, (j * 0.37) % 4, Math.cos(j * 7.3) * 2.4], (q, j, tt, dt) => { q[j + 1] -= dt * 0.45; q[j] += Math.sin(tt + j) * dt * 0.3; if (q[j + 1] < 0) q[j + 1] = 4; });
      if (the.includes('domdom')) k.dust(34, 0.16, '#ffe27a', (j) => [Math.sin(j * 12.9) * 4, 0.4 + (j * 0.31) % 2, Math.cos(j * 7.3) * 2.6 - 0.6], (q, j, tt, dt) => { q[j] += Math.sin(tt * 0.9 + j) * dt * 0.3; q[j + 1] += Math.cos(tt * 1.3 + j * 2) * dt * 0.2; }, true);
      if (the.includes('phaohoa')) k.dust(150, 0.2, '#ffd86a', (j) => { const b = j % 3, a = j * 2.4, r = 0.25 + (j % 10) * 0.12; return [[-2.6, 0.2, 2.7][b] + Math.cos(a) * r, 3.3 + b * 0.35 + Math.sin(a) * r, -5]; }, undefined, true);
      if (dem && !k.indoor) k.dust(80, 0.12, '#fff6d8', (j) => [Math.sin(j * 12.9) * 13, 3.2 + ((j * 0.61) % 6), -15], undefined, true);
    }
    const nen = them ? k.root.children.filter((o) => !ai.some((a) => a.root === o)) : [], f = them?.(k, ai); if (f) { rong = f.rong ?? rong; caoNhat = f.cao ?? caoNhat; base[3] = f.x ?? base[3]; base[4] = f.y ?? base[4]; base[5] = f.z ?? base[5]; }
    const khoi = k.clay.mesh(); k.root.add(khoi); scene.add(k.root); if (them && !still) { gat = new GatChe(); gl.localClippingEnabled = true; gat.khoac([khoi, ...nen]); } now = [...base] as Cam; if (!dio) now[2] = xa(rong, cam.aspect) * 1.12;
    const tin = k.indoor, toi = k.night;
    sun.color.set(toi && !tin ? '#f6dccb' : g.the.includes('chieu') ? '#ffd2a0' : '#fff1d8'); sun.intensity = toi && !tin ? 1.7 : tin ? 1.55 : g.the.includes('am') || g.the.includes('mua') ? 1.7 : 2.35; const lon = dio ? 7.5 : 4.6;
    sun.position.set(base[3] + (dio ? 5 : 2.6), 11, dio ? 6 : 6.4); sun.target.position.set(base[3], 0, dio ? 0 : -0.6); Object.assign(sun.shadow.camera, { left: -lon, right: lon, top: lon, bottom: -lon, near: 2, far: 26 }); sun.shadow.camera.updateProjectionMatrix();
    air.color.set(toi && !tin ? '#a6aedc' : tin ? '#ffe9cc' : '#eef7ff'); air.groundColor.set(toi && !tin ? '#765f50' : tin ? '#b98a62' : '#d8ae80'); air.intensity = toi && !tin ? 2.15 : tin ? 1.9 : 1.75;
    if (toi && !TIN[g.canh]) sky = GIO.dem; fog.color.set(sky[1]); ink.uniforms.fog.value = new Color(sky[1]); canvas.style.background = `linear-gradient(${sky[0]}, ${sky[1]} 72%)`;
    if (!loop.running) draw(0.016);
  }

  // Vuốt để xoay, chụm hai ngón để phóng
  const touches = new Map<number, [number, number]>(); let gap = 0;
  const spread = () => { const [a, b] = [...touches.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  const lim = () => (dio || gat ? 1e6 : 46);
  const down = (e: PointerEvent) => { touches.set(e.pointerId, [e.clientX, e.clientY]); try { canvas.setPointerCapture(e.pointerId); } catch { /* con trỏ đã nhả */ } if (touches.size === 2) gap = spread(); };
  const move = (e: PointerEvent) => { const q = touches.get(e.pointerId); if (!q) return; if (touches.size === 1) { conVong = 0; turn = clamp(turn - (e.clientX - q[0]) * 0.36, -lim(), lim()); tilt = clamp(tilt + (e.clientY - q[1]) * 0.22, dio ? -40 : -5, dio || gat ? 50 : 30); } touches.set(e.pointerId, [e.clientX, e.clientY]); if (touches.size === 2) { const g = spread(); zoom = clamp((zoom * gap) / Math.max(20, g), 0.5, 1.5); gap = g; } };
  const up = (e: PointerEvent) => { touches.delete(e.pointerId); };
  const wheel = (e: WheelEvent) => { e.preventDefault(); zoom = clamp(zoom * (1 + e.deltaY * 0.001), 0.5, 1.5); };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('wheel', wheel, { passive: false });

  let seen = true;
  const wake = () => { if (seen && !document.hidden && !still) loop.start(); else loop.stop(); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }); if (!still) io.observe(canvas);
  const ro = new ResizeObserver(() => { size(); if (!loop.running && kit) draw(0); }); ro.observe(canvas);
  document.addEventListener('visibilitychange', wake); size(); wake();

  const api: SanKhau = {
    onFrame() { /* trang chuyện gắn bong bóng lời thoại vào đây */ },
    mo, khop(chu, giay, song) { who?.doc?.(chu, giay, song); }, noi(id, net, chu) { for (const a of ai) { a.noi = a.id === id; if (a.noi && net) a.net = net; if (a.noi && chu) a.doc?.(chu); } who = ai.find((a) => a.id === id) ?? null; },
    cho(id) { const a = ai.find((x) => x.id === id); if (!a) return null; p.copy(a.dau).project(cam); return [((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H]; },
    stop() { loop.stop(); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', wake); kit?.drop(); gat?.don(); sun.dispose(); for (const a of ai) a.don?.(); for (const x of dungChung) x.dispose(); for (const x of nhaChung) x.dispose(); gl.dispose(); gl.forceContextLoss(); },
    chup(w, h, kieu = 'image/webp') {
      gl.setPixelRatio(1); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); for (let i = 0; i < 24; i++) tick(0.05); now = [...base] as Cam; conVong = 0; gl.shadowMap.needsUpdate = true; aim(9); gl.render(scene, cam);
      const el = document.createElement('canvas'); el.width = w; el.height = h; const c = el.getContext('2d')!, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, sky[0]); g.addColorStop(0.72, sky[1]); c.fillStyle = g; c.fillRect(0, 0, w, h); c.drawImage(canvas, 0, 0, w, h);
      size(); gl.shadowMap.needsUpdate = true; aim(9); gl.render(scene, cam); // trả khung vẽ về cỡ màn hình, không thì cảnh bị méo
      return el.toDataURL(kieu, kieu === 'image/webp' ? 0.82 : 0.92);
    },
    vong() { if (gat) conVong = 360; }, get goc() { return (((now[0] + turn) % 360) + 360) % 360; },
    get tam() { return gl.info.render.triangles; },
  };
  return api;
}
