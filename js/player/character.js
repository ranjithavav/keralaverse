import * as T from 'three';
import { add, bake, ball, box, cyl, group, rbox } from '../engine/shapes.js';
import { ITEMS } from '../game/items.js';

const HAIR = 0x1c1614, GOLD = 0xe0a526, WHITE = 0xfafafa, DARK = 0x23282c;
const shade = (c, k) => new T.Color(c).multiplyScalar(k).getHex(), DOWN = new T.Vector3(0, -1, 0);
const UPPER = .52, LOWER = .56; // Shoulder to elbow, and elbow to palm.
const arc = (p, x, y, z, r, thick, long, c) => { const m = add(p, new T.TorusGeometry(r, thick, 5, 10, long), c, x, y, z); m.rotation.z = -Math.PI / 2 - long / 2; return m; };

export class Character {
  constructor({ shirt = 0xd8a72c, skin = 0xb87a50, pants = 0x34404f, mundu = false, sari = 0, skirt = 0, hair = sari ? 'long' : 'short', face = sari ? 'none' : 'moustache', extra = 'none', items = [] } = {}) {
    const robe = sari || skirt || (mundu && WHITE), bare = shirt === skin, her = hair === 'long' || hair === 'bun', trim = shade(shirt, .78);
    this.root = new T.Group(); this.root.rotation.order = 'YXZ'; // Turned first, then tilted.
    const body = new T.Group();
    rbox(body, 0, 1.76, 0, 1.06, 1.14, .6, .2, shirt, .9); cyl(body, 0, 2.36, 0, .21, .22, skin, .2, 12);
    if (bare) { for (const k of [-1, 1]) { ball(body, k * .22, 2, .25, .2, .14, .07, shade(skin, 1.06)); ball(body, k * .22, 1.97, .315, .03, .03, .01, shade(skin, .7)); } ball(body, 0, 1.45, .285, .03, .03, .01, shade(skin, .6)); }
    else if (sari) cyl(body, 0, 2.31, 0, .3, .05, trim, .25, 14);
    else { // A shirt with a collar, buttons and a pocket.
      for (const k of [-1, 1]) { const c = rbox(body, k * .15, 2.3, .2, .24, .13, .13, .05, trim); c.rotation.set(-.5, 0, k * .55); } cyl(body, 0, 2.32, -.02, .29, .12, trim, .25, 12);
      box(body, 0, 1.78, .3, .07, .92, .012, trim); for (let i = 0; i < 4; i++) ball(body, 0, 2.05 - i * .21, .31, .025, .025, .012, WHITE); rbox(body, .27, 1.98, .292, .24, .22, .03, .015, trim);
    }
    const h = group(body, 0, 2.75, 0);
    this.face(h, skin, face, her, sari); this.hairOn(h, hair, extra === 'cap');
    if (sari) { // The end of the saree goes over one shoulder and falls behind.
      for (const [z, turn] of [[.31, .62], [-.31, -.62]]) { const s = rbox(body, .02, 1.85, z, .4, 1.12, .06, .03, sari); s.rotation.z = turn; for (const k of [-.18, .18]) { const e = box(s.parent, .02 + Math.cos(turn) * k, 1.85 + Math.sin(turn) * k, z + Math.sign(z) * .035, .045, 1.04, .012, GOLD); e.rotation.z = turn; } }
      rbox(body, -.36, 2.27, 0, .4, .1, .66, .05, sari).rotation.z = .16; rbox(body, -.34, 1.5, -.36, .42, 1.2, .07, .03, sari, 1.1); box(body, -.34, .93, -.38, .47, .07, .06, GOLD);
    }
    if (extra === 'glasses') { for (const k of [-1, 1]) { add(h, new T.TorusGeometry(.14, .022, 5, 14), DARK, k * .18, .06, .43); box(h, k * .37, .09, .2, .025, .035, .46, DARK); } box(h, 0, .09, .44, .09, .03, .03, DARK); }
    if (extra === 'cap') { rbox(h, 0, .37, -.02, .88, .36, .88, .17, 0x24507d); const v = cyl(h, 0, .25, .4, .36, .05, 0x1c3f63, .36, 16); v.scale.z = 1.1; ball(h, 0, .56, -.02, .05, .03, .05, 0x1c3f63); }
    if (extra === 'thorthu') { for (const k of [-1, 1]) { rbox(body, k * .33, 1.9, .32, .25, .95, .07, .03, WHITE); box(body, k * .33, 1.5, .355, .25, .08, .02, 0xb32d4e); } rbox(body, 0, 2.31, -.06, .92, .12, .7, .05, WHITE); }
    if (robe) this.robeOn(body, robe, sari, skirt, skin);
    else { rbox(body, 0, 1.2, 0, .94, .28, .56, .12, pants); box(body, 0, 1.32, 0, .95, .09, .57, 0x3a2a1c); rbox(body, 0, 1.32, .285, .14, .11, .03, .012, GOLD); }
    // Things from the malls. What is in the hand is kept apart, so it can be put away.
    const held = new T.Group();
    for (const id of items) ITEMS[id].make(ITEMS[id].place === 'hand' ? held : body);
    this.root.add(bake(body));
    if (held.children.length) { this.held = bake(held); this.root.add(this.held); }
    this.limbs = [];
    for (const k of [-1, 1]) {
      const arm = new T.Group(), fore = new T.Group();
      rbox(arm, 0, -.3, 0, .29, .62, .32, .13, skin); rbox(arm, 0, -.11, 0, .4, .5, .44, .17, bare ? skin : shirt, 1.04); if (!bare) rbox(arm, 0, -.34, 0, .4, .08, .44, .035, sari ? GOLD : trim);
      rbox(fore, 0, -.2, 0, .28, .5, .3, .12, skin, .8); rbox(fore, 0, -.53, .02, .2, .27, .26, .09, skin, .85); ball(fore, -k * .1, -.47, .12, .055, .11, .065, skin); if (her) add(fore, new T.TorusGeometry(.135, .025, 5, 12), k > 0 ? GOLD : 0xc8402a, 0, -.36, 0).rotation.x = Math.PI / 2;
      this.limb(arm, k * .7, 2.18, k, true, fore, UPPER);
      if (robe) continue;
      const leg = new T.Group(), shin = new T.Group();
      rbox(leg, 0, -.26, 0, .45, .72, .5, .17, pants, .92);
      rbox(shin, 0, -.21, 0, .41, .56, .45, .15, pants, .94); rbox(shin, 0, -.51, .08, .4, .2, .64, .09, 0x6b4428); rbox(shin, 0, -.585, .08, .43, .07, .68, .03, 0x3a2418);
      this.limb(leg, k * .26, 1.2, -k, false, shin, .58);
    }
    this.robe = !!robe;
    this.phase = 0; this.swing = 0;
  }
  face(h, skin, face, her, sari) {
    rbox(h, 0, 0, 0, .78, .8, .76, .27, skin, .92); const lip = shade(skin, .55);
    for (const k of [-1, 1]) {
      ball(h, k * .4, -.02, 0, .06, .12, .09, skin); ball(h, k * .43, -.02, .015, .03, .07, .05, shade(skin, .8));
      ball(h, k * .17, .06, .35, .095, .085, .04, WHITE); ball(h, k * .165, .055, .375, .055, .062, .03, 0x3a2214); ball(h, k * .165, .055, .395, .03, .035, .015, 0x0c0a09); ball(h, k * .165 + .02, .08, .405, .013, .013, .008, 0xffffff);
      const b = rbox(h, k * .175, .2, .372, .2, her ? .035 : .05, .04, .016, HAIR); b.rotation.z = -k * (her ? .02 : .1); if (her) rbox(h, k * .18, .135, .378, .21, .028, .03, .012, HAIR).rotation.z = k * .06;
      if (her) ball(h, k * .42, -.17, .03, .035, .05, .035, GOLD);
    }
    ball(h, 0, -.055, .385, .062, .085, .06, shade(skin, .94)); arc(h, 0, -.12, .372, .13, her ? .026 : .02, 1.7, her ? 0xa8323a : lip);
    if (sari) ball(h, 0, .24, .378, .032, .032, .012, 0xc8202a);
    if (face !== 'none') for (const k of [-1, 1]) { const m = ball(h, k * .1, -.145, .385, .12, .042, .035, HAIR); m.rotation.z = -k * .22; }
    if (face === 'beard') { rbox(h, 0, -.33, .06, .74, .22, .7, .11, HAIR, .82); for (const k of [-1, 1]) rbox(h, k * .355, -.14, .06, .08, .42, .46, .035, HAIR); }
  }
  hairOn(h, hair, cap) {
    if (hair === 'none') return;
    if (!cap) { rbox(h, 0, .34, -.04, .86, .3, .84, .15, HAIR); if (hair === 'short') for (let i = 0; i < 5; i++) ball(h, -.28 + i * .14, .3 + i * .012, .33, .11, .1, .1, HAIR, true); else for (const k of [-1, 1]) { const m = ball(h, k * .22, .3, .31, .22, .085, .09, HAIR); m.rotation.z = -k * .45; } }
    rbox(h, 0, .08, -.29, .86, .62, .28, .12, HAIR); for (const k of [-1, 1]) rbox(h, k * .39, .14, -.1, .08, .34, .4, .035, HAIR);
    const flower = (x, y, z) => ball(h, x, y, z, .055, .055, .05, WHITE);
    if (hair === 'long') { for (let i = 0; i < 7; i++) ball(h, 0, -.12 - i * .15, -.44 - Math.sin(i * .5) * .04, .17 - i * .014, .115, .13 - i * .008, HAIR); ball(h, 0, -1.12, -.42, .075, .13, .07, HAIR); cyl(h, 0, -1.03, -.42, .075, .06, 0xc8402a, .075, 8); for (let i = 0; i < 7; i++) flower(-.24 + i * .08, .08 - Math.sin(i / 6 * Math.PI) * .1, -.47); }
    if (hair === 'bun') { ball(h, 0, .16, -.52, .25, .24, .2, HAIR); for (let i = 0; i < 10; i++) { const a = i * .628; flower(Math.cos(a) * .24, .16 + Math.sin(a) * .23, -.47); } }
  }
  robeOn(body, robe, sari, skirt, skin) {
    const dark = shade(robe, .88), wide = skirt ? 1.42 : 1.12;
    rbox(body, 0, .74, 0, .98, 1.16, .64, .16, robe, wide); rbox(body, 0, 1.3, 0, .97, .14, .63, .05, sari ? robe : dark);
    const hem = rbox(body, 0, .23, 0, .98 * wide * .985, .14, .64 * wide * .985, .05, GOLD);
    if (skirt) { hem.position.y = .25; for (let i = -3; i <= 3; i++) { const f = box(body, i * .16, .74, .345 + Math.abs(i) * -.004, .025, .98, .02, dark); f.rotation.set(-.13, 0, i * .055); } }
    else if (sari) for (let i = 0; i < 5; i++) { const f = rbox(body, -.14 + i * .07, .76, .345, .05, 1.0, .05, .02, i % 2 ? robe : dark); f.rotation.x = -.035; }
    else { box(body, .16, .76, .347, .025, 1.02, .015, dark).rotation.x = -.035; box(body, .1, .76, .35, .05, 1.02, .012, GOLD).rotation.x = -.035; } // The open edge of the mundu.
    for (const k of [-1, 1]) { rbox(body, k * .23, .09, .12, .27, .14, .5, .06, skin); rbox(body, k * .23, .025, .12, .32, .05, .58, .02, 0x5a3a26); box(body, k * .23, .15, .2, .3, .05, .07, 0x5a3a26); }
  }
  // Takes the character away for good.
  remove() { this.root.removeFromParent(); this.root.traverse(m => m.geometry?.dispose()); }
  // Moves the hands while speaking.
  gesture(now) { this.limbs.filter(l => l.arm).forEach(({ m, low }, i) => { m.rotation.x = -.35 + Math.sin(now / 170 + i * 2) * .2; low.rotation.x = -.95 + Math.sin(now / 210 + i * 2.4) * .35; }); }
  // Folds both hands in front of the chest and bows a little. k: 0 is not at all, 1 is fully. Call it after animate().
  pray(k) {
    this.root.rotation.x = k * .1; if (this.held) this.held.visible = !k;
    if (k) for (const s of [-1, 1]) this.reach(s, s * .085, 2.02, .6, k);
  }
  arm(s) { return this.limbs.find(l => l.arm && l.m.position.x * s > 0); }
  // The arm that eats, and where things in its hand are fixed. The palm is at y -.55 of palm().
  hand() { return this.arm(-1).m; }
  palm() { return this.arm(-1).low; }
  // Puts the palm of one arm (-1 or 1) at a place measured from the feet, bending the elbow. k mixes it with the pose before.
  reach(s, x, y, z, k = 1) {
    const { m, low } = this.arm(s), way = new T.Vector3(x, y, z).sub(m.position), far = Math.min(way.length(), UPPER + LOWER - .01); way.normalize();
    const a = Math.acos(T.MathUtils.clamp((UPPER ** 2 + far ** 2 - LOWER ** 2) / (2 * UPPER * far), -1, 1)), out = new T.Vector3(s * .7, -1, -.25); out.addScaledVector(way, -out.dot(way)).normalize();
    const up = way.clone().multiplyScalar(Math.cos(a)).addScaledVector(out, Math.sin(a)), down = way.multiplyScalar(far).addScaledVector(up, -UPPER).normalize(), q = new T.Quaternion().setFromUnitVectors(DOWN, up), r = new T.Quaternion().setFromUnitVectors(DOWN, down).premultiply(q.clone().invert());
    m.quaternion.slerp(q, k); low.quaternion.slerp(r, k);
  }
  sit() { this.root.rotation.x = 0; if (this.held) this.held.visible = false; for (const { m, low, arm } of this.limbs) { m.rotation.set(arm ? -.75 : -1.5, 0, 0); low.rotation.set(arm ? -.6 : 1.35, 0, 0); } }
  // low: the part after the elbow or knee, which is long away from the top.
  limb(parts, x, y, side, arm, lower, long) {
    const m = bake(parts), low = bake(lower); low.position.y = -long; m.add(low);
    m.position.set(x, y, 0);
    this.root.add(m);
    this.limbs.push({ m, low, side, arm });
  }
  // Swimming at the surface: upright while still, flat with long arm strokes while moving.
  swim(x, z, level, heading, speed, dt) {
    if (this.held) this.held.visible = false;
    const goal = Math.min(1, speed / 2.5); this.flat = (this.flat ?? 0) + (goal - (this.flat ?? 0)) * Math.min(1, dt * 5);
    const f = this.flat, k = this.root.scale.y; this.phase += dt * (2.2 + f * 4); this.swing = 0;
    this.root.position.set(x - Math.sin(heading) * 1.4 * f, level + (-2.05 + f * 1.62) * k + Math.sin(this.phase * .5) * .07, z - Math.cos(heading) * 1.4 * f); this.root.rotation.set(.1 + f * 1.2, heading, 0);
    for (const { m, low, side, arm } of this.limbs) { m.rotation.set(arm ? f > .5 ? (this.phase + (side > 0 ? Math.PI : 0)) % (Math.PI * 2) - Math.PI : -1 + Math.sin(this.phase + side) * .4 : Math.sin(this.phase * 2.4) * side * .32, 0, 0); low.rotation.set(arm ? -.25 : .2 + Math.sin(this.phase * 2.4 + 1) * side * .15, 0, 0); }
  }
  animate(speed, grounded, dt) {
    this.root.rotation.x = this.flat = 0;
    if (this.held) this.held.visible = true;
    this.phase += speed * dt * 1.25;
    const target = grounded ? Math.min(1, speed / 11) * .95 : .7;
    this.swing += (target - this.swing) * Math.min(1, dt * 12);
    const s = grounded ? Math.sin(this.phase) : 1, c = grounded ? Math.cos(this.phase) : 0, w = this.swing;
    for (const { m, low, side, arm } of this.limbs) { m.rotation.set(side * s * w, 0, arm ? Math.sign(m.position.x) * .06 : 0); low.rotation.set(arm ? -.14 - w * .75 : Math.max(0, side * -c) * w * 1.25 + (grounded ? 0 : .5), 0, 0); }
  }
}
