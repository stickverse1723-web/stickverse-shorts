// WHEN SOMEONE BORROWS YOUR UMBRELLA FOREVER #shorts : the shot list.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const { P, GROUND } = K;

function umbrella(x, y, s, open) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, -120]], P.ink, 8);
  if (open) {
    ctx.beginPath(); ctx.arc(0, -120, 110, Math.PI, 0, false); ctx.fillStyle = P.ink; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -120, 110, Math.PI, 0, false); ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 6; ctx.stroke();
  } else {
    rr(-8, -120, 16, 120, 8); ctx.fillStyle = P.ink; ctx.fill();
  }
  ctx.restore();
}

function officeDesk(x, y) {
  rr(x - 220, y - 100, 440, 180, 16); ctx.fillStyle = '#6B4A34'; ctx.fill();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillRect(x - 180, y + 80, 24, 180); ctx.fillRect(x + 156, y + 80, 24, 180);
}

function waterCooler(x, y) {
  rr(x - 80, y - 260, 160, 360, 16); ctx.fillStyle = '#E2E8F0'; ctx.fill();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.stroke();
  circle(x, y - 210, 56, '#38BDF8');
  ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.stroke();
  rr(x - 30, y - 40, 60, 80, 10); ctx.fillStyle = '#CBD5E1'; ctx.fill();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.stroke();
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const blink = (t) => ((t % 3.1) < 0.12 ? 1 : 0);

  // S01: lent your umbrella on a rainy Tuesday
  add({ id: 'S01', at: 0, cam: [540, 1100], note: 'office desk, handing umbrella over', draw(lt, d, t) {
    K.livingRoom({ night: false, lampOn: false }); officeDesk(540, 1100);
    K.person({ glow: false, x: 380, y: GROUND, h: 840, mood: 'happy', look: [1, 0], blink: blink(t), arms: { L: [-6, 14], R: [60, 30] }, hold: (x, y) => umbrella(x + 40, y - 20, 0.7, false) });
    K.person({ glow: false, x: 740, y: GROUND, h: 840, dir: -1, mood: 'calm', look: [-1, 0], blink: blink(t), arms: { L: [-6, 14], R: [50, 40] } });
  } });
  cue(0.2, 'pop', { gain: 0.5 });

  // S02: thought they'd return it tomorrow
  { const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 1050], zoom: 0.1, note: 'thinking pose, question mark', draw(lt, d, t) {
      K.livingRoom({ night: false, lampOn: false });
      K.person({ glow: false, x: 540, y: GROUND, h: 840, mood: 'calm', look: [0, -0.6], blink: blink(t), arms: { L: [-20, -60], R: [30, 20] } });
      K.thought(720, 520, eob(seg(lt, 0.1, 0.35)), () => { ctx.font = 'bold 90px sans-serif'; ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.fillText('?', 720, 555); }, 600, 760);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop'); }

  // S03: week one passes, waving cheerfully
  { const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 1100], note: 'hallway waving', draw(lt, d, t) {
      K.hallway({ night: false, openA: true, openB: true });
      const wave = Math.sin(lt * 12) * 0.4;
      K.person({ glow: false, x: 340, y: GROUND, h: 840, mood: 'happy', look: [1, 0], blink: blink(t), arms: { L: [-6, 14], R: [-60 + wave * 20, -80] } });
      K.person({ glow: false, x: 760, y: GROUND, h: 840, dir: -1, mood: 'happy', look: [-1, 0], blink: blink(t), arms: { L: [-6, 14], R: [-50, -70] }, hold: (x, y) => umbrella(x - 20, y - 40, 0.6, false) });
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'boing', { gain: 0.4 }); }

  // S04: month two arrives, monsoon clouds
  { const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 1100], note: 'looking out window at dark clouds', draw(lt, d, t) {
      K.livingRoom({ night: false, lampOn: false });
      ctx.fillStyle = 'rgba(15,23,42,0.45)'; ctx.fillRect(-300, -300, W + 600, H + 600);
      K.person({ glow: false, x: 540, y: GROUND, h: 840, mood: 'worried', look: [-0.8, -0.6], blink: blink(t), arms: { L: [-10, 20], R: [10, 20] } });
      K.counterPill('MONTH 2', 540, 300, eob(seg(lt, 0.1, 0.35)));
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'thud', { gain: 0.5 }); }

  // S05: walking home under YOUR black canopy
  { const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 1100], zoom: 0.12, note: 'seeing colleague with the open umbrella outside', draw(lt, d, t) {
      K.livingRoom({ night: false, lampOn: false });
      K.person({ glow: false, x: 320, y: GROUND, h: 840, mood: 'scared', look: [1, 0], blink: blink(t), arms: { L: [-20, 40], R: [-20, 40] } });
      const walkX = lerp(700, 820, seg(lt, 0, d));
      K.person({ glow: false, x: walkX, y: GROUND, h: 840, dir: -1, mood: 'happy', look: [-1, 0], blink: blink(t), hold: (x, y) => umbrella(x, y - 80, 0.8, true) });
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop'); }

  // S06: ask and look petty, or stay silent
  { const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 1050], zoom: 0.08, note: 'pondering dilemma', draw(lt, d, t) {
      K.livingRoom({ night: false, lampOn: false });
      K.person({ glow: false, x: 540, y: GROUND, h: 840, mood: 'worried', look: [0, -0.5], blink: blink(t), arms: { L: [-30, -30], R: [30, -30] } });
      K.counterPill('PETTY OR SILENT?', 540, 300, eob(seg(lt, 0.1, 0.35)));
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'tock'); }

  // S07: ultimate secret survival rule
  { const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 1100], note: 'title card rule', draw(lt, d, t) {
      K.livingRoom({ night: false, lampOn: false });
      K.person({ glow: false, x: 540, y: GROUND, h: 840, mood: 'determined', look: [0, 0], blink: blink(t), arms: { L: [-10, 20], R: [10, 20] } });
      K.stepCard(0, 'SURVIVAL RULE', 540, 300, eob(seg(lt, 0.1, 0.35)));
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop'); }

  // S08: step one: cooler
  { const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 1100], note: 'water cooler corner', draw(lt, d, t) {
      K.livingRoom({ night: false, lampOn: false }); waterCooler(740, 1050);
      K.person({ glow: false, x: 420, y: GROUND, h: 840, mood: 'determined', look: [1, 0], blink: blink(t), arms: { L: [-6, 14], R: [40, 40] } });
      K.person({ glow: false, x: 720, y: GROUND, h: 840, dir: -1, mood: 'worried', look: [-1, 0], blink: blink(t), arms: { L: [-6, 14], R: [-6, 14] } });
      K.stepCard(1, 'WATER COOLER', 540, 300, eob(seg(lt, 0.05, 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); }

  // S09: step two: warm smile, remember my saver
  { const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 1100], note: 'smiling confrontation', draw(lt, d, t) {
      K.livingRoom({ night: false, lampOn: false });
      K.person({ glow: false, x: 440, y: GROUND, h: 840, mood: 'happy', look: [1, 0], blink: blink(t), arms: { L: [-6, 14], R: [60, 40] } });
      K.person({ glow: false, x: 700, y: GROUND, h: 840, dir: -1, mood: 'scared', look: [-1, 0], blink: blink(t), arms: { L: [-20, 30], R: [-20, 30] } });
      K.stepCard(2, 'WARM SMILE', 540, 300, eob(seg(lt, 0.05, 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); }

  // S10: face turn pale, panic
  { const st = cut(9);
    add({ id: 'S10', at: st, cam: [700, 1050], zoom: 0.15, note: 'close-up of pale sweating face', draw(lt, d, t) {
      K.livingRoom({ night: false, lampOn: false });
      K.person({ glow: false, x: 700, y: GROUND, h: 840, dir: -1, mood: 'scared', look: [0, -0.4], blink: 0, arms: { L: [-40, 50], R: [-40, 50] } });
      if (lt > 0.3) K.counterPill('PANIC!', 700, 420, eob(seg(lt, 0.3, 0.5)));
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'boing', { gain: 0.6 }); }

  // S11: step three: accept returned umbrella
  { const st = cut(10);
    add({ id: 'S11', at: st, cam: [540, 1100], note: 'umbrella handed back', draw(lt, d, t) {
      K.livingRoom({ night: false, lampOn: false });
      K.person({ glow: false, x: 420, y: GROUND, h: 840, mood: 'happy', look: [1, 0], blink: blink(t), arms: { L: [-6, 14], R: [60, 40] }, hold: (x, y) => umbrella(x + 40, y - 20, 0.7, false) });
      K.person({ glow: false, x: 700, y: GROUND, h: 840, dir: -1, mood: 'worried', look: [-1, 0], blink: blink(t), arms: { L: [-6, 14], R: [-6, 14] } });
      K.stepCard(3, 'RETURNED', 540, 300, eob(seg(lt, 0.05, 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); }

  // S12: step four: never lend anything ever again
  { const st = cut(11);
    add({ id: 'S12', at: st, cam: [540, 1100], note: 'arms crossed, stern', draw(lt, d, t) {
      K.livingRoom({ night: false, lampOn: false });
      K.person({ glow: false, x: 540, y: GROUND, h: 840, mood: 'determined', look: [0, 0], blink: blink(t), arms: { L: [-50, -50], R: [50, -50] } });
      K.stepCard(4, 'NEVER AGAIN', 540, 300, eob(seg(lt, 0.05, 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); }

  // S13: which one are you
  { const st = cut(12);
    add({ id: 'S13', at: st, cam: [540, 1100], zoom: 0.08, note: 'question to viewer', draw(lt, d, t) {
      K.livingRoom({ night: false, lampOn: false });
      K.person({ glow: false, x: 540, y: GROUND, h: 840, mood: 'happy', look: [0, -0.4], blink: blink(t), arms: { L: [-30, -30], R: [30, -30] } });
      K.counterPill('YOUR TURN IN COMMENTS', 540, 300, eob(seg(lt, 0.1, 0.35)));
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'sparkle', { dur: 0.6 }); }

  return { shots: S, cues: CUES };
}
