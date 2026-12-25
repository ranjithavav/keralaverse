// An elephant facing +z. The trunk and ears are kept apart, so they can move.
import * as T from 'three';
import { add, bake, box, cyl, group } from '../engine/shapes.js';

const SKIN = 0x5b5a5f, DARK = 0x4b4a50, PINK = 0x8a736c, IVORY = 0xf6ecd2, GOLD = 0xe0a526, RED = 0xc8402a;
const ball = (p, x, y, z, a, b, c, color) => { const m = add(p, new T.SphereGeometry(1, 12, 8), color, x, y, z); m.scale.set(a, b, c); return m; };

export function elephantBody(g, dressed = false) {
  for (const [x, z] of [[-.78, 1.35], [.78, 1.35], [-.78, -1.4], [.78, -1.4]]) { cyl(g, x, 1.1, z, .5, 2.2, SKIN, .56, 9); cyl(g, x, .1, z, .54, .2, DARK, .54, 9); for (const k of [-.2, 0, .2]) box(g, x + k, .12, z + .5, .13, .16, .1, IVORY); }
  ball(g, 0, 3, -.05, 1.42, 1.3, 2.4, SKIN); ball(g, 0, 3.6, -.3, 1.1, .85, 1.7, SKIN);
  ball(g, 0, 3.75, 2.45, .92, 1, .85, SKIN); for (const k of [-.36, .36]) ball(g, k, 4.45, 2.4, .5, .42, .5, SKIN);
  for (const k of [-1, 1]) { box(g, k * .72, 3.85, 3.02, .14, .14, .1, 0x1c1614); cyl(g, k * .5, 2.75, 3.35, .15, 1, IVORY, .1, 7).rotation.x = -.7; cyl(g, k * .5, 2.6, 3.9, .1, .55, IVORY, .02, 7).rotation.x = -1.25; }
  cyl(g, 0, 2.6, -2.5, .07, 1.7, DARK, .1, 6).rotation.x = .14; box(g, 0, 1.7, -2.62, .2, .4, .2, 0x1c1614);
  if (!dressed) { cyl(g, 0, 2.5, 1.9, .62, .12, 0x8a6530, .62, 10).rotation.x = .5; return; }
  // The nettipattam: a golden shield on the forehead, with rows of domes and red tassels.
  const n = group(g, 0, 3.72, 3.3); n.rotation.x = -.16;
  for (const [y, w] of [[.85, 1.05], [.5, 1.2], [.15, 1.05], [-.2, .8], [-.55, .52], [-.85, .28]]) { box(n, 0, y, 0, w, .36, .1, GOLD); for (let i = 0, k = Math.round(w / .24); i < k; i++) ball(n, (i - (k - 1) / 2) * .22, y, .08, .08, .08, .06, 0xffe08a); box(n, -w / 2 - .04, y, 0, .08, .34, .12, RED); box(n, w / 2 + .04, y, 0, .08, .34, .12, RED); }
  for (let i = 0; i < 11; i++) { const a = -1.3 + i * .26; ball(g, Math.sin(a) * 1.35, 2.9 - Math.cos(a) * 1.25, 1.3, .13, .13, .13, GOLD); }
  box(g, 0, 4.36, -.3, 2, .12, 2.6, RED); for (const k of [-1, 1]) { box(g, k * 1.2, 3.85, -.3, .1, 1.1, 2.6, RED); box(g, k * 1.24, 3.36, -.3, .1, .14, 2.7, GOLD); }
}
export function trunk(g) { let y = 0, z = .1; for (let i = 0; i < 7; i++) { cyl(g, 0, y - .22, z, .34 - i * .032, .52, i % 2 ? DARK : SKIN, .37 - i * .032, 8).rotation.x = i > 4 ? -.55 * (i - 4) : .06; y -= .42; z += i > 4 ? .24 : .02; } }
export function ear(g, k) { const e = ball(g, k * .55, -.25, -.1, .72, .95, .1, SKIN); e.rotation.y = k * .3; ball(g, k * .5, -.3, -.02, .5, .7, .09, PINK).rotation.y = k * .3; }
export const TRUNK = [0, 3.35, 3.05], EAR = [.75, 4, 2.2];

export class Elephant {
  constructor(scene, x, z, turn, y = 0) {
    this.x = x; this.z = z; this.turn = turn; this.eat = this.wash = 0; this.at = Math.random() * 9;
    const part = make => { const g = new T.Group(); make(g); return bake(g); };
    this.root = part(g => elephantBody(g)); this.root.position.set(x, y, z); this.root.rotation.y = turn;
    this.trunk = part(trunk); this.trunk.position.set(...TRUNK); this.root.add(this.trunk);
    this.ears = [-1, 1].map(k => { const e = part(g => ear(g, k)); e.position.set(k * EAR[0], EAR[1], EAR[2]); this.root.add(e); return e; });
    scene.add(this.root);
  }
  // In front of its head, where people stand to feed it.
  get head() { return { x: this.x + Math.sin(this.turn) * 4.6, z: this.z + Math.cos(this.turn) * 4.6 }; }
  update(dt) {
    this.at += dt; this.eat = Math.max(0, this.eat - dt); this.wash = Math.max(0, this.wash - dt);
    const goal = this.wash > 0 ? -2.3 + Math.sin(this.at * 5) * .15 : this.eat > 1 ? -.9 + Math.sin(this.at * 3) * .2 : this.eat > 0 ? .5 : Math.sin(this.at * .9) * .12;
    this.trunk.rotation.x += (goal - this.trunk.rotation.x) * Math.min(1, dt * 4); this.trunk.rotation.z = Math.sin(this.at * .7) * .1;
    this.ears.forEach((e, i) => { e.rotation.y = (i ? -1 : 1) * (.25 + Math.max(0, Math.sin(this.at * 1.8)) * .45); });
  }
}
