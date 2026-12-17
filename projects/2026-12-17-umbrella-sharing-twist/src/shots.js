// THE STRANGE MYSTERY OF THE BORROWED UMBRELLA : the shot list (Stick Story style).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const { P, GROUND } = K;

function umbrella(x, y, s, open, color = '#E2574C') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, -120]], P.ink, 6);
  if (open) {
    ctx.beginPath(); ctx.arc(0, -120, 90, Math.PI, 0); ctx.fillStyle = color; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = P.ink; ctx.stroke();
  } else {
    rr(-10, -120, 20, 110, 8); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI / 2); ctx.lineWidth = 5; ctx.strokeStyle = P.ink; ctx.stroke();
  ctx.restore();
}

function knockHand(x, y, t) {
  const k = Math.sin(t * 15) * 20;
  ctx.save(); ctx.translate(x + k, y);
  circle(0, 0, 18, P.ink);
  ctx.restore();
}

function bolt(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(10, -120); ctx.lineTo(-50, 10); ctx.lineTo(0, 10); ctx.lineTo(-20, 120); ctx.lineTo(60, -20); ctx.lineTo(10, -20); ctx.closePath();
  ctx.fillStyle = '#FFD43B'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = P.ink; ctx.stroke();
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const blink = (t) => ((t % 3.1) < 0.12 ? 1 : 0);

  // 0 · rainy day, lending umbrella to neighbor
  add({ id: 'S01', at: 0, cam: [540, 1100], note: 'rainy doorstep, handing umbrella', draw(lt, d, t) {
    K.hallway({ night: false });
    K.person({ x: 340, y: GROUND, h: 840, mood: 'friendly', look: [1, 0], blink: blink(t), arms: { L: [-6, 14], R: [80, 20] }, hold: (x, y) => umbrella(x + 20, y - 40, 0.9, true) });
    K.person({ x: 740, y: GROUND, h: 840, dir: -1, mood: 'happy', look: [-1, 0], blink: blink(t) });
  } });
  cue(0.2, 'pop', { gain: 0.5 });

  // 1 · week one: swear they will return it
  { const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 1100], note: 'neighbor smiling, nodding', draw(lt, d, t) {
      K.livingRoom({ night: false });
      K.person({ x: 540, y: GROUND, h: 840, mood: 'happy', look: [0.2, 0], blink: blink(t), arms: { L: [30, 20], R: [30, 20] }, hold: (x, y) => umbrella(x + 40, y - 100, 0.8, false) });
      K.counterPill('WEEK 1', 540, 300, eob(seg(lt, 0.05, 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); }

  // 2 · month six: umbrella is part of living room furniture
  { const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 1100], zoom: 0.08, note: 'umbrella used as coat rack / decor', draw(lt, d, t) {
      K.livingRoom({ night: false });
      K.person({ x: 300, y: GROUND, h: 840, mood: 'sleepy', look: [0.5, 0.5], blink: blink(t) });
      umbrella(750, 1050, 1.2, false, '#4A90E2');
      K.counterPill('MONTH 6', 540, 300, eob(seg(lt, 0.05, 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); }

  // 3 · knock on heavy wooden door to ask for it back
  { const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 1100], note: 'knocking on neighbor door', draw(lt, d, t) {
      K.hallway({ night: false });
      K.person({ x: 380, y: GROUND, h: 840, mood: 'determined', look: [1, 0], blink: blink(t), arms: { L: [-6, 14], R: [120, 10] } });
      knockHand(680, 1050, t);
      K.counterPill('KNOCK KNOCK', 540, 300, eob(seg(lt, 0.05, 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'thud'); }

  // 4 · look at you in shock like a brand new car
  { const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 1100], zoom: 0.1, note: 'shocked neighbor face', draw(lt, d, t) {
      K.hallway({ night: false });
      K.person({ x: 540, y: GROUND, h: 840, mood: 'scared', look: [0, -0.2], blink: 0, arms: { L: [-40, 50], R: [-40, 50] } });
      K.thought(780, 520, eob(seg(lt, 0.3, 0.55)), () => umbrella(780, 520, 0.7, true, '#4A90E2'), 600, 780);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'boing', { gain: 0.6 }); }

  // 5 · step one: check coat rack for missing handles
  { const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 1100], note: 'step 1 card, empty coat hooks', draw(lt, d, t) {
      K.hallway({ night: false });
      K.stepCard(1, 'CHECK COAT RACK', 540, 300, eob(seg(lt, 0.05, 0.3)));
      K.person({ x: 540, y: GROUND, h: 840, mood: 'worried', look: [0, -1], blink: blink(t) });
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); }

  // 6 · step two: parallel dimension
  { const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 1100], zoom: 0.1, note: 'step 2 card, umbrella floating away', draw(lt, d, t) {
      K.hallway({ night: false });
      K.stepCard(2, 'PARALLEL REALM', 540, 300, eob(seg(lt, 0.05, 0.3)));
      umbrella(540, 800 - Math.sin(t * 4) * 40, 1.3, true, '#E2574C');
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); }

  // 7 · step three: umbrella donor
  { const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 1100], note: 'step 3 card, multiple umbrellas', draw(lt, d, t) {
      K.hallway({ night: false });
      K.stepCard(3, 'UMBRELLA DONOR', 540, 300, eob(seg(lt, 0.05, 0.3)));
      umbrella(350, 1200, 0.9, false, '#4A90E2');
      umbrella(540, 1150, 1.0, false, '#E2574C');
      umbrella(730, 1220, 0.85, false, '#50C878');
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); }

  // 8 · which type are you: silent forgetter
  { const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 1100], zoom: 0.1, note: 'forgetter buying a new umbrella', draw(lt, d, t) {
      K.livingRoom({ night: false });
      K.person({ x: 540, y: GROUND, h: 840, mood: 'happy', look: [0.5, 0], blink: blink(t), arms: { L: [-6, 14], R: [80, 40] }, hold: (x, y) => umbrella(x + 20, y - 40, 0.9, true, '#F2B23E') });
      K.counterPill('SILENT FORGETTER', 540, 300, eob(seg(lt, 0.05, 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); }

  // 9 · undercover detective tracking down lost items
  { const st = cut(9);
    add({ id: 'S10', at: st, cam: [540, 1100], zoom: 0.12, note: 'detective with magnifying glass', draw(lt, d, t) {
      K.livingRoom({ night: false });
      K.person({ x: 540, y: GROUND, h: 840, mood: 'determined', look: [1, -0.5], blink: blink(t), arms: { L: [-6, 14], R: [90, 30] } });
      ctx.beginPath(); ctx.arc(700, 950, 70, 0, Math.PI * 2); ctx.lineWidth = 12; ctx.strokeStyle = P.ink; ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill(); ctx.stroke();
      line([[750, 1000], [840, 1090]], P.ink, 14);
      K.counterPill('DETECTIVE', 540, 300, eob(seg(lt, 0.05, 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); }

  // 10 · tell me your best umbrella story in comments
  { const st = cut(10);
    add({ id: 'S11', at: st, cam: [540, 1000], zoom: 0.1, note: 'happy ending, big check mark', draw(lt, d, t) {
      K.livingRoom({ night: false });
      K.person({ x: 540, y: GROUND, h: 840, mood: 'happy', look: [0, 0], blink: blink(t), arms: { L: [-30, 40], R: [130, 60] } });
      K.check(820, 700, eob(seg(lt, 0.2, 0.5)) * 1.3);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
