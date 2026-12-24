// Short sounds made in code, so there is nothing to download.
let ctx;
export function unlock() {
  try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch { /* no sound on this device */ }
}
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
