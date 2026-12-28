// Dựng mây thật (khối hơi nước có nắng chiếu xuyên) rồi in ra một tờ trong suốt: public/img/dieu/may.webp
import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderer } from 'three';
const W = 1024, H = 512, hinh = new WebGLRenderer({ alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: true }); hinh.setSize(W, H, false); hinh.setClearColor(0, 0);
const u = { co: { value: new Vector2(W, H) }, hat: { value: 0 }, puf: { value: [] as Vector4[] }, sang: { value: new Vector3() }, toi: { value: new Vector3() }, dac: { value: 1 } };
const m = new ShaderMaterial({ transparent: true, premultipliedAlpha: true, uniforms: u, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `
precision highp float; uniform vec2 co; uniform float hat, dac; uniform vec4 puf[9]; uniform vec3 sang, toi;
float h(vec3 p){ p = fract(p * .3183099 + .1 + hat * .013); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ float a = .5, s = 0.; for (int i = 0; i < 6; i++) { s += a * n(p); p = p * 2.07 + 3.1; a *= .5; } return s; }
float d(vec3 p){ float s = -1.; for (int i = 0; i < 9; i++) { vec4 q = puf[i]; if (q.w <= 0.) continue; vec3 r = (p - q.xyz) / q.w; r.y *= 1.25; s = max(s, 1. - length(r)); }
  float day = smoothstep(-.34, -.16, p.y); s = min(s, s * day + (day - 1.) * .4); return clamp((s * 1.7 + (fb(p * 3.4 + hat) - .56) * 1.75) * 2.6, 0., 1.); }
void main(){ vec2 v = (gl_FragCoord.xy / co - .5) * vec2(2.9, 1.45); vec3 L = normalize(vec3(-.5, .95, .55)), c = vec3(0.); float T = 1.;
  for (int i = 0; i < 90; i++) { vec3 p = vec3(v, 1.1 - float(i) * .0245); float q = d(p); if (q > .01) { float l = 0.; for (int j = 1; j < 8; j++) l += d(p + L * float(j) * .06); float a = exp(-l * .62), e = 1. - exp(-q * dac * .2), bot = 1. - exp(-q * 2.2); vec3 k = mix(toi, sang, a * (.45 + .55 * bot) + .16 * smoothstep(-.3, .5, p.y)); c += T * e * k; T *= 1. - e; if (T < .01) break; } }
  float bien = smoothstep(1.45, 1.2, abs(v.x)) * smoothstep(.72, .6, abs(v.y)); gl_FragColor = vec4(c * bien, (1. - T) * bien); }` });
const s = new Scene(); s.add(new Mesh(new PlaneGeometry(2, 2), m)); const may = new OrthographicCamera();
const P = (...a: number[][]) => Array.from({ length: 9 }, (_, i) => new Vector4(...((a[i] ?? [0, 0, 0, 0]) as [number, number, number, number])));
const DS: [string, number, Vector4[], [number, number, number], [number, number, number], number, number][] = [ // tên, hạt, các khối, màu sáng, màu tối, độ đặc, bề ngang khi in
  ['a', 1, P([-0.75, -0.12, 0, 0.42], [-0.3, 0.05, 0.1, 0.55], [0.2, 0.12, -0.05, 0.6], [0.65, -0.04, 0.1, 0.46], [1.0, -0.16, 0, 0.3], [-1.05, -0.18, 0, 0.28], [0, -0.1, 0.2, 0.5]), [1.02, 1.01, 0.99], [0.62, 0.7, 0.8], 1, 640],
  ['b', 7, P([-0.5, -0.1, 0, 0.45], [-0.05, 0.14, 0, 0.5], [0.42, -0.02, 0.1, 0.5], [0.85, -0.14, 0, 0.32], [-0.9, -0.17, 0, 0.3]), [1.02, 1.01, 0.99], [0.64, 0.72, 0.82], 1, 520],
  ['c', 13, P([-0.82, -0.1, 0, 0.36], [-0.5, -0.02, 0, 0.42], [-0.12, 0.03, 0.05, 0.46], [0.26, -0.01, 0, 0.46], [0.62, -0.05, 0.05, 0.4], [0.94, -0.13, 0, 0.3], [-1.06, -0.16, 0, 0.25], [0.05, -0.12, 0.15, 0.44]), [1.02, 1.01, 1], [0.68, 0.76, 0.86], 0.75, 560],
  ['giong', 21, P([-0.7, -0.05, 0, 0.5], [-0.2, 0.12, 0.1, 0.6], [0.35, 0.1, 0, 0.62], [0.8, -0.06, 0.1, 0.46], [0, -0.12, 0.2, 0.6], [-1.02, -0.14, 0, 0.32]), [0.6, 0.64, 0.72], [0.13, 0.15, 0.21], 1.5, 460],
];
const manh: { k: string; el: HTMLCanvasElement }[] = [];
for (const [k, hat, puf, a, b, dac, w] of DS) { u.hat.value = hat; u.puf.value = puf; u.sang.value.set(...a); u.toi.value.set(...b); u.dac.value = dac; hinh.render(s, may); const el = document.createElement('canvas'); el.width = w; el.height = w / 2; const c = el.getContext('2d')!; c.imageSmoothingQuality = 'high'; c.drawImage(hinh.domElement, 0, 0, w, w / 2); manh.push({ k, el }); await new Promise(requestAnimationFrame); }
const to = document.createElement('canvas'); to.width = 1164; to.height = 604; const c = to.getContext('2d')!, cho: Record<string, number[]> = {}; let x = 0, y = 0, cao = 0; for (const { k, el } of manh) { if (x + el.width > to.width) { x = 0; y += cao + 2; cao = 0; } c.drawImage(el, x, y); cho[k] = [x, y, el.width, el.height]; x += el.width + 2; cao = Math.max(cao, el.height); } document.body.append(to);
(window as never as Record<string, unknown>).kq = { webp: to.toDataURL('image/webp', 0.8), cho: JSON.stringify(cho) }; document.title = 'xong';
