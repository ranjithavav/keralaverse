// Who lives in the village, and the missions. No graphics here. What people say is in js/lang.
import { t } from '../lang/index.js';
import { PENS } from '../world/pens.js';

export const VILLAGERS = {
  raman: { look: { shirt: 0xe8e2cf, mundu: true, skin: 0x8f5a38 }, x: -7.4, z: -10, turn: 1.2 },
  suresh: { look: { shirt: 0x8a7a52, skin: 0x8f5a38 }, x: 6.9, y: .3, z: -12.4, turn: -1.3 },
  gopi: { look: { shirt: 0xb58a4a, pants: 0x6b5a36 }, x: -5.7, z: -16, walk: [-5.7, -28] },
  unni: { look: { shirt: 0xe0752a, pants: 0x2c5f9e, skin: 0xd19a6b }, x: 6.7, z: 12, walk: [6.7, 25], small: true },
  kuttan: { look: { shirt: 0x5f8f4a, mundu: true, skin: 0x7a4a2c }, x: 7.2, z: 1.5, turn: -1.5 },
  leela: { look: { shirt: 0x6d4aa0, sari: 0xf8efd8, skin: 0xb87a50 }, x: 60.6, z: -9, turn: -1.5 },
  sarasu: { look: { shirt: 0x3a8f5a, sari: 0xe0a526, skin: 0x8f5a38 }, x: -7.9, y: .3, z: -49.6, turn: 1.4 },
  ammini: { look: { shirt: 0x2d8a74, sari: 0xf8efd8, skin: 0xd19a6b }, x: 7.4, y: .3, z: -54, turn: -1.3 },
  vasu: { look: { shirt: 0x2f7fb8, mundu: true, skin: 0x7a4a2c }, x: 27, z: -49.3, turn: 2.9 },
  paru: { look: { shirt: 0xfafafa, sari: 0xf8efd8, skin: 0xb87a50 }, x: -6.8, z: -79.5, turn: 1.4 },
  thoma: { look: { shirt: 0xfafafa, mundu: true, skin: 0x8f5a38, extra: 'thorthu' }, x: -7.4, z: 77.6, turn: 2.6 },
  mariamma: { look: { shirt: 0x2f7fb8, sari: 0xf0d27a, skin: 0xb87a50 }, x: 11, z: 77.6, turn: 3.4 },
  appu: { look: { shirt: 0x3a8f5a, pants: 0x24507d, skin: 0x8f5a38, face: 'none' }, x: 2.5, z: 78.6, turn: 3, small: true },
  chandran: { look: { shirt: 0x7a3f9e, mundu: true, skin: 0x7a4a2c, extra: 'thorthu' }, x: -50.5, z: -133, turn: 1.6 },
  krishnan: { look: { shirt: 0xfafafa, mundu: true, skin: 0x8f5a38 }, x: 16, z: -132, turn: -1.4 },
  devaki: { look: { shirt: 0xa3231c, sari: 0xf8efd8, skin: 0xb87a50 }, x: -12.5, z: -183.5, turn: 1.2 },
  bindu: { look: { shirt: 0x8a7a4a, pants: 0x4a4a30, skin: 0xb87a50, hair: 'bun', face: 'none', extra: 'none' }, x: 59.6, z: -180.6, turn: -.6 }
};

// Kinds: count (do something n times), meet (talk to people), collect (pick things up), see (look at each animal in the zoo).
export const MISSIONS = [
  { id: 'rush', from: 'raman', kind: 'count', event: 'served', n: 5, coins: 60, at: [-6.4, -4] },
  { id: 'trips', from: 'suresh', kind: 'count', event: 'trip', n: 2, coins: 60 },
  { id: 'letters', from: 'gopi', kind: 'meet', who: ['paru', 'leela', 'vasu'], coins: 70 },
  { id: 'marbles', from: 'unni', kind: 'collect', item: 'marble', coins: 40, spots: [[-6.2, 6], [-7, 21.5], [6.2, 39.5], [-22, 24], [24, 40]] },
  { id: 'harvest', from: 'kuttan', kind: 'collect', item: 'rice', coins: 60, spots: [[13, -5], [17, 2], [21, -4], [25, 3], [28, -5], [14, 14], [20, 20], [27, 15]] },
  { id: 'school', from: 'leela', kind: 'meet', who: ['unni'], coins: 40 },
  { id: 'lunch', from: 'sarasu', kind: 'meet', who: ['leela'], coins: 70, seconds: 25, level: 2 },
  { id: 'jasmine', from: 'ammini', kind: 'collect', item: 'flower', coins: 50, spots: [[6.4, -39], [27.5, -37], [22, -50], [6.6, -62], [18, -75], [46, -46.5]] },
  { id: 'tour', from: 'vasu', kind: 'count', event: 'places', n: 6, coins: 50 },
  { id: 'lamps', from: 'paru', kind: 'collect', item: 'lamp', coins: 80, level: 2, spots: [[-6.4, 31], [6.4, 30], [-6.4, -24.5], [6.6, -36.5], [-6.4, -71], [6.6, -80]] },
  { id: 'race', from: 'thoma', kind: 'count', event: 'race', n: 1, coins: 80, at: [-10, 87.6] },
  { id: 'fish', from: 'mariamma', kind: 'count', event: 'fish', n: 3, coins: 60, at: [14, 90.6] },
  { id: 'coconuts', from: 'appu', kind: 'collect', item: 'coconut', coins: 60, spots: [[-20, 88], [2, 91], [24, 90], [44, 99], [-3, 103]] },
  { id: 'shells', from: 'chandran', kind: 'collect', item: 'shell', coins: 50, spots: [[-40, -122], [-59, -118], [-63, -130], [-61, -150], [-44, -158], [-55, -164]] },
  { id: 'feed', from: 'krishnan', kind: 'count', event: 'feed', n: 5, coins: 60 },
  { id: 'kudam', from: 'devaki', kind: 'count', event: 'kudam', n: 1, coins: 80, at: [-9, -186] },
  { id: 'zoo', from: 'bindu', kind: 'see', coins: 80, spots: PENS.map(p => [p.view.x, p.view.z]) }
];
const byId = Object.fromEntries(MISSIONS.map(m => [m.id, m]));

