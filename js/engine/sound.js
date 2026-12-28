// Short sounds made in code, so there is nothing to download.
let ctx;
export function unlock() {
  try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running' && !muted) ctx.resume(); } catch { /* no sound on this device */ }
}
export const audio = () => ctx?.state === 'running' && !muted ? ctx : null;
function tone(freq, at, length, type, volume) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume, t + .015); g.gain.setValueAtTime(volume, t + length * .7); g.gain.linearRampToValueAtTime(0, t + length);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + length);
}
const play = notes => { if (ctx?.state === 'running') for (const n of notes) tone(...n); };
export const horn = () => play([[392, 0, .16, 'square', .05], [494, 0, .16, 'square', .04], [392, .2, .26, 'square', .05], [494, .2, .26, 'square', .04]]);
export const board = () => play([[523, 0, .12, 'sine', .12], [659, .1, .16, 'sine', .12]]);
export const coins = () => play([[784, 0, .1, 'sine', .13], [988, .09, .1, 'sine', .13], [1319, .18, .3, 'sine', .13]]);
export const tap = () => play([[440, 0, .07, 'triangle', .1]]);
export const ready = () => play([[1047, 0, .09, 'sine', .1], [1047, .13, .16, 'sine', .1]]);
export const good = () => play([[659, 0, .08, 'sine', .11], [880, .07, .16, 'sine', .11]]);
export const sad = () => play([[330, 0, .16, 'triangle', .11], [247, .15, .26, 'triangle', .11]]);
export const pick = () => play([[880, 0, .07, 'sine', .12], [1175, .06, .12, 'sine', .12]]);
export const message = () => play([[740, 0, .09, 'sine', .15], [1109, .1, .2, 'sine', .15]]);
export const till = () => play([[1319, 0, .06, 'square', .04], [1760, .07, .22, 'sine', .12]]);
export const cheer = () => play([[523, 0, .12, 'triangle', .12], [659, .11, .12, 'triangle', .12], [784, .22, .12, 'triangle', .12], [1047, .33, .4, 'triangle', .13]]);
export const munch = () => play([[150, 0, .05, 'square', .06], [115, .06, .05, 'square', .06], [165, .13, .04, 'square', .05]]);
export const sip = () => play([[520, 0, .06, 'sine', .07], [640, .07, .07, 'sine', .07], [430, .2, .09, 'sine', .08]]);
export const door = () => play([[196, 0, .09, 'triangle', .13], [147, .1, .14, 'triangle', .13]]);
export const stroke = () => play([[180, 0, .1, 'triangle', .14], [523, .02, .09, 'sine', .07]]);
export const splash = () => play([[620, 0, .05, 'sine', .08], [410, .06, .08, 'sine', .08], [250, .14, .12, 'sine', .07]]);
export const paddle = () => play([[340, 0, .05, 'sine', .035], [230, .05, .09, 'sine', .035]]);
export const whistle = () => play([[2093, 0, .14, 'sine', .08], [2349, .16, .34, 'sine', .09]]);
// A hiss that fades: far-off booms, rockets and cymbals.
let hiss;
function puff(at, length, kind, freq, volume) {
  if (!hiss) { hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + at; s.buffer = hiss; f.type = kind; f.frequency.value = freq;
  g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(.0005, t + length); s.connect(f).connect(g).connect(ctx.destination); s.start(t, Math.random() * .5, length);
}
export const rocket = near => { if (ctx?.state === 'running' && near > .03) puff(0, .7, 'bandpass', 1900, .05 * near); };
export const boom = near => { if (ctx?.state === 'running' && near > .03) { puff(0, .9, 'lowpass', 260, .5 * near); puff(.12, .5, 'highpass', 3500, .035 * near); } };
export const trumpet = () => play([[330, 0, .12, 'sawtooth', .05], [494, .1, .5, 'sawtooth', .06], [415, .56, .2, 'sawtooth', .04]]);
// Chenda melam: drums and cymbals in a pattern that slowly gets faster. Call it every frame.
const BEAT = [1, .35, .6, .35, .9, .35, .6, .6]; let step = 0, nextBeat = 0;
function melam(level) {
  if (level <= .02) { step = 0; return; } const now = ctx.currentTime; if (nextBeat < now - .5) nextBeat = now;
  while (nextBeat < now + .12) {
    const v = BEAT[step % 8] * level, at = nextBeat - now, pace = .15 - Math.min(.05, step % 256 / 5120);
    tone(step % 8 ? 235 : 150, at, .05, 'triangle', .1 * v); puff(at, .045, 'bandpass', 1500, .16 * v); if (step % 4 === 0) puff(at, .3, 'highpass', 5200, .035 * level); step++; nextBeat += pace;
  }
}
// The voices of the zoo. Each part: start and end pitch, when, how long, wave, loudness. The number after them adds breath.
const VOICES = {
  roar: [[[95, 140, 0, .35, 'sawtooth', .13], [140, 62, .35, .95, 'sawtooth', .14], [71, 48, .3, 1, 'square', .05]], .3], low: [[[120, 150, 0, .4, 'sawtooth', .07], [150, 88, .4, .9, 'sawtooth', .07]], .05], grunt: [[[88, 60, 0, .3, 'sawtooth', .12], [82, 56, .42, .3, 'sawtooth', .11], [78, 52, .84, .45, 'sawtooth', .11]], .1],
  neigh: [[[950, 700, 0, .16, 'sawtooth', .035], [760, 980, .16, .14, 'sawtooth', .035], [900, 620, .3, .16, 'sawtooth', .035], [700, 420, .46, .4, 'sawtooth', .035]], .04], snort: [[], .22], hiss: [[[62, 50, 0, .9, 'sawtooth', .05]], .3], hoot: [[[420, 620, 0, .16, 'triangle', .13], [420, 640, .24, .16, 'triangle', .13], [440, 760, .48, .3, 'triangle', .14]], 0], may: [[[620, 1050, 0, .22, 'sawtooth', .045], [1050, 640, .22, .45, 'sawtooth', .045], [620, 1050, .85, .22, 'sawtooth', .04], [1050, 620, 1.07, .5, 'sawtooth', .04]], 0]
};
export const animal = name => {
  if (ctx?.state !== 'running') return; const [parts, breath] = VOICES[name];
  for (const [a, b, at, length, type, volume] of parts) { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = type; f.type = 'lowpass'; f.frequency.value = Math.max(700, a * 3); o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + length); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(volume, t + length * .25); g.gain.linearRampToValueAtTime(0, t + length); o.connect(f).connect(g).connect(ctx.destination); o.start(t); o.stop(t + length); }
  if (breath) puff(0, name === 'snort' ? .35 : 1.1, 'lowpass', name === 'hiss' ? 3800 : 700, breath);
};
// A temple bell: a clear note that rings on and fades.
function chime(freq, at, length, volume) { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.frequency.value = freq; g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(.0004, t + length); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + length); }
export const bell = () => { if (ctx?.state === 'running') for (const [k, v] of [[1, .1], [2.01, .06], [2.98, .035], [4.2, .02]]) chime(620 * k, 0, 2.4 / k ** .5, v); };
export const farHorn = volume => { if (volume > .05) play([[262, 0, .35, 'square', .05 * volume], [330, 0, .35, 'square', .04 * volume]]); };

