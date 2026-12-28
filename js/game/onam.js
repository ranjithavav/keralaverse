// The rules of the Onam pookalam contest. Two teams copy the same flower design; the first to finish wins. No graphics here.
export const RINGS = [1, 6, 8, 8, 8], CELLS = 31, FLOWERS = 6, TIME = 120, GATHER = 15, OVER = 12;
export const PRIZE = { won: 40, draw: 30, lost: 15 };
// Flower numbers: 0 marigold, 1 mukkutti, 2 chethi, 3 thumba, 4 kakkapoovu, 5 leaves. Two take turns around each ring.
export const DESIGNS = [
  [[1, 1], [2, 3], [0, 4], [3, 2], [5, 0]], [[2, 2], [1, 3], [4, 1], [0, 3], [2, 5]], [[3, 3], [0, 2], [3, 5], [1, 4], [0, 2]],
  [[0, 0], [3, 4], [2, 1], [5, 3], [1, 0]], [[4, 4], [1, 0], [3, 2], [0, 5], [3, 4]], [[1, 1], [4, 3], [0, 5], [2, 1], [3, 5]]
];
export const designCells = n => DESIGNS[n].flatMap(([a, b], ring) => Array.from({ length: RINGS[ring] }, (_, i) => i % 2 ? b : a));
const blank = () => Array(CELLS).fill(-1), whole = (v, from, below) => Number.isInteger(v) && v >= from && v < below;
export const paceFor = wins => Math.max(1.5, 3 - wins * .12); // Seconds the computer takes for each flower.

export class Contest {
  constructor(random = Math.random, now = () => performance.now()) { this.random = random; this.now = now; this.version = 0; this.reset(); }
  reset() { Object.assign(this, { phase: 'off', left: 0, design: 0, teams: [[], []], fill: [blank(), blank()] }); this.version++; }
  teamOf(id) { return this.teams.findIndex(t => t.includes(id)); }
  // How much of the design a team has right, out of 100.
  score(team) { const goal = designCells(this.design); return Math.floor(this.fill[team].filter((f, i) => f === goal[i]).length / CELLS * 100); }
  get best() { const [a, b] = [this.score(0), this.score(1)]; return a === b ? -1 : a > b ? 0 : 1; }

  join(id, alone, pace = 3) {
    if (this.phase === 'play' || this.teamOf(id) >= 0 && this.phase === 'gather') return false;
    if (this.phase !== 'gather') {
      this.reset(); Object.assign(this, { phase: 'gather', left: GATHER, design: Math.floor(this.random() * DESIGNS.length), pace, bot: 0, used: new Map() });
    }
    this.teams[this.teams[0].length > this.teams[1].length ? 1 : 0].push(id); this.version++;
    if (alone) this.go(id);
    return true;
  }
  go(id) { if (this.phase !== 'gather' || this.teamOf(id) < 0) return; Object.assign(this, { phase: 'play', left: TIME }); this.version++; }
  leave(id) {
    const team = this.teamOf(id); if (team < 0) return;
    this.teams[team] = this.teams[team].filter(m => m !== id); this.version++;
    if (this.phase !== 'over' && !this.teams.flat().length) this.reset();
  }
  place(id, cell, flower) {
    const team = this.teamOf(id);
    if (this.phase !== 'play' || team < 0 || !whole(cell, 0, CELLS) || !whole(flower, 0, FLOWERS) ) return false;
    // Nobody can place faster than fingers allow, but flowers held up by a slow connection may arrive together.
    const u = this.used.get(id) ?? { n: 0, from: this.now() }; this.used.set(id, u);
    if (u.n > 8 + (this.now() - u.from) / 150) return false;
    u.n++; this.put(team, cell, flower);
    return true;
  }
  put(team, cell, flower) { this.fill[team][cell] = flower; this.version++; if (this.score(team) === 100) this.finish(); }
  finish() { Object.assign(this, { phase: 'over', left: OVER }); this.version++; }
  update(dt) {
    if (this.phase === 'off') return;
    this.left = Math.max(0, this.left - dt);
    if (this.phase === 'play') {
      // The computer plays for a team with nobody in it. It makes a mistake now and then, and puts it right later.
      if ((this.bot += dt) >= this.pace) {
        this.bot = (this.random() - .5) * .6;
        const goal = designCells(this.design);
        for (const team of [0, 1]) if (!this.teams[team].length && this.phase === 'play') {
          const todo = goal.map((f, i) => i).filter(i => this.fill[team][i] !== goal[i]), cell = todo[Math.floor(this.random() * Math.min(4, todo.length))];
          this.put(team, cell, this.random() < .1 ? (goal[cell] + 1) % FLOWERS : goal[cell]);
        }
      }
      if (this.phase === 'play' && !this.left) this.finish();
    } else if (!this.left) this.phase === 'gather' ? this.go(this.teams.flat()[0]) : this.reset();
  }

  // For friends in a room. The room's host keeps the real contest and everyone else follows it.
  pack() { return this.phase === 'off' ? null : { phase: this.phase, left: Math.round(this.left * 10) / 10, design: this.design, teams: this.teams, fill: this.fill }; }
  follow(o) { if (!o) { if (this.phase !== 'off') this.reset(); return; } Object.assign(this, o); this.version++; }
}
// Checks a contest that came from someone else's device. undefined means it was not usable.
export function cleanContest(o) {
  if (o === null) return null;
  const pair = (v, ok) => Array.isArray(v) && v.length === 2 && v.every(ok);
  if (!o || !['gather', 'play', 'over'].includes(o.phase) || typeof o.left !== 'number' || !(o.left >= 0 && o.left <= TIME) || !whole(o.design, 0, DESIGNS.length)) return;
  if (!pair(o.teams, t => Array.isArray(t) && t.length <= 8 && t.every(id => whole(id, 0, 1e6))) || !pair(o.fill, f => Array.isArray(f) && f.length === CELLS && f.every(v => whole(v, -1, FLOWERS)))) return;
  return { phase: o.phase, left: o.left, design: o.design, teams: o.teams.map(t => [...t]), fill: o.fill.map(f => [...f]) };
}
