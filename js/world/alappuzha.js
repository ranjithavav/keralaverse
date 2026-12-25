// Alappuzha: the end of the south road, the shore, two piers and the backwater.
import * as T from 'three';
import { bake, box, cyl, group, solid } from '../engine/shapes.js';
import { SHORE } from './bounds.js';

const PI = Math.PI, WOOD = 0x6b3f25, DECK = 0x9a6b42, GOLD = 0xe0a526, WATER = 0x3f9fae, HULL = 0x2b1d16, THATCH = 0xb98f4e;
export const LEVEL = -.55; // The height of the water.
// Piers: x, how far out they reach, half their width. You start a race from one and fish from the other.
export const PIERS = [[-10, 90, 1.6], [14, 92, 1.6]];
export const JETTY = { x: -10, z: 87.6 }, ROD = { x: 14, z: 90.6 }, GATE = 62;

// A snake boat, pointing towards +z. The oars are apart, so they can move.
export function snakeBoat(colour = 0xc8402a) {
  const g = new T.Group(), oars = new T.Group();
  box(g, 0, 0, 0, 1.5, .6, 13, HULL); box(g, 0, .33, 0, 1.62, .1, 13, GOLD); box(g, 0, .36, 0, 1.2, .08, 12.6, DECK);
  for (let i = 0; i < 4; i++) box(g, 0, .1 + i * .13, 6.9 + i * .8, 1.2 - i * .28, .55, .95, HULL).rotation.x = -.16 * i;
  // The tall, curved back, with its gold trimmings.
  for (let i = 0; i < 6; i++) { const y = .15 + i * i * .13, z = -6.9 - i * .55; box(g, 0, y, z, 1.3 - i * .13, .75, .8, i % 2 ? HULL : 0x3a271d).rotation.x = .2 + i * .14; if (i > 1) box(g, 0, y + .1, z - .3, .3, .5, .2, GOLD); }
  cyl(g, 0, 4.1, -9.9, .24, .5, GOLD, .04, 8);
  for (let i = 0; i < 6; i++) {
    const z = 5 - i * 1.65, k = i % 2 ? 1 : -1;
    box(g, k * .3, .95, z, .6, .8, .42, i % 3 ? colour : 0xfafafa); box(g, k * .3, .55, z + .2, .62, .3, .7, 0xfafafa); box(g, k * .3, 1.6, z, .46, .46, .46, 0x8f5a38); box(g, k * .3, 1.86, z - .02, .5, .14, .5, 0x1c1614);
    box(g, k * .66, 1.1, z + .3, .2, .2, .7, 0x8f5a38);
    const o = box(oars, k * 1.05, .75, z + .6, .1, 1.7, .1, DECK); o.rotation.z = k * .3; const b = box(oars, k * 1.3, -.05, z + .6, .1, .6, .34, colour); b.rotation.z = k * .3;
  }
  const out = new T.Group(), moving = bake(oars); out.add(bake(g), moving); out.userData.oars = moving;
  return out;
}

// A kettuvallam: a rice boat with a woven roof, made into a floating house.
function houseboat(p, x, z, turn) {
  const g = group(p, x, LEVEL, z, turn);
  box(g, 0, .5, 0, 4.2, 1.1, 14, HULL); box(g, 0, 1.08, 0, 4.4, .12, 14.2, DECK);
  for (const k of [-1, 1]) { box(g, 0, 1 + .2, k * 7.6, 2.8, .9, 1.6, HULL).rotation.x = -k * .3; box(g, 0, 1.75, k * 8.6, 1.4, .8, 1.3, HULL).rotation.x = -k * .55; }
  for (const k of [-1, 1]) { box(g, k * 1.85, 2, -.6, .12, 1.8, 9.4, THATCH); for (let i = 0; i < 3; i++) box(g, k * 1.93, 2.2, -3.6 + i * 2.9, .06, .9, 1.3, 0x274a54); }
  const roof = cyl(g, 0, 2.8, .2, 2.1, 11.6, THATCH, 2.1, 12); roof.rotation.x = PI / 2; roof.scale.set(1, 1, .75);
  for (let i = 0; i < 5; i++) { const r = cyl(g, 0, 2.8, -4.8 + i * 2.5, 2.16, .14, 0x8a6530, 2.16, 12); r.rotation.x = PI / 2; r.scale.set(1, 1, .75); }
  for (const k of [-1.5, 1.5]) cyl(g, k, 2, 5.7, .08, 1.8, WOOD);
  box(g, 0, 1.35, 5.4, 1.8, .4, .7, 0xc8402a);
}
function hut(p, x, z, turn) {
  const g = group(p, x, 0, z, turn);
  solid(box(g, 0, .2, 0, 6.4, .4, 5.4, 0xb0603f)); solid(box(g, 0, 1.9, -.4, 5.4, 3, 3.8, 0xf3dfc0)); solid(cyl(g, 0, 4.5, 0, 4.8, 2.6, THATCH, .7, 4)).rotation.y = PI / 4;
  box(g, 0, 1.6, 1.54, 1.2, 2.3, .1, WOOD); for (const k of [-1.8, 1.8]) box(g, k, 2, 1.54, 1, 1, .1, 0x274a54);
}

