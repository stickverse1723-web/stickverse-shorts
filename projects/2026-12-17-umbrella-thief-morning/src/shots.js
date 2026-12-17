// WHEN SOMEONE BORROWS YOUR UMBRELLA FOREVER : the shot list (Stick Story).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const { P, GROUND } = K;

function umbrella(x, y, s, open) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 20], [0, -120]], '#2B303C', 10);
  if (open) {
    ctx.beginPath(); ctx.moveTo(-110, -120); ctx.quadraticCurveTo(0, -180, 110, -120); ctx.lineTo(0, -120); ctx.closePath();
    ctx.fillStyle = '#2B4C7E'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = P.ink; ctx.stroke();
  } else {
    rr(-12, -130, 24, 110, 8); ctx.fillStyle = '#2B4C7E'; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.stroke();
  }
  ctx.restore();
}

function rain(t) {
  ctx.strokeStyle = 'rgba(150, 180, 210, 0.45)'; ctx.lineWidth = 4;
  for (let i = 0; i < 40; i++) {
    const rx = (i * 137 + Math.sin(i) * 50) % W;
    const ry = ((t * 900 + i * 73) % (H + 200)) - 100;
    line([[rx, ry], [rx - 12, ry + 40]], 'rgba(150,180,210,0.5)', 4);
  }
}

