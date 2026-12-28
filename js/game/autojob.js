import * as T from 'three';
import { bake, box } from '../engine/shapes.js';
import { Character } from '../player/character.js';
import { STOPS, route } from '../world/roads.js';

// Tuned for about 50 coins a minute. Change the numbers here to rebalance the job.
export const FARE = { base: 8, perMetre: .08, tip: 6, late: .5 };
const TIME = { base: 12, metresPerSecond: 7 }, NEAR = 5.5, SLOW = 1.2, ARROWS = 12;
export const PEOPLE = [
  ['Anu', { shirt: 0x2d8a74, sari: 0xf8efd8, skin: 0xd19a6b }], ['Joseph', { shirt: 0xf3efe2, mundu: true, skin: 0x8f5a38 }], ['Fathima', { shirt: 0x6d4aa0, sari: 0x8d6cc0 }],
  ['Biju', { shirt: 0x2f7fb8, skin: 0x8f5a38 }], ['Meera', { shirt: 0xb32d4e, sari: 0x2c5f9e }], ['Rahul', { shirt: 0x3a8f5a, skin: 0xd19a6b }],
  ['Lakshmi', { shirt: 0xe0752a, sari: 0xf0d27a, skin: 0x8f5a38 }], ['Hari', { shirt: 0xc8402a, mundu: true }]
];
export const fareFor = metres => Math.round(FARE.base + metres * FARE.perMetre);
export const timeFor = metres => Math.round(TIME.base + metres / TIME.metresPerSecond);

export class AutoJob {
  // events: board(name, stop), paid({ name, total, tip, late })
  constructor(scene, auto, events, random = Math.random) {
    Object.assign(this, { scene, auto, events, random, state: 'off', path: null, leaving: [], cast: new Map(), hop: 0 });
    this.beacon = new T.Mesh(new T.CylinderGeometry(2.6, 2.6, 5, 28, 1, true), new T.MeshBasicMaterial({ color: 0xffc93c, transparent: true, opacity: .32, side: T.DoubleSide, depthWrite: false }));
    this.beacon.position.y = 2.5; this.beacon.visible = false;
    const chevron = new T.Group();
    for (const k of [-1, 1]) box(chevron, k * .42, 0, 0, .34, .04, 1.35, 0xffc93c).rotation.y = -k * .75;
    this.arrows = new T.InstancedMesh(bake(chevron).children[0].geometry, new T.MeshBasicMaterial({ color: 0xffc93c }), ARROWS);
    this.arrows.frustumCulled = false; this.arrows.count = 0;
    scene.add(this.beacon, this.arrows);
  }
  pick(list) { return list[Math.floor(this.random() * list.length)]; }
  far(least) {
    const all = STOPS.filter(s => s !== this.stop).map(s => ({ s, d: route(this.auto.x, this.auto.z, s).length }));
    const ok = all.filter(o => o.d >= least);
    return this.pick(ok).s;
  }
  start() { if (this.state === 'off') this.call(); }
  // Leaving the auto cancels a pickup, but not a trip that has begun.
  leave() { if (this.state === 'pickup') { this.person.root.visible = false; this.clear(); } }
  // A friend has taken the auto, so whoever was in it or waiting for it goes.
  cancel() { if (this.state === 'off') return; this.person.root.visible = false; this.clear(); }
  // Makes room on the back seat when friends ride too.
  squeeze(n) { if (this.state !== 'ride') return; const r = this.person.root, low = this.person.robe; r.scale.setScalar(n ? .62 : .76); r.position.set(n ? -.74 : -.45, n ? (low ? .75 : 1.1) : low ? .55 : .95, -1.3); }
  clear() { this.state = 'off'; this.path = null; this.beacon.visible = false; this.arrows.count = 0; }

  call() {
    const [name, look] = this.pick(PEOPLE.filter(([n]) => n !== this.name && !this.leaving.some(l => l.name === n)));
    if (!this.cast.has(name)) { const c = new Character(look); this.scene.add(c.root); this.cast.set(name, c); }
    this.name = name; this.person = this.cast.get(name);
    // The first passenger is close by, so new players start quickly.
    const near = STOPS.map(s => ({ s, d: route(this.auto.x, this.auto.z, s).length })).filter(o => o.d > 15).sort((a, b) => a.d - b.d);
    this.stop = this.pick(near.slice(0, 3)).s;
    this.place(this.stop);
    this.state = 'pickup'; this.aim();
  }
  place(stop) {
    const r = this.person.root;
    this.scene.add(r); r.visible = true; r.scale.setScalar(1);
    r.position.set(stop.px, 0, stop.pz);
    r.rotation.y = Math.atan2(stop.x - stop.px, stop.z - stop.pz);
    this.person.animate(0, true, 1);
  }
  aim() { this.beacon.visible = true; this.beacon.position.x = this.stop.x; this.beacon.position.z = this.stop.z; this.refresh = 0; }

  update(dt, driving) {
    for (const l of this.leaving) if ((l.t -= dt) <= 0 && l.person !== this.person) l.person.root.visible = false;
    this.leaving = this.leaving.filter(l => l.t > 0);
    if (this.state === 'off') return;
    if (this.state === 'ride') this.time -= dt;
    this.beacon.material.opacity = .26 + Math.sin(performance.now() / 260) * .08;
    this.refresh -= dt;
    if (this.refresh <= 0) { this.refresh = .15; this.path = route(this.auto.x, this.auto.z, this.stop); this.lay(); }
    if (!driving || Math.abs(this.auto.speed) > SLOW || Math.hypot(this.auto.x - this.stop.x, this.auto.z - this.stop.z) > NEAR) return;
    if (this.state === 'pickup') this.board(); else this.arrive();
  }
  board() {
    const r = this.person.root;
    this.auto.shell.add(r);
    r.scale.setScalar(.76); r.rotation.y = 0;
    r.position.set(-.45, this.person.robe ? .55 : .95, -1.3);
    this.person.sit();
    this.stop = this.far(60);
    this.metres = route(this.auto.x, this.auto.z, this.stop).length;
    this.fare = fareFor(this.metres); this.limit = this.time = timeFor(this.metres);
    this.state = 'ride'; this.aim();
    this.events.board(this.name, this.stop.name);
  }
  arrive() {
    const late = this.time <= 0, tip = late ? 0 : Math.round(FARE.tip * Math.min(1, this.time / this.limit * 2));
    const total = (late ? Math.round(this.fare * FARE.late) : this.fare) + tip;
    this.place(this.stop);
    this.leaving.push({ name: this.name, person: this.person, t: 8 });
    this.events.paid({ name: this.name, total, tip, late });
    this.call();
  }
  // Arrows on the left lane, pointing along the route.
  lay() {
    const M = new T.Object3D(), pts = this.path.points;
    let n = 0, skip = 5;
    for (let i = 1; i < pts.length && n < ARROWS; i++) {
      const [ax, az] = pts[i - 1], [bx, bz] = pts[i], len = Math.hypot(bx - ax, bz - az);
      if (len < .01) continue;
      const fx = (bx - ax) / len, fz = (bz - az) / len;
      let d = skip;
      for (; d < len - 1 && n < ARROWS; d += 7) {
        M.position.set(ax + fx * d + fz * 1.6, .1, az + fz * d - fx * 1.6);
        M.rotation.y = Math.atan2(fx, fz); M.updateMatrix(); this.arrows.setMatrixAt(n++, M.matrix);
      }
      skip = Math.max(3, d - len);
    }
    this.arrows.count = n; this.arrows.instanceMatrix.needsUpdate = true;
  }
}
