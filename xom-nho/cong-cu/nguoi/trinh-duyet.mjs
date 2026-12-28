// Mở Chrome ẩn vào một trang trong thư mục trang/, chờ trang báo xong rồi trả về hàm chạy mã trong trang.
// Trước đó phải có máy chủ của app: npm run dev. Đổi cổng thì đặt CONG=..., Chrome ở chỗ khác thì đặt CHROME=...
import { spawn, spawnSync } from 'node:child_process'; import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const CH = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', ngu = (ms) => new Promise((r) => setTimeout(r, ms));
export async function trang(ten, viec, giay = 110, tiep = false) {
  const dir = mkdtempSync(join(tmpdir(), 'xom-nho-')), p = spawn(CH, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  const dong = async () => { if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(p.pid), '/T', '/F'], { stdio: 'ignore' }); else p.kill('SIGKILL'); await ngu(700); try { rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); } catch { /* Chrome còn giữ tệp thì thôi */ } }; let ma = 0; const gio = setTimeout(async () => { console.log('QUÁ GIỜ'); await dong(); process.exit(2); }, giay * 1000);
  try {
    const f = join(dir, 'DevToolsActivePort'); for (let i = 0; i < 200 && !existsSync(f); i++) await ngu(100); await ngu(300); const cong = readFileSync(f, 'utf8').split('\n')[0], t = await (await fetch(`http://127.0.0.1:${cong}/json/new?about:blank`, { method: 'PUT' })).json(), ws = new WebSocket(t.webSocketDebuggerUrl), cho = new Map(), loi = []; await new Promise((r) => (ws.onopen = r)); let n = 0;
    ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { const q = cho.get(m.id); cho.delete(m.id); if (m.error) q[1](new Error(JSON.stringify(m.error))); else q[0](m.result); } else if (m.method === 'Runtime.exceptionThrown') loi.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); };
    const lenh = (method, params = {}) => new Promise((a, b) => { const id = ++n; cho.set(id, [a, b]); ws.send(JSON.stringify({ id, method, params })); }), ev = async (x) => { const r = await lenh('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
    await lenh('Runtime.enable'); await lenh('Page.enable'); await lenh('Page.navigate', { url: `http://127.0.0.1:${process.env.CONG ?? 5173}/cong-cu/nguoi/trang/${ten}.html` }); await ngu(300); for (let i = 0; i < 400 && (await ev('document.title')) !== 'xong' && !loi.length; i++) await ngu(150); if (loi.length) throw new Error(loi[0]); await viec(ev); if (loi.length) throw new Error(loi[0]);
  } catch (e) { console.log('HỎNG', e.message); ma = 1; }
  clearTimeout(gio); await dong(); if (tiep && !ma) return; process.exit(ma);
}
/** Lấy phần dữ liệu trong chuỗi data:...;base64,... */
export const tep = (u) => Buffer.from(u.split(',')[1], 'base64');
