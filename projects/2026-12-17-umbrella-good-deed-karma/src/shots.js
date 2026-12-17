// WHEN A STRANGER SHARES HIS LAST SAMOSA : the shot list (Stick Story).
// One picture per clause. A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }. cut(i) = just before line i,
// Wd('word', i) = when the word is said. Sound: cue(t, type, { gain, dur }).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const { P, GROUND } = K;

function samosa(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(36, 24); ctx.lineTo(-36, 24); ctx.closePath(); ctx.fillStyle = '#D97706'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = P.ink; ctx.stroke(); ctx.restore(); }
function coin(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 18, '#FBBF24'); ctx.lineWidth = 4; ctx.strokeStyle = P.ink; ctx.stroke(); ctx.restore(); }
function taxi(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-140, -60, 280, 110, 16); ctx.fillStyle = '#F59E0B'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = P.ink; ctx.stroke(); rr(-90, -110, 180, 55, 12); ctx.fillStyle = '#E2E8F0'; ctx.fill(); ctx.stroke(); circle(-80, 54, 30, '#1E293B'); circle(80, 54, 30, '#1E293B'); ctx.restore(); }
function rain(t) { ctx.strokeStyle = 'rgba(147,197,253,0.6)'; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { const rx = (i * 147 + t * 450) % W; const ry = (i * 91 + t * 800) % H; line([[rx, ry], [rx - 15, ry + 40]], 'rgba(147,197,253,0.5)', 3); } }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const blink = (t) => ((t % 3.1) < 0.12 ? 1 : 0);

  // 0 · heavy rain, street tea stall, soaked
  add({ id: 'S01', at: 0, cam: [540, 1100], note: 'street stall in heavy rain, hero soaked', draw(lt, d, t) {
    ctx.fillStyle = '#1E293B'; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.beginPath(); ctx.moveTo(-100, 450); ctx.lineTo(W + 100, 450); ctx.lineTo(W + 100, 550); ctx.lineTo(-100, 550); ctx.closePath(); ctx.fillStyle = '#EF4444'; ctx.fill();
    K.person({ glow: true, x: 520, y: GROUND, h: 840, mood: 'sad', look: [0.2, 0.4], blink: blink(t), arms: { L: [-20, 20], R: [20, 20] } });
    rain(t);
  } });
  cue(0.2, 'whoosh', { gain: 0.4 });

  // 1 · only enough loose change for one single hot samosa
  { const st = cut(1), ch = Wd('change', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 1100], note: 'hero looking at one coin and one samosa', draw(lt, d, t) {
      ctx.fillStyle = '#1E293B'; ctx.fillRect(-300, -300, W + 600, H + 600);
      K.person({ glow: true, x: 420, y: GROUND, h: 840, mood: 'calm', look: [1, 0.5], blink: blink(t), arms: { L: [-6, 14], R: [50, 40] }, hold: (x, y) => coin(x + 20, y - 10, 1) });
      samosa(720, 1150, 1.3); rain(t);
    } });
    cue(st, 'whoosh'); cue(st + ch, 'plop'); }

  // 2 · another guy walked up, shivering, with zero money
  { const st = cut(2), wk = Wd('walked', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 1100], note: 'shivering stranger walks up', draw(lt, d, t) {
      ctx.fillStyle = '#1E293B'; ctx.fillRect(-300, -300, W + 600, H + 600);
      const walk = eio(seg(lt, wk, wk + 0.6));
      K.person({ glow: true, x: 380, y: GROUND, h: 840, mood: 'calm', look: [1, 0], blink: blink(t) });
      K.person({ glow: true, x: lerp(900, 720, walk), y: GROUND, h: 840, dir: -1, mood: 'scared', look: [-1, 0], blink: blink(t), arms: { L: [-30, 40], R: [-30, 40] } });
      rain(t);
    } });
    cue(st, 'whoosh'); cue(st + wk, 'thud'); }

  // 3 · most people would just turn away and eat alone
  { const st = cut(3), tw = Wd('turn', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 1100], note: 'hero turns back to eat alone', draw(lt, d, t) {
      ctx.fillStyle = '#1E293B'; ctx.fillRect(-300, -300, W + 600, H + 600);
      const turned = lt > tw;
      K.person({ glow: true, x: 420, y: GROUND, h: 840, dir: turned ? -1 : 1, mood: 'calm', look: [turned ? -1 : 1, 0], blink: blink(t) });
      K.person({ glow: true, x: 720, y: GROUND, h: 840, dir: -1, mood: 'sad', look: [-1, 0] });
      rain(t);
    } });
    cue(st, 'whoosh'); cue(st + tw, 'tock'); }

  // 4 · instead, he broke that steaming hot samosa right down the middle
  { const st = cut(4), br = Wd('broke', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 1050], zoom: 0.1, note: 'hero breaks samosa in half', draw(lt, d, t) {
      ctx.fillStyle = '#1E293B'; ctx.fillRect(-300, -300, W + 600, H + 600);
      const p = eob(seg(lt, br, br + 0.4));
      K.person({ glow: true, x: 520, y: GROUND, h: 840, mood: 'determined', look: [0, 0.8], arms: { L: [40, 20], R: [40, 20] } });
      samosa(520 - p * 60, 1050, 1.2); samosa(520 + p * 60, 1050, 1.2);
      rain(t);
    } });
    cue(st, 'whoosh'); cue(st + br, 'pop', { gain: 0.7 }); }

  // 5 · handed half to the stranger with a warm, genuine smile
  { const st = cut(5), hd = Wd('half', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 1100], note: 'hero hands half to stranger, smiling', draw(lt, d, t) {
      ctx.fillStyle = '#1E293B'; ctx.fillRect(-300, -300, W + 600, H + 600);
      K.person({ glow: true, x: 400, y: GROUND, h: 840, mood: 'happy', look: [1, 0], arms: { L: [-6, 14], R: [80, 20] } });
      K.person({ glow: true, x: 680, y: GROUND, h: 840, dir: -1, mood: 'happy', look: [-1, 0], arms: { L: [-40, 20], R: [-6, 14] } });
      samosa(540, 1100, 1.1); rain(t);
    } });
    cue(st, 'whoosh'); cue(st + hd, 'pop'); }

  // 6 · stranger looked shocked, took a big bite, eyes lit up
  { const st = cut(6), bt = Wd('bite', 6) - st;
    add({ id: 'S07', at: st, cam: [640, 1100], zoom: 0.12, note: 'strangers eyes lit up with joy', draw(lt, d, t) {
      ctx.fillStyle = '#1E293B'; ctx.fillRect(-300, -300, W + 600, H + 600);
      const lit = lt > bt;
      K.person({ glow: true, x: 640, y: GROUND, h: 840, dir: -1, mood: lit ? 'happy' : 'scared', look: [-1, -0.3], arms: { L: [-20, 30], R: [-20, 30] } });
      if (lit) K.check(640, 720, 1.2);
      rain(t);
    } });
    cue(st, 'whoosh'); cue(st + bt, 'pop', { dur: 0.8 }); }

  // 7 · ten minutes later, rain stopped, taxi pulled up
  { const st = cut(7), tx = Wd('taxi', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 1100], note: 'rain stopped, taxi pulls up', draw(lt, d, t) {
      ctx.fillStyle = '#1E293B'; ctx.fillRect(-300, -300, W + 600, H + 600);
      const app = eio(seg(lt, tx, tx + 0.6));
      taxi(lerp(1200, 540, app), 1250, 1);
      K.person({ glow: true, x: 300, y: GROUND, h: 840, mood: 'happy', look: [1, 0] });
      K.person({ glow: true, x: 780, y: GROUND, h: 840, dir: -1, mood: 'happy', look: [-1, 0] });
    } });
    cue(st, 'whoosh'); cue(st + tx, 'whoosh', { gain: 0.8 }); }

  // 8 · driver rolled down window and shouted
  { const st = cut(8), dr = Wd('driver', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 1100], note: 'taxi driver shouting friendly greeting', draw(lt, d, t) {
      ctx.fillStyle = '#1E293B'; ctx.fillRect(-300, -300, W + 600, H + 600);
      taxi(540, 1250, 1);
      K.person({ glow: true, x: 340, y: GROUND, h: 840, mood: 'happy', look: [1, -0.5] });
      K.thought(540, 720, eob(seg(lt, dr, dr + 0.3)), () => { ctx.font = 'bold 36px sans-serif'; ctx.fillStyle = P.ink; ctx.fillText('FREE RIDE!', -100, 10); }, 600, 700);
    } });
    cue(st, 'whoosh'); cue(st + dr, 'pop'); }

  // 9 · you helped my younger brother yesterday, get in, free!
  { const st = cut(9), fr = Wd('free', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 1050], zoom: 0.1, note: 'hero getting into taxi smiling', draw(lt, d, t) {
      ctx.fillStyle = '#1E293B'; ctx.fillRect(-300, -300, W + 600, H + 600);
      taxi(540, 1250, 1);
      K.person({ glow: true, x: 480, y: GROUND, h: 840, mood: 'happy', look: [-1, -0.5], arms: { L: [120, 20], R: [120, 20] } });
      K.check(540, 680, lt > fr ? eob(seg(lt, fr, fr + 0.3)) * 1.3 : 0);
    } });
    cue(st, 'whoosh'); cue(st + fr, 'pop', { dur: 0.8 }); }

  // 10 · one small act of unexpected kindness always finds its way
  { const st = cut(10), ky = Wd('kindness', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 1000], zoom: 0.08, note: 'glowing heart / kindness card', draw(lt, d, t) {
      ctx.fillStyle = P.wall; ctx.fillRect(-300, -300, W + 600, H + 600);
      K.counterPill('KINDNESS RETURNS', 540, 520, eob(seg(lt, ky, ky + 0.3)) * 1.4);
      K.person({ x: 540, y: 1500, h: 740, mood: 'happy', look: [0, -0.8] });
    } });
    cue(st, 'whoosh'); cue(st + ky, 'pop', { dur: 1 }); }

  // 11 · would you have shared your last meal? tell me below
  { const st = cut(11), sh = Wd('shared', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 1000], zoom: 0.1, note: 'direct question to viewer', draw(lt, d, t) {
      ctx.fillStyle = P.wall; ctx.fillRect(-300, -300, W + 600, H + 600);
      K.counterPill('WOULD YOU SHARE?', 540, 480, eob(seg(lt, sh, sh + 0.3)) * 1.3);
      K.person({ x: 540, y: 1500, h: 740, mood: 'happy', look: [0, 0] });
    } });
    cue(st, 'whoosh'); cue(st + sh, 'pop'); }

  // 12 · let me know in the comments
  { const st = cut(12), cm = Wd('comments', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 1000], zoom: 0.1, note: 'comments prompt', draw(lt, d, t) {
      ctx.fillStyle = P.wall; ctx.fillRect(-300, -300, W + 600, H + 600);
      K.counterPill('TELL ME BELOW!', 540, 520, eob(seg(lt, cm, cm + 0.3)) * 1.4);
      K.person({ x: 540, y: 1500, h: 740, mood: 'happy', look: [0, -0.5] });
    } });
    cue(st, 'whoosh'); cue(st + cm, 'pop'); }

  return { shots: S, cues: CUES };
}
