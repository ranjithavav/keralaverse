// The festival ground, the two pookalams, and the screen for taking part in the contest.
import * as T from 'three';
import { t } from '../lang/index.js';
import { nameOf } from '../net/friends.js';
import { Character } from '../player/character.js';
import { ONAM } from '../world/onam-ground.js';
import { CELLS, Contest, FLOWERS, PRIZE, RINGS, designCells, paceFor } from './onam.js';

const $ = id => document.getElementById(id), TURN = Math.PI * 2, SIZE = 512, R = ONAM.r;
const COLOURS = ['#f08a1c', '#f9cf2e', '#c9203f', '#fffaf0', '#7a3fa8', '#2f8f3a'];
const OUT = [.2, .43, .64, .83, 1], NAMES = ['marigold', 'mukkutti', 'chethi', 'thumba', 'kakka', 'leaves'];

// One path for each part, around a centre of 0,0 and a radius of 1. Inner parts are painted over outer ones.
const PATHS = RINGS.flatMap((n, ring) => Array.from({ length: n }, (_, i) => {
  const p = new Path2D(), half = TURN / n / 2, mid = i * half * 2 + (ring % 2 ? 0 : half), r = OUT[ring];
  if (!ring) p.arc(0, 0, r, 0, TURN);
  else if (ring === 4) { p.moveTo(0, 0); p.arc(0, 0, r, mid - half, mid + half); p.closePath(); }
  else {
    const low = r * .8, at = (a, d) => [Math.cos(a) * d, Math.sin(a) * d];
    p.moveTo(0, 0); p.lineTo(...at(mid - half, low)); p.quadraticCurveTo(...at(mid - half * .55, r), ...at(mid, r)); p.quadraticCurveTo(...at(mid + half * .55, r), ...at(mid + half, low)); p.closePath();
  }
  return p;
}));
let petals;
function patterns(q) {
  return petals ??= COLOURS.map((c, k) => {
    const tile = document.createElement('canvas'); tile.width = tile.height = 96; const g = tile.getContext('2d');
    g.fillStyle = c; g.fillRect(0, 0, 96, 96);
    for (let i = 0; i < 210; i++) { g.fillStyle = i % 2 ? '#ffffff38' : '#00000022'; g.beginPath(); g.ellipse((i * 37 + k * 11) % 96, (i * 61 + i * i * 7) % 96, 3.4, 1.7, i, 0, TURN); g.fill(); }
    return q.createPattern(tile, 'repeat');
  });
}
// next: the part the Place button will fill. goal: used to mark flowers that are in the wrong place.
export function paint(canvas, fill, next = -1, goal = null) {
  const q = canvas.getContext('2d'), s = canvas.width / 2, fills = patterns(q);
  q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, s * 2, s * 2); q.fillStyle = '#5a3a26'; q.beginPath(); q.arc(s, s, s, 0, TURN); q.fill(); q.setTransform(s * .97, 0, 0, s * .97, s, s);
  for (let i = CELLS - 1; i >= 0; i--) {
    q.save();
    if (fill[i] < 0) q.fillStyle = '#8f5a36'; else { fills[fill[i]].setTransform(new DOMMatrix().scale(1 / s)); q.fillStyle = fills[fill[i]]; }
    q.fill(PATHS[i]); q.lineWidth = fill[i] < 0 ? .012 : .007; q.strokeStyle = fill[i] < 0 ? '#f3dcc0' : '#3c241488'; q.stroke(PATHS[i]); q.restore();
  }
  for (let i = 0; i < CELLS; i++) if (goal && fill[i] >= 0 && fill[i] !== goal[i]) {
    const [x, y] = middle(i); q.lineCap = 'round';
    for (const [w, c] of [[.045, '#fff'], [.022, '#a01020']]) { q.lineWidth = w; q.strokeStyle = c; q.beginPath(); q.moveTo(x - .035, y - .035); q.lineTo(x + .035, y + .035); q.moveTo(x + .035, y - .035); q.lineTo(x - .035, y + .035); q.stroke(); }
  }
  if (next >= 0) { const [x, y] = middle(next); q.lineWidth = .02; q.strokeStyle = '#12352b'; q.fillStyle = '#fff'; q.beginPath(); q.arc(x, y, .042, 0, TURN); q.fill(); q.stroke(); }
}
const START = RINGS.map((_, r) => RINGS.slice(0, r).reduce((a, b) => a + b, 0));
function middle(i) {
  const ring = START.findLastIndex(s => i >= s); if (!ring) return [0, 0];
  const half = TURN / RINGS[ring] / 2, a = (i - START[ring]) * half * 2 + (ring % 2 ? 0 : half), d = OUT[ring - 1] * .42 + OUT[ring] * .55;
  return [Math.cos(a) * d, Math.sin(a) * d];
}
// The browser's own test is unreliable at a size of 1, so it is done at a size of 1000.
const probe = document.createElement('canvas').getContext('2d'); probe.scale(1000, 1000);
export const cellAt = (x, y) => PATHS.findIndex(p => probe.isPointInPath(p, x * 1000 + .13, y * 1000 + .17));

