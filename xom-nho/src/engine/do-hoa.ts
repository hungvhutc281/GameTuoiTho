// Việc chung của mọi cảnh 3D: đổi độ nét, tắt bóng đổ và máy quay bám theo, làm sao cho không khựng giữa lúc đang chơi.
import type { DirectionalLight, Vector3, WebGLRenderer } from 'three';
import { net3D } from './loop.ts';

/** Hỏi máy xem chương trình tô có lỗi không là bắt nó dựng xong ngay tại chỗ, đứng hình cả giây. Bản cho người chơi không cần hỏi. */
export const khoiSoat = (gl: WebGLRenderer) => { gl.debug.checkShaderErrors = false; };
/** Đổi cỡ tấm vẽ trong một lần. Đặt độ nét rồi mới đặt cỡ thì máy phải cấp bộ nhớ hai lần. */
export const datCo = (gl: WebGLRenderer, w: number, h: number) => gl.setDrawingBufferSize(w, h, net3D(w, h));
/** Bật tắt bóng đổ mà không đụng tới chương trình tô: bóng nhạt hẳn đi và thôi vẽ lại. Tắt kiểu `shadowMap.enabled` thì mọi vật phải dựng lại, đứng hình gần hai giây. */
export function batBong(gl: WebGLRenderer, sun: DirectionalLight, bat: boolean, tuVe = true) { if (!gl.shadowMap.enabled) return; sun.shadow.intensity = bat ? 1 : 0; gl.shadowMap.autoUpdate = bat && tuVe; if (bat) gl.shadowMap.needsUpdate = true; }

/**
 * Cho `q` bám theo một chỗ đang di chuyển từ `t0` tới `t1` trong `dt` giây, `em` càng lớn càng bám sát.
 * Tính đúng theo quãng đường thật nên khung hình lúc nhanh lúc chậm thì khoảng cách giữa máy quay và nhân vật vẫn giữ nguyên. Kiểu nội suy thường thì nhân vật giật tới giật lui mỗi khi máy lỡ một khung.
 */
export function bam(q: Vector3, t0: Vector3, t1: Vector3, dt: number, em: number) { const k = dt * em; if (k < 1e-5) return q; const e = Math.exp(-k), a = (1 - e) / k; q.sub(t0).multiplyScalar(e).add(t1).addScaledVector(t1, -a).addScaledVector(t0, a); return q; }
/** Phóng to thì vừa tiến máy lại gần vừa thu hẹp góc nhìn, mỗi thứ một nửa, nên hình to lên đều mà không bị méo. */
export const gocPhong = (fov: number, z: number) => (Math.atan(Math.tan((fov * Math.PI) / 360) / Math.sqrt(z)) * 360) / Math.PI;