export const xpFor = level => 50 * level * (level - 1);
export const levelOf = xp => { let l = 1; while (xp >= xpFor(l + 1)) l++; return l; };

export class Missions {
  // data.done: finished ids. data.active: { id, got: [], count, time }. events(type, mission)
  constructor(data, events = () => {}) {
    this.data = data; this.events = events;
    data.done = data.done.filter(id => byId[id]);
    const a = data.active;
    // A timed mission cannot be picked up again after closing the game.
    if (!a || !Object.hasOwn(byId, a.id) || byId[a.id].seconds || data.done.includes(a.id) || !Array.isArray(a.got) || !Number.isSafeInteger(a.count)) data.active = null;
  }
  get active() { return this.data.active; }
  get mission() { return this.active && byId[this.active.id]; }
  get level() { return levelOf(this.data.xp); }
  need(m = this.mission) { return m.kind === 'count' ? m.n : m.kind === 'meet' ? m.who.length : m.spots.length; }
  have() { return this.mission.kind === 'count' ? Math.min(this.active.count, this.mission.n) : this.active.got.length; }
  get ready() { return !!this.active && this.have() >= this.need(); }

  accept(id, places = 0) {
    if (this.active || this.data.done.includes(id)) return false;
    const m = byId[id];
    this.data.active = { id, got: [], count: m.event === 'places' ? places : 0, time: m.seconds ?? 0 };
    this.events('accepted', m);
    return true;
  }
  drop() { this.data.active = null; this.events('dropped'); }
  step() { this.events(this.ready ? 'ready' : 'progress', this.mission); }
  count(event, n = 1) {
    if (this.mission?.event !== event || this.ready) return;
    this.active.count += n; this.step();
  }
  // The player looked at an animal. i: which pen.
  see(i) { const a = this.active; if (this.mission?.kind !== 'see' || a.got.includes(i)) return; a.got.push(i); this.step(); }
  // What a villager wants from the player: finish, meet, offer, wait, locked or nothing.
  mood(id) {
    const m = this.mission, a = this.active;
    if (m && m.from === id && this.ready) return 'finish';
    if (m?.kind === 'meet' && m.who.includes(id) && !a.got.includes(id)) return 'meet';
    if (m) return m.from === id ? 'wait' : '';
    const own = MISSIONS.find(o => o.from === id && !this.data.done.includes(o.id));
    return !own ? '' : this.level < (own.level ?? 1) ? 'locked' : 'offer';
  }
  // Returns { text, offer, line }, where line is the name of the recording, and applies whatever the talk completes.
  talk(id) {
    const mood = this.mood(id), m = this.mission, own = MISSIONS.find(o => o.from === id);
    if (mood === 'finish') {
      this.data.done.push(m.id); this.data.active = null;
      this.events('finished', m);
      return { text: t('mission.reward', { text: t(`story.${m.id}.thanks`), n: m.coins }), line: `${m.id}-thanks` };
    }
    if (mood === 'meet') { this.active.got.push(id); this.step(); return { text: t(`story.${m.id}.got`), line: `${m.id}-got` }; }
    if (mood === 'wait') return { text: t(`story.${m.id}.wait`), line: `${m.id}-wait` };
    if (mood === 'locked') return { text: t('mission.locked', { text: t(`chat.${id}`), n: own.level }), line: 'locked' };
    if (mood === 'offer') return { text: t(`story.${own.id}.ask`), offer: own, line: `${own.id}-ask` };
    return { text: t(`chat.${id}`), line: 'chat' };
  }
  update(dt, x, z) {
    const m = this.mission, a = this.active;
    if (!m) return;
    if (m.seconds && !this.ready && (a.time -= dt) <= 0) { this.data.active = null; this.events('failed', m); return; }
    if (m.kind === 'collect') m.spots.forEach(([sx, sz], i) => {
      if (!a.got.includes(i) && Math.hypot(sx - x, sz - z) < 1.9) { a.got.push(i); this.events('picked', m); this.step(); }
    });
  }
  // Where to go next, given where people are standing now.
  target(x, z, where) {
    const m = this.mission;
    if (!m) return null;
    const near = list => list.sort((p, q) => Math.hypot(p.x - x, p.z - z) - Math.hypot(q.x - x, q.z - z))[0] ?? null;
    if (this.ready) return where(m.from);
    if (m.kind === 'meet') return near(m.who.filter(w => !this.active.got.includes(w)).map(where));
    if (m.spots) return near(m.spots.filter((_, i) => !this.active.got.includes(i)).map(([sx, sz]) => ({ x: sx, z: sz })));
    return m.at ? { x: m.at[0], z: m.at[1] } : null;
  }
  // With no mission: the closest person who has one the player can take now.
  offer(x, z, where) {
    let best = null;
    for (const id of Object.keys(VILLAGERS)) if (this.mood(id) === 'offer') { const p = where(id), d = Math.hypot(p.x - x, p.z - z); if (!best || d < best.d) best = { id, d, x: p.x, z: p.z }; }
    return best;
  }
}
