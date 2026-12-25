import * as T from 'three';
import { bake, box, group } from '../engine/shapes.js';
import { ITEMS } from '../game/items.js';

const HAIR = 0x1c1614, GOLD = 0xe0a526, WHITE = 0xfafafa;

export class Character {
  constructor({ shirt = 0xd8a72c, skin = 0xb87a50, pants = 0x34404f, mundu = false, sari = 0, skirt = 0, hair = sari ? 'long' : 'short', face = sari ? 'none' : 'moustache', extra = 'none', items = [] } = {}) {
    const robe = sari || skirt || (mundu && WHITE);
    this.root = new T.Group(); this.root.rotation.order = 'YXZ'; // Turned first, then tilted.
    const body = new T.Group();
    box(body, 0, 1.75, 0, 1.1, 1.1, .6, shirt);
    const h = group(body, 0, 2.75, 0);
    box(h, 0, 0, 0, .8, .8, .8, skin);
    if (hair !== 'none') { box(h, 0, .38, -.04, .88, .26, .9, HAIR); box(h, 0, .1, -.4, .88, .5, .14, HAIR); }
    for (const k of [-1, 1]) {
      box(h, k * .18, .06, .41, .1, .18, .02, HAIR);
      box(h, k * .14, -.22, .41, .06, .09, .02, 0x6e2f25);
    }
    box(h, 0, -.27, .41, .24, .05, .02, 0x6e2f25);
    if (hair === 'long') { box(h, 0, -.35, -.45, .42, 1.1, .2, HAIR); box(h, 0, .1, -.52, .5, .16, .14, WHITE); }
    if (hair === 'bun') { box(h, 0, .2, -.6, .46, .46, .34, HAIR); box(h, 0, .2, -.5, .56, .56, .1, WHITE); }
    if (sari) box(body, .05, 1.8, .31, .32, 1.25, .04, GOLD).rotation.z = .5;
    if (face !== 'none') box(h, 0, -.13, .41, .36, .06, .03, HAIR);
    if (face === 'beard') { box(h, 0, -.38, .03, .84, .16, .82, HAIR); for (const k of [-1, 1]) box(h, k * .34, -.2, .4, .16, .3, .06, HAIR); }
    if (extra === 'glasses') { for (const k of [-1, 1]) { box(h, k * .2, .06, .43, .28, .26, .03, 0x23282c); box(h, k * .2, .06, .45, .2, .18, .02, 0xbfe3ee); box(h, k * .41, .09, .2, .03, .05, .5, 0x23282c); } box(h, 0, .08, .44, .14, .05, .03, 0x23282c); }
    if (extra === 'cap') { box(h, 0, .47, -.02, .94, .24, .96, 0x24507d); box(h, 0, .38, .62, .78, .06, .42, 0x24507d); }
    if (extra === 'thorthu') { for (const k of [-1, 1]) { box(body, k * .33, 1.9, .33, .24, .95, .05, WHITE); box(body, k * .33, 1.5, .335, .25, .08, .05, 0xb32d4e); } box(body, 0, 2.33, -.05, .9, .08, .74, WHITE); }
    if (robe) {
      box(body, 0, .72, 0, 1.14, 1.1, .72, robe);
      box(body, 0, .24, 0, 1.17, .16, .75, GOLD);
      for (const k of [-1, 1]) box(body, k * .25, .08, .08, .36, .16, .6, skin);
    }
    // Things from the malls. What is in the hand is kept apart, so it can be put away.
    const held = new T.Group();
    for (const id of items) ITEMS[id].make(ITEMS[id].place === 'hand' ? held : body);
    this.root.add(bake(body));
    if (held.children.length) { this.held = bake(held); this.root.add(this.held); }
    this.limbs = [];
    for (const k of [-1, 1]) {
      const arm = new T.Group();
      box(arm, 0, -.5, 0, .4, 1.15, .48, skin);
      box(arm, 0, -.12, 0, .46, .5, .54, shirt);
      this.limb(arm, k * .78, 2.25, k, true);
      if (robe) continue;
      const leg = new T.Group();
      box(leg, 0, -.55, 0, .52, 1.1, .56, pants);
      box(leg, 0, -1.14, .06, .54, .12, .66, 0x5a3a26);
      this.limb(leg, k * .28, 1.2, -k);
    }
    this.robe = !!robe;
    this.phase = 0; this.swing = 0;
  }
  // Takes the character away for good.
  remove() { this.root.removeFromParent(); this.root.traverse(m => m.geometry?.dispose()); }
  // Moves the hands while speaking.
  gesture(now) { this.limbs.filter(l => l.arm).forEach(({ m }, i) => { m.rotation.x = -.55 + Math.sin(now / 170 + i * 2) * .3; }); }
  hand() { return this.limbs.find(l => l.arm).m; }
  sit() { this.root.rotation.x = 0; if (this.held) this.held.visible = false; for (const { m, arm } of this.limbs) m.rotation.x = arm ? -1.1 : -1.5; }
  limb(parts, x, y, side, arm = false) {
    const m = bake(parts);
    m.position.set(x, y, 0);
    this.root.add(m);
    this.limbs.push({ m, side, arm });
  }
  // Swimming at the surface: upright while still, flat with long arm strokes while moving.
  swim(x, z, level, heading, speed, dt) {
    if (this.held) this.held.visible = false;
    const goal = Math.min(1, speed / 2.5); this.flat = (this.flat ?? 0) + (goal - (this.flat ?? 0)) * Math.min(1, dt * 5);
    const f = this.flat, k = this.root.scale.y; this.phase += dt * (2.2 + f * 4); this.swing = 0;
    this.root.position.set(x - Math.sin(heading) * 1.4 * f, level + (-2.05 + f * 1.62) * k + Math.sin(this.phase * .5) * .07, z - Math.cos(heading) * 1.4 * f); this.root.rotation.set(.1 + f * 1.2, heading, 0);
    for (const { m, side, arm } of this.limbs) m.rotation.x = arm ? f > .5 ? (this.phase + (side > 0 ? Math.PI : 0)) % (Math.PI * 2) - Math.PI : -1 + Math.sin(this.phase + side) * .4 : Math.sin(this.phase * 2.4) * side * .32;
  }
  animate(speed, grounded, dt) {
    this.root.rotation.x = this.flat = 0;
    if (this.held) this.held.visible = true;
    this.phase += speed * dt * 1.25;
    const target = grounded ? Math.min(1, speed / 11) * .95 : .7;
    this.swing += (target - this.swing) * Math.min(1, dt * 12);
    const s = grounded ? Math.sin(this.phase) : 1;
    for (const { m, side } of this.limbs) m.rotation.x = side * s * this.swing;
  }
}