// Background: rain, an engine, birds by day and crickets by night.
let bed, muted = false, nextBird = 0;
export function mute(on) { muted = on; if (ctx) on ? ctx.suspend() : ctx.resume(); }
function makeBed() {
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(), low = ctx.createBiquadFilter(), rain = ctx.createGain(), eng = ctx.createOscillator(), cut = ctx.createBiquadFilter(), engine = ctx.createGain();
  src.buffer = noise; src.loop = true; low.type = 'lowpass'; low.frequency.value = 2600; rain.gain.value = 0;
  src.connect(low).connect(rain).connect(ctx.destination); src.start();
  eng.type = 'sawtooth'; cut.type = 'lowpass'; cut.frequency.value = 320; engine.gain.value = 0;
  eng.connect(cut).connect(engine).connect(ctx.destination); eng.start();
  // The sea: the same noise, rising and falling slowly.
  const src2 = ctx.createBufferSource(), deep = ctx.createBiquadFilter(), sea = ctx.createGain(); src2.buffer = noise; src2.loop = true; src2.playbackRate.value = .7; deep.type = 'lowpass'; deep.frequency.value = 700; sea.gain.value = 0; const src3 = ctx.createBufferSource(), mid = ctx.createBiquadFilter(), falls = ctx.createGain(); src3.buffer = noise; src3.loop = true; mid.type = 'lowpass'; mid.frequency.value = 1500; falls.gain.value = 0; src3.connect(mid).connect(falls).connect(ctx.destination); src3.start(); src2.connect(deep).connect(sea).connect(ctx.destination); src2.start();
  bed = { rain, eng, engine, sea, falls };
}
export function ambience({ wet, night, speed, driving, coast = 0, drums = 0, water = 0 }) {
  if (ctx?.state !== 'running') return;
  if (!bed) makeBed();
  const t = ctx.currentTime;
  bed.rain.gain.setTargetAtTime(wet * .07, t, .4);
  bed.engine.gain.setTargetAtTime(driving ? .05 : 0, t, .12);
  bed.eng.frequency.setTargetAtTime(42 + Math.abs(speed) * 5, t, .1);
  bed.sea.gain.setTargetAtTime(coast * (.1 + Math.sin(t * .8) * .055), t, .3); bed.falls.gain.setTargetAtTime(water ** 2 * .16, t, .3); melam(drums);
  if (t < nextBird) return;
  if (night > .6) { for (let i = 0; i < 3; i++) tone(4300, i * .07, .045, 'sine', .012); nextBird = t + .7 + Math.random() * 1.2; }
  else { if (wet < .3 && night < .2) { const f = 2100 + Math.random() * 1300; for (let i = 0; i < 2 + Math.random() * 3; i++) tone(f + (i % 2) * 380, i * .13, .09, 'sine', .018); } nextBird = t + 2.5 + Math.random() * 5; }
}
