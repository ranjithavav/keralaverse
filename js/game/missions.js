// Who lives in the village, what they say, and the ten missions. No graphics here.
export const VILLAGERS = {
  raman: { name: 'Raman', look: { shirt: 0xe8e2cf, mundu: true, skin: 0x8f5a38 }, x: -7.4, z: -10, turn: 1.2, chat: 'I have sold tea on this road for thirty years.' },
  suresh: { name: 'Suresh', look: { shirt: 0x8a7a52, skin: 0x8f5a38 }, x: 6.9, y: .3, z: -12.4, turn: -1.3, chat: 'The bus goes round the village all day. Mind the road.' },
  gopi: { name: 'Gopi', look: { shirt: 0xb58a4a, pants: 0x6b5a36 }, x: -5.7, z: -16, walk: [-5.7, -28], chat: 'So many letters, and only two legs.' },
  unni: { name: 'Unni', look: { shirt: 0xe0752a, pants: 0x2c5f9e, skin: 0xd19a6b }, x: 6.7, z: 12, walk: [6.7, 25], small: true, chat: 'Can you jump over the wall? I tried. You cannot.' },
  kuttan: { name: 'Kuttan', look: { shirt: 0x5f8f4a, mundu: true, skin: 0x7a4a2c }, x: 7.2, z: 1.5, turn: -1.5, chat: 'Good rain means good rice.' },
  leela: { name: 'Leela', look: { shirt: 0x6d4aa0, sari: 0xf8efd8, skin: 0xb87a50 }, x: 60.6, z: -9, turn: -1.5, chat: 'Every child in Payyur comes to this school.' },
  sarasu: { name: 'Sarasu', look: { shirt: 0x3a8f5a, sari: 0xe0a526, skin: 0x8f5a38 }, x: -7.9, y: .3, z: -49.6, turn: 1.4, chat: 'Fresh tomatoes today, picked this morning.' },
  ammini: { name: 'Ammini', look: { shirt: 0x2d8a74, sari: 0xf8efd8, skin: 0xd19a6b }, x: 7.4, y: .3, z: -54, turn: -1.3, chat: 'Everyone wants new clothes before Onam.' },
  vasu: { name: 'Vasu', look: { shirt: 0x2f7fb8, mundu: true, skin: 0x7a4a2c }, x: 27, z: -49.3, turn: 2.9, chat: 'Sit by the pond a while. It is good for you.' },
  paru: { name: 'Paru', look: { shirt: 0xfafafa, sari: 0xf8efd8, skin: 0xb87a50 }, x: -6.8, z: -79.5, turn: 1.4, chat: 'I am eighty, and I still sweep my own yard.' }
};

