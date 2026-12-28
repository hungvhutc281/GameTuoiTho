// Sáo diều: bốn lớp tiếng chồng nhau theo độ cao. Dưới thấp chỉ có ống sáo to vi vu, lên dần thì sáo trúc cất điệu Cò lả,
// ống sáo nhỏ réo rắt thêm vào, rồi đàn tranh, tiêu và sáo bè đỡ bên dưới. Hai tệp tiếng dựng bằng cong-cu/am-thanh/sao-dieu.py.
import { khiMoTieng, noiAm } from '../audio.ts';

/** Đổi tệp thì tăng số này để máy người chơi tải bản mới. */
const BAN = 1;
/** Độ dài đúng một vòng của mỗi tệp; tệp thừa nửa giây ở hai đầu để nối vòng không nghe mối. */
const TEP = [['vivu', 12.972971], ['co-la', 51.891882]] as const;
const kep = (x: number) => Math.max(0, Math.min(1, x)), em = (a: number, b: number, x: number) => { const t = kep((x - a) / (b - a)); return t * t * (3 - 2 * t); };

interface Dan { c: AudioContext; bus: GainNode[]; thap: GainNode; cao: GainNode; hat: GainNode; dem: GainNode; loc: BiquadFilterNode; ben: StereoPannerNode[]; ds: AudioBufferSourceNode[] }

/** `hong`: không tải được tiếng sáo, để nơi gọi bật lại nhạc nền. */
export function saoDieu(hong: () => void) {
  let tep: Promise<ArrayBuffer[]> | null = null, dem: AudioBuffer[] | null = null, m: Dan | null = null, dang = false, luc = 0, doi = 0;
  const thoi = (giay: number) => { if (!m) return; const { c, bus, ds } = m, t = c.currentTime; for (const g of bus) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, giay / 3); } for (const s of ds) s.stop(t + giay * 1.6); m = null; };
  const noi = () => {
    const n = noiAm(); if (!n || !dem) return; const c = n.c, g = (ra: AudioNode, v = 0) => { const x = c.createGain(); x.gain.value = v; x.connect(ra); return x; };
    const vu = g(n.dong), nhac = g(n.nhac), ben: StereoPannerNode[] = [], lech = (ra: AudioNode) => { if (!c.createStereoPanner) return ra; const p = c.createStereoPanner(); p.connect(ra); ben.push(p); return p; };
    const loc = c.createBiquadFilter(); loc.type = 'lowpass'; loc.frequency.value = 1100; loc.Q.value = 0.4; loc.connect(lech(nhac)); const day = lech(vu), thap = g(day), cao = g(day), hat = g(loc), nen = g(nhac), ra = [thap, cao, hat, nen], t = c.currentTime + 0.03;
    const ds = dem.map((b, i) => { const s = c.createBufferSource(), tach = c.createChannelSplitter(2); s.buffer = b; s.loop = true; s.loopStart = 0.3; s.loopEnd = 0.3 + TEP[i][1]; s.connect(tach); tach.connect(ra[i * 2], 0); tach.connect(ra[i * 2 + 1], 1); s.start(t, 0.5); return s; });
    const may: Dan = { c, bus: [vu, nhac], thap, cao, hat, dem: nen, loc, ben, ds }; m = may; luc = 0; ds[0].onended = () => { if (m === may) m = null; vu.disconnect(); nhac.disconnect(); };
  };
  const giai = async (a: ArrayBuffer[], lan: number) => { const c = noiAm()!.c, b = await Promise.all(a.map((x) => c.decodeAudioData(x))); if (lan !== doi) return; dem = b; tep = null; if (dang) noi(); };
  return {
    /** Tải sẵn lúc mở trò. */
    tai() {
      if (tep || dem) return; const lan = doi, loi = () => { if (lan !== doi) return; tep = null; hong(); };
      tep = Promise.all(TEP.map(([t]) => fetch(`./am/sao/${t}.mp3?v=${BAN}`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })));
      tep.then((a) => khiMoTieng(() => { if (lan === doi) giai(a, lan).catch(loi); })).catch(loi);
    },
    /** Diều vừa rời tay: vào lại từ đầu câu hát. */
    vao() { thoi(0.3); dang = true; if (dem) noi(); },
    /** Gọi mỗi khung hình. `cao` từ 0 dưới đất tới 1 lúc tới đích, `gio` gió lùa qua ống mạnh hay nhẹ, `ben` diều lệch trái phải. Thôi gọi thì tiếng tự lặng, như lúc tạm dừng. */
    chinh(cao: number, gio: number, ben: number) {
      if (!dang) return; if (!m) { if (dem) noi(); if (!m) return; }
      const { c } = m, t = c.currentTime, k = kep(cao), w = kep(gio); if (t - luc < 0.05 && luc) return; luc = t;
      const dat = (p: AudioParam, v: number, cham: number) => { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, cham); };
      dat(m.thap.gain, (0.2 + 0.28 * Math.sqrt(k)) * (0.45 + 0.55 * w), 0.25); dat(m.cao.gain, 0.4 * em(0.2, 0.75, k) * (0.3 + 0.7 * w), 0.25);
      dat(m.hat.gain, 0.12 + 0.68 * k ** 0.85, 0.3); dat(m.dem.gain, 0.6 * em(0.3, 0.85, k), 0.5); dat(m.loc.frequency, 1100 * 8 ** k, 0.3);
      dat(m.ds[0].playbackRate, 1 + 0.012 * (w - 0.5), 0.3); for (const p of m.ben) dat(p.pan, Math.max(-0.35, Math.min(0.35, ben * 0.35)), 0.15);
      for (const g of m.bus) { dat(g.gain, 1, 0.12); g.gain.setTargetAtTime(0, t + 0.35, 0.16); } for (const s of m.ds) s.stop(t + 25);
    },
    /** Đứt dây hay rơi: tiếng sáo tụt dần rồi lặng. */
    roi() { dang = false; if (!m) return; const t = m.c.currentTime; for (const s of m.ds) { s.playbackRate.cancelScheduledValues(t); s.playbackRate.setTargetAtTime(0.7, t, 0.7); } thoi(1.8); },
    /** Rời trò: tắt tiếng, trả bộ nhớ. */
    tat() { thoi(0.3); dang = false; dem = null; tep = null; doi++; },
  };
}
