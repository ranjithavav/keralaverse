// The rules of the boat race and of fishing. No graphics here.
export const COURSE = { start: -20, finish: 70, middle: 107, limit: 80 };
export const PRIZES = [50, 30, 15], BOATS = 3, MOST = 8, GATHER = 30, READY = 3;
const DRAG = .28, STROKE = { perfect: 1.4, good: 1, off: .3 }, WAIT = .7, REST = 25;
const whole = (v, below) => Number.isInteger(v) && v >= 0 && v < below, real = (v, lo, hi) => typeof v === 'number' && v >= lo && v <= hi;
// Where each boat rows. There are always at least three boats, and more of them sit closer together.
export const lane = (i, boats) => COURSE.middle + (i - (boats - 1) / 2) * (boats > BOATS ? 3.8 : 7);
// A computer boat, [seconds it takes, how it sways]: where it is after t seconds. The same on every phone.
const SWAY = .12, W = 1.3, K = .5;
const rowed = (t, s) => t + 2 * (Math.exp(-K * t) - 1) + SWAY * (Math.cos(s) - Math.cos(W * t + s)) / W + SWAY * (Math.exp(-K * t) * (K * Math.sin(W * t + s) + W * Math.cos(W * t + s)) - K * Math.sin(s) - W * Math.cos(s)) / (K * K + W * W);
export function botAt([secs, sway], t) {
  const x = COURSE.start + (COURSE.finish - COURSE.start) * rowed(Math.max(0, t), sway) / rowed(secs, sway), past = x - COURSE.finish - 6;
  return past > 0 ? COURSE.finish + 6 + 3 * (1 - Math.exp(-past / 3)) : x;
}

// The race everyone in a room shares. The room's host keeps the real one and the others follow it. Alone, it works the same.
export class Regatta {
  constructor(random = Math.random) { this.random = random; this.version = this.no = 0; this.reset(); }
  reset() { Object.assign(this, { phase: 'off', left: 0, crew: [], bots: [], done: [] }); this.time = 0; this.pending = []; this.out = new Set(); this.version++; }
  get boats() { return this.crew.length + this.bots.length; }
  has(id) { return this.crew.includes(id); }
  place(id) { return this.done.findIndex(d => d[0] === id) + 1; }
  // all: how many players there are. When everyone has joined there is nobody to wait for.
  join(id, all) {
    if (this.phase === 'play' || this.phase === 'gather' && (this.has(id) || this.crew.length >= MOST)) return false;
    if (this.phase !== 'gather') { this.reset(); this.phase = 'gather'; this.left = GATHER; }
    this.crew.push(id); this.fill(); this.version++;
    if (this.crew.length >= all) this.go(id);
    return true;
  }
  // One quick crew and one slower one, a little different every time.
  fill() { this.bots = [[24.5 + this.random() * 3.5, this.random() * 6], [28 + this.random() * 5, 2 + this.random() * 6]].slice(0, Math.max(0, BOATS - this.crew.length)); }
  go(id) { if (this.phase !== 'gather' || !this.has(id)) return; Object.assign(this, { phase: 'play', left: COURSE.limit + READY, time: -READY, no: this.no + 1 }); this.version++; }
  leave(id) {
    if (!this.has(id)) return;
    if (this.phase === 'gather') { this.crew = this.crew.filter(c => c !== id); this.fill(); this.version++; if (!this.crew.length) this.reset(); }
    else this.out.add(id); // Their lane stays empty.
  }
  // secs comes from the rower's own phone, so a slow connection costs nobody a place. It has to agree with the clock here.
  finish(id, secs) {
    if (this.phase !== 'play' || !this.has(id) || this.place(id) || this.time < 12 || this.pending.some(d => d[0] === id)) return;
    this.pending.push([id, Math.round(Math.min(this.time + .5, Math.max(this.time - 3, secs)) * 100) / 100]);
    this.left = Math.min(this.left, REST); // The others get a little longer, not for ever.
  }
  update(dt) {
    if (this.phase !== 'gather' && this.phase !== 'play') return;
    this.left = Math.max(0, this.left - dt);
    if (this.phase === 'gather') { if (!this.left) this.go(this.crew[0]); return; }
    this.time += dt;
    this.bots.forEach(([secs], i) => { if (this.time >= secs && !this.place(-1 - i) && !this.pending.some(d => d[0] === -1 - i)) this.pending.push([-1 - i, secs]); });
    // Times that arrive close together are put in the right order first.
    const wait = this.crew.length > 1 ? WAIT : 0, now = this.pending.sort((a, b) => a[1] - b[1]).filter(d => d[1] <= this.time - wait || !this.left);
    if (now.length) { this.done.push(...now); this.pending = this.pending.filter(d => !now.includes(d)); this.version++; }
    if (!this.left || this.crew.every(id => this.place(id) || this.out.has(id))) { this.phase = 'over'; this.version++; }
  }
  pack() { return this.phase === 'off' ? null : { phase: this.phase, left: Math.round(this.left * 10) / 10, no: this.no, crew: this.crew, bots: this.bots, done: this.done }; }
  follow(o) { if (!o) { if (this.phase !== 'off') this.reset(); return; } Object.assign(this, o); this.version++; }
}
// Checks what came from someone else's device. undefined means it was not usable.
export function cleanRace(o) {
  if (o === null) return null;
  if (!o || !['gather', 'play', 'over'].includes(o.phase) || !real(o.left, 0, 100) || !whole(o.no, 1e6)) return;
  if (!Array.isArray(o.crew) || !o.crew.length || o.crew.length > MOST || !o.crew.every(id => whole(id, 1e6)) || new Set(o.crew).size !== o.crew.length) return;
  if (!Array.isArray(o.bots) || o.bots.length > BOATS || !o.bots.every(b => Array.isArray(b) && b.length === 2 && real(b[0], 15, 60) && real(b[1], 0, 20))) return;
  if (!Array.isArray(o.done) || o.done.length > MOST + BOATS || !o.done.every(d => Array.isArray(d) && d.length === 2 && Number.isInteger(d[0]) && d[0] >= -BOATS && d[0] < 1e6 && real(d[1], 0, 100))) return;
  return { phase: o.phase, left: o.left, no: o.no, crew: [...o.crew], bots: o.bots.map(b => [...b]), done: o.done.map(d => [...d]) };
}
export const cleanRow = a => ['join', 'go', 'leave'].includes(a) ? a : Array.isArray(a) && a.length === 2 && a[0] === 'done' && real(a[1], 0, 100) ? ['done', a[1]] : null;

