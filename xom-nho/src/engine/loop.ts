export interface Loop { start(): void; stop(): void; readonly running: boolean }

/* ---- Độ nét, dùng chung cho mọi màn ----
   Máy yếu đã phải giảm nét ở trò này thì vào trò sau là êm ngay, không giật lại từ đầu.
   Màn hình to thì tính theo số điểm ảnh phải vẽ, nên máy tính 4K cũng không phải gồng. */
const NAC = [1, 0.75, 0.55, 0.48, 0.38], TRAN = 3.2e6;
let nac = 0, dungNac = false;
/** Số điểm ảnh thật cho mỗi điểm trên màn, khi mặt vẽ rộng w, cao h. `day` là mức thấp nhất: hình phẳng cố giữ 1 cho chữ rõ, cảnh 3D xuống được nữa vì chữ nằm ở tấm khác. */
export function netVe(w: number, h: number, tran = TRAN, day = nac > 2 ? 0.75 : 1) {
  const that = devicePixelRatio || 1;
  return Math.max(Math.min(day, that), Math.min(that, 2, Math.sqrt(tran / Math.max(1, w * h))) * NAC[nac]);
}
/** Độ nét của cảnh 3D. */
export const net3D = (w: number, h: number) => netVe(w, h, 2.2e6, 0.45);
/** Đang phải giảm mấy nấc. Cảnh 3D bỏ bóng đổ từ nấc 2, bỏ nét mực quanh hình từ nấc 3. */
export const nacVe = () => nac;

let yeu: boolean | null = null;
/** Máy không có phần đồ họa, hay trình duyệt tắt nó. */
export function khongCard() {
  if (yeu !== null) return yeu; yeu = false;
  try {
    const g = document.createElement('canvas').getContext('webgl'); if (!g) return yeu;
    let ten = String(g.getParameter(g.RENDERER)); const e = /^WebKit/.test(ten) ? g.getExtension('WEBGL_debug_renderer_info') : null; if (e) ten = String(g.getParameter(e.UNMASKED_RENDERER_WEBGL));
    yeu = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(ten); g.getExtension('WEBGL_lose_context')?.loseContext();
  } catch { /* máy không cho hỏi thì để vòng lặp tự đo */ }
  return yeu;
}
/** Không có đồ họa thì 3D phải tính bằng bộ xử lý, rất chậm: vào là vẽ gọn nhất ngay, khỏi để bé chờ. */
let daHa = false;
export function mayYeu() { if (khongCard() && !daHa) { daHa = true; nac = NAC.length - 1; } return yeu!; }

/**
 * Vòng lặp khung hình. dt là thời gian thật giữa hai khung nên chạy mượt
 * ở cả màn 60, 90 và 120 Hz. `onSlow` được gọi khi máy vẽ không kịp và độ nét vừa đổi: tính lại cỡ mặt vẽ theo `netVe`.
 * Mỗi khung chỉ tính tối đa 0,05 giây; máy chậm hơn thế thì phần còn thiếu nằm ở `thieu`, trò nào bù được thì nhân vật vẫn đi đúng tốc độ.
 */
export function createLoop(frame: (dt: number, thieu: number) => void, onSlow?: () => void): Loop {
  let id = 0, last = 0, slow = 0, count = 0, tong = 0, truoc = 0, lien = 0, vuaCham = false;

  const tick = (now: number) => {
    id = requestAnimationFrame(tick);
    const raw = Math.max(0, now - last) / 1000;   // máy nghẽn thì `now` có thể sớm hơn lúc start(), không cho thời gian chạy lùi
    last = now;
    frame(Math.min(raw, 0.05), vuaCham && raw > 0.05 ? Math.min(raw, 0.3) - 0.05 : 0); // khựng một khung thì thôi, chậm liền mấy khung mới bù
    vuaCham = raw > 0.05;

    // Cứ 40 khung hay 1,5 giây xét một lần: quá một phần ba bị chậm thì giảm độ nét. Lâu hơn 1 giây là do đổi thẻ, không tính.
    if (raw < 1) { tong += raw; count++; if (raw > 0.024) slow++; }
    if (count < 40 && tong < 1.5) return;
    const tb = tong / Math.max(1, count), cham = slow > count / 3;
    // Chưa đủ 40 khung là máy rất chậm: khung nào cũng ì ạch thì giảm ngay, còn lác đác thì chờ thêm một lượt vì có thể chỉ đang dựng cảnh
    if (count < 40 && cham && !(slow === count && tb > 0.1) && ++lien < 2) { count = slow = tong = 0; return; }
    lien = 0;
    if (cham && !dungNac) {
      // iPhone để tiết kiệm pin thì chỉ cho 30 khung mỗi giây: giảm nét mà không nhanh hơn thì trả lại nét cũ
      if (truoc && tb > truoc * 0.92 && tb > 0.03 && tb < 0.037) { nac = 0; dungNac = true; } else nac = Math.min(NAC.length - 1, nac + (tb > 0.1 ? 4 : tb > 0.05 ? 2 : 1));
      truoc = tb; onSlow?.();
    }
    count = slow = tong = 0;
  };

  return {
    start() {
      if (id) return;
      last = performance.now();
      count = slow = tong = lien = 0; vuaCham = false;
      id = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(id);
      id = 0;
    },
    get running() { return id !== 0; },
  };
}