export class Onam {
  // host: { scene, canvas, camera, data, sound, room(), toast(text), earn(n), enter(seat), leave(), send(a) }
  constructor(host) {
    Object.assign(this, { host, contest: new Contest(), playing: false, flower: 0, seen: -1, was: 'off', recent: [], ray: new T.Raycaster(), spot: new T.Vector2() });
    const { scene, canvas } = host;
    this.carpets = ONAM.pookalams.map(([x, z]) => {
      const c = document.createElement('canvas'); c.width = c.height = SIZE;
      const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
      const m = new T.Mesh(new T.CircleGeometry(R, 48).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2), new T.MeshBasicMaterial({ map }));
      m.position.set(x, .1, z); scene.add(m);
      return { c, map, m, x, z };
    });
    // The Riverside team stands by its own pookalam.
    const [, [rx, rz]] = ONAM.pookalams;
    this.rivals = [[{ shirt: 0x2d8a74, sari: 0xf8efd8 }, -1], [{ shirt: 0xfafafa, mundu: true, skin: 0x8f5a38 }, 1]].map(([look, k]) => { const v = new Character(look); v.root.position.set(rx + 1.8, 0, rz + k * 3.6); v.root.rotation.y = Math.atan2(-1.8, -k * 3.6); scene.add(v.root); return v; });

