// The rules of the kudamattam game. No graphics here. The other side raises a colour, and you raise the same one in time.
export const ROUNDS = 10, COLOURS = ['red', 'yellow', 'green', 'blue'], WIN = 7;
export const timeFor = round => Math.max(1.5, 3.4 - round * .2);
export const coinsFor = score => score * 3 + (score === ROUNDS ? 10 : 0);

export class Kudam {
  // events: show(colour), good, bad, late, over(score)
  constructor(events = () => {}, random = Math.random) { Object.assign(this, { events, random, state: 'off', score: 0, round: 0, colour: 0, t: 0 }); }
  start() { Object.assign(this, { state: 'ready', score: 0, round: 0, t: 3 }); }
  stop() { this.state = 'off'; }
  pick(c) {
    if (this.state !== 'show') return;
    const ok = c === this.colour; if (ok) this.score++; this.pause(ok ? 'good' : 'bad');
  }
  pause(what) { this.state = 'gap'; this.t = .9; this.round++; this.events(what); }
  update(dt) {
    if (this.state === 'off' || this.state === 'over' || (this.t -= dt) > 0) return;
    if (this.state === 'show') return this.pause('late');
    if (this.round >= ROUNDS) { this.state = 'over'; this.events('over', this.score); return; }
    // Never the same colour twice in a row, so every change can be seen.
    this.colour = (this.colour + 1 + Math.floor(this.random() * (COLOURS.length - 1))) % COLOURS.length;
    this.state = 'show'; this.t = this.most = timeFor(this.round); this.events('show', this.colour);
  }
}
