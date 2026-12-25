// Tủ đồ của bé: ảnh nhỏ các món đã làm, chỉ lưu trên máy này.
const KEY = 'xom-nho-tu', SO = 24;
export interface Do { id: string; anh: string }
export function tuDo(): Do[] { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Do[]; } catch { return []; } }
export function cat(id: string, anh: string) {
  const im = new Image(); im.onload = () => {
    const el = document.createElement('canvas'); el.width = el.height = 220; const c = el.getContext('2d')!, s = Math.min(im.width, im.height); c.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 220, 220);
    let ds = [{ id, anh: el.toDataURL('image/webp', 0.72) }, ...tuDo()].slice(0, SO);
    while (ds.length) { try { localStorage.setItem(KEY, JSON.stringify(ds)); return; } catch { ds = ds.slice(0, -4); } } // máy hết chỗ: bỏ bớt món cũ
  }; im.src = anh;
}
export function bo(i: number) { const ds = tuDo(); ds.splice(i, 1); try { localStorage.setItem(KEY, JSON.stringify(ds)); } catch { /* xem store.ts */ } }
