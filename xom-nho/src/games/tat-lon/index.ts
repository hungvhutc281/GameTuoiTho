import { sfx } from '../../audio.ts';
import type { Ctx } from '../../art/figures.ts';
import { thoai } from '../../am/thoai.ts';
import { keu, sanVat } from '../../am/vat.ts';
import { play, type Game, type Info, type Stage } from '../../engine/shell.ts';
import { clamp, pick } from '../../engine/util.ts';
import { MAY } from '../../engine/util.ts';
import { MAX_ANGLE, MIN_POWER, TatLon, type GameEvent } from './logic.ts';
import { MET, View, type Aim } from './view.ts';

const LINES = {
  hello: ['Ném đi, tớ canh lon cho!', 'Trúng được mới là lạ nhé!'],
  hit: ['Ối, cái lon của tớ!', 'May thôi nhé!', 'Ơ, lại trúng nữa à?'],
  miss: ['Trượt xa rồi!', 'Ném gì lạ thế?', 'Hụt rồi nhé!'],
  near: ['Suýt trúng!', 'Hú vía cái lon!'],
  caught: ['Bắt được rồi nhé!', 'Chạy chậm quá!'],
  home: ['Nhanh thế!', 'Lần sau biết tay tớ!', 'Thua keo này thôi!'],
} as const;

