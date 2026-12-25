// Giọng đọc tiếng Việt có sẵn trên máy, nếu có.
import { nhuongLoi, toGiong } from './audio.ts';
export const giong = () => ('speechSynthesis' in window ? speechSynthesis.getVoices().find((v) => /^vi/i.test(v.lang)) : undefined);
export const thoiDoc = () => { nhuongLoi(false); if ('speechSynthesis' in window) speechSynthesis.cancel(); };

/** Đọc một câu; máy không có giọng Việt thì im lặng. */
export function docTo(chu: string) {
  thoiDoc();
  const v = giong(), to = toGiong();
  if (!v || !to) return;
  const u = new SpeechSynthesisUtterance(chu);
  u.voice = v; u.lang = 'vi-VN'; u.rate = 0.95; u.volume = to;
  u.onend = u.onerror = () => { if (!speechSynthesis.pending) nhuongLoi(false); };
  nhuongLoi(true); speechSynthesis.speak(u);
}
