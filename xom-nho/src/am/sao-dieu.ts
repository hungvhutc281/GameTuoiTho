// Sáo diều: mỗi ống tre một tệp tiếng riêng, gắn mấy ống thì nghe bấy nhiêu ống hòa nhau. Dưới thấp chỉ có ống to vi vu rất khẽ, lên dần thì
// các ống nhỏ lần lượt cất tiếng, cả giàn to dần và dày dần; gần tới đích thì điệu Cò lả thoảng theo bên dưới. Tiếng dựng bằng cong-cu/am-thanh/ong-sao.py và sao-dieu.py.
import { SO_SAO } from '../art/dieu-ve.ts';
import { khiMoTieng, noiAm } from '../audio.ts';

/** Đổi tệp thì tăng số này để máy người chơi tải bản mới. */
const BAN = 2;
/** Độ dài đúng một vòng của từng ống, từ ống to trầm nhất tới ống bé cao nhất; tệp thừa nửa giây ở hai đầu để nối vòng không nghe mối. */
const ONG = [13.1, 11.9, 12.7, 10.7, 11.3, 9.7, 10.1, 9.1, 8.7] as const, DAI_HAT = 51.891882;
/** Độ to của từng ống trong giàn: ống trầm đỡ bên dưới, ống cao chỉ điểm thêm cho khỏi chói. */
const TO = [1, 0.85, 0.7, 0.5, 0.5, 0.36, 0.28, 0.22, 0.14];
/** Cả giàn to bao nhiêu theo số ống: càng nhiều sáo càng kêu to. */
const GIAN: Record<number, number> = { 1: 0.8, 3: 0.82, 5: 0.86, 7: 0.9, 9: 0.95 };
const kep = (x: number) => Math.max(0, Math.min(1, x)), em = (a: number, b: number, x: number) => { const t = kep((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Độ to của ống thứ `i` trong giàn `so` ống khi diều ở độ cao `k` (0 tới 1) và gió `w` (0 tới 1). */
export const toOng = (i: number, so: number, k: number, w: number) => { const vao = (i / so) * 0.52 - 0.14; return TO[i] * (GIAN[so] ?? 0.8) * (0.28 + 0.72 * k ** 0.85) * (0.66 + 0.34 * w) * em(vao, vao + 0.3, k); };

interface Dan { c: AudioContext; so: number; bus: GainNode[]; ong: GainNode[]; hat: GainNode | null; dem: GainNode | null; loc: BiquadFilterNode; ben: StereoPannerNode[]; ds: AudioBufferSourceNode[] }

/** `hong`: không tải được tiếng sáo, để nơi gọi bật lại nhạc nền. */
export function saoDieu(hong: () => void) {
  const kho = new Map<string, AudioBuffer>(), cho = new Map<string, Promise<void>>();
  let m: Dan | null = null, dang = false, so = 5, luc = 0, doi = 0;
  const tenOng = (n: number) => Array.from({ length: n }, (_, i) => `ong${i + 1}`), du = () => tenOng(so).every((t) => kho.has(t));
  const thoi = (giay: number) => { if (!m) return; const { c, bus, ds } = m, t = c.currentTime; for (const g of bus) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, giay / 3); } for (const s of ds) s.stop(t + giay * 1.6); m = null; };
  const vong = (c: AudioContext, b: AudioBuffer, dai: number, t: number, tu: number) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 0.3; s.loopEnd = 0.3 + dai; s.start(t, tu); return s; };
  const noi = () => {
    const n = noiAm(); if (!n || !du()) return; const c = n.c, g = (ra: AudioNode, v = 0) => { const x = c.createGain(); x.gain.value = v; x.connect(ra); return x; }, t = c.currentTime + 0.03;
    const vu = g(n.dong), nhac = g(n.nhac), ben: StereoPannerNode[] = [], lech = (ra: AudioNode) => { if (!c.createStereoPanner) return ra; const p = c.createStereoPanner(); p.connect(ra); ben.push(p); return p; };
    const loc = c.createBiquadFilter(); loc.type = 'lowpass'; loc.frequency.value = 900; loc.Q.value = 0.3; loc.connect(lech(vu));
    const ong = tenOng(so).map(() => g(loc)), ds = ong.map((x, i) => { const s = vong(c, kho.get(`ong${i + 1}`)!, ONG[i], t, 0.5 + Math.random() * 6); s.connect(x); return s; });
    m = { c, so, bus: [vu, nhac], ong, hat: null, dem: null, loc, ben, ds }; luc = 0; noiHat();
    const may = m; ds[0].onended = () => { if (m === may) m = null; vu.disconnect(); nhac.disconnect(); };
  };
  /** Điệu Cò lả tới sau, vì tệp to hơn; chưa tải kịp thì cứ nghe sáo trước. */
  const noiHat = () => { const b = kho.get('co-la'); if (!m || m.hat || !b) return; const { c, bus: [, nhac], ds } = m, s = vong(c, b, DAI_HAT, c.currentTime + 0.03, 0.5), tach = c.createChannelSplitter(2), g = () => { const x = c.createGain(); x.gain.value = 0; x.connect(nhac); return x; }; m.hat = g(); m.dem = g(); s.connect(tach); tach.connect(m.hat, 0); tach.connect(m.dem, 1); ds.push(s); };
  const lay = (ten: string) => {
    let p = cho.get(ten); if (p) return p; const lan = doi;
    p = fetch(`./am/sao/${ten}.mp3?v=${BAN}`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
      .then((a) => new Promise<void>((xong, loi) => khiMoTieng(() => { if (lan !== doi) return xong(); noiAm()!.c.decodeAudioData(a).then((b) => { if (lan === doi) kho.set(ten, b); xong(); }, loi); })));
    cho.set(ten, p); p.catch(() => cho.delete(ten)); return p;
  };
  return {
    /** Chọn giàn mấy ống và tải sẵn. `hat`: tải cả điệu Cò lả, chỉ cần khi thả. */
    tai(n: number, hat = false) {
      const lan = doi; so = (SO_SAO as readonly number[]).includes(n) ? n : 5; if (m && m.so !== so) thoi(0.25);
      Promise.all(tenOng(so).map(lay)).then(() => { if (lan !== doi) return; if (dang && !m) noi(); if (hat) return lay('co-la').then(noiHat); }).catch(() => { if (lan === doi && hat && !du()) hong(); });
    },
    /** Diều vừa rời tay. */
    vao() { thoi(0.3); dang = true; if (du()) noi(); },
    /** Gọi mỗi khung hình. `cao` từ 0 dưới đất tới 1 lúc tới đích, `gio` gió lùa qua ống mạnh hay nhẹ, `ben` diều lệch trái phải. Thôi gọi thì tiếng tự lặng, như lúc tạm dừng. */
    chinh(cao: number, gio: number, ben: number) {
      if (!dang) return; if (!m) { if (du()) noi(); if (!m) return; }
      const { c } = m, t = c.currentTime, k = kep(cao), w = kep(gio); if (t - luc < 0.05 && luc) return; luc = t;
      const dat = (p: AudioParam, v: number, cham: number) => { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, cham); };
      m.ong.forEach((g, i) => dat(g.gain, toOng(i, m!.so, k, w), 0.28)); dat(m.loc.frequency, 900 * 9 ** Math.sqrt(k), 0.3);
      if (m.hat) dat(m.hat.gain, 0.36 * em(0.3, 0.9, k), 0.5); if (m.dem) dat(m.dem.gain, 0.3 * em(0.5, 1, k), 0.6);
      for (let i = 0; i < m.ong.length; i++) dat(m.ds[i].playbackRate, 1 + 0.009 * (w - 0.5), 0.35); for (const p of m.ben) dat(p.pan, Math.max(-0.35, Math.min(0.35, ben * 0.35)), 0.15);
      for (const g of m.bus) { dat(g.gain, 1, 0.12); g.gain.setTargetAtTime(0, t + 0.35, 0.16); } for (const s of m.ds) s.stop(t + 25);
    },
    /** Đứt dây hay rơi: tiếng sáo tụt dần rồi lặng. */
    roi() { dang = false; if (!m) return; const t = m.c.currentTime; for (const s of m.ds) { s.playbackRate.cancelScheduledValues(t); s.playbackRate.setTargetAtTime(0.7, t, 0.7); } thoi(1.8); },
    /** Thôi nghe thử. */
    lang() { dang = false; thoi(0.9); },
    /** Rời trò: tắt tiếng, trả bộ nhớ. */
    tat() { thoi(0.3); dang = false; kho.clear(); cho.clear(); doi++; },
  };
}
