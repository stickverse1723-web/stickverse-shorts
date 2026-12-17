// WHEN YOUR PHONE DIES RIGHT BEFORE UPI PAYMENT #shorts : the shot list (Stick Story style).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const { P, GROUND } = K;

function chaiCup(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-35, -50, 70, 70, 12); ctx.fillStyle = '#F4EEDC'; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.stroke(); ctx.beginPath(); ctx.arc(42, -20, 18, -Math.PI/2, Math.PI/2); ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
function qrScanner(x, y, s, active) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-90, -130, 180, 260, 18); ctx.fillStyle = '#2B3440'; ctx.fill(); rr(-75, -110, 150, 210, 8); ctx.fillStyle = active ? '#C4EDDE' : '#12161F'; ctx.fill(); if (active) { ctx.fillStyle = P.ink; ctx.fillRect(-45, -80, 35, 35); ctx.fillRect(10, -80, 35, 35); ctx.fillRect(-45, -25, 35, 35); ctx.fillRect(25, 20, 25, 25); } ctx.restore(); }
function coin(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 32, '#FFD43B'); ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = P.ink; ctx.font = 'bold 32px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('₹', 0, 2); ctx.restore(); }
function streetStall() {
  ctx.fillStyle = '#C99F7A'; ctx.fillRect(-300, -300, W + 600, H + 600);
  // wall / backdrop
  ctx.fillStyle = '#E5DAC6'; ctx.fillRect(-300, -300, W + 600, K.FLOOR);
  ctx.fillStyle = '#7E5A41'; ctx.fillRect(-300, K.FLOOR, W + 600, H - K.FLOOR + 300);
  // stall counter
  ctx.fillStyle = '#8C6239'; ctx.fillRect(200, K.FLOOR - 240, 680, 240);
  ctx.fillStyle = '#F4EEDC'; ctx.fillRect(180, K.FLOOR - 270, 720, 34);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const blink = (t) => ((t % 3.1) < 0.12 ? 1 : 0);

  // 0 · ordered hot chai, finished sip, phone at QR scanner
  add({ id: 'S01', at: 0, cam: [540, 1100], note: 'chai stall, hero holding phone at QR scanner', draw(lt, d, t) {
    streetStall();
    chaiCup(400, 1120, 1.1);
    K.person({ glow: true, x: 520, y: GROUND, h: 840, mood: 'happy', look: [0.3, 0.3], blink: blink(t), arms: { L: [-6, 14], R: [60, 60] }, hold: (x, y) => K.phone(x + 12, y - 40, 0.55, true) });
    qrScanner(760, 1080, 1.1, true);
  } });
  cue(0.2, 'pop', { gain: 0.5 });

  // 1 · battery flashes zero percent and goes black
  { const st = cut(1), zero = Wd('zero', 1) - st, black = Wd('black...', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 1050], zoom: 0.1, note: 'close up phone flashing 0% then black', draw(lt, d, t) {
      streetStall();
      const isBlack = lt > black;
      K.person({ glow: true, x: 520, y: GROUND, h: 840, mood: isBlack ? 'scared' : 'worried', look: [0, -0.5], blink: isBlack ? 0 : blink(t), arms: { L: [-10, 30], R: [80, 80] }, hold: (x, y) => K.phone(x + 10, y - 20, 1.2, !isBlack) });
      if (lt > zero && !isBlack) K.counterPill('0% BATTERY', 540, 400, eob(seg(lt, zero, zero + 0.25)) * 1.3);
      if (isBlack) K.counterPill('DEAD SCREEN', 540, 400, eob(seg(lt, black, black + 0.25)) * 1.3);
    } });
    cue(st, 'whoosh'); cue(st + zero, 'pop'); cue(st + black, 'thud'); }

  // 2 · chaiwala stares straight into soul
  { const st = cut(2), chai = Wd('chaiwala', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 1100], note: 'chaiwala stares sternly at hero', draw(lt, d, t) {
      streetStall();
      K.person({ x: 340, y: GROUND, h: 840, dir: 1, mood: 'determined', look: [1, 0] });
      K.person({ glow: true, x: 740, y: GROUND, h: 840, dir: -1, mood: 'scared', look: [-1, 0], blink: blink(t), arms: { L: [-30, 40], R: [-30, 40] } });
      K.counterPill('awkward silence...', 540, 300, eob(seg(lt, 0.2, 0.45)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'tock'); }

  // 3 · absolute panic mode instantly activates
  { const st = cut(3), panic = Wd('panic', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 1050], zoom: 0.12, note: 'panic speed lines, sweat drops', draw(lt, d, t) {
      streetStall();
      K.person({ glow: true, x: 520, y: GROUND, h: 840, mood: 'scared', look: [0, -0.2], arms: { L: [-40, 80], R: [40, 80] } });
      if (lt > panic) {
        ctx.fillStyle = 'rgba(230,60,60,0.25)'; ctx.fillRect(0, 0, W, H);
        K.counterPill('PANIC MODE', 540, 260, eob(seg(lt, panic, panic + 0.25)) * 1.5);
      }
    } });
    cue(st, 'whoosh'); cue(st + panic, 'alarm', { gain: 0.7 }); }

  // 4 · frantically tapping dead screen like breaking a vault
  { const st = cut(4), tap = Wd('tapping', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 1100], note: 'frantically tapping phone screen', draw(lt, d, t) {
      streetStall();
      const tapAnim = Math.sin(lt * 25) * 20;
      K.person({ glow: true, x: 520, y: GROUND, h: 840, mood: 'worried', look: [0, -0.6], arms: { L: [-10, 20], R: [70 + tapAnim, 60] }, hold: (x, y) => K.phone(x + 12, y - 40, 0.6, false) });
      if (lt > tap) K.counterPill('TAP TAP TAP', 540, 320, eob(seg(lt, tap, tap + 0.25)) * 1.2);
    } });
    cue(st, 'whoosh'); for (let i = 0; i < 4; i++) cue(st + 0.2 + i * 0.4, 'pop', { gain: 0.4 }); }

  // 5 · desperately patting pockets for loose coins
  { const st = cut(5), pocket = Wd('pocket', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 1100], note: 'searching pockets, coins flying out', draw(lt, d, t) {
      streetStall();
      K.person({ glow: true, x: 520, y: GROUND, h: 840, mood: 'worried', look: [0.2, 0.4], blink: blink(t), arms: { L: [40, 30], R: [-40, 30] } });
      coin(360, 1150, 1); coin(680, 1220, 0.8);
      K.counterPill('LOOSE COINS', 540, 300, eob(seg(lt, 0.1, 0.35)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'plop'); cue(st + 0.6, 'plop'); }

  // 6 · all hope lost, ultimate emergency rescue move
  { const st = cut(6), rescue = Wd('rescue', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 1050], zoom: 0.1, note: 'lightbulb moment: borrowing phone', draw(lt, d, t) {
      streetStall();
      K.person({ glow: true, x: 520, y: GROUND, h: 840, mood: 'happy', look: [0, -1], blink: blink(t), arms: { L: [-6, 14], R: [120, 40] } });
      K.thought(780, 560, eob(seg(lt, rescue, rescue + 0.3)), () => K.phone(780, 545, 0.6, true), 640, 760);
    } });
    cue(st, 'whoosh'); cue(st + rescue, 'sparkle', { dur: 0.8 }); }

  // 7 · borrowing complete stranger's phone for UPI app
  { const st = cut(7), stranger = Wd("stranger's", 7) - st;
    add({ id: 'S08', at: st, cam: [540, 1100], note: 'borrowing phone from another stickman', draw(lt, d, t) {
      streetStall();
      K.person({ x: 360, y: GROUND, h: 840, dir: 1, mood: 'happy', look: [-1, 0], arms: { L: [-6, 14], R: [70, 50] }, hold: (x, y) => K.phone(x + 10, y - 10, 0.5, true) });
      K.person({ glow: true, x: 700, y: GROUND, h: 840, dir: -1, mood: 'happy', look: [1, 0], blink: blink(t), arms: { L: [-6, 14], R: [70, 50] } });
      K.counterPill('UPI APP', 540, 280, eob(seg(lt, 0.1, 0.35)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop'); }

  // 8 · except their phone battery is sitting at four percent too
  { const st = cut(8), four = Wd('four', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 1050], zoom: 0.14, note: 'stranger phone also shows 4%', draw(lt, d, t) {
      streetStall();
      K.person({ glow: true, x: 520, y: GROUND, h: 840, mood: 'scared', look: [0, -0.5], arms: { L: [-6, 14], R: [70, 60] }, hold: (x, y) => K.phone(x + 10, y - 20, 1.2, true) });
      K.counterPill('4% BATTERY!', 540, 320, eob(seg(lt, four, four + 0.25)) * 1.4);
    } });
    cue(st, 'whoosh'); cue(st + four, 'alarm', { gain: 0.6 }); }

  // 9 · survived that terrifying morning heart attack
  { const st = cut(9);
    add({ id: 'S10', at: st, cam: [540, 1100], note: 'relieved hero wiping sweat at chai stall', draw(lt, d, t) {
      streetStall();
      chaiCup(540, 1120, 1.1);
      K.person({ glow: true, x: 520, y: GROUND, h: 840, mood: 'happy', look: [0, 0], blink: blink(t), arms: { L: [-20, 30], R: [40, 50] } });
      K.check(800, 680, eob(seg(lt, 0.2, 0.45)) * 1.2);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'sparkle', { dur: 0.7 }); }

  // 10 · which app do you panic about losing most?
  { const st = cut(10), comm = Wd('comments', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 1050], zoom: 0.1, note: 'comment question card', draw(lt, d, t) {
      streetStall();
      K.person({ glow: true, x: 520, y: GROUND, h: 840, mood: 'happy', look: [0, -0.5], blink: blink(t), arms: { L: [100, 40], R: [100, 40] } });
      K.counterPill('WHICH APP?', 540, 340, eob(seg(lt, 0.1, 0.35)) * 1.3);
      K.counterPill('COMMENT BELOW!', 540, 520, eob(seg(lt, comm, comm + 0.25)) * 1.2);
    } });
    cue(st, 'whoosh'); cue(st + comm, 'pop'); }

  // 11 · subscribe for more funny everyday stories
  { const st = cut(11), sub = Wd('subscribe', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 1000], zoom: 0.1, note: 'subscribe sticker & happy hero', draw(lt, d, t) {
      streetStall();
      K.person({ glow: true, x: 520, y: GROUND, h: 840, mood: 'happy', look: [0, 0], blink: blink(t), arms: { L: [-20, 30], R: [130, 60] } });
      K.counterPill('SUBSCRIBE!', 540, 340, eob(seg(lt, sub, sub + 0.25)) * 1.4);
    } });
    cue(st, 'whoosh'); cue(st + sub, 'sparkle', { dur: 0.8 }); }

  return { shots: S, cues: CUES };
}
