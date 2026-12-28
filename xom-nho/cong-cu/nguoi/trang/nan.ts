import { khoiCua, nanKhuon, rgb } from '../../../src/thu/bon-chan.ts'; import { thanhLuoi } from '../../../src/thu/nan.ts'; import { LOAI } from '../../../src/thu/thu.ts'; void khoiCua;
const b64 = (a: ArrayBufferView) => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
(window as any).ds = Object.keys(LOAI);
(window as any).lay = (ten: string) => { const l = (LOAI as any)[ten], t = performance.now(), k = nanKhuon(l.g, false, 0.82), mau = l.mau(rgb(l.goc)), goi = (d: any) => d && { nm: d.nm, pos: b64(d.pos), nor: b64(d.nor), xi: b64(d.xi), xw: b64(d.xw), idx: b64(d.idx), m: b64(d.m), col: b64(thanhLuoi(d, mau, 3).attributes.color.array as Float32Array) }; return JSON.stringify({ mat: k.mat, d: goi(k.d), h: goi(k.h), ms: Math.round(performance.now() - t) }); };
document.title = 'xong';
