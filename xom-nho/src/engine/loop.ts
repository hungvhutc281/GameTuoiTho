export interface Loop { start(): void; stop(): void; readonly running: boolean }

/**
 * Vòng lặp khung hình. dt là thời gian thật giữa hai khung nên chạy mượt
 * ở cả màn 60, 90 và 120 Hz. `onSlow` được gọi khi máy vẽ không kịp.
 */
export function createLoop(frame: (dt: number) => void, onSlow?: () => void): Loop {
  let id = 0;
  let last = 0;
  let slow = 0;
  let count = 0;

  const tick = (now: number) => {
    id = requestAnimationFrame(tick);
    const raw = (now - last) / 1000;
    last = now;
    frame(Math.min(raw, 0.05));

    // Cứ 60 khung xét một lần: quá một phần ba bị chậm thì giảm chất lượng.
    if (raw > 0.024 && raw < 0.25) slow++;
    if (++count === 60) {
      if (slow > 20) onSlow?.();
      count = slow = 0;
    }
  };

  return {
    start() {
      if (id) return;
      last = performance.now();
      count = slow = 0;
      id = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(id);
      id = 0;
    },
    get running() { return id !== 0; },
  };
}
