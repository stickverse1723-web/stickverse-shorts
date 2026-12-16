import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const { P, GROUND } = K;

// Custom set pieces
function rain(t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(174, 194, 224, 0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 50; i++) {
    const x = (rnd(i) * (W + 200) + t * 400) % (W + 400) - 200;
    const y = (rnd(i + 13) * (H + 200) + t * 1800) % (H + 400) - 200;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 30, y + 90);
    ctx.stroke();
  }
  ctx.restore();
}

function tree(x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#6B4A34'; // Trunk
  ctx.fillRect(-30, -300, 60, 300);
  ctx.fillStyle = '#4A7C44'; // Leaves
  for (const [dx, dy, r] of [[0,-350, 150], [-100, -300, 120], [100, -300, 120]]) {
    circle(dx, dy, r); ctx.fill();
  }
  ctx.restore();
}

function umbrella(x, y, s, open, broken, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);
  line([[0, 0], [0, 100]], P.ink, 10); // stick
  circle(0, 100, 15, P.ink); // handle
  if (open) {
    ctx.beginPath();
    if (broken) {
      ctx.moveTo(-90, 0); ctx.lineTo(-40, -40); ctx.lineTo(10, -70); ctx.lineTo(50, -20); ctx.lineTo(80, 10);
    } else {
      ctx.moveTo(-110, 0);
      ctx.bezierCurveTo(-110, -120, 110, -120, 110, 0);
    }
    ctx.fillStyle = broken ? '#4A4A4A' : '#3B5998';
    ctx.fill();
    ctx.strokeStyle = P.ink; ctx.lineWidth = 8; ctx.stroke();
  }
  ctx.restore();
}