export function alappuzha(scene, p, flat, { palm, sign }) {
  // The backwater, a paved square by the shore, and the land on the other side.
  box(flat, 22, LEVEL - .5, SHORE + 90, 480, 1, 180, WATER); box(flat, 22, -.6, 160, 480, 1.1, 34, 0x74b851);
  box(flat, 0, -.043, 74, 26, .15, 12, 0xc9b28c); box(flat, 22, -.75, SHORE + .1, 340, 1.35, .5, 0x8f8b82);
  for (let i = 0; i < 70; i++) box(flat, -50 + (i * 47 % 150), LEVEL + .01, SHORE + 3 + (i * 29 % 56), 2 + i % 3, .02, .14, i % 3 ? 0x63b9c5 : 0x9fdbe2);

  const gate = group(p, 0, 0, GATE);
  for (const k of [-6.6, 6.6]) { solid(box(gate, k, 3.2, 0, .9, 6.4, .9, 0xf6ecd2), 'post'); box(gate, k, .5, 0, 1.2, 1, 1.2, 0xb0603f); cyl(gate, k, 6.9, 0, .5, 1, GOLD, .05, 8); }
  box(gate, 0, 6.1, 0, 14, 1.9, .3, WOOD);
  for (const turn of [0, PI]) sign(scene, group(gate, 0, 6.1, 0, turn), ['ആലപ്പുഴ  Alappuzha'], 0, 0, .17, 13, 1.6, '#0f6b7a', '#fffdf6');

  for (const [x, end, half] of PIERS) {
    const long = end - 80;
    solid(box(p, x, .15, 80 + long / 2, half * 2, .3, long, DECK), 'post');
    for (let z = 80.6; z < end; z += 1.2) box(p, x, .31, z, half * 2, .02, .08, WOOD);
    for (let z = 82.6; z <= end; z += 2.4) for (const k of [-1, 1]) cyl(p, x + k * (half - .1), .1, z, .13, 1.9, WOOD, .13, 7);
  }
  for (const [x, z, ml, en, bg] of [[-12.8, 79.6, 'വള്ളംകളി', 'Boat race', '#a3231c'], [17, 79.6, 'മീൻപിടിത്തം', 'Fishing', '#24507d']]) {
    const g = group(p, x, 0, z, PI);
    for (const k of [-1.2, 1.2]) solid(cyl(g, k, 1.5, -.1, .09, 3, WOOD, .09, 7), 'post');
    box(g, 0, 2.5, 0, 3.2, 1.4, .1, 0xfffdf6); sign(scene, g, [ml, en], 0, 2.5, .06, 3, 1.25, bg, '#fffdf6');
  }
  houseboat(p, 34, 87, PI / 2); houseboat(p, 58, 87, -PI / 2); houseboat(p, 66, 129, PI / 2);

  // The lighthouse on the beach.
  const l = group(p, -23, 0, 71);
  solid(cyl(l, 0, .5, 0, 3.2, 1, 0xa9a59c, 3, 14));
  for (let i = 0; i < 6; i++) { const r = 2.1 - i * .17, c = cyl(l, 0, 2.6 + i * 3.1, 0, r, 3.1, i % 2 ? 0xc8402a : 0xfafafa, r - .17, 14); if (!i) solid(c); }
  cyl(l, 0, 19.8, 0, 1.7, .3, 0x33383d, 1.7, 14); cyl(l, 0, 20.8, 0, .8, 1.8, 0x274a55, .8, 10); cyl(l, 0, 22.3, 0, 1.2, 1.2, 0xc8402a, .05, 12);
  hut(p, 32, 72, PI); hut(p, 47, 70, PI); hut(p, 64, 73, PI);

  // The race course: marks on both sides, and flags over the finish.
  for (let x = -20; x <= 70; x += 15) for (const z of [91.9, 122.6]) cyl(p, x, LEVEL + .15, z, .3, .5, 0xf08a1c, .12, 8);
  for (const z of [92.4, 121.6]) { cyl(p, 70, 3, z, .14, 7.4, 0xfafafa, .14, 8); cyl(p, 70, 6.9, z, .3, .4, GOLD, .05, 8); }
  for (let i = 0; i < 22; i++) for (const j of [0, 1]) box(p, 70, 5.7 + j * .65, 93.35 + i * 1.3, .1, .65, 1.3, (i + j) % 2 ? 0xfafafa : 0xc8402a);

  [[-28, 62], [-15, 63], [-28, 79], [-17, 78], [11, 63], [24, 62], [25, 78], [39, 63], [40, 79], [55, 62], [55, 79], [72, 64], [74, 79]].forEach(([x, z], i) => palm(p, x, z, 8 + i % 4));
  for (let i = 0; i < 11; i++) palm(p, -46 + i * 14, 146 + i % 3 * 3, 9 + i % 3);
}

// Unseen walls along the water, open at the piers and closed at their ends.
export function shore(wall) {
  const { x0, x1 } = { x0: -34, x1: 81 }; let from = x0;
  for (const [x, end, half] of PIERS) {
    wall(from, SHORE, x - half, SHORE + .6); wall(x - half - .5, SHORE, x - half, end); wall(x + half, SHORE, x + half + .5, end); wall(x - half - .5, end, x + half + .5, end + .5);
    from = x + half;
  }
  wall(from, SHORE, x1, SHORE + .6);
}
