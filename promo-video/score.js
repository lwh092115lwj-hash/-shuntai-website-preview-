// Soundtrack for「在泰国建厂，你最怕什么？」— synthesized from the same timeline as the picture.
// node score.js  →  out/music.wav   (48 kHz float stereo, mastered to about -15 LUFS)
const path = require('path');
const TL = require('./film/timeline.js');
const { SR, Bus, rng, SVF, reverb, pingpong } = require('./audio-engine/dsp');
const I = require('./audio-engine/instruments');
const MIX = require('./audio-engine/mix');
const { m } = require('./audio-engine/music');

const N = Math.ceil(TL.DURATION * SR);
const bus = () => new Bus(N);
const B = { drone: bus(), pad: bus(), keys: bus(), arp: bus(), bass: bus(), drums: bus(), fx: bus(), click: bus(), lead: bus() };
const SEND = { room: bus(), hall: bus() };
const R = rng(2024);
const BEAT = 60 / TL.BPM, E8 = BEAT / 2, BAR = TL.BAR;

// ---------------------------------------------------------------- helpers
const mono = (b, buf, t, g = 1, pan = 0, room = 0, hall = 0) => { if (t < 0 || t >= TL.DURATION) return; b.addMono(buf, t, g, pan); if (room) SEND.room.addMono(buf, t, g * room, pan); if (hall) SEND.hall.addMono(buf, t, g * hall, pan); };
const stereo = (b, s, t, g = 1, hall = 0) => { if (t < 0 || t >= TL.DURATION) return; b.addStereo(s.L, s.R, t, g); if (hall) SEND.hall.addStereo(s.L, s.R, t, g * hall); };
const buf = (sec) => new Float32Array(Math.max(1, Math.ceil(sec * SR)));

// small custom sounds
function keyClick(seed) {
  const r = rng(seed), out = buf(0.05), f = new SVF();
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const n = (r() * 2 - 1) * Math.exp(-t / 0.004);
    const body = Math.sin(2 * Math.PI * (170 + r() * 30) * t) * Math.exp(-t / 0.012) * 0.5;
    out[i] = f.bp(n, 2600 + seed % 7 * 180, 1.4) * 1.6 + body;
  }
  return out;
}
function shutter(seed = 1) {
  const r = rng(seed), out = buf(0.16);
  const f = new SVF();
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    let x = 0;
    for (const t0 of [0, 0.052]) { const u = t - t0; if (u >= 0) x += (r() * 2 - 1) * Math.exp(-u / 0.006) * (t0 ? 0.7 : 1) + Math.sin(2 * Math.PI * 1400 * u) * Math.exp(-u / 0.004) * 0.4; }
    x += (r() * 2 - 1) * 0.12 * Math.exp(-Math.pow((t - 0.03) / 0.02, 2));
    out[i] = f.hp(x, 900, 0.7);
  }
  return out;
}
function whoosh(len, f0 = 300, f1 = 4200, seed = 3) { return I.noiseSweep(len, f0, f1, { q: 0.9, shape: (x) => Math.sin(Math.PI * Math.pow(x, 0.8)), seed, pink: true }); }
function stampHit(seed = 5) {
  const t1 = I.thud(78, 0.16, seed), slap = buf(0.2), r = rng(seed), f = new SVF();
  for (let i = 0; i < slap.length; i++) { const t = i / SR; slap[i] = f.lp((r() * 2 - 1) * Math.exp(-t / 0.018), 2400, 0.8) * 0.9; }
  const out = buf(0.4); for (let i = 0; i < t1.length && i < out.length; i++) out[i] += t1[i] * 1.2; for (let i = 0; i < slap.length; i++) out[i] += slap[i];
  return out;
}
function pen(len, seed) { return I.scribble(len, seed); }

