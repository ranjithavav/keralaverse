// The Pooram on the screen: umbrellas that change colour, the jumping crowd, the drums, the fireworks and the umbrella contest.
import * as T from 'three';
import { bake, cyl } from '../engine/shapes.js';
import { t } from '../lang/index.js';
import { FIRE, KUDAM, ROW, SIDE, crowd } from '../world/pooram.js';
import { COLOURS, Kudam, ROUNDS, WIN, coinsFor } from './pooram.js';

const $ = id => document.getElementById(id), PAINT = [0xd8262c, 0xffc61a, 0x1f9e4a, 0x2563d9], SPARKS = [0xff5a4a, 0xffd23c, 0x6cf07a, 0x6fb4ff, 0xff8ae0, 0xffffff], SHELLS = 5, EACH = 60;

// The umbrellas of one row. The cloth takes the colour, the gold stays.
class Umbrellas {
  constructor(scene, side) {
    const cloth = new T.Group(), gold = new T.Group(), x = side * SIDE + side * .5;
    for (const z of ROW) { cyl(cloth, x, 9.3, z, 1.75, .9, 0xffffff, .1, 14); cyl(cloth, x, 8.75, z, 1.78, .3, 0xffffff, 1.75, 14); cyl(gold, x, 7.4, z, .06, 3.6, 0xe0a526, .06, 6); cyl(gold, x, 8.56, z, 1.84, .12, 0xe0a526, 1.84, 14); cyl(gold, x, 9.95, z, .12, .5, 0xe0a526, .02, 7); }
    this.paint = new T.MeshLambertMaterial({ vertexColors: true, color: PAINT[side > 0 ? 0 : 3], emissiveIntensity: .3 }); this.paint.emissive.copy(this.paint.color); this.root = new T.Group(); this.root.add(bake(cloth, 0, () => true, this.paint), bake(gold)); scene.add(this.root);
    this.next = null; this.t = 1; this.colour = side > 0 ? 0 : 3;
  }
  // Lowered, changed, and raised again.
  show(c) { this.colour = this.next = c; this.t = 0; }
  update(dt, now) {
    this.t = Math.min(1, this.t + dt * 3.2); if (this.t >= .5 && this.next !== null) { this.paint.color.set(PAINT[this.next]); this.paint.emissive.copy(this.paint.color); this.next = null; }
    const down = Math.sin(Math.min(1, this.t) * Math.PI); this.root.position.y = -down * 2.6 + Math.sin(now * 5) * .1;
  }
}

class Fireworks {
  constructor(scene, sound) {
    this.sound = sound; this.queue = []; this.shells = Array.from({ length: SHELLS }, () => ({ t: 9 }));
    const g = new T.BufferGeometry(), n = SHELLS * EACH; g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3).fill(-99), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3));
    this.points = new T.Points(g, new T.PointsMaterial({ size: 1.1, vertexColors: true, fog: false, depthWrite: false, transparent: true })); this.points.frustumCulled = false; this.points.visible = false; scene.add(this.points);
  }
  get busy() { return this.queue.length > 0; }
  show(n) { for (let i = 0; i < n; i++) this.queue.push(.2 + i * .55); }
  launch() {
    const s = this.shells.sort((a, b) => b.t - a.t)[0], tint = new T.Color(SPARKS[Math.floor(Math.random() * SPARKS.length)]);
    Object.assign(s, { t: 0, x: FIRE.x + (Math.random() - .5) * 26, y: 15 + Math.random() * 10, z: -214 - Math.random() * 12, tint, size: 6 + Math.random() * 5, burst: false }); this.sound.rocket(this.near);
  }
  update(dt, x, z) {
    const d = Math.hypot(x - FIRE.x, z - FIRE.z); this.near = Math.max(0, 1 - d / 130);
    this.queue = this.queue.map(q => q - dt); while (this.queue[0] <= 0) { this.queue.shift(); this.launch(); }
    const p = this.points.geometry.attributes.position, c = this.points.geometry.attributes.color; let on = false;
    this.shells.forEach((s, k) => {
      const was = s.t; s.t += dt; if (was > 3.2) return; on = true; const rise = Math.min(1, s.t / .9), age = Math.max(0, s.t - .9), fade = Math.max(0, 1 - age / 2.2);
      if (age && !s.burst) { s.burst = true; this.sound.boom(this.near); }
      for (let i = 0; i < EACH; i++) {
        const n = k * EACH + i, up = 1 - 2 * (i + .5) / EACH, turn = i * 2.39996, r = Math.sqrt(1 - up * up), out = s.size * (1 - Math.exp(-age * 2.4));
        if (!fade) p.setXYZ(n, 0, -99, 0); else if (!age) p.setXYZ(n, s.x, 2 + (s.y - 2) * rise - (i % 12) * .8, FIRE.z - 2.6 + (s.z - FIRE.z + 2.6) * rise); else p.setXYZ(n, s.x + Math.cos(turn) * r * out, s.y + up * out - age * age * 1.5, s.z + Math.sin(turn) * r * out);
        const glow = age ? fade : i < 12 ? 1 - i / 12 : 0; if (!age && i >= 12) p.setXYZ(n, 0, -99, 0); c.setXYZ(n, s.tint.r * glow, s.tint.g * glow, s.tint.b * glow);
      }
    });
    this.points.material.blending = this.night ? T.AdditiveBlending : T.NormalBlending; this.points.visible = on; p.needsUpdate = c.needsUpdate = true;
  }
}

