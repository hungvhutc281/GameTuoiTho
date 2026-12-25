// Thử điện thoại ống bơ: dây càng căng thì càng nghe rõ từng chữ.
import { sfx, unlockAudio } from '../audio.ts';

const MESSAGE = 'Alô, Bi hả? Ra sân tạt lon đi!';

export function phone(root: HTMLElement) {
  root.innerHTML = `
    <section class="try">
      <h2>Nghe thử Tèo nói gì</h2>
      <svg class="phone" viewBox="0 0 340 150" role="img" aria-label="Hai cái lon nối nhau bằng sợi dây">
        <path data-string d="" fill="none" stroke="#1f6f66" stroke-width="4" stroke-linecap="round"/>
        <g stroke="#2b1d15" stroke-width="2.6" stroke-linejoin="round">
          <g transform="translate(52 70)"><path d="M0-22-40-22V22H0z" fill="#dfe5e5"/><path d="M-9-22h-22V22h22z" fill="#c9352b"/><ellipse rx="7" ry="22" fill="#eef1f0"/><ellipse cx="-40" rx="7" ry="22" fill="#6d5a4b"/></g>
          <g data-can><path d="M0-22 40-22V22H0z" fill="#dfe5e5"/><path d="M9-22h22V22H9z" fill="#c9352b"/><ellipse cx="40" rx="7" ry="22" fill="#6d5a4b"/><ellipse rx="7" ry="22" fill="#eef1f0"/></g>
        </g>
      </svg>
      <p class="heard" data-heard aria-live="polite"></p>
      <label class="slide"><span data-hint></span><input type="range" min="0" max="100" value="0" aria-label="Độ căng của dây"></label>
    </section>`;
  const $ = <T extends Element>(s: string) => root.querySelector<T>(s)!;
  const range = $<HTMLInputElement>('input'), string = $('[data-string]'), can = $('[data-can]'), heard = $('[data-heard]'), hint = $('[data-hint]');
  let lastHum = 0, clear = false;
  const render = () => {
    const k = Number(range.value) / 100, x = 150 + k * 138, sag = (1 - k) ** 1.4 * 62;
    can.setAttribute('transform', `translate(${x} 70)`);
    string.setAttribute('d', `M56 70Q${(56 + x) / 2} ${70 + sag * 2} ${x} 70`);
    let i = 0;
    heard.textContent = k < 0.12 ? '…' : [...MESSAGE].map((ch) => (/[\s,!?]/.test(ch) || ((i++ * 37) % 100) / 100 < (k - 0.1) / 0.85 ? ch : '~')).join('');
    if (k >= 0.96 && !clear) sfx.right();
    clear = k >= 0.96;
    heard.classList.toggle('clear', clear);
    hint.textContent = clear ? 'Dây căng rồi, nghe rõ từng chữ!' : 'Kéo lon ra xa cho dây căng';
  };
  range.oninput = () => {
    unlockAudio();
    const now = performance.now();
    if (now - lastHum > 90) { lastHum = now; sfx.hum(Number(range.value) / 100); }
    render();
  };
  render();
}
