import { BI, INK, TEO, kid } from './art/figures.ts';

export interface Result { lead: string; value: number; unit: string; rank: string }

const line = (r: Result) => `${r.lead} ${r.value} ${r.unit}`;

function card(bg: HTMLCanvasElement, r: Result) {
  const el = document.createElement('canvas');
  el.width = 1080; el.height = 1350;
  const c = el.getContext('2d')!;
  c.fillStyle = '#f6c343'; c.fillRect(0, 0, 1080, 1350);
  c.save();
  c.beginPath(); c.roundRect(50, 50, 980, 800, 40); c.clip();
  // Cắt nền đúng tỉ lệ khung ảnh để cảnh không bị méo.
  const sh = Math.min(bg.height, (bg.width * 800) / 980);
  c.drawImage(bg, 0, Math.min(bg.height - sh, bg.height * 0.16), bg.width, sh, 50, 50, 980, 800);
  kid(c, 310, 830, 400, BI, { view: 'front', stride: 0, running: false, arm: 1, mood: 'cuoi' });
  kid(c, 790, 790, 320, TEO, { view: 'front', stride: 0, running: false, arm: 0, mood: 'lo' });
  c.restore();
  c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.roundRect(50, 50, 980, 800, 40); c.stroke();
  c.textAlign = 'center'; c.fillStyle = INK;
  c.font = '700 46px "Be Vietnam Pro", sans-serif'; c.fillText(r.lead, 540, 945);
  const big = `${r.value} ${r.unit}`.toUpperCase();
  c.font = '400 170px Bungee, sans-serif';
  c.font = `400 ${Math.min(170, (170 * 940) / c.measureText(big).width)}px Bungee, sans-serif`;
  c.fillStyle = '#c23a24'; c.fillText(big, 540, 1115);
  c.fillStyle = INK; c.font = '700 46px "Be Vietnam Pro", sans-serif'; c.fillText(r.rank, 540, 1195);
  c.font = '700 40px "Be Vietnam Pro", sans-serif'; c.fillText('Tới lượt bạn! Chơi ở Xóm Nhỏ', 540, 1285);
  return new Promise<Blob | null>((ok) => el.toBlob(ok, 'image/jpeg', 0.88));
}

/** `trong` là chỗ đặt ô chữ tạm: đang mở hộp thoại thì phải nằm trong hộp thoại đó mới chọn được chữ. */
export function copy(text: string, trong: Element = document.body) {
  if (navigator.clipboard && isSecureContext) return navigator.clipboard.writeText(text).then(() => true, () => false);
  // Trang mở bằng http trong mạng nhà không có clipboard API.
  const t = document.createElement('textarea');
  t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
  trong.append(t); t.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* trả về false */ }
  t.remove();
  return Promise.resolve(ok);
}

export async function shareResult(btn: HTMLButtonElement, bg: HTMLCanvasElement, r: Result, link: string) {
  const text = `${line(r)} ở Xóm Nhỏ (${r.rank}). Tới lượt bạn!`;
  const url = `${location.href.split('#')[0]}${link}`;
  const label = btn.textContent;
  btn.disabled = true;
  try {
    if (navigator.share) {
      const blob = await card(bg, r);
      const files = blob ? [new File([blob], 'xom-nho.jpg', { type: 'image/jpeg' })] : [];
      await navigator.share(files.length && navigator.canShare?.({ files }) ? { files, text: `${text} ${url}` } : { text, url });
    } else {
      btn.textContent = (await copy(`${text} ${url}`)) ? 'Đã chép, dán vào Zalo nhé!' : url;
      setTimeout(() => { btn.textContent = label; }, 2600);
    }
  } catch { /* người chơi đóng bảng chia sẻ */ } finally {
    btn.disabled = false;
  }
}