export function create(s: Stage): Game {
  const game = new TatLon();
  game.skip = [0, 4, 9, 15][s.level] ?? 0;
  const view = new View(s);
  const aim: Aim = { active: false, angle: 0, power: 0 };
  let mang = false;
  let holding = false, armed = false, startX = 0, startY = 0, step = 0, thrown = !s.fresh, hand = 0;
  /** Nói thành tiếng, bóng nói hiện ít nhất đến khi nói xong. */
  const noi = (c: string, giay: number) => view.say(c, Math.max(giay, thoai(c, 'trai') + 0.2));
  noi(pick(LINES.hello), 2.4); void sanVat('cho');

  const readAim = (x: number, y: number) => {
    let dx = startX - x, dy = y - startY; // kéo xuống dưới là ném lên trên
    if (dy < 0) { dx = -dx; dy = -dy; }   // người quen vuốt lên vẫn ném đúng hướng
    aim.power = Math.min(1, Math.hypot(dx, dy) / view.pull);
    if (s.san) { // sân đang xoay thì đổi hướng kéo trên màn ra hướng ném ngoài sân
      const S = Math.sin(MAY.a), C = Math.cos(MAY.a), vx = startX - x, vy = y - startY; let X = vx * C - vy * S, F = vx * S + vy * C; if (F < 0) { X = -X; F = -F; } dx = X; dy = F;
    }
    aim.angle = clamp(Math.atan2(dx, Math.max(dy, 1)), -MAX_ANGLE, MAX_ANGLE);
  };

  const onEvent = (e: GameEvent) => {
    const { dep, can, bi } = game;
    switch (e.type) {
      case 'throw': sfx.throw(e.power); break;
      case 'bounce':
        if (e.what === 'can') sfx.canBounce(e.force); else sfx.slap(e.force);
        view.puff(e.what === 'can' ? can.x : dep.x, e.what === 'can' ? can.z : dep.z, 4, e.force);
        break;
      case 'hit':
        sfx.keng(e.force);
        s.shake(0.2 + e.force * 0.15);
        navigator.vibrate?.(35);
        view.puff(can.x, can.z, 9, 0.5 + e.force);
        view.float(e.double ? 'KENG! X2' : 'KENG!', can.x, 2.2, can.z, '#ffd23f', 38);
        view.float(`+${e.points}`, can.x + 0.9, 1.2, can.z);
        noi(pick(LINES.hit), 1.5);
        break;
      case 'thap': s.shake(0.3); sfx.canBounce(0.9); sfx.reo(); view.float(`Đổ cả tháp! +${e.points}`, can.x, 3.1, can.z, '#b9f07c', 26, 1.3); break;
      case 'cho': keu('cho', { to: 0.6, dai: 0.8 }); view.float(e.viec === 'tha' ? 'Cún tha dép kìa!' : 'Gâu! Cún nhả dép rồi', game.cho.x, 3.3, game.cho.z, '#ffd23f', 20, 1.1); break;
      case 'ring': view.float(`Văng xa +${e.points}`, game.homeX - 1.5, 0.9, game.homeZ, '#b9f07c', 19, 0.9); break;
      case 'run': if (game.runner.on) view.float('Cẩn thận gà!', 0, 2.4, game.runner.z, '#ffb0a0', 20, 1.4); break;
      case 'pickup': sfx.pickup(); view.float('Về nhanh!', bi.x, 2.6, bi.z, '#fff', 24, 0.8); break;
      case 'home':
        if (e.close) { sfx.close(); sfx.reo(); view.float(`Hú hồn! +${e.points}`, 0, 1.9, 0.6, '#ffd23f', 30, 1.2); } else sfx.home();
        noi(pick(LINES.home), 1.3);
        break;
      case 'miss':
        sfx.miss();
        view.float(e.near ? 'Suýt trúng!' : 'Trượt rồi!', 0, 2, game.homeZ, '#ffb0a0', 28);
        noi(pick(e.near ? LINES.near : LINES.miss), 1.4);
        s.lives(game.lives);
        break;
      case 'caught':
        sfx.caught();
        navigator.vibrate?.([40, 40, 70]);
        view.float('Bị bắt!', bi.x, 2.7, bi.z, '#ffb0a0', 32, 1.3);
        noi(pick(LINES.caught), 1.5);
        s.lives(game.lives);
        break;
      case 'chicken': {
        const at = e.reason === 'dep' ? game.blocker : bi;
        sfx.cluck();
        view.float(e.reason === 'dep' ? 'Trúng gà! Ném lại' : 'Vấp gà!', at.x, 1.8, at.z, '#ffd23f');
        break;
      }
      case 'over':
        s.finish(game.hits, `${game.score} điểm`, 0);
        break;
    }
    s.stat(0, game.hits);
    s.stat(1, game.score);
  };

  const pull = (c: Ctx, dt: number) => { // vòng tròn chỉ cách kéo cho người mới
    hand = (hand + dt / 1.7) % 1;
    const k = clamp((hand - 0.18) / 0.5, 0, 1);
    c.globalAlpha = hand < 0.18 ? hand / 0.18 : hand > 0.7 ? Math.max(0, 1 - (hand - 0.7) / 0.14) : 1;
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.fillStyle = 'rgba(255,255,255,.35)';
    c.beginPath(); c.arc(view.tay.x, view.tay.y + k * 76, 16, 0, Math.PI * 2); c.fill(); c.stroke();
    c.globalAlpha = 1;
  };

  return {
    san: { kieu: 'mat', nen: 'nau', lang: 'dinh', nghieng: s.h > s.w ? 27 : 23, met: () => MET, khung: () => { const x = s.h > s.w ? 2.7 : 3.4, chay = game.phase !== 'aim'; return chay ? [-x, -3.4, x, 2.2] : [-x, -(game.homeZ + 1.2) / 2 - 0.4, x, (game.homeZ + 1.2) / 2]; }, rong: () => [-5.2, -11.5, 5.2, 1.6], cao: 1.5, sat: 1, theo: 1, le: s.h > s.w ? [0.2, 0.16] : [0.18, 0.06], vach: (c) => { c.fillStyle = 'rgba(255,252,240,.9)'; c.fillRect(-4.6, -0.3, 9.2, 0.11); }, ve: (d, c, dt) => view.ve3(d, c, game, aim, dt) },
    layout: () => view.layout(),
    paint: (c) => view.paint(c),
    frame(dt, c) {
      const running = game.phase === 'run', hold = running && holding;
      if (hold && game.bi.speed > 2 && (step += dt) > 0.17) { step = 0; sfx.step(); view.puff(game.bi.x, game.bi.z, 1, 0.1); }
      game.update(dt, hold);
      game.drain(onEvent);
      if (game.phase !== 'aim') aim.active = false;
      const bung = game.teo.state === 'carry';
      if (bung && !mang && game.hits % 3 === 0) { view.loai = view.loai === 'coca' ? 'bohuc' : 'coca'; view.float(view.loai === 'coca' ? 'Đổi sang lon Coca!' : 'Đổi sang lon bò húc!', game.can.x, 1.4, game.can.z, '#ffe9a8', 19, 1.1); }
      mang = bung;
      if (game.phase === 'aim') {
        s.prompt(aim.active && !thrown ? (aim.power >= MIN_POWER ? 'Thả tay để ném' : 'Kéo thêm chút nữa')
          : !thrown ? 'Kéo dép xuống rồi thả' : game.thap ? 'Tháp ba lon! Ném trúng được thêm 20 điểm' : game.wind ? (game.wind > 0 ? 'Gió thổi sang phải →' : '← Gió thổi sang trái') : '');
      } else if (running) s.prompt(game.bi.stumble > 0 ? 'Vấp rồi!' : hold ? '' : game.bi.back ? 'Giữ để chạy về vạch!' : 'Giữ màn hình để chạy!', true);
      else if (game.phase !== 'over') s.prompt('');
      view.draw(c, game, aim, dt);
      if (game.phase === 'aim' && !aim.active && !thrown) pull(c, dt);
    },
    down(x, y) {
      holding = true;
      startX = x; startY = y;
      armed = game.phase !== 'run';
      if (armed && game.phase === 'aim') { aim.active = true; aim.power = aim.angle = 0; }
    },
    move(x, y) {
      if (!armed || game.phase !== 'aim') return;
      if (!aim.active) { aim.active = true; startX = x; startY = y; }
      readAim(x, y);
    },
    up(_x, _y, ok) {
      holding = false;
      if (aim.active && ok && game.throwDep(aim.angle, aim.power)) thrown = true;
      aim.active = false;
    },
    space(d) { holding = d; },
    soi: () => ({ phase: game.phase, home: [game.homeX, game.homeZ], sway: game.sway, wind: game.wind, thap: game.thap, cho: { ...game.cho }, hits: game.hits, lives: game.lives, pull: view.pull }),
    chamMan: true, tam: () => view.tam(game),
  };
}

export const info: Info = {
  id: 'tat-lon', stats: ['lon', 'điểm'], lives: 3, lead: 'Tớ tạt trúng', unit: 'lon',
  luotGiay: 90,
  goals: [5, 9, 10, 14], thu: 2, goalText: (n, l) => `Tạt trúng ${n} lon${['', '', ', tay rung hơn, Tèo đuổi gấp', ', tay rung mạnh, Tèo đuổi sát'][l]}`,
  titles: ['Lính mới xóm Tèo', 'Dân tạt lon', 'Tay ném có nghề', 'Cao thủ sân đình', 'Vua tạt lon của xóm'],
};
export const mount = (root: HTMLElement) => play(root, info, create);