// ---------------------------------------------------------------- harmony
const CH = {
  Dm: { n: ['D3', 'F3', 'A3', 'D4'], b: 'D2' }, Dm9: { n: ['D3', 'F3', 'A3', 'E4'], b: 'D2' },
  Bbmaj7: { n: ['Bb2', 'D3', 'F3', 'A3'], b: 'Bb1' }, FA: { n: ['F3', 'A3', 'C4', 'F4'], b: 'A1' },
  Gm7: { n: ['G3', 'Bb3', 'D4', 'F4'], b: 'G1' }, C: { n: ['E3', 'G3', 'C4', 'E4'], b: 'C2' }, Csus: { n: ['C3', 'F3', 'G3', 'C4'], b: 'C2' },
  F: { n: ['F3', 'A3', 'C4', 'F4'], b: 'F2' }, Fmaj9: { n: ['F3', 'A3', 'C4', 'E4', 'G4'], b: 'F2' }, Bbadd9: { n: ['Bb2', 'D3', 'F3', 'C4'], b: 'Bb1' },
  Gm9: { n: ['G2', 'Bb2', 'D3', 'F3', 'A3'], b: 'G1' }, Asus: { n: ['A2', 'D3', 'E3', 'A3'], b: 'A1' }, A: { n: ['A2', 'C#3', 'E3', 'A3'], b: 'A1' },
};
function pad(t, dur, name, { g = 0.5, cutoff = 1100, attack = 0.6, release = 1.4, hall = 0.35, octave = 0 } = {}) {
  CH[name].n.forEach((n, k) => stereo(B.pad, I.padNote(m(n) + octave, dur, { cutoff, attack, release, seed: 10 + k }), t, g * 0.22, hall));
}
function strings(t, dur, name, { g = 0.5, hall = 0.4, bright = 0.8, attack = 0.5 } = {}) {
  CH[name].n.forEach((n, k) => stereo(B.pad, I.strings(m(n), dur, { attack, release: 1.2, bright, seed: 3 + k }), t, g * 0.16, hall));
  stereo(B.pad, I.strings(m(CH[name].b) + 12, dur, { attack, release: 1.2, bright: 0.6, seed: 9 }), t, g * 0.14, hall);
}
function ep(t, note, g = 0.3, pan = 0, dur = 0.8) { mono(B.keys, I.epiano(m(note), dur, { index: 1.1, decay: 1.4 }), t, g, pan, 0.15, 0.35); }
function bassN(t, note, dur = 0.28, g = 0.4) { mono(B.bass, I.bass(m(note), dur, { bright: 0.45, sub: 0.75 }), t, g, 0); }

// ================================================================ OPEN 0 – 14.35
const CUT = TL.OPEN_BLACKOUT;
stereo(B.drone, I.padNote(m('D2'), CUT - 0.4, { cutoff: 420, attack: 2.5, release: 0.3, seed: 1 }), 0.0, 0.34);
stereo(B.drone, I.padNote(m('A2'), CUT - 1.2, { cutoff: 520, attack: 3.0, release: 0.3, seed: 2 }), 0.8, 0.22);
stereo(B.drone, I.padNote(m('Eb3'), CUT - 9.0, { cutoff: 700, attack: 3.2, release: 0.2, seed: 3 }), 8.8, 0.16); // the dissonance creeps in
for (let t = 0.5, k = 0; t < CUT - 0.05; t += 1, k++) mono(B.fx, I.woodTick(k % 2 ? 0.82 : 1.0), t, 0.11, k % 2 ? 0.25 : -0.25, 0.2); // clock
TL.Q.forEach((q, qi) => {
  q.keys.forEach((t, k) => mono(B.click, keyClick(qi * 31 + k), t, 0.26, (R() - 0.5) * 0.3, 0.12));
  mono(B.click, keyClick(999 + qi), q.enter, 0.42, 0, 0.15);                       // Enter
  mono(B.fx, I.thud(62 - qi * 2, 0.22, 40 + qi), q.enter + 0.05, 0.55, 0, 0.1, 0.1); // the meter drops
});
TL.FLURRY.forEach((f, i) => mono(B.fx, I.bell(880 * Math.pow(2, [0, 1, 6, 3, 8, 11, 5, 10][i] / 12), 0.35, 1.6), f.t, 0.07, (f.x - 0.5) * 1.2, 0.3, 0.4));
for (let t = 10.4, k = 0; t < CUT - 0.1; t += 0.72 - k * 0.025, k++) mono(B.fx, I.heartbeat(), t, 0.16 + k * 0.05, 0, 0, 0);
mono(B.fx, whoosh(2.3, 150, 7000, 7), CUT - 2.3, 0.22, 0, 0, 0.3);

