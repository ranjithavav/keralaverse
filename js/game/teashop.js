// Rules of the chaya kada: no graphics here, so a whole shift can be tested on its own.
// Tuned for about 150 coins a shift. Change the numbers here to rebalance the job.
export const MENU = {
  chaya: { name: 'chaya', price: 3, pour: true },
  black: { name: 'black tea', price: 2, pour: true },
  snack: { name: 'pazhampori', price: 3 }
};
export const SHIFT = 180, TRAY = 4, POT = 6, PLATE = 4, SWEET = [.66, .9];
const BOIL = 4, FRY = 5, FILL = 1.5, WEAK = .3, TIP = 3, LAST_CALL = 14;

export class TeaShop {
  // events(type, data): ready, fried, poured, spilled, came, given, served, left, closed
  constructor(names, events = () => {}, random = Math.random) {
    Object.assign(this, { names, events, random, open: false });
  }
  start() {
    Object.assign(this, { open: true, time: SHIFT, pot: 0, boiling: 0, plate: 0, frying: 0, tray: [], pouring: null, slots: [null, null, null], next: 1.5, served: 0, lost: 0, earned: 0, perfect: 0 });
  }
  boil() { if (!this.open || this.boiling || this.pot) return false; this.boiling = BOIL; return true; }
  // Takes a pazhampori, or fries more when the plate is empty.
  snack() {
    if (!this.open || this.frying) return false;
    if (!this.plate) { this.frying = FRY; return true; }
    if (this.tray.length >= TRAY) return false;
    this.plate--; this.tray.push({ kind: 'snack', good: false });
    return true;
  }
  pour(kind) {
    if (!this.open || this.pouring || !this.pot || this.tray.length >= TRAY) return false;
    this.pouring = { kind, level: 0 };
    return true;
  }
  // Letting go very early costs nothing. In the green is perfect; anything else is still drinkable.
  release() {
    const p = this.pouring;
    this.pouring = null;
    if (!p || p.level < WEAK) return;
    const good = p.level >= SWEET[0] && p.level <= SWEET[1];
    this.pot--; if (good) this.perfect++;
    this.tray.push({ kind: p.kind, good });
    this.events('poured', { good, early: p.level < SWEET[0] });
  }
  discard(i) { return this.tray.splice(i, 1).length > 0; }
  serve(i) {
    const c = this.slots[i];
    if (!this.open || c?.state !== 'wait') return 0;
    let given = 0;
    for (const want of [...c.need]) {
      // Perfect glasses go first.
      const at = this.tray.findIndex(t => t.kind === want && t.good), k = at < 0 ? this.tray.findIndex(t => t.kind === want) : at;
      if (k < 0) continue;
      const [item] = this.tray.splice(k, 1);
      c.need.splice(c.need.indexOf(want), 1); given++;
      if (item.good) c.bonus++;
    }
    if (!given) return 0;
    if (c.need.length) { c.patience = Math.min(c.max, c.patience + 4); this.events('given', c); return given; }
    const tip = Math.round(TIP * Math.min(1, c.patience / c.max * 1.4)) + c.bonus, total = c.order.reduce((s, k) => s + MENU[k].price, 0) + tip;
    this.served++; this.earned += total;
    Object.assign(c, { state: 'happy', t: 2 });
    this.events('served', { ...c, total, tip });
    return given;
  }
  arrive(i) {
    const p = 1 - this.time / SHIFT, roll = this.random();
    const n = p < .15 ? 1 : roll < .35 ? 1 : roll < .8 ? 2 : 3, order = [];
    for (let k = 0; k < n; k++) { const r = this.random(); order.push(p < .06 || r < .48 ? 'chaya' : r < .7 ? 'black' : 'snack'); }
    const here = this.slots.map(c => c?.name), free = this.names.filter(x => !here.includes(x));
    const max = Math.round(26 - p * 10 + n * 4);
    this.slots[i] = { name: free[Math.floor(this.random() * free.length)], order, need: [...order], max, patience: max, bonus: 0, state: 'in', t: 1.3 };
    this.events('came', this.slots[i]);
  }
  update(dt) {
    if (!this.open) return;
    this.time -= dt;
    if (this.boiling && (this.boiling = Math.max(0, this.boiling - dt)) === 0) { this.pot = POT; this.events('ready'); }
    if (this.frying && (this.frying = Math.max(0, this.frying - dt)) === 0) { this.plate = PLATE; this.events('fried'); }
    if (this.pouring && (this.pouring.level += dt / FILL) >= 1.05) { this.pouring = null; this.pot--; this.events('spilled'); }
    this.slots.forEach((c, i) => {
      if (!c) return;
      if (c.state === 'wait') {
        if ((c.patience -= dt) <= 0) { this.lost++; Object.assign(c, { state: 'angry', t: 2 }); this.events('left', c); }
      } else if ((c.t -= dt) <= 0) { if (c.state === 'in') c.state = 'wait'; else this.slots[i] = null; }
    });
    if (this.time > LAST_CALL && (this.next -= dt) <= 0) {
      const free = [1, 0, 2].filter(i => !this.slots[i]);
      if (free.length) { this.arrive(free[0]); this.next = 9 - 2 * (1 - this.time / SHIFT); }
    }
    // Close early once the last customer has gone.
    if (this.time <= 0 || (this.time <= LAST_CALL && this.slots.every(c => !c))) this.close();
  }
  close() {
    if (!this.open) return;
    this.open = false; this.pouring = null;
    this.events('closed', { served: this.served, lost: this.lost, earned: this.earned, perfect: this.perfect });
  }
  get boilDone() { return 1 - this.boiling / BOIL; }
  get fryDone() { return 1 - this.frying / FRY; }
}
