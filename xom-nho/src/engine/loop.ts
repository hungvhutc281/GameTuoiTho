export interface Loop { start(): void; stop(): void; readonly running: boolean }

/* ---- Độ nét, dùng chung cho mọi màn ----
   Máy yếu đã phải giảm nét ở trò này thì vào trò sau là êm ngay, không giật lại từ đầu.
   Màn hình to thì tính theo số điểm ảnh phải vẽ, nên máy tính 4K cũng không phải gồng. */
const NAC = [1, 0.75, 0.55], TRAN = 3.2e6;
let nac = 0, dungNac = false;
/** Số điểm ảnh thật cho mỗi điểm trên màn, khi mặt vẽ rộng w, cao h. */
export function netVe(w: number, h: number, tran = TRAN) {
  const that = devicePixelRatio || 1;
  return Math.max(Math.min(1, that), Math.min(that, 2, Math.sqrt(tran / Math.max(1, w * h))) * NAC[nac]);
}

/**
 * Vòng lặp khung hình. dt là thời gian thật giữa hai khung nên chạy mượt
 * ở cả màn 60, 90 và 120 Hz. `onSlow` được gọi khi máy vẽ không kịp và độ nét vừa đổi: tính lại cỡ mặt vẽ theo `netVe`.
 */
export function createLoop(frame: (dt: number) => void, onSlow?: () => void): Loop {
  let id = 0, last = 0, slow = 0, count = 0, tong = 0, truoc = 0;

  const tick = (now: number) => {
    id = requestAnimationFrame(tick);
    const raw = Math.max(0, now - last) / 1000;   // máy nghẽn thì `now` có thể sớm hơn lúc start(), không cho thời gian chạy lùi
    last = now;
    frame(Math.min(raw, 0.05));

    // Cứ 40 khung xét một lần: quá một phần ba bị chậm thì giảm độ nét.
    if (raw < 0.25) { tong += raw; if (raw > 0.024) slow++; }
    if (++count < 40) return;
    const tb = tong / count;
    if (slow > 13 && !dungNac) {
      // iPhone để tiết kiệm pin thì chỉ cho 30 khung mỗi giây: giảm nét mà không nhanh hơn thì trả lại nét cũ
      if (truoc && tb > truoc * 0.92 && tb > 0.03 && tb < 0.037) { nac = 0; dungNac = true; } else nac = Math.min(NAC.length - 1, nac + 1);
      truoc = tb; onSlow?.();
    }
    count = slow = tong = 0;
  };

  return {
    start() {
      if (id) return;
      last = performance.now();
      count = slow = tong = 0;
      id = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(id);
      id = 0;
    },
    get running() { return id !== 0; },
  };
}