function desk(x, y) {
  ctx.fillStyle = '#7A5230'; ctx.fillRect(x - 220, y, 440, 32);
  ctx.fillStyle = '#5C3E24'; ctx.fillRect(x - 180, y + 32, 24, 220); ctx.fillRect(x + 156, y + 32, 24, 220);
  // laptop
  ctx.fillStyle = '#D0D6E0'; rr(x - 70, y - 40, 140, 44, 6); ctx.fill();
  ctx.fillStyle = '#8CA0B8'; rr(x - 60, y - 32, 120, 30, 4); ctx.fill();
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const blink = (t) => ((t % 3.1) < 0.12 ? 1 : 0);

  // 1 · Have you ever lent your favorite umbrella to a friend, and never saw it again?
  add({ id: 'S01', at: 0, cam: [540, 1100], note: 'rainy window, holding open umbrella', draw(lt, d, t) {
    K.livingRoom({ night: false }); rain(t);
    K.person({ x: 520, y: GROUND, h: 840, mood: 'worried', look: [0.2, 0], blink: blink(t), arms: { L: [-6, 14], R: [120, 20] }, hold: (x, y) => umbrella(x + 30, y - 60, 1.1, true) });
  } });
  cue(0.2, 'pop', { gain: 0.4 });

  // 2 · Well, it starts innocently on a rainy Monday morning.
  { const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 1050], note: 'Monday morning card, rain', draw(lt, d, t) {
      K.livingRoom({ night: false }); rain(t);
      K.counterPill('MONDAY MORNING', 540, 300, eob(seg(lt, 0.05, 0.3)));
      K.person({ x: 380, y: GROUND, h: 840, mood: 'calm', look: [1, 0], blink: blink(t) });
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); }

  // 3 · They look at the sky, look at you, and ask with puppy eyes.
  { const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 1100], note: 'two stick figures: friend asking', draw(lt, d, t) {
      K.livingRoom({ night: false }); rain(t);
      K.person({ x: 360, y: GROUND, h: 840, mood: 'calm', look: [0.8, -0.2], blink: blink(t), arms: { L: [-6, 14], R: [80, 40] } });
      K.person({ x: 720, y: GROUND, h: 840, dir: -1, mood: 'worried', look: [-1, 0], blink: blink(t), arms: { L: [-6, 14], R: [-20, 40] } });
      K.thought(720, 520, 0.9 * eob(seg(lt, 0.3, 0.6)), () => umbrella(720, 505, 0.6, false), 580, 720);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop'); }

  // 4 · You say yes, because you're a kind soul.
  { const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 1100], note: 'handing over the umbrella', draw(lt, d, t) {
      K.livingRoom({ night: false });
      K.person({ x: 420, y: GROUND, h: 840, mood: 'happy', look: [1, 0], blink: blink(t), arms: { L: [-6, 14], R: [100, 30] }, hold: (x, y) => umbrella(x + 20, y - 50, 0.9, false) });
      K.person({ x: 700, y: GROUND, h: 840, dir: -1, mood: 'happy', look: [-1, 0], blink: blink(t), arms: { L: [-6, 14], R: [60, 20] } });
      K.check(560, 700, eob(seg(lt, 0.3, 0.6)));
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'sparkle', { dur: 0.6 }); }

  // 5 · Big mistake.
  { const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 1000], zoom: 0.15, note: 'big red cross and dramatic zoom', draw(lt, d, t) {
      ctx.fillStyle = '#E2574C'; ctx.fillRect(-300, -300, W + 600, H + 600);
      K.cross(540, 960, eob(seg(lt, 0.05, 0.3)) * 1.8);
      K.counterPill('BIG MISTAKE', 540, 400, eob(seg(lt, 0.1, 0.35)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slam', { gain: 0.8 }); }

  // 6 · Weeks pass. The sun is shining bright, but your umbrella is gone.
  { const st = cut(5), sun = Wd('sun', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 1100], note: 'sunny day, empty hallway hook', draw(lt, d, t) {
      K.livingRoom({ night: false, lampOn: false });
      const bright = lt > sun;
      K.person({ x: 520, y: GROUND, h: 840, mood: bright ? 'worried' : 'calm', look: [0.5, -0.4], blink: blink(t), arms: { L: [-6, 14], R: [30, 80] } });
      K.counterPill('WEEKS LATER', 540, 300, eob(seg(lt, 0.05, 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + sun, 'tock'); }

  // 7 · Then you spot it standing right by their desk.
  { const st = cut(6), spot = Wd('spot', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 1100], note: 'office desk with your umbrella next to it', draw(lt, d, t) {
      ctx.fillStyle = P.wall; ctx.fillRect(-300, -300, W + 600, H + 600);
      desk(540, 1100);
      umbrella(740, 1060, 1.0, false);
      const saw = lt > spot;
      K.person({ x: 300, y: GROUND, h: 840, mood: saw ? 'scared' : 'calm', look: [1, -0.2], blink: blink(t), arms: { L: [-6, 14], R: [80, 20] } });
      if (saw) K.counterPill('FOUND IT!', 540, 320, eob(seg(lt, spot, spot + 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + spot, 'pop'); }

  // 8 · Do you steal it back, or just stare in silent rage?
  { const st = cut(7), steal = Wd('steal', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 1100], note: 'dilemma choice', draw(lt, d, t) {
      ctx.fillStyle = P.wall; ctx.fillRect(-300, -300, W + 600, H + 600);
      desk(540, 1100); umbrella(740, 1060, 1.0, false);
      K.person({ x: 340, y: GROUND, h: 840, mood: 'determined', look: [1, 0], blink: blink(t), arms: { L: [-6, 14], R: [120, 20] } });
      K.counterPill('STEAL BACK', 340, 520, eob(seg(lt, steal, steal + 0.25)));
      K.counterPill('SILENT RAGE', 740, 520, eob(seg(lt, steal + 0.3, steal + 0.55)));
    } });
    cue(st, 'whoosh'); cue(st + steal, 'boing'); cue(st + steal + 0.3, 'pop'); }

  // 9 · Tell me in the comments, which one are you?
  { const st = cut(8), you = Wd('you', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 1050], zoom: 0.1, note: 'comment question finale', draw(lt, d, t) {
      ctx.fillStyle = P.wall; ctx.fillRect(-300, -300, W + 600, H + 600);
      K.person({ x: 520, y: GROUND, h: 840, mood: 'happy', look: [0, 0], blink: blink(t), arms: { L: [-20, 40], R: [140, 50] } });
      K.counterPill('COMMENT BELOW', 540, 300, eob(seg(lt, you, you + 0.25)) * 1.3);
    } });
    cue(st, 'whoosh'); cue(st + you, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