// ================================================================ TITLE 15 – 20
const T0 = TL.S.title[0];
mono(B.fx, I.subBoom(3.2, 58, 26), T0, 0.95);
strings(T0, 4.6, 'Dm', { g: 0.7, bright: 0.6, attack: 0.05 });
['D2', 'A2', 'D3', 'F3', 'A3'].forEach((n, k) => ep(T0 + k * 0.012, n, 0.32 - k * 0.03, (k - 2) * 0.15, 2.6));
ep(T0 + 0.62, 'A5', 0.12, 0.3, 1.5); ep(T0 + 1.25, 'F5', 0.1, -0.3, 1.5);
pad(T0 + 0.2, 4.4, 'Dm9', { g: 0.5, cutoff: 900 });

// ================================================================ MANIFESTO 20 – 25
const M0 = TL.S.manifesto[0];
pad(M0, 2.5, 'Bbmaj7', { g: 0.55, cutoff: 1000 }); pad(M0 + 2.5, 2.5, 'Asus', { g: 0.5, cutoff: 1000 });
ep(M0 + 0.15, 'F4', 0.2, -0.2, 1.2); ep(M0 + 0.8, 'A4', 0.16, 0.2, 1.2);
mono(B.fx, pen(0.42, 5), M0 + 1.45, 0.3, 0.2, 0.2);           // the strike-through
ep(M0 + 2.45, 'D5', 0.22, 0, 1.6); ep(M0 + 2.45, 'A4', 0.16, 0, 1.6);
bassN(M0 + 2.45, 'A1', 1.4, 0.35);
mono(B.fx, I.woodTick(1.3), M0 + 3.4, 0.12, 0, 0.3);
mono(B.fx, whoosh(0.8, 200, 3000, 9), M0 + 4.25, 0.18, 0, 0, 0.2);

// ================================================================ CHAPTERS 25 – 100
const PROG = ['Dm', 'Dm', 'Bbmaj7', 'FA', 'Gm7', 'F'];
TL.S.ch.forEach((c0, ci) => {
  // fear (night): dark pad, low pulse, a falling motif under the quote
  pad(c0, 3.2, 'Dm', { g: 0.5, cutoff: 750, attack: 0.3 });
  for (let b = 0; b < 5; b++) mono(B.drums, I.tom(58, 0.35, 70 + b), c0 + b * BEAT * 1.0, 0.22, 0);
  ep(c0 + 0.28, 'A4', 0.16, 0.25, 1.0); ep(c0 + 0.9, 'F4', 0.14, -0.2, 1.0); ep(c0 + 1.55, 'D4', 0.14, 0.1, 1.4);
  // the paper slides in
  mono(B.fx, I.paperFwip(0.8, 50 + ci), c0 + 3.05, 0.32, -0.2, 0.25);
  mono(B.fx, whoosh(0.6, 400, 2600, 11 + ci), c0 + 2.9, 0.14, 0, 0, 0.1);
  // evidence: chords, marimba arpeggio, soft groove (from bar 1.25 to the answer)
  const evStart = c0 + TL.CH_EVIDENCE + 0.15;
  for (let b = 1; b < 6; b++) {
    const t = c0 + b * BAR, name = PROG[b];
    const half = b === 4;
    if (b >= 2) {
      if (half) { pad(t, BAR / 2, 'Gm7', { g: 0.42, cutoff: 1400 }); pad(t + BAR / 2, BAR / 2, 'C', { g: 0.42, cutoff: 1400 }); }
      else pad(t, BAR, name, { g: b === 5 ? 0.5 : 0.42, cutoff: b === 5 ? 1900 : 1400 });
    } else pad(t, BAR, 'Dm', { g: 0.4, cutoff: 1000 });
    for (let s = 0; s < 8; s++) {
      const ts = t + s * E8;
      if (ts < evStart || ts >= c0 + TL.CH_ANSWER) continue;
      const nm = half && s >= 4 ? 'C' : (half ? 'Gm7' : name);
      const tones = CH[nm].n.map((n) => m(n) + 12);
      const idx = [0, 1, 2, 3, 2, 1, 2, 3][s];
      mono(B.arp, I.marimba(tones[idx], { decay: 0.36, thock: 0.12, seed: s }), ts, s % 4 === 0 ? 0.3 : 0.2, s % 2 ? 0.3 : -0.3, 0.2, 0.1);
      if (s === 0 || s === 4) mono(B.drums, I.kick({ punch: 0.8, tail: 0.25 }), ts, 0.42);
      if (s % 2 === 1) mono(B.drums, I.hat(false, 5 + s), ts, 0.07, 0.35);
      mono(B.drums, I.shaker(s % 2 ? 0.6 : 1, 8 + s), ts, 0.045, -0.3);
      if (ci >= 1 && (s === 2 || s === 6)) mono(B.drums, I.rim(1, 30 + s), ts, 0.13, 0.15, 0.2); // the groove builds chapter by chapter
      if (ci >= 3 && s === 7 && b % 2 === 1) mono(B.drums, I.hat(true, 40 + b), ts, 0.05, -0.35, 0, 0.1);
      if (s === 0 || s === 3 || s === 4 || s === 7) bassN(ts, (half && s >= 4 ? CH.C.b : CH[nm].b), 0.26, 0.36);
    }
  }
  // the answer: F major lands, crash, stamp, the meter refills with rising tings
  const tA = c0 + 5 * BAR;
  mono(B.drums, I.kick({ punch: 1.1, tail: 0.4 }), tA, 0.5);
  mono(B.drums, I.crash(60 + ci), tA, 0.07, 0.2, 0, 0.3);
  bassN(tA, 'F2', 1.6, 0.42);
  strings(tA, 2.0, 'F', { g: 0.45, bright: 0.7, attack: 0.15 });
  mono(B.fx, stampHit(ci + 3), c0 + TL.CH_STAMP, 0.9, 0.15, 0.25);
  ['F5', 'A5', 'C6', 'F6'].forEach((n, k) => mono(B.fx, I.musicBox(m(n), { decay: 0.7 }), c0 + TL.CH_ANSWER + 0.62 + k * 0.2, 0.13, 0.4, 0, 0.5));
  // the sheet flies off
  mono(B.fx, whoosh(0.55, 600, 5000, 20 + ci), c0 + 14.45, 0.2, 0, 0, 0.15);
});