// Kinds: count (do something n times), meet (talk to people), collect (pick things up).
export const MISSIONS = [
  { id: 'rush', from: 'raman', title: 'Morning rush', kind: 'count', event: 'served', n: 5, coins: 60, at: [-6.4, -4], goal: 'Serve 5 customers at the chaya kada',
    ask: 'My hands are tired today. Could you serve 5 customers for me?', wait: 'The customers are waiting at the counter.', thanks: 'They all went away smiling. Thank you.' },
  { id: 'trips', from: 'suresh', title: 'Extra passengers', kind: 'count', event: 'trip', n: 2, coins: 60, goal: 'Finish 2 auto trips',
    ask: 'The bus is full. Can you take 2 passengers in the auto?', wait: 'The yellow auto is yours to use.', thanks: 'Good driving. Nobody was left behind.' },
  { id: 'letters', from: 'gopi', title: 'Three letters', kind: 'meet', who: ['paru', 'leela', 'vasu'], coins: 70, goal: 'Give letters to Paru, Leela and Vasu',
    ask: 'I still have letters for Paru, Leela and Vasu. Will you take them?', wait: 'Paru lives in the north, Leela is at the school and Vasu is by the pond.', got: 'A letter for me? Thank you for bringing it.', thanks: 'All three delivered. You should have my job.' },
  { id: 'marbles', from: 'unni', title: 'Lost marbles', kind: 'collect', item: 'marble', coins: 40, goal: 'Find 5 marbles', spots: [[-6.2, 6], [-7, 21.5], [6.2, 39.5], [-22, 24], [24, 40]],
    ask: 'I dropped 5 marbles near the south houses. Will you help me find them?', wait: 'They are shiny and blue.', thanks: 'My marbles! You found all of them!' },
  { id: 'harvest', from: 'kuttan', title: 'Harvest help', kind: 'collect', item: 'rice', coins: 60, goal: 'Collect 8 bundles of rice', spots: [[13, -5], [17, 2], [21, -4], [25, 3], [28, -5], [14, 14], [20, 20], [27, 15]],
    ask: 'Rain is coming and my rice is cut. Can you bring in 8 bundles from the fields?', wait: 'The bundles are in the two fields behind me.', thanks: 'All dry and safe. Take this, you earned it.' },
  { id: 'school', from: 'leela', title: 'Late for class', kind: 'meet', who: ['unni'], coins: 40, goal: 'Tell Unni that class has started',
    ask: 'Class has started, but Unni is not here. Please find him. He plays on the main road, south of the fields.', wait: 'Have you seen Unni yet?', got: 'Class already? Tell teacher I am coming!', thanks: 'He ran in just now. Thank you.' },
  { id: 'lunch', from: 'sarasu', title: 'Fast vegetables', kind: 'meet', who: ['leela'], coins: 70, seconds: 25, level: 2, goal: 'Take the vegetables to Leela',
    ask: 'The school kitchen needs these vegetables in 25 seconds. Can you get them to Leela?', wait: 'Hurry, Leela is waiting at the school!', got: 'Just in time for lunch. Thank you!', thanks: 'You are faster than the bus.' },
  { id: 'jasmine', from: 'ammini', title: 'Jasmine for a wedding', kind: 'collect', item: 'flower', coins: 50, goal: 'Pick 6 jasmine flowers', spots: [[6.4, -39], [20, -36.5], [22, -50], [6.6, -62], [18, -75], [46, -46.5]],
    ask: 'I need 6 jasmine flowers for a wedding. They grow around here. Will you pick them?', wait: 'Look near the houses and the pond.', thanks: 'They smell lovely. The bride will be happy.' },
  { id: 'tour', from: 'vasu', title: 'See the village', kind: 'count', event: 'places', n: 6, coins: 50, goal: 'Find all 6 places in Payyur',
    ask: 'Have you seen all of Payyur? Find all 6 places, then come and tell me about them.', wait: 'The shops, the bus stop, the fields and this pond. Have you seen them all?', thanks: 'Now you know Payyur as well as I do.' },
  { id: 'lamps', from: 'paru', title: 'Light the lamps', kind: 'collect', item: 'lamp', coins: 80, level: 2, goal: 'Light 6 lamps along the road', spots: [[-6.4, 31], [6.4, 30], [-6.4, -24.5], [6.6, -36.5], [-6.4, -71], [6.6, -80]],
    ask: 'My knees hurt, and the lamps along the main road need lighting. Would you light all 6?', wait: 'The brass lamps stand beside the main road.', thanks: 'Look how the road shines. Bless you, child.' }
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
    if (!a || !byId[a.id] || byId[a.id].seconds || data.done.includes(a.id) || !Array.isArray(a.got) || !Number.isSafeInteger(a.count)) data.active = null;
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
  // What a villager wants from the player: finish, meet, offer, wait, locked or nothing.
  mood(id) {
    const m = this.mission, a = this.active;
    if (m && m.from === id && this.ready) return 'finish';
    if (m?.kind === 'meet' && m.who.includes(id) && !a.got.includes(id)) return 'meet';
    if (m) return m.from === id ? 'wait' : '';
    const own = MISSIONS.find(o => o.from === id && !this.data.done.includes(o.id));
    return !own ? '' : this.level < (own.level ?? 1) ? 'locked' : 'offer';
  }
  // Returns { text, offer } and applies whatever the talk completes.
  talk(id) {
    const mood = this.mood(id), m = this.mission, own = MISSIONS.find(o => o.from === id);
    if (mood === 'finish') {
      this.data.done.push(m.id); this.data.active = null;
      this.events('finished', m);
      return { text: `${m.thanks} Here are ${m.coins} coins.` };
    }
    if (mood === 'meet') { this.active.got.push(id); this.step(); return { text: m.got }; }
    if (mood === 'wait') return { text: m.wait };
    if (mood === 'locked') return { text: `${VILLAGERS[id].chat} Come back at level ${own.level}. I will have a job for you.` };
    if (mood === 'offer') return { text: own.ask, offer: own };
    return { text: VILLAGERS[id].chat };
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
    if (m.kind === 'collect') return near(m.spots.filter((_, i) => !this.active.got.includes(i)).map(([sx, sz]) => ({ x: sx, z: sz })));
    return m.at ? { x: m.at[0], z: m.at[1] } : null;
  }
}
