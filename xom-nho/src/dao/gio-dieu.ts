// Gió và đà của con diều bé cầm đi khắp làng: diều treo ở phía cuối gió chứ không bám theo hướng mặt bé. Chạy đi thì diều ở lại sau rồi mới bị dây kéo theo, chạy ngang thì diều tạt về phía sau.
import { Vector3 } from 'three';
import type { Cam, Kit } from './do-cam.ts';

const { PI, sin, cos, abs, min, max, exp, hypot, atan2, sign } = Math, TAU = PI * 2;
const gan = (a: number) => a - TAU * Math.round(a / TAU);

export class GioDieu {
  /** Diều ở hướng nào tính từ người: PI là ra phía trước đường. */ gio = PI;
  /** Gốc dây kéo con diều: chạy theo chân người nhưng trễ một nhịp, nhất là lúc chạy ra xa con diều. */ readonly goc = new Vector3();
  /** Đang chạy ra xa con diều (1) hay chạy về phía nó (-1), và nhanh cỡ nào. */ xa = 0; v = 0;
  private nen = PI; private lech = 0; private cho = 0; private x = 0; private z = 0; private vx = 0; private vz = 0; private dau = true;
  buoc(d: Kit, q: Cam) {
    const dt = d.dt, { goc } = this; if (this.dau || hypot(q.x - this.x, q.z - this.z) > 4) { goc.set(q.x, 0, q.z); this.dau = false; this.vx = this.vz = 0; } else if (dt > 0) { const k = 1 - exp(-dt / 0.14); this.vx += ((q.x - this.x) / dt - this.vx) * k; this.vz += ((q.z - this.z) / dt - this.vz) * k; } this.x = q.x; this.z = q.z;
    const { vx, vz } = this, v = (this.v = hypot(vx, vz)), di = v > 0.3 ? min(1, v / 3) : 0;
    // Bé xoay máy sang hướng khác rồi đi tiếp thì gió đổi chiều từ từ, con diều trôi dần về phía đang nhìn
    const l = gan((d.K.xoay?.a ?? 0) + PI - this.nen); this.cho = abs(l) > (this.cho > 0.8 ? (v > 0.6 ? 0.02 : 0.1) : v > 0.6 ? 0.3 : 0.6) ? this.cho + dt * (v > 0.6 ? 1.6 : 0.6) : 0; if (this.cho > 0.8) this.nen += sign(l) * dt * min(1.4, (this.cho - 0.8) * 1.6 + 0.1, abs(l) * 1.8);
    this.lech += ((di ? 0.4 * di * sin(atan2(vx, vz) + PI - this.nen) : 0) - this.lech) * (1 - exp(-dt / 0.6)); this.gio = this.nen + this.lech; this.xa = di ? -(vx * sin(this.gio) + vz * cos(this.gio)) / v : 0;
    const e = 1 - exp(-dt / (0.16 + 0.4 * max(0, this.xa))); goc.x += (q.x - goc.x) * e; goc.z += (q.z - goc.z) * e;
  }
}