function drip(x, y, s, t) {
  const f = (t % 1);
  ell(x, y + f * 200, 8 * s, 12 * s, 'rgba(120, 160, 220, ' + (1 - f) + ')');
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const blink = (t) => ((t % 3.1) < 0.12 ? 1 : 0);

  // 0 · Have you ever helped someone when you have nothing yourself?
  add({ id: 'S00', at: 0, cam: [540, 1000], note: 'hero at home, thinking', draw(lt, d, t) {
    K.livingRoom({});
    K.person({ x: 540, y: GROUND, h: 840, mood: 'calm', look: [0, -0.5], blink: blink(t), arms: { L: [-10, 40], R: [-10, 40] } });
    K.thought(780, 500, eob(seg(lt, 0.5, 0.8)), () => circle(0, 0, 40, '#F2B23E'), 640, 700);
  } });
  cue(0.2, 'pop');

  // 1 · It's pouring rain and you're late for a big interview.
  { const st = cut(1);
    add({ id: 'S01', at: st, cam: [540, 1100], note: 'hero running in rain', draw(lt, d, t) {
      ctx.fillStyle = '#A0A0A0'; ctx.fillRect(-200, -200, W+400, H+400); // Gray sky
      rain(t);
      K.person({ x: 400 + lt * 100, y: GROUND, h: 840, mood: 'worried', walk: t * 15, look: [1, 0], arms: { L: [100, 20], R: [-20, 40] }, hold: (x, y) => umbrella(x, y, 1, true, true, -0.2) });
      K.counterPill('LATE!', 800, 300, eob(seg(lt, 0.2, 0.5)));
    } });
    cue(st, 'whoosh'); }

  // 2 · You see a stranger shivering under a tree, soaked.
  { const st = cut(2);
    add({ id: 'S02', at: st, cam: [540, 1100], note: 'hero stops, sees stranger under tree', draw(lt, d, t) {
      ctx.fillStyle = '#808080'; ctx.fillRect(-200, -200, W+400, H+400);
      tree(800, GROUND, 1.2);
      rain(t);
      K.person({ x: 250, y: GROUND, h: 840, mood: 'calm', look: [1, 0], hold: (x, y) => umbrella(x, y, 1, true, true, -0.1) });
      K.person({ x: 750, y: GROUND, h: 800, mood: 'scared', look: [-1, 0], blink: 1, glow: true });
      for(let i=0; i<3; i++) drip(750 + rnd(i)*40-20, 1200 + rnd(i+5)*100, 1, t + i*0.3);
    } });
    cue(st, 'whoosh'); }

  // 3 · You have two umbrellas, but one is broken.
  { const st = cut(3);
    add({ id: 'S03', at: st, cam: [540, 1100], note: 'hero showing two umbrellas', draw(lt, d, t) {
      ctx.fillStyle = '#909090'; ctx.fillRect(-200, -200, W+400, H+400);
      K.person({ x: 540, y: GROUND, h: 840, mood: 'determined', look: [0, 0], arms: { L: [80, 20], R: [80, 20] }, 
        hold: (x, y) => { 
          umbrella(x - 100, y, 0.8, true, false, -0.2); // good
          umbrella(x + 100, y, 0.8, true, true, 0.2); // broken
        } 
      });
      K.counterPill('GOOD', 350, 800, eob(seg(lt, 0.2, 0.5)));
      K.counterPill('BROKEN', 730, 800, eob(seg(lt, 0.4, 0.7)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop'); cue(st + 0.4, 'pop'); }

  // 4 · Step one: Give them the good one and keep the broken one.
  { const st = cut(4), give = Wd('Give', 4) - st;
    add({ id: 'S04', at: st, cam: [540, 1100], note: 'hero gives the good umbrella', draw(lt, d, t) {
      ctx.fillStyle = '#808080'; ctx.fillRect(-200, -200, W+400, H+400);
      tree(900, GROUND, 1.2);
      rain(t);
      const move = eio(seg(lt, give, give + 0.6));
      K.person({ x: 300, y: GROUND, h: 840, mood: 'happy', look: [1, 0], arms: { L: [-20, 40], R: [lerp(40, 90, move), 20] }, 
        hold: (x, y) => {
          umbrella(x, y, 1, true, true, -0.1); // hero keeps broken
          if (move < 1) umbrella(x + move * 400, y - move * 100, 1, true, false, 0); // giving good
        }
      });
      K.person({ x: 800, y: GROUND, h: 800, mood: move > 0.5 ? 'happy' : 'scared', look: [-1, 0],
        hold: (x, y) => {
          if (move >= 1) umbrella(x, y, 1, true, false, 0);
        }
      });
      K.stepCard(1, 'GIVE THE BEST', 540, 300, eob(seg(lt, 0.1, 0.4)));
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop'); cue(st + give + 0.1, 'plop'); }

  // 5 · You arrive at the office dripping wet and looking like a mess.
  { const st = cut(5);
    add({ id: 'S05', at: st, cam: [540, 1100], note: 'hero in office, soaked', draw(lt, d, t) {
      K.hallway({ night: false });
      K.person({ x: 540, y: GROUND, h: 840, mood: 'worried', look: [0, 0.2], arms: { L: [10, 40], R: [10, 40] },
        hold: (x, y) => umbrella(x, y, 0.8, true, true, 0.1)
      });
      for(let i=0; i<6; i++) drip(540 + rnd(i)*100-50, 1300 + rnd(i+5)*100, 1.2, t + i*0.2);
      K.counterPill('SOAKED', 540, 300, eob(seg(lt, 0.2, 0.5)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop'); }

  // 6 · Step two: Don't complain. Just smile and wait.
  { const st = cut(6);
    add({ id: 'S06', at: st, cam: [540, 1000], zoom: 0.15, note: 'close up: hero smiling', draw(lt, d, t) {
      ctx.fillStyle = P.wall; ctx.fillRect(-200, -200, W+400, H+400);
      K.bigHead(540, 1000, 300, { mood: 'happy', look: [0, 0] });
      K.stepCard(2, 'JUST SMILE', 540, 300, eob(seg(lt, 0.1, 0.4)));
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop'); }

  // 7 · Then the CEO walks in. It’s the person from the tree.
  { const st = cut(7), ceo = Wd('CEO', 7) - st;
    add({ id: 'S07', at: st, cam: [540, 1100], note: 'CEO enters the hallway', draw(lt, d, t) {
      K.hallway({ night: false, openA: lt > ceo });
      K.person({ x: 300, y: GROUND, h: 840, mood: 'worried', look: [1, 0], arms: { L: [10, 40], R: [10, 40] } });
      const move = seg(lt, ceo, ceo + 0.8);
      if (lt > ceo) {
        K.person({ x: 1000 - move * 300, y: GROUND, h: 840, mood: 'happy', look: [-1, 0], cap: '#3B5998', walk: t * 10 });
      }
      K.counterPill('CEO', 800, 400, eob(seg(lt, ceo + 0.2, ceo + 0.5)));
    } });
    cue(st, 'whoosh'); cue(st + ceo, 'thud'); }

  // 8 · They look at your broken umbrella and smile.
  { const st = cut(8);
    add({ id: 'S08', at: st, cam: [540, 1100], zoom: 0.05, note: 'CEO looks at the broken umbrella', draw(lt, d, t) {
      ctx.fillStyle = P.wall; ctx.fillRect(-200, -200, W+400, H+400);
      umbrella(540, 1100, 1.5, true, true, 0);
      K.person({ x: 200, y: GROUND, h: 840, mood: 'happy', dir: 1, look: [1, 0], cap: '#3B5998' });
      K.thought(800, 600, eob(seg(lt, 0.5, 0.8)), () => umbrella(0, 0, 0.5, true, false, 0), 700, 800);
    } });
    cue(st, 'whoosh'); cue(st + 0.5, 'pop'); }

  // 9 · Step three: Realize that kindness always comes back to you.
  { const st = cut(9);
    add({ id: 'S09', at: st, cam: [540, 1000], note: 'Step 3 card', draw(lt, d, t) {
      ctx.fillStyle = '#FDF5E6'; ctx.fillRect(-200, -200, W+400, H+400);
      K.stepCard(3, 'KINDNESS RETURNS', 540, 540, eob(seg(lt, 0.1, 0.5)) * 1.5);
      K.check(540, 850, eob(seg(lt, 0.6, 0.9)));
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop'); cue(st + 0.6, 'sparkle'); }

  // 10 · You got the job because character matters more than a resume.
  { const st = cut(10);
    add({ id: 'S10', at: st, cam: [540, 1100], note: 'Hero and CEO shaking hands (symbolically)', draw(lt, d, t) {
      K.hallway({ night: false });
      K.person({ x: 400, y: GROUND, h: 840, mood: 'happy', look: [1, 0], arms: { L: [-10, 40], R: [80, 20] } });
      K.person({ x: 680, y: GROUND, h: 840, mood: 'happy', look: [-1, 0], dir: -1, cap: '#3B5998', arms: { L: [80, 20], R: [-10, 40] } });
      K.counterPill('HIRED!', 540, 300, eob(seg(lt, 0.3, 0.6)) * 1.5);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'sparkle'); }

  // 11 · Would you give your umbrella to a stranger? Tell me below!
  { const st = cut(11);
    add({ id: 'S11', at: st, cam: [540, 1000], note: 'Outro: hero happy with umbrella', draw(lt, d, t) {
      K.livingRoom({});
      K.person({ x: 540, y: GROUND, h: 840, mood: 'happy', look: [0, 0], blink: blink(t), hold: (x, y) => umbrella(x, y, 1, true, false, 0) });
      K.thought(800, 400, eob(seg(lt, 0.2, 0.5)), () => { ctx.font = 'bold 80px sans-serif'; ctx.textAlign='center'; ctx.fillText('?', 0, 20); }, 640, 600);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop'); }

  return { shots: S, cues: CUES };
}