// chapter-specific foley
{ // C1 — registration number typed, marker circles, callouts
  const c = TL.S.ch[0];
  [...TL.REG_NO].forEach((_, i) => mono(B.click, keyClick(500 + i), c + TL.C1_REG_TYPE + i / TL.C1_REG_CPS, 0.22, 0.25, 0.1));
  [[4.45, 0.5], [6.45, 0.4], [6.85, 0.4], [7.3, 0.35], [8.85, 0.45]].forEach(([t, d], k) => mono(B.fx, pen(d, 60 + k), c + t, 0.24, -0.3, 0.15));
  [4.4, 6.4, 8.85].forEach((t) => mono(B.fx, I.woodTick(1.5), c + t, 0.07, 0.3, 0.3));
}
{ // C2 — three languages, roster, the drawing lands
  const c = TL.S.ch[1];
  [3.55, 4.15, 4.75].forEach((t, k) => mono(B.fx, I.bell(440 * Math.pow(2, [5, 8, 12][k] / 12), 0.6, 1.2), c + t, 0.08, (k - 1) * 0.4, 0.2, 0.5));
  for (let i = 0; i < 6; i++) mono(B.fx, I.woodTick(1.1 + i * 0.05), c + 7.1 + i * 0.16, 0.06, 0.2, 0.2);
  mono(B.fx, I.thud(120, 0.06, 7), c + 7.85, 0.3, 0.3, 0.2); mono(B.fx, I.paperFwip(1.1, 8), c + 7.55, 0.22, 0.3, 0.2);
  mono(B.fx, I.noiseSweep(0.16, 3000, 6000, { q: 2, seed: 30 }), c + 7.95, 0.12, 0.3, 0.1);
}
{ // C3 — every check mark ticks
  const c = TL.S.ch[2];
  TL.matrixChecks().forEach((k, i) => mono(B.fx, I.woodTick(1.25 + k.j * 0.12), c + k.t, 0.09, (k.j - 1) * 0.4, 0.2));
  mono(B.fx, whoosh(0.7, 300, 2400, 41), c + 8.85, 0.12, 0, 0, 0.1);
}
{ // C4 — prints hit the desk
  const c = TL.S.ch[3];
  for (let i = 0; i < TL.C4_N; i++) { const t = c + TL.C4_PRINT0 + i * TL.C4_PRINT_DT; mono(B.fx, shutter(70 + i), t, 0.4, (i / 6 - 0.5) * 1.2, 0.2); mono(B.fx, I.thud(110, 0.05, 80 + i), t + 0.24, 0.22, 0, 0.1); }
  mono(B.fx, whoosh(0.6, 200, 3000, 90), c + TL.C4_HERO - 0.3, 0.2, 0, 0, 0.2); mono(B.fx, I.thud(90, 0.1, 91), c + TL.C4_HERO + 0.32, 0.35, -0.3, 0.2);
}
{ // C5 — the wall of photos: a shutter per tile, then hush; render vs. as built
  const c = TL.S.ch[4];
  TL.wallTimes().forEach((t, i) => mono(B.fx, shutter(100 + i), c + t, 0.26 + i * 0.004, (R() - 0.5) * 1.4, 0.15));
  mono(B.fx, whoosh(0.5, 500, 4000, 130), c + 7.62, 0.16, 0, 0, 0.1);
  [8.0, 8.85, 9.1].forEach((t, k) => mono(B.fx, I.paperFwip(0.9 + k * 0.1, 140 + k), c + t, 0.24, (k - 1) * 0.5, 0.2));
  [8.5, 9.45, 9.7].forEach((t, k) => mono(B.fx, stampHit(150 + k), c + t, 0.55, (k - 1) * 0.5, 0.2));
}
// C5's caption moment: duck the groove under "你不在的时候……"
const C5 = TL.S.ch[4];
[B.drums, B.arp, B.bass].forEach((b) => b.applyGain((t) => { const a = Math.min(1, Math.max(0, (t - (C5 + 5.6)) / 0.35)), z = Math.min(1, Math.max(0, (t - (C5 + 7.75)) / 0.3)); return 1 - a * 0.85 + z * 0.85 * a; }));

