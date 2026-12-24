// Voices. Malayalam lines are sound files in voice/ml, made with a computer voice, because few phones have a Malayalam voice.
// For everything else, the phone or computer reads the words aloud when it has a voice of its own for the language.
// Otherwise the person speaks in a made-up cartoon voice that follows the length and vowels of the words.
import { audio } from './sound.js';

const synth = window.speechSynthesis;
let on = true, turn = 0, current = null, until = 0, timer, parts = [], silent = false;
// Only voices stored on the device, so no words are sent anywhere. Indian English comes first.
const HER = /female|zira|heera|hazel|susan|samantha|veena|karen|moira|tessa|victoria|sobhana/i;
function voiceFor(lang, high) {
  const list = (synth?.getVoices() ?? []).filter(v => v.localService && v.lang.toLowerCase().startsWith(lang));
  const near = list.filter(v => /[-_]in/i.test(v.lang)), from = near.length ? near : list;
  return from.find(v => HER.test(v.name) === high) ?? from[0];
}
try { synth?.getVoices(); } catch { /* some browsers load their voices only after being asked */ }

export function hush() {
  turn++;
  clearTimeout(timer); until = 0;
  if (current) { current.onstart = current.onend = current.onerror = null; current = null; synth.cancel(); }
  for (const p of parts) { try { p.stop(); } catch { /* already finished */ } }
  parts = [];
}
export function setVoices(value) { on = value; if (!on) hush(); }
export const talking = () => performance.now() < until;

const clips = new Map();
function clip(file, ctx) {
  if (!clips.has(file)) {
    const got = fetch(`voice/ml/${file}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => ctx.decodeAudioData(b));
    got.catch(() => clips.delete(file)); // Try again next time.
    clips.set(file, got);
  }
  return clips.get(file);
}
// file: the recording of these words, if there is one.
export function speak(text, lang, pitch = 1, pace = 1, file = '') {
  const ctx = audio();
  if (lang !== 'ml' || !file || !on || !ctx) return speakAloud(text, lang, pitch, pace);
  hush();
  const mine = turn, instead = () => { if (mine === turn) speakAloud(text, lang, pitch, pace); };
  until = performance.now() + 4000;
  timer = setTimeout(instead, 4000); // Too slow a connection.
  clip(file, ctx).then(sound => {
    if (mine !== turn) return;
    clearTimeout(timer);
    const s = ctx.createBufferSource(); s.buffer = sound; s.connect(ctx.destination); s.start(); parts = [s];
    until = performance.now() + sound.duration * 1000;
  }).catch(instead);
  return 'recording';
}

// pitch: 1 is an ordinary man, higher for women and children. pace: 1 is ordinary.
function speakAloud(text, lang, pitch, pace) {
  hush();
  if (!on || !text) return 'off';
  const v = silent ? null : voiceFor(lang, pitch > 1.2);
  if (!v) { babble(text, pitch, pace); return 'cartoon'; }
  const u = current = new SpeechSynthesisUtterance(text);
  Object.assign(u, { voice: v, lang: v.lang, pitch: Math.min(2, pitch), rate: pace * .95, volume: .9 });
  until = performance.now() + 1500;
  let began = false;
  const instead = () => { if (current !== u) return; silent = !began; hush(); babble(text, pitch, pace); };
  u.onstart = () => { began = true; clearTimeout(timer); until = performance.now() + 20000; };
  u.onend = () => { if (!began) return instead(); if (current === u) { current = null; until = 0; } }; // Some browsers skip a line and just say it ended.
  u.onerror = instead;
  timer = setTimeout(instead, 1500); // Some phones list a voice but never use it.
  synth.speak(u);
  return 'voice';
}

const VOWELS = { a: [800, 1250], e: [480, 1950], i: [310, 2250], o: [500, 900], u: [340, 850] };
const SIGNS = { 'ാ': 'a', 'അ': 'a', 'ആ': 'a', 'ി': 'i', 'ീ': 'i', 'ഇ': 'i', 'ഈ': 'i', 'ു': 'u', 'ൂ': 'u', 'ഉ': 'u', 'െ': 'e', 'േ': 'e', 'എ': 'e', 'ഏ': 'e', 'ൈ': 'e', 'ൊ': 'o', 'ോ': 'o', 'ഒ': 'o', 'ഓ': 'o' };
export function syllables(text, most = 22) {
  const out = [];
  for (const word of text.toLowerCase().split(/\s+/)) {
    const found = /[ഀ-ൿ]/.test(word) ? [...word].filter(c => SIGNS[c]).map(c => SIGNS[c]) : (word.match(/[aeiouy]+/g) ?? []).map(s => VOWELS[s[0]] ? s[0] : 'i');
    if (/[\p{L}\p{N}]/u.test(word)) out.push(...(found.length ? found : ['a']), /[.!?,]$/.test(word) ? '.' : ' ');
    if (out.length >= most) break;
  }
  return out;
}
function babble(text, pitch, pace) {
  const ctx = audio(); if (!ctx) return;
  const list = syllables(text), base = 125 * pitch, start = ctx.currentTime + .03; let t = start;
  const o = ctx.createOscillator(), out = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = base; out.gain.value = 0; out.connect(ctx.destination);
  const bands = [1.1, .55].map(level => { const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'bandpass'; f.Q.value = 6; g.gain.value = level; o.connect(f).connect(g).connect(out); return f; });
  list.forEach((s, i) => {
    if (s === ' ') { t += .035 / pace; return; }
    if (s === '.') { t += .17 / pace; return; }
    const long = (.1 + (i * 7 % 5) * .012) / pace, tune = 1 + Math.sin(i * 1.9) * .13 - i / list.length * .12;
    o.frequency.setTargetAtTime(base * tune, t, .025);
    bands.forEach((f, k) => f.frequency.setTargetAtTime(VOWELS[s][k] * (1 + (pitch - 1) * .25), t, .012));
    out.gain.setTargetAtTime(.22, t, .012); out.gain.setTargetAtTime(.015, t + long * .72, .014);
    t += long;
  });
  out.gain.setTargetAtTime(0, t, .02); o.start(start); o.stop(t + .15); parts = [o];
  until = performance.now() + (t - ctx.currentTime) * 1000;
}