    $('o-flowers').replaceChildren(...COLOURS.map((c, i) => { const b = document.createElement('button'); b.dataset.flower = i; b.style.background = c; return b; }));
    $('o-flowers').addEventListener('click', e => { const i = e.target.dataset.flower; if (i !== undefined) this.choose(Number(i)); });
    $('o-place').addEventListener('click', () => { $('o-place').blur(); this.place(this.next); });
    $('o-quit').addEventListener('click', () => this.quit());
    $('o-go').addEventListener('click', () => this.act('go'));
    $('o-again').addEventListener('click', () => this.join());
    $('o-done').addEventListener('click', () => this.quit());
    canvas.addEventListener('pointerdown', e => {
      if (!this.playing || this.contest.phase !== 'play' || this.team < 0) return;
      this.ray.setFromCamera(this.spot.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), host.camera);
      const p = this.carpets[this.team], hit = this.ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -p.m.position.y), new T.Vector3()); if (!hit) return;
      const cell = cellAt((hit.z - p.z) / R / .97, (p.x - hit.x) / R / .97); if (cell >= 0) this.place(cell);
    });
    addEventListener('keydown', e => {
      if (!this.playing || e.ctrlKey || e.metaKey || e.altKey) return;
      const n = Number(e.key); if (n >= 1 && n <= FLOWERS) this.choose(n - 1);
      if ((e.code === 'KeyE' || e.code === 'Space') && !e.repeat && this.contest.phase === 'play' && e.target.tagName !== 'BUTTON') { e.preventDefault(); this.place(this.next); }
      if (e.code === 'Escape') this.quit();
    });
    this.choose(0);
  }
  get follows() { const r = this.host.room(); return r.on && !r.hosting; }
  get me() { const r = this.host.room(); return r.on ? r.id : 0; }
  get team() { return this.contest.teamOf(this.me); }
  act(a) { if (this.follows) this.host.send(a); else this.hear(this.me, a); }
  // Something a player wants to do: this player, or a friend when this device is the host.
  hear(id, a) {
    const c = this.contest;
    if (a === 'join') c.join(id, !this.host.room().on, paceFor(this.host.data.onam)); else if (a === 'go') c.go(id); else if (a === 'leave') c.leave(id);
    else if (Array.isArray(a)) c.place(id, a[0], a[1]);
  }
  follow(o) {
    this.contest.follow(o);
    // Flowers just placed here stay in view until the host has had time to answer.
    const team = this.team, now = performance.now(); this.recent = this.recent.filter(r => now - r.at < 700);
    if (o?.phase === 'play' && team >= 0) for (const r of this.recent) this.contest.fill[team][r.cell] = r.flower;
  }
  // The room has opened or closed, so any contest from before does not count.
  roomChanged() { if (this.playing) { this.finish(); this.host.toast(t('onam.stopped')); } this.contest.reset(); this.was = 'off'; }

  near(x, z) { return Math.max(0, Math.min(...ONAM.pookalams.map(([a, b]) => Math.hypot(a - x, b - z))) - 3); }
  join() {
    if (this.contest.phase === 'play' && this.team < 0) { if (this.playing) this.finish(); return this.host.toast(t('onam.busy')); }
    $('o-result').hidden = true; this.recent = []; this.act('join'); this.waiting = 4; this.answered = false;
    if (!this.playing) { this.playing = true; $('onam').hidden = false; document.body.classList.add('working', 'festive'); this.host.enter({ x: ONAM.pookalams[0][0] + 2.4, z: ONAM.pookalams[0][1] - 3.4, turn: -2.5 }); }
    this.seen = -1;
  }
  quit() { if (this.contest.phase !== 'over' && this.team >= 0) this.act('leave'); this.finish(); }
  finish() {
    if (!this.playing) return;
    this.playing = false; $('onam').hidden = $('o-result').hidden = true; document.body.classList.remove('working', 'festive');
    this.host.camera.clearViewOffset(); this.seen = -1; this.host.leave();
  }
  choose(i) { this.flower = i; this.label(); }
  label() {
    [...$('o-flowers').children].forEach((b, i) => { b.setAttribute('aria-pressed', i === this.flower); b.setAttribute('aria-label', t(`onam.flowers.${NAMES[i]}`)); });
    $('o-name').textContent = this.contest.phase === 'play' && this.team >= 0 && this.contest.fill[this.team].every(f => f < 0) ? t('onam.first') : t(`onam.flowers.${NAMES[this.flower]}`);
  }
  place(cell) {
    const c = this.contest, now = performance.now(); if (c.phase !== 'play' || this.team < 0 || cell < 0 || now - (this.placedAt ?? 0) < 190) return;
    this.placedAt = now;
    const good = designCells(c.design)[cell] === this.flower;
    if (this.follows) { c.fill[this.team][cell] = this.flower; c.version++; this.recent.push({ cell, flower: this.flower, at: now }); } // Shown at once; the host's answer follows.
    (good ? this.host.sound.pick : this.host.sound.sad)(); this.act([cell, this.flower]);
  }

  update(dt, night) {
    const c = this.contest;
    if (this.follows) c.left = Math.max(0, c.left - dt); else c.update(dt);
    for (const { m } of this.carpets) m.material.color.setScalar(this.playing ? 1 : 1 - night * .55);
    for (const v of this.rivals) { v.root.visible = !c.teams[1].length; v.animate(0, true, dt); }
    if (this.playing) {
      if (this.team >= 0) this.answered = true;
      else if (!this.answered && (this.waiting -= dt) <= 0) { this.finish(); this.host.toast(t('onam.busy')); }
      else if (this.answered && c.phase !== 'over' && $('o-result').hidden) { this.finish(); this.host.toast(t('onam.stopped')); }
    }
    if (c.phase === 'over' && this.was === 'play' && this.playing && this.team >= 0) this.result();
    this.was = c.phase;
    if (c.version !== this.seen) { this.seen = c.version; this.draw(); }
    if (this.playing) { const s = Math.ceil(c.left); $('o-time').textContent = c.phase === 'gather' ? t('onam.starts', { n: s }) : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
  }
  draw() {
    const c = this.contest, idle = c.phase === 'off', goal = designCells(c.design), team = this.team;
    this.next = -1;
    if (c.phase === 'play' && team >= 0) { // Team mates start in different places.
      const from = Math.floor(CELLS * c.teams[team].indexOf(this.me) / c.teams[team].length);
      for (let i = 0; i < CELLS && this.next < 0; i++) { const k = (from + i) % CELLS; if (c.fill[team][k] !== goal[k]) this.next = k; }
    }
    this.carpets.forEach((p, i) => { paint(p.c, idle ? designCells(i ? 3 : 0) : c.fill[i], i === team ? this.next : -1, idle ? null : goal); p.map.needsUpdate = true; });
    if (!this.playing) return;
    paint($('o-goal'), goal); this.label();
    $('o-score').textContent = [0, 1].map(i => t('onam.score', { team: t(`onam.teams.${i}`), n: c.score(i) })).join('   ');
    $('o-wait').hidden = c.phase !== 'gather'; $('o-bar').hidden = c.phase !== 'play';
    if (c.phase === 'gather') { const names = id => { const r = this.host.room(), p = r.players.get(id); return id === this.me ? t('onam.you') : p ? nameOf(p) : '...'; };
      $('o-teams').replaceChildren(...[0, 1].map(i => { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = t(`onam.teams.${i}`); li.append(b, ` ${c.teams[i].map(names).join(', ') || t('onam.computer')}`); return li; })); }
  }
  result() {
    const c = this.contest, best = c.best, how = best < 0 ? 'draw' : best === this.team ? 'won' : 'lost', mine = c.score(this.team);
    const coins = how === 'lost' && mine < 50 ? 0 : how === 'draw' && mine < 50 ? 0 : PRIZE[how];
    if (how === 'won') { this.host.data.onam++; this.host.sound.cheer(); } else this.host.sound.good();
    $('o-how').textContent = t(best < 0 ? 'onam.draw' : 'onam.winner', { team: t(`onam.teams.${Math.max(0, best)}`) });
    $('o-more').textContent = [0, 1].map(i => t('onam.score', { team: t(`onam.teams.${i}`), n: c.score(i) })).join(', ');
    $('o-coins').textContent = coins ? t('onam.prize', { n: coins }) : t('onam.half'); $('o-result').hidden = false;
    this.host.earn(coins);
  }
  // Looks down on this team's pookalam, fitted between the panels at the top and the bottom.
  aim(camera) {
    const p = this.carpets[Math.max(0, this.team)], w = innerWidth, h = innerHeight, low = h <= 420, top = low ? 14 : Math.min(200, h * .27), bottom = low ? 84 : 150, tilt = 1.18;
    const v = Math.tan(camera.fov * Math.PI / 360), side = low ? 300 : 24, d = R * 1.03 / Math.min(v * (h - top - bottom) / h, v * camera.aspect * (w - side) / w) + 1;
    camera.position.set(p.x - Math.cos(tilt) * d, Math.sin(tilt) * d, p.z); camera.lookAt(p.x, 0, p.z);
    camera.setViewOffset(w, h, 0, Math.round((bottom - top) / 2), w, h);
  }
}
