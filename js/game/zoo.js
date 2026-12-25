// The living animals of Puthur Zoological Park. Looking at one makes it come to the front and show off.
import * as T from 'three';
import { Animal } from '../world/animals.js';
import { LONG, PARK, PENS, WIDE } from '../world/pens.js';

// Who lives in each pen, and which part of it they use.
const room = (x0, x1, near, far) => ({ x0, x1, z0: -far, z1: -near }), all = (wide, near, far = LONG - 4.2) => room(-WIDE / 2 + wide, WIDE / 2 - wide, near, far);
const HERD = {
  deer: [['deer', all(1.4, 2, 6), { stag: true }], ['deer', all(1.4, 6, 8), { size: .9 }], ['deer', all(1.4, 8, 10), { size: .72 }]],
  peacock: [['peacock', all(1.2, 2.2, 6)], ['peacock', all(1.4, 6, 10), { size: .9 }]], monkey: [['monkey', room(-2, -2, 3.2, 3.2), { y: 1.67 }], ['monkey', room(1.8, 1.8, 4.6, 4.6), { y: 2.67, size: .9 }], ['monkey', room(-.6, -.6, 8, 8), { y: 3.47 }]],
  gaur: [['gaur', all(2.4, 3.6)]], giraffe: [['giraffe', all(2.2, 3.4)]], tiger: [['tiger', all(1.8, 2.8, 9)]], lion: [['lion', all(1.8, 2.6, 5.5)], ['lioness', all(1.8, 6.5, 9)]],
  crocodile: [['crocodile', all(2.6, 3.2, 5.5)], ['crocodile', all(2.4, 7.2, 9), { size: .8 }]], hippo: [['hippo', all(3, 3.8, 6.8)]], zebra: [['zebra', all(1.8, 2.8, 6)], ['zebra', all(1.8, 7, 10), { size: .85 }]]
};
// How wide and high the view must be for the bigger ones.
const SIZE = { peacock: [5.6, 4], giraffe: [4.2, 8.4], hippo: [4, 3.4], gaur: [4, 4.4], monkey: [5, 4.4], crocodile: [4, 2.6], zebra: [3.4, 3.8] };
export class Zoo {
  // host: { sound, toast(key), see(number of the pen) }
  constructor(scene, host) {
    this.host = host; this.busy = 0;
    this.pens = PENS.map(p => { const g = new T.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = p.turn; scene.add(g); const list = HERD[p.kind].map(a => new Animal(...a)); for (const a of list) g.add(a.root); return { ...p, g, list }; });
  }
  near(x, z) {
    if (x < PARK.x0 || z > PARK.z1 || this.busy > 0) return null;
    let best = null; this.pens.forEach((p, i) => { const along = Math.abs(z - p.z), off = Math.abs(x - p.view.x), d = Math.hypot(x - p.view.x, z - p.z); if (along < WIDE / 2 && off < 1.9 && (!best || d < best.d)) best = { id: 'animal', d, i, label: `zoo.look.${p.kind}` }; });
    return best;
  }
  use({ i }) {
    const p = this.pens[i], a = p.list[0]; this.busy = 1; this.host.sound.tap(); this.host.see(i); this.host.toast(`zoo.facts.${p.kind}`);
    const [wide, high] = SIZE[p.kind] ?? [3.4, 3]; this.host.present({ long: 6.6, view: (aspect, fov) => {
      const v = Math.tan(fov / 2), far = Math.max(wide / 2 / v / aspect, high / 2 / v) + .4, on = Math.sin(p.turn), y = high * .5; return [[p.x + on * (far - 2.6), y + .6 + far * .1, p.z + .01], [p.x - on * 2.6, y, p.z]];
    } });
    a.come(() => this.host.sound.animal(a.m.call));
  }
  update(dt, x, z) {
    this.busy = Math.max(0, this.busy - dt); const here = x > PARK.x0 - 45 && z < PARK.z1 + 45;
    for (const p of this.pens) { p.g.visible = here && Math.hypot(p.x - x, p.z - z) < 48; if (p.g.visible) for (const a of p.list) a.update(dt); }
  }
}