// ================================================================ TWIST 100 – 115
const W0 = TL.S.twist[0];
mono(B.fx, whoosh(0.9, 200, 2600, 200), W0, 0.2, 0, 0, 0.2);
pad(W0, 4.4, 'Bbadd9', { g: 0.5, cutoff: 900, attack: 1.0 });
mono(B.keys, I.epiano(m('Bb2'), 3, { index: 0.8, decay: 2.5 }), TL.TW.why, 0.3, 0, 0.1, 0.4);
ep(TL.TW.why, 'F4', 0.18, -0.2, 2); ep(TL.TW.why + 0.05, 'C5', 0.16, 0.2, 2);
pad(TL.TW.honest - 0.2, 3.8, 'Gm9', { g: 0.45, cutoff: 800, attack: 0.8 });
ep(TL.TW.honest, 'D5', 0.14, 0.2, 1.2); ep(TL.TW.honest + 0.55, 'Bb4', 0.13, -0.2, 1.2);
mono(B.fx, I.thud(70, 0.25, 210), TL.TW.honest + 2.0, 0.35, 0, 0, 0.2);
// the 20 / 80 split: the film turns to F major for the first time
const SP = TL.TW.split;
mono(B.fx, I.subBoom(2.0, 50, 30), SP, 0.45);
strings(SP, 3.4, 'Fmaj9', { g: 0.6, bright: 0.9, attack: 0.3 });
pad(SP, 3.4, 'Fmaj9', { g: 0.5, cutoff: 2200 });
bassN(SP, 'F2', 3, 0.4);
mono(B.fx, whoosh(0.5, 300, 2000, 220), SP, 0.12);
['F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'A5'].forEach((n, k) => mono(B.arp, I.marimba(m(n), { decay: 0.5, thock: 0.1 }), SP + 1.3 + k * 0.17, 0.2, (k / 6 - 0.5) * 0.8, 0.2, 0.2));
const BK = TL.TW.back;
strings(BK - 0.1, 1.9, 'Bbadd9', { g: 0.55, bright: 0.8 }); pad(BK - 0.1, 1.9, 'Bbadd9', { g: 0.4, cutoff: 1800 }); bassN(BK - 0.1, 'Bb1', 1.8, 0.38);
strings(BK + 1.8, 1.7, 'Csus', { g: 0.55, bright: 0.85 }); pad(BK + 1.8, 1.7, 'Csus', { g: 0.4, cutoff: 1800 }); bassN(BK + 1.8, 'C2', 1.6, 0.38);
// music box hook under "都还给你"
const HOOK = [['C5', 0, 2], ['A4', 2, 1], ['C5', 3, 1], ['F5', 4, 3], ['E5', 7, 1], ['D5', 8, 2], ['C5', 10, 1], ['A4', 11, 1], ['C5', 12, 4]];
HOOK.forEach(([n, s]) => mono(B.lead, I.musicBox(m(n) + 12, { decay: 1.2 }), BK + 0.2 + s * E8, 0.16, 0.1, 0.1, 0.6));
mono(B.fx, whoosh(1.4, 150, 6000, 230), TL.S.end[0] - 1.25, 0.2, 0, 0, 0.2);

// ================================================================ END 115 – 130
const N0 = TL.S.end[0], SL = TL.END.slogan, LG = TL.END.logo;
mono(B.fx, I.subBoom(2.6, 55, 28), SL, 0.7);
mono(B.drums, I.kick({ punch: 1.2, tail: 0.5 }), SL, 0.55); mono(B.drums, I.crash(300), SL, 0.1, 0, 0, 0.3);
const endProg = [['F', SL], ['Dm', SL + BAR], ['Bbmaj7', SL + 2 * BAR]];
endProg.forEach(([n, t]) => { strings(t, BAR, n, { g: 0.6, bright: 0.9 }); pad(t, BAR, n, { g: 0.4, cutoff: 2000 }); });
// guitar + e-piano hook over the slogan
[[0, 'F'], [1, 'Dm']].forEach(([b, nm]) => {
  const base = SL + b * BAR;
  (b === 0 ? HOOK.slice(0, 5) : HOOK.slice(5).map(([n, s, l]) => [n, s - 8, l])).forEach(([n, s, l]) => {
    mono(B.lead, I.guitar(m(n), l * E8 + 0.3, { bright: 0.55, sustain: 0.996 }), base + s * E8, 0.75, -0.1, 0.15, 0.3);
    mono(B.lead, I.epiano(m(n) + 12, l * E8, { index: 0.7, decay: 0.9 }), base + s * E8, 0.07, 0.2, 0, 0.3);
  });
  for (let s = 0; s < 8; s++) {
    const ts = base + s * E8;
    if (s === 0 || s === 4) mono(B.drums, I.kick({ punch: 0.9, tail: 0.3 }), ts, 0.4);
    if (s % 2) mono(B.drums, I.hat(false, 400 + s), ts, 0.06, 0.3);
    mono(B.drums, I.shaker(s % 2 ? 0.6 : 1, 410 + s), ts, 0.04, -0.3);
    if (s === 0 || s === 3 || s === 4 || s === 6) bassN(ts, CH[nm].b, 0.3, 0.36);
  }
});
// logo: drums out, the music box carries the hook home on Fmaj9
pad(LG - 0.3, TL.DURATION - LG, 'Fmaj9', { g: 0.5, cutoff: 1600, attack: 1.0, release: 2.5 });
strings(LG - 0.3, 6.5, 'Fmaj9', { g: 0.4, bright: 0.7, attack: 0.8 });
bassN(LG - 0.3, 'F1', 5, 0.3);
HOOK.forEach(([n, s]) => mono(B.lead, I.musicBox(m(n) + 12, { decay: 1.5 }), LG + 0.6 + s * E8 * 1.25, 0.15, -0.1, 0.1, 0.7));
mono(B.lead, I.musicBox(m('F6'), { decay: 2.5 }), LG + 0.6 + 16 * E8 * 1.25, 0.16, 0, 0.1, 0.8);

// ================================================================ MIX
console.log('reverbs…');
const room = reverb(SEND.room, { room: 0.78, damp: 0.35, predelay: 0.01, hp: 250, lp: 7000 });
const hall = reverb(SEND.hall, { room: 0.9, damp: 0.3, predelay: 0.03, hp: 200, lp: 6500 });
const echo = pingpong(B.lead, E8 * 3, 0.3, 3500);
const mix = MIX.mixdown({ ...B, room, hall, echo }, { drone: 1.0, pad: 1.4, keys: 1.0, arp: 0.9, bass: 0.9, drums: 0.9, fx: 0.85, click: 0.8, lead: 1.0, room: 2.2, hall: 2.6, echo: 0.35 });
MIX.highpass(mix, 28);
// the hard cut to black before the title, and the final fade
MIX.gate(mix, TL.OPEN_BLACKOUT, TL.S.title[0] - 0.02, 0.006);
MIX.fadeOut(mix, TL.END.fade, TL.DURATION);
MIX.master(mix, 0.8, undefined, { lufs: -15 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log('wrote out/music.wav', 'LUFS', MIX.lufs(mix).toFixed(2));