export class Pooram {
  // host: { scene, sound, earn(coins), count(event), enter(), leave(), toast(text), lookUp() }
  constructor(host) {
    this.host = host; this.on = false; this.west = new Umbrellas(host.scene, -1); this.east = new Umbrellas(host.scene, 1); this.crowd = crowd(host.scene); this.fire = new Fireworks(host.scene, host.sound);
    this.idle = 4; this.wait = 0; this.cheer = 0; this.game = new Kudam((type, e) => this.happened(type, e));
    $('k-picks').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) { e.preventDefault(); this.pick(Number(b.dataset.c)); } });
    $('k-picks').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !e.detail) this.pick(Number(b.dataset.c)); }); // From a keyboard.
    $('k-quit').addEventListener('click', () => this.stop()); $('k-again').addEventListener('click', () => this.begin());
    addEventListener('keydown', e => { if (!this.on || e.repeat) return; const n = '1234'.indexOf(e.key); if (n >= 0) this.pick(n); if (e.code === 'Escape') this.stop(); });
  }
  near(x, z) {
    const a = Math.hypot(x - KUDAM.x, z - KUDAM.z), b = Math.hypot(x - FIRE.x, z - FIRE.z);
    return a < 3.2 ? { id: 'kudam', d: a, label: 'pooram.join' } : b < 3.2 && !this.fire.busy ? { id: 'fire', d: b, label: 'pooram.fire' } : null;
  }
  use(n) { if (n.id === 'kudam') { this.on = true; this.host.enter(); $('kudam').hidden = false; this.begin(); } else { this.fire.show(9); this.host.sound.tap(); this.host.lookUp(); this.host.toast(t('pooram.lit')); } }
  begin() {
    this.game.start(); this.count = 4; $('k-quit').textContent = t('water.leave'); $('k-again').hidden = true; $('k-picks').hidden = $('k-time').hidden = false; this.words(t('pooram.title'), t('pooram.how'));
    $('k-picks').replaceChildren(...COLOURS.map((c, i) => { const b = document.createElement('button'), s = document.createElement('i'); s.style.background = `#${PAINT[i].toString(16).padStart(6, '0')}`; b.dataset.c = i; b.append(s, t(`pooram.colours.${c}`)); return b; }));
  }
  stop() { if (!this.on) return; this.on = false; this.game.stop(); $('kudam').hidden = true; this.host.leave(); }
  pick(c) { if (this.game.state !== 'show') return; this.west.show(c); this.game.pick(c); }
  words(title, note) { $('k-title').textContent = title; $('k-note').textContent = note; }
  happened(type, e) {
    const { sound, earn, count } = this.host, g = this.game;
    if (type === 'show') { this.east.show(e); sound.tap(); this.words(t('pooram.score', { n: g.score, round: g.round + 1, all: ROUNDS }), t('pooram.raise', { colour: t(`pooram.colours.${COLOURS[e]}`) })); return; }
    if (type === 'over') {
      const coins = coinsFor(e); if (coins) earn(coins); if (e >= WIN) { count('kudam'); this.fire.show(6); sound.cheer(); } else sound.sad();
      this.words(t(e >= WIN ? 'pooram.won' : 'pooram.lost', { n: e, all: ROUNDS }), t(e >= WIN ? 'pooram.prize' : 'pooram.more', { n: coins, need: WIN })); $('k-again').hidden = false; $('k-picks').hidden = $('k-time').hidden = true; return;
    }
    if (type === 'good') { sound.good(); this.cheer = 1; } else sound.sad();
    $('k-note').textContent = t(`pooram.${type}`);
  }
  // Every frame, for everyone at the ground.
  update(dt, x, z, night) {
    const d = Math.hypot(x, z + 201), close = d < 140, now = performance.now() / 1000; this.level = Math.max(0, 1 - d / 75); this.fire.night = night > .5; this.fire.update(dt, x, z);
    if (!close) return;
    this.cheer = Math.max(0, this.cheer - dt * .7);
    this.crowd.forEach((m, i) => { m.position.y = Math.max(0, Math.sin(now * (this.cheer ? 10 : 6) + i * Math.PI)) * (.18 + this.cheer * .5); });
    this.west.update(dt, now); this.east.update(dt, now + 1);
    if (!this.on && (this.idle -= dt) <= 0) { this.idle = 3.5; const u = this.turn ? this.west : this.east; this.turn = !this.turn; u.show((u.colour + 1) % 4); }
    if (night > .6 && (this.wait -= dt) <= 0) { this.wait = 2.5 + Math.random() * 3; this.fire.launch(); }
    if (!this.on) return;
    const g = this.game; g.update(dt); $('k-time').firstElementChild.style.width = `${g.state === 'show' ? g.t / g.most * 100 : g.state === 'gap' ? 0 : 100}%`;
    if (g.state === 'ready' && Math.ceil(g.t) < this.count) { this.count = Math.ceil(g.t); $('k-title').textContent = String(this.count || 1); this.host.sound.tap(); }
  }
  // From behind the player's own row, looking across at the other one.
  aim(camera) { const tall = camera.aspect < 1, low = !tall && innerHeight < 520; camera.position.set(tall ? -33 : -29, tall ? 17 : 14, -201.6); camera.lookAt(SIDE, tall ? -6 : low ? -2 : 2, -201.6); }
}
