// The boat race and fishing on the screen: boats, the rod, the camera and one large button.
import * as T from 'three';
import { bake, cyl } from '../engine/shapes.js';
import { t } from '../lang/index.js';
import { catchOf } from '../world/fish.js';
import { LEVEL, ROD, snakeBoat } from '../world/alappuzha.js';
import { BOATS, COURSE, Fishing, PRIZES, Race, Regatta, botAt, lane } from './backwater.js';

const $ = id => document.getElementById(id), UP = new T.Vector3(0, 1, 0), COLOURS = [0xf5bd1f, 0xc8402a, 0x2c5f9e], TEAMS = [0x2c8c74, 0x7a3f9e, 0xe07aa8, 0xe0782a, 0x3fa0d0, 0x8a9a2c, 0xfafafa, 0x8a5a34];
// The boat of a friend. Each one has a colour of their own.
export const boatOf = id => snakeBoat(TEAMS[id % TEAMS.length]);
// How large each catch hangs on the line.
const SIZE = { mathi: 2, chemmeen: 2, karimeen: 2.2, slipper: 1.7 };

export class Backwater {
  // host: { scene, camera, sound, hero() -> the character, earn(coins), count(event), enter(), leave(), toast(text),
  //         room() -> the friends' room, name(id), where(id) -> how far along a friend's boat is, send(action) }
  constructor(host) {
    this.host = host; this.mode = ''; this.at = { x: 0, z: 0 }; this.shake = this.swing = 0; this.bots = []; this.from = 1; this.size = BOATS; this.first = 1; this.way = new T.Vector3();
    this.regatta = new Regatta(); this.no = 0; this.sent = -1; this.asked = this.shared = false; this.z = lane(0, BOATS);
    this.race = new Race((type, e) => this.raced(type, e)); this.line = new Fishing((type, e) => this.fished(type, e));
    this.rod = new T.Group(); const pole = new T.Group(); cyl(pole, 0, 0, 0, .05, 4.4, 0xb57b46, .02, 6); this.pole = bake(pole);
    const f = new T.Group(); cyl(f, 0, 0, 0, .16, .3, 0xc8402a, .05, 8); cyl(f, 0, -.18, 0, .16, .12, 0xfafafa, .16, 8); this.float = bake(f);
    this.string = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3(0, 0, 1)]), new T.LineBasicMaterial({ color: 0xffffff })); this.string.frustumCulled = false;
    this.ring = new T.Mesh(new T.RingGeometry(.35, .5, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }));
    this.rod.add(this.pole, this.float, this.string, this.ring); this.rod.visible = false; host.scene.add(this.rod);
    $('s-go').addEventListener('pointerdown', e => { e.preventDefault(); host.sound.unlock(); this.press(); });
    $('s-quit').addEventListener('click', () => this.stop());
    addEventListener('keydown', e => {
      if (!this.mode || e.repeat) return;
      if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter' && e.target !== $('s-quit')) { e.preventDefault(); this.press(); } else if (e.code === 'Escape') this.stop();
    });
  }
  get me() { const r = this.host.room(); return r.on ? r.id : 0; }
  // Joining, starting, leaving and finishing go to whoever keeps the race.
  act(a) { const r = this.host.room(); if (r.on && !r.hosting) this.host.send(a); else this.hear(this.me, a); }
  hear(id, a) {
    const g = this.regatta, r = this.host.room();
    if (a === 'join') g.join(id, r.on ? r.players.size + 1 : 1); else if (a === 'go') g.go(id); else if (a === 'leave') g.leave(id); else g.finish(id, a[1]);
  }
  follow(o) { this.regatta.follow(o); }
  // For everyone in the room: the race if it has changed, or always when all is true.
  news(all) { const g = this.regatta; if (!all && g.version === this.sent) return; this.sent = g.version; return g.pack(); }
  roomChanged() {
    const was = this.mode === 'race' || this.asked;
    this.regatta.reset(); this.asked = false; this.no = -1; if (was) { if (this.mode) this.stop(); this.host.toast(t('water.stopped')); }
  }
  // Every frame, also for people who are not racing.
  tick(dt) {
    const g = this.regatta, r = this.host.room(), was = this.phase, inIt = g.has(this.me);
    if (r.on && !r.hosting) g.left = Math.max(0, g.left - dt); else g.update(dt);
    this.phase = g.phase;
    if (g.phase === 'gather' && was !== 'gather' && !inIt && !this.asked && this.mode !== 'race') this.host.toast(t('water.invite', { name: this.host.name(g.crew[0]) }));
    if (this.asked && inIt && (g.phase === 'gather' || g.phase === 'play' && g.no !== this.no)) { this.asked = false; if (this.mode !== 'race') this.open('race'); this.gather(); }
    else if (this.asked && g.phase === 'play' && !inIt) { this.asked = false; if (!this.mode) this.host.toast(t('water.busy')); }
    if (this.mode !== 'race' || !inIt) return;
    if (g.phase === 'play' && g.no !== this.no) this.begin();
  }
  start(mode) {
    if (mode === 'fish') return this.open('fish');
    if (this.asked) return;
    if (this.regatta.phase === 'play') return this.host.toast(t('water.busy'));
    this.asked = true; this.act('join');
  }
  open(mode) {
    this.mode = mode; this.host.enter(); $('sport').hidden = false; $('s-beat').hidden = mode !== 'race'; $('s-quit').textContent = t('water.leave');
    if (mode === 'race') {
      this.boats ??= COLOURS.map(c => { const b = snakeBoat(c); this.host.scene.add(b); return b; });
    } else { this.at = { ...ROD }; this.rod.visible = true; this.words(t('water.fish'), t('water.howFish')); }
    this.label();
  }
  // At the start line, waiting for friends.
  gather() { this.race.stop(); this.stage = 'gather'; this.words(t('water.race'), t('water.howRace')); $('s-beat').hidden = true; this.label(); }
  begin() { this.no = this.regatta.no; this.stage = 'race'; this.shared = this.regatta.crew.length > 1; this.bots = this.regatta.bots; this.paid = false; this.race.start(); this.count = 4; this.words(t('water.race'), t('water.howRace')); $('s-beat').hidden = false; $('s-rank').textContent = ''; this.label(); }
  stop() {
    if (!this.mode) return;
    if (this.mode === 'race' && this.regatta.has(this.me)) this.act('leave');
    this.mode = this.stage = ''; this.asked = false; this.race.stop(); $('s-rank').textContent = ''; this.line.stop(); this.rod.visible = false; this.drop();
    for (const b of this.boats ?? []) b.visible = false;
    $('sport').hidden = true; this.host.leave();
  }
  drop() { if (this.catch) { this.catch.removeFromParent(); this.catch.traverse(m => m.geometry?.dispose()); this.catch = null; } }
  words(title, note) { $('s-title').textContent = title; $('s-note').textContent = note; }
  label() {
    const s = this.mode === 'race' ? this.stage === 'gather' ? 'begin' : this.race.state !== 'over' ? 'row' : this.regatta.phase === 'play' ? 'waiting' : 'again' : { idle: 'cast', wait: 'waiting', bite: 'pull' }[this.line.state];
    $('s-go').textContent = t(`water.${s}`); $('s-go').className = `s-${s}`;
  }
  press() {
    const { sound } = this.host;
    if (this.mode === 'fish') { this.line.tap(); return this.label(); }
    if (this.stage === 'gather') return this.act('go');
    if (this.race.state === 'over') { if (this.paid && this.race.time - this.over > 1 && this.regatta.phase !== 'play' && !this.asked) { this.asked = true; this.act('join'); } return; } // Not by a last hurried tap.
    const how = this.race.row(); if (!how) return;
    (how === 'off' || how === 'fast' ? sound.tap : sound.stroke)(); this.shake = 1; $('s-note').textContent = t(`water.${how}`); $('s-beat').className = how;
  }
  raced(type, e) {
    const { sound } = this.host;
    if (type === 'go') { sound.whistle(); $('s-title').textContent = t('water.go'); return; }
    this.act(['done', e]);
  }
  // Once the place is known: coins, and what to read.
  result(place) {
    const { sound, earn, count } = this.host, prize = PRIZES[place - 1] ?? 0; this.paid = true; this.over = this.race.time;
    if (place && place < 4) (place < 3 ? sound.cheer : sound.good)(); else sound.sad();
    if (prize) earn(prize); if (place && place < 3) count('race');
    this.words(place > 3 ? t('water.placeN', { place: t(`water.nth${place}`) }) : t(`water.place${place}`), prize ? t('water.prize', { n: prize }) : t('water.slow'));
  }
  // Who came where, or who is at the start line.
  ranks(ids, numbers) {
    const text = ids.map((id, i) => `${numbers ? `${i + 1}. ` : ''}${id < 0 ? t('water.bot') : id === this.me ? t('friend.me') : this.host.name(id)}`).join('  \u00b7  ');
    if ($('s-rank').textContent !== text) $('s-rank').textContent = text;
  }
  fished(type, e) {
    const { sound, earn, count } = this.host;
    if (type === 'cast') { this.drop(); sound.splash(); $('s-note').textContent = t('water.watch'); }
    if (type === 'bite') { sound.ready(); $('s-note').textContent = t('water.bite'); }
    if (type === 'early' || type === 'lost') { sound.sad(); $('s-note').textContent = t(`water.${type}`); }
    if (type === 'caught') {
      this.drop(); this.catch = catchOf(e.id); this.catch.scale.setScalar(SIZE[e.id]); this.catch.rotation.order = 'YXZ'; this.host.scene.add(this.catch); this.shown = 3.6; this.alive = e.coins > 0;
      if (e.coins) { sound.coins(); earn(e.coins); count('fish'); } else sound.sad();
      $('s-note').textContent = t(e.coins ? 'water.caught' : 'water.slipper', { fish: t(`water.names.${e.id}`), n: e.coins });
    }
    this.label();
  }
  // Where friends see this player while racing.
  state() { return [this.race.x, 0, this.z, Math.PI / 2, this.race.v]; }
  update(dt) {
    const now = performance.now() / 1000, hero = this.host.hero(), { camera } = this.host; hero.root.visible = true; hero.root.scale.setScalar(1);
    if (this.mode === 'race') {
      const r = this.race, g = this.regatta, mine = g.crew.indexOf(this.me), here = mine >= 0 && (this.stage === 'gather' || g.no === this.no); r.update(dt);
      if (here) { // Lanes move up while friends are still joining.
        const goal = lane(mine, g.boats); this.z += (goal - this.z) * (this.stage === 'gather' && this.lined ? Math.min(1, dt * 4) : 1); this.lined = this.stage === 'gather'; this.from = g.boats > 1 ? 1 - 2 * mine / (g.boats - 1) : 0; this.size = g.boats; this.first = g.crew.length; this.bots = g.bots;
      }
      if (this.stage === 'gather') { $('s-title').textContent = t('water.starts', { n: Math.ceil(g.left) }); this.ranks(g.crew); }
      else if (r.state === 'over') {
        const place = here ? g.place(this.me) : 0;
        if (!this.paid && (place || !here || g.phase === 'over')) this.result(place);
        $('s-beat').hidden = true; if (here && this.shared) this.ranks(g.done.map(d => d[0]), true);
        if (this.paid && g.phase === 'gather' && !here) $('s-note').textContent = t('water.next', { n: Math.ceil(g.left) });
        if (this.paid && g.phase === 'play' && !here) $('s-note').textContent = t('water.busy');
        this.label();
      } else if (here && g.phase === 'over' && r.state === 'go') r.state = 'over'; // Out of time.
       this.shake = Math.max(0, this.shake - dt * 2.2);
      if (r.state === 'ready' && Math.ceil(r.wait) < this.count) { this.count = Math.ceil(r.wait); $('s-title').textContent = String(this.count || 1); this.host.sound.tap(); }
      const crew = [[r.x, r.v, this.z], ...this.bots.map((b, i) => [botAt(b, r.time), r.state === 'ready' || this.stage === 'gather' ? 0 : 3, lane(this.first + i, this.size)])];
      this.boats.forEach((b, i) => { b.visible = i < crew.length; });
      crew.forEach(([x, v, z], i) => {
        const b = this.boats[i], turn = i ? now * 6.28 + i : (1 - this.shake) * 6.28;
        b.position.set(x, LEVEL + .28 + Math.sin(now * 1.7 + i) * .05, z); b.rotation.set(0, Math.PI / 2, 0); b.rotateX(Math.sin(now * 1.3 + i) * .008);
        const o = b.userData.oars, move = Math.min(1, v / 2); o.position.set(0, Math.max(0, Math.sin(turn)) * .4 * move, Math.cos(turn) * .55 * move);
      });
      $('s-mark').style.left = `${(r.state === 'go' ? r.mark : 0) * 100}%`;
      if (r.state === 'go') { const place = 1 + this.bots.filter(b => botAt(b, r.time) > r.x).length + g.crew.filter(id => id !== this.me && this.host.where(id) > r.x).length; $('s-title').textContent = t('water.now', { place: t(`water.nth${place}`), n: Math.max(0, Math.ceil(COURSE.finish - r.x)) }); }
      this.at = { x: r.x, z: this.z };
      hero.root.position.set(r.x - 5.6, LEVEL + .68, this.z); hero.root.rotation.set(0, Math.PI / 2, 0); hero.animate(0, true, dt); hero.gesture(now * 1000);
      const tall = camera.aspect < 1, low = !tall && innerHeight < 520; // On a phone held sideways the panel covers the lower half.
      camera.position.set(r.x - (tall ? 19 : 17), tall ? 11 : 8.5, this.z - (tall ? 5 : 7) * this.from); camera.lookAt(r.x + 5, tall ? -4 : low ? -6.5 : -1.5, this.z + (tall ? 2 : 3) * this.from);
      return;
    }
    this.line.update(dt); const s = this.line.state, out = s !== 'idle';
    hero.root.position.set(ROD.x, .3, ROD.z); hero.root.rotation.set(0, 0, 0); hero.animate(0, true, dt); hero.hand().rotation.x = -1.1;
    const tall = camera.aspect < 1, low = !tall && innerHeight < 520, lift = s === 'bite' ? .45 : .2; this.swing += ((this.catch ? 1 : 0) - this.swing) * Math.min(1, dt * 7);
    // The rod points out over the water. With a catch it swings round, so the catch hangs beside the player.
    const w = this.swing, hand = [ROD.x - .7, 2, ROD.z + .9], tip = [[0, .4 + 4 * Math.sin(.55 + lift), 4 * Math.cos(.55 + lift)], low ? [2.9, 2.2, 1.4] : [2.6, 2.9, 1]].reduce((p, q) => p.map((v, i) => v + (q[i] - v) * w)).map((v, i) => v + hand[i]);
    this.way.set(tip[0] - hand[0], tip[1] - hand[1], tip[2] - hand[2]).normalize(); this.pole.quaternion.setFromUnitVectors(UP, this.way); this.pole.position.set(...hand).addScaledVector(this.way, 2.05);
    const f = out ? [ROD.x - .4, LEVEL + .1 + (s === 'bite' ? -.18 + Math.sin(now * 22) * .14 : Math.sin(now * 2.4) * .05), ROD.z + 9] : [tip[0], tip[1] - (this.catch ? .45 : 1.6), tip[2]];
    this.float.position.set(...f); const v = this.string.geometry.attributes.position; v.setXYZ(0, ...tip); v.setXYZ(1, f[0], f[1] - (this.catch ? .5 : 0), f[2]); v.needsUpdate = true;
    const k = s === 'bite' ? now * 2 % 1 : now * .5 % 1; this.ring.visible = out; this.ring.position.set(f[0], LEVEL + .03, f[2]); this.ring.scale.setScalar(.6 + k * (s === 'bite' ? 3 : 1.4)); this.ring.material.opacity = (1 - k) * .8;
    if (this.catch) { // Hanging by its mouth, its side to the camera, still kicking a little.
      const kick = this.alive ? Math.max(0, this.shown - 1.2) / 2.4 : 0; this.catch.position.set(f[0], f[1] - .45, f[2]); this.catch.rotation.set(-Math.PI / 2, (this.alive ? Math.PI / 2 : .3) + Math.sin(now * 1.6) * .5, Math.sin(now * 17) * .16 * kick); if ((this.shown -= dt) <= 0) this.drop(); }
    camera.position.set(ROD.x + (tall ? 3 : 4.5), tall ? 6.6 : 5, ROD.z - (tall ? 9.5 : 7.5)); camera.lookAt(ROD.x - .3, tall ? -.6 : low ? -2.6 : .6, ROD.z + 5);
  }
}
