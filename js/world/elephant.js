// An elephant facing +z. The trunk and ears are kept apart, so they can move.
import * as T from 'three';
import { add, bake, box, cyl, group } from '../engine/shapes.js';

const SKIN = 0x6d6b71, DARK = 0x57555c, PINK = 0x8a736c, IVORY = 0xf6ecd2, GOLD = 0xe0a526, RED = 0xc8402a;
const ball = (p, x, y, z, a, b, c, color) => { const m = add(p, new T.SphereGeometry(1, ...(b < .2 ? [7, 5] : [12, 8])), color, x, y, z); m.scale.set(a, b, c); return m; };

// A smooth round shape along a curve, for legs, tusks and the trunk. Each point is [x, y, z, thickness].
export function limb(p, points, color, steps = 8, sides = 9) {
  const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z))), pos = [], idx = [], side = new T.Vector3(1, 0, 0), a = new T.Vector3(), b = new T.Vector3(), last = points.length - 1;
  for (let i = 0; i <= steps; i++) {
    const at = i / steps * last, n = Math.min(last - 1, Math.floor(at)), r = points[n][3] + (points[n + 1][3] - points[n][3]) * (at - n), c = curve.getPoint(i / steps), way = curve.getTangent(i / steps);
    b.crossVectors(way, side).normalize(); a.crossVectors(b, way).normalize();
    for (let j = 0; j < sides; j++) { const t = j / sides * Math.PI * 2; pos.push(c.x + r * (a.x * Math.cos(t) + b.x * Math.sin(t)), c.y + r * (a.y * Math.cos(t) + b.y * Math.sin(t)), c.z + r * (a.z * Math.cos(t) + b.z * Math.sin(t))); }
    if (i) for (let j = 0; j < sides; j++) { const k = (j + 1) % sides, u = (i - 1) * sides, w = i * sides; idx.push(u + j, u + k, w + j, w + j, u + k, w + k); }
  }
  const end = curve.getPoint(1); pos.push(end.x, end.y, end.z); for (let j = 0; j < sides; j++) idx.push(steps * sides + j, steps * sides + (j + 1) % sides, (steps + 1) * sides);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return add(p, g, color);
}

export function elephantBody(g, dressed = false) {
  for (const k of [-1, 1]) {
    limb(g, [[k * .2, 3.7, .8, .3], [k * .58, 2.9, 1.15, .66], [k * .75, 2, 1.35, .57], [k * .78, 1.15, 1.4, .47], [k * .78, .4, 1.38, .46], [k * .78, 0, 1.4, .54]], SKIN);
    limb(g, [[k * .2, 3.8, -.8, .4], [k * .55, 2.9, -1.1, .8], [k * .74, 2, -1.25, .66], [k * .78, 1.2, -1.32, .48], [k * .78, .5, -1.52, .44], [k * .78, 0, -1.5, .54]], SKIN);
    for (const z of [1.4, -1.5]) for (const t of [-.95, -.32, .32, .95]) ball(g, k * .78 + Math.sin(t) * .5, .13, z + Math.cos(t) * .5, .12, .13, .09, IVORY);
  }
  ball(g, 0, 3, -.05, 1.42, 1.3, 2.4, SKIN); ball(g, 0, 3.6, -.3, 1.1, .85, 1.7, SKIN);
  ball(g, 0, 3.75, 2.45, .92, 1, .85, SKIN); for (const k of [-.36, .36]) ball(g, k, 4.45, 2.4, .5, .42, .5, SKIN);
  for (const k of [-1, 1]) { box(g, k * .72, 3.85, 3.02, .14, .14, .1, 0x1c1614); limb(g, [[k * .36, 3.5, 2.6, .3], [k * .46, 3.05, 3, .25], [k * .5, 2.7, 3.3, .2]], SKIN, 4, 8); limb(g, [[k * .46, 3, 3.05, .15], [k * .52, 2.5, 3.5, .15], [k * .6, 2.22, 4, .12], [k * .62, 2.24, 4.45, .08], [k * .56, 2.48, 4.85, .015]], IVORY, 10, 8); }
  limb(g, [[0, 3.7, -2.05, .16], [0, 3.2, -2.5, .11], [0, 2.3, -2.62, .07], [0, 1.5, -2.55, .06]], SKIN, 7, 6); limb(g, [[0, 1.6, -2.55, .05], [0, 1.35, -2.54, .13], [0, 1.02, -2.52, .02]], 0x1c1614, 4, 6);
  if (!dressed) { const rope = add(g, new T.TorusGeometry(1, .07, 6, 20), 0x8a6530, 0, 3.05, 1.72); rope.scale.set(1.08, 1, 1); rope.rotation.x = .12; return; }
  // The nettipattam: a golden shield on the forehead, with rows of domes and red tassels.
  const n = group(g, 0, 3.72, 3.37); n.rotation.x = -.26;
  for (const [y, w] of [[.85, 1.05], [.5, 1.2], [.15, 1.05], [-.2, .8], [-.55, .52], [-.85, .28]]) { box(n, 0, y, 0, w, .36, .1, GOLD); for (let i = 0, k = Math.round(w / .24); i < k; i++) ball(n, (i - (k - 1) / 2) * .22, y, .08, .08, .08, .06, 0xffe08a); box(n, -w / 2 - .04, y, 0, .08, .34, .12, RED); box(n, w / 2 + .04, y, 0, .08, .34, .12, RED); }
  for (let i = 0; i < 11; i++) { const a = -1.3 + i * .26; ball(g, Math.sin(a) * 1.35, 2.9 - Math.cos(a) * 1.25, 1.3, .13, .13, .13, GOLD); }
  box(g, 0, 4.36, -.3, 2, .12, 2.6, RED); for (const k of [-1, 1]) { box(g, k * 1.2, 3.85, -.3, .1, 1.1, 2.6, RED); box(g, k * 1.24, 3.36, -.3, .1, .14, 2.7, GOLD); }
}
export function trunk(g) { limb(g, [[0, .45, -.55, .3], [0, 0, -.08, .45], [0, -.55, .1, .38], [0, -1.4, .2, .29], [0, -2.2, .32, .21], [0, -2.68, .6, .16], [0, -2.72, .95, .13]], SKIN, 14, 10); for (let i = 0; i < 6; i++) add(g, new T.TorusGeometry(.375 - i * .032, .022, 4, 10), DARK, 0, -.55 - i * .3, .11 + i * .028).rotation.x = Math.PI / 2; }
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
