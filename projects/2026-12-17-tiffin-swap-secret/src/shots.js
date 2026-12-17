// WHEN YOUR TIFFIN GETS SWAPPED BY MISTAKE #shorts : the shot list.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const { P, GROUND } = K;

function dabba(x, y, open, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  rr(-90, -40, 180, 80, 16); ctx.fillStyle = '#E8E3D8'; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.stroke();
  if (open) {
    rr(-110, -110, 220, 60, 12); ctx.fillStyle = '#C96B5B'; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.stroke();
    circle(-30, -15, 22, '#F2B23E'); circle(30, -15, 26, '#D94E34');
  } else {
    rr(-90, -55, 180, 30, 10); ctx.fillStyle = '#C96B5B'; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.stroke();
  }
  ctx.restore();
}

function tagSticker(x, y, text) {
  ctx.save(); ctx.translate(x, y);
  rr(-50, -22, 100, 44, 8); ctx.fillStyle = '#FFF3C4'; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.stroke();
  ctx.font = 'bold 22px Inter'; ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 0);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const blink = (t) => ((t % 3.1) < 0.12 ? 1 : 0);

  // 1 · office desk, hero holding phone/tiffin
  add({ id: 'S01', at: 0, cam: [540, 1100], note: 'office desk, hero holding dabba', draw(lt, d, t) {
    K.livingRoom({ night: false });
    ctx.fillStyle = '#B8A36A'; ctx.fillRect(-300, 1300, W + 600, 800);
    K.person({ glow: false, x: 520, y: GROUND, h: 840, mood: 'calm', look: [0.2, 0.5], blink: blink(t), arms: { L: [-6, 14], R: [50, 40] }, hold: (x, y) => dabba(x + 20, y - 20, false, 0.8) });
  } });
  cue(0.2, 'pop', { gain: 0.5 });

  // 2 · one o'clock, opening dabbas
  { const st = cut(1), op = Wd('opening', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 1050], note: 'opening dabbas at office', draw(lt, d, t) {
      K.livingRoom({ night: false }); ctx.fillStyle = '#B8A36A'; ctx.fillRect(-300, 1300, W + 600, 800);
      const opened = lt > op;
      K.person({ glow: false, x: 520, y: GROUND, h: 840, mood: opened ? 'happy' : 'calm', look: [0.4, 0.2], blink: blink(t), arms: { L: [-10, 20], R: [opened ? 70 : 30, opened ? 70 : 30] }, hold: (x, y) => dabba(x + 20, y - 40, opened, 0.9) });
      K.counterPill('1:00 P.M.', 540, 300, eob(seg(lt, 0, 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + op, 'pop', { gain: 0.6 }); }

  // 3 · step one: inspect surprise
  { const st = cut(2), sp = Wd('surprise', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 1100], zoom: 0.1, note: 'inspecting surprise inside box', draw(lt, d, t) {
      K.livingRoom({ night: false }); ctx.fillStyle = '#B8A36A'; ctx.fillRect(-300, 1300, W + 600, 800);
      K.person({ glow: false, x: 480, y: GROUND, h: 840, mood: 'happy', look: [0.5, 0.6], blink: blink(t), arms: { L: [20, 50], R: [60, 50] }, hold: (x, y) => dabba(x + 30, y - 50, true, 1.0) });
      K.stepCard(1, 'SURPRISE!', 540, 300, eob(seg(lt, 0.05, 0.3)));
      if (lt > sp) K.check(780, 850, eob(seg(lt, sp, sp + 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); cue(st + sp, 'tock'); }

  // 4 · paneer and gulab jamun
  { const st = cut(3), pan = Wd('paneer', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 1000], zoom: 0.15, note: 'close-up of feast: paneer & jamun', draw(lt, d, t) {
      ctx.fillStyle = '#F7F1E6'; ctx.fillRect(-300, -300, W + 600, H + 600);
      dabba(540, 1100, true, 1.8);
      K.counterPill('PANEER & JAMUN', 540, 330, eob(seg(lt, pan, pan + 0.3)) * 1.3);
    } });
    cue(st, 'whoosh'); cue(st + pan, 'pop', { gain: 0.7 }); }

  // 5 · step two: check sticker on lid
  { const st = cut(4), lid = Wd('lid', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 1100], note: 'checking name sticker on lid', draw(lt, d, t) {
      K.livingRoom({ night: false }); ctx.fillStyle = '#B8A36A'; ctx.fillRect(-300, 1300, W + 600, 800);
      K.person({ glow: false, x: 520, y: GROUND, h: 840, mood: 'worried', look: [0, -0.5], blink: blink(t), arms: { L: [10, 30], R: [40, 30] } });
      tagSticker(540, 920, 'BOSS');
      K.stepCard(2, 'CHECK LID', 540, 300, eob(seg(lt, 0.05, 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); cue(st + lid, 'tock'); }

  // 6 · swapped with boss's desk
  { const st = cut(5), boss = Wd('boss', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 1050], zoom: 0.1, note: 'realizing it is boss box', draw(lt, d, t) {
      K.livingRoom({ night: false }); ctx.fillStyle = '#B8A36A'; ctx.fillRect(-300, 1300, W + 600, 800);
      K.person({ glow: false, x: 520, y: GROUND, h: 840, mood: 'scared', look: [0, -0.8], blink: 0, arms: { L: [-30, 20], R: [-30, 20] } });
      K.counterPill('BOSS LUNCH!', 540, 330, eob(seg(lt, boss, boss + 0.3)) * 1.3);
    } });
    cue(st, 'whoosh'); cue(st + boss, 'alarm', { gain: 0.6 }); }

  // 7 · step three: make ultimate choice
  { const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 1100], note: 'thinking hard, sweat drop', draw(lt, d, t) {
      K.livingRoom({ night: false }); ctx.fillStyle = '#B8A36A'; ctx.fillRect(-300, 1300, W + 600, 800);
      K.person({ glow: false, x: 520, y: GROUND, h: 840, mood: 'determined', look: [-0.5, 0], blink: blink(t), arms: { L: [10, 10], R: [10, 10] } });
      K.stepCard(3, 'THE CHOICE', 540, 300, eob(seg(lt, 0.05, 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); }

  // 8 · eat or return fast
  { const st = cut(7), ret = Wd('return', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 1050], zoom: 0.08, note: 'dilemma: eat vs return', draw(lt, d, t) {
      K.livingRoom({ night: false }); ctx.fillStyle = '#B8A36A'; ctx.fillRect(-300, 1300, W + 600, 800);
      K.person({ glow: false, x: 520, y: GROUND, h: 840, mood: 'worried', look: [0.3, 0], blink: blink(t), arms: { L: [30, 40], R: [30, 40] } });
      K.counterPill('EAT OR RUN?', 540, 330, eob(seg(lt, ret, ret + 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + ret, 'tock'); }

  // 9 · step four: take a big bite
  { const st = cut(8), bite = Wd('bite', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 1100], note: 'taking a big happy bite', draw(lt, d, t) {
      K.livingRoom({ night: false }); ctx.fillStyle = '#B8A36A'; ctx.fillRect(-300, 1300, W + 600, 800);
      K.person({ glow: false, x: 520, y: GROUND, h: 840, mood: 'happy', look: [0, 0.5], blink: blink(t), arms: { L: [50, 70], R: [50, 70] }, hold: (x, y) => dabba(x, y - 60, true, 0.9) });
      K.stepCard(4, 'TAKE A BITE', 540, 300, eob(seg(lt, 0.05, 0.3)));
      if (lt > bite) K.check(540, 600, eob(seg(lt, bite, bite + 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); cue(st + bite, 'pop'); }

  // 10 · boss walks over smiling
  { const st = cut(9), smile = Wd('smile', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 1100], note: 'boss arrives smiling', draw(lt, d, t) {
      K.livingRoom({ night: false }); ctx.fillStyle = '#B8A36A'; ctx.fillRect(-300, 1300, W + 600, 800);
      K.person({ glow: false, x: 360, y: GROUND, h: 840, mood: 'happy', look: [1, 0] });
      K.person({ glow: false, x: 720, y: GROUND, h: 880, mood: 'happy', dir: -1, look: [-1, 0], cap: '#2E3445' });
      if (lt > smile) K.counterPill('BOSS SMILES', 540, 300, eob(seg(lt, smile, smile + 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + smile, 'pop'); }

  // 11 · loves roti, trade every day
  { const st = cut(10), day = Wd('day', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 1050], zoom: 0.1, note: 'shaking hands / trading daily', draw(lt, d, t) {
      K.livingRoom({ night: false }); ctx.fillStyle = '#B8A36A'; ctx.fillRect(-300, 1300, W + 600, 800);
      K.person({ glow: false, x: 420, y: GROUND, h: 840, mood: 'happy', look: [0.5, 0], arms: { L: [10, 10], R: [80, 20] } });
      K.person({ glow: false, x: 660, y: GROUND, h: 840, mood: 'happy', dir: -1, look: [-0.5, 0], cap: '#2E3445', arms: { L: [10, 10], R: [80, 20] } });
      if (lt > day) K.check(540, 300, eob(seg(lt, day, day + 0.3)) * 1.3);
    } });
    cue(st, 'whoosh'); cue(st + day, 'pop'); }

  // 12 · would you swap? comment
  { const st = cut(11), comm = Wd('comments', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 1000], zoom: 0.1, note: 'outro question card', draw(lt, d, t) {
      K.livingRoom({ night: false }); ctx.fillStyle = '#B8A36A'; ctx.fillRect(-300, 1300, W + 600, 800);
      K.person({ glow: false, x: 520, y: GROUND, h: 860, mood: 'happy', look: [0, -0.3], blink: blink(t), arms: { L: [120, 60], R: [120, 60] } });
      K.counterPill('SWAP WITH BOSS?', 540, 320, lt > comm ? eob(seg(lt, comm, comm + 0.3)) * 1.2 : 0);
    } });
    cue(st, 'whoosh'); cue(st + comm, 'pop', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