// Your own boat. Tap once in every beat, when the mark is in the green middle. Good strokes make it faster.
export class Race {
  constructor(events = () => {}) { this.events = events; this.stop(); }
  stop() { Object.assign(this, { state: 'off', time: 0, beat: -1, x: COURSE.start, v: 0, wait: 0 }); }
  start() { this.stop(); this.state = 'ready'; this.wait = READY; }
  get mark() { return this.time % 1; } // 0 to 1. The middle is the right moment.
  row() {
    if (this.state !== 'go') return '';
    const n = Math.floor(this.time), off = Math.abs(this.mark - .5);
    if (n === this.beat) { this.v *= .9; return 'fast'; } // Hitting the button all the time does not help.
    this.beat = n;
    const how = off < .1 ? 'perfect' : off < .22 ? 'good' : 'off';
    this.v += STROKE[how]; return how;
  }
  update(dt) {
    if (this.state === 'ready') { if ((this.wait -= dt) <= 0) { this.state = 'go'; this.time = -this.wait; this.events('go'); } return; }
    if (this.state === 'off') return;
    this.time += dt;
    this.v -= this.v * DRAG * dt; if (this.state === 'over' && this.x > COURSE.finish + 6) this.v *= Math.max(0, 1 - dt * 3); this.x += this.v * dt;
    if (this.state === 'go' && this.x >= COURSE.finish) { this.state = 'over'; this.events('done', this.time - (this.x - COURSE.finish) / this.v); }
    else if (this.state === 'go' && this.time > COURSE.limit) this.state = 'over';
  }
}

// What can bite: how often, and what it is worth.
export const FISH = { mathi: { often: 4, coins: 4 }, chemmeen: { often: 2, coins: 8 }, karimeen: { often: 1, coins: 15 }, slipper: { often: 1, coins: 0 } };
export class Fishing {
  constructor(events = () => {}, random = Math.random) { Object.assign(this, { events, random, state: 'idle', left: 0 }); }
  // One button does everything: throw the line, and pull it in when something bites.
  tap() {
    if (this.state === 'idle') { this.state = 'wait'; this.left = 2 + this.random() * 4; this.events('cast'); }
    else if (this.state === 'wait') { this.state = 'idle'; this.events('early'); }
    else {
      let n = this.random() * Object.values(FISH).reduce((s, f) => s + f.often, 0), id = 'mathi';
      for (const [k, f] of Object.entries(FISH)) { if (n < f.often) { id = k; break; } n -= f.often; }
      this.state = 'idle'; this.events('caught', { id, coins: FISH[id].coins });
    }
  }
  stop() { this.state = 'idle'; }
  update(dt) {
    if (this.state === 'idle' || (this.left -= dt) > 0) return;
    if (this.state === 'wait') { this.state = 'bite'; this.left = 1.5; this.events('bite'); } else { this.state = 'idle'; this.events('lost'); }
  }
}
