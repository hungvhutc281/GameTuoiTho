import { npy, nor, rut, gon, Goi, tron, RA, RAN, LT } from './goi.mjs'; import { copyFileSync } from 'node:fs';
const BO = { ngan: [['betrai', 'nam'], 900, 300], day: [['betrai', 'nam', 'ong'], 1000, 300], bob: [['begai', 'nu'], 1500, 420], duoi: [['begai', 'nu', 'ba'], 1700, 420], bim: [['begai', 'nu'], 1900, 420], xoa: [['nu', 'begai'], 1500, 420] };
for (const [t, [ds, n0, n1]] of Object.entries(BO).filter(([k]) => !process.argv[3] || k === process.argv[3])) {
  const tg = npy(`toc-${t}_tg`).a, uv = npy(`toc-${t}_uv`).a, cu = npy(`toc-${t}_cu`).a, P = npy(`toc-${t}_${ds[0]}`).a, N = nor(P, tg), nc = Math.max(...cu) + 1;
  // cụm nào là đuôi tóc: trọng tâm thấp và ở phía sau
  const tam = Array.from({ length: nc }, () => [0, 0, 0, 0, 9]); cu.forEach((c, i) => { for (let k = 0; k < 3; k++) { const v = tg[i * 3 + k] * 3; for (let q = 0; q < 3; q++) tam[c][q] += P[v + q]; tam[c][3]++; tam[c][4] = Math.min(tam[c][4], P[v + 1]); } });
  if (process.argv[2]) console.log(t, tam.slice(0, 12).map((x) => [x[3] / 3, ...x.slice(0, 3).map((a) => +(a / x[3]).toFixed(2)), +x[4].toFixed(2)].join(' ')).join(' | '));
  const y0 = Math.max(...P.filter((_, i) => i % 3 === 1)), duoi = tam.map((x) => t === 'duoi' && (x[2] / x[3] < -0.62 || x[1] / x[3] < y0 - 1.9 || x[4] < y0 - 2.15)), dau = [], sau = []; cu.forEach((c, i) => (duoi[c] ? sau : dau).push(tg[i * 3], tg[i * 3 + 1], tg[i * 3 + 2]));
  const f = (I, k, s) => rut(Uint32Array.from(I), P, N, uv, [], k, s, []), tl = dau.length / tg.length, L = [f(dau, Math.round(n0 * tl), 0.2), f(dau, Math.round(n1 * tl), 0.6)], D = sau.length ? [f(sau, Math.round(n0 * (1 - tl)), 0.2), f(sau, Math.round(n1 * (1 - tl)), 0.6)] : [];
  const g = gon([...L, ...D], P.length / 3), o = new Goi(); o.them('uv', tron(uv, 2, g.giu, Uint16Array, 65535)); L.forEach((I, i) => o.them('I' + i, g.doi(I))); D.forEach((I, i) => o.them('D' + i, g.doi(I))); for (const d of ds) o.them(d, tron(npy(`toc-${t}_${d}`).a, 3, g.giu, Int16Array, LT)); console.log(t, L.map((x) => x.length / 3), D.map((x) => x.length / 3), 'dinh', g.giu.length); o.ghi('toc-' + t); copyFileSync(new URL(`toc-${t}.webp`, RA), new URL(`toc-${t}.webp`, RAN));
}
