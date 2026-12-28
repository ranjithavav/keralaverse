// Guruvayoor Anakotta: the home of the temple elephants. The elephants themselves are in js/game/elephants.js.
import { box, cyl, group, solid } from '../engine/shapes.js';
import { BATH } from './water.js';

const PI = Math.PI, WOOD = 0x6b3f25, LATERITE = 0xb0603f, STONE = 0xa9a59c;
export const YARD = { x0: 10, x1: 72, z0: -168, z1: -117 }, LEAVES = { x: 24, z: -142 };
// x, z, the way they face, height.
export const ELEPHANTS = [[28, -127, PI], [39, -127, PI], [50, -127, PI], [26, -159, 0], [37, -159, 0], [BATH[0] + 1, BATH[1], -PI / 2, -1.5]];

export function anakotta(scene, p, flat, { palm, sign, hip }) {
  const { x0, x1, z0, z1 } = YARD, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  box(flat, cx, -.058, cz, x1 - x0, .15, z1 - z0, 0xc09a68); box(flat, 7, -.054, -137, 8, .15, 7, 0xc09a68);
  const wall = (x, z, w, d) => { solid(box(p, x, .8, z, w, 1.6, d, LATERITE), 'post'); box(p, x, 1.66, z, w + .2, .14, d + .2, STONE); };
  wall(cx, z0, x1 - x0, .7); wall(cx, z1, x1 - x0, .7); wall(x1, cz, .7, z1 - z0); wall(x0, (z0 - 141.6) / 2, .7, -141.6 - z0); wall(x0, (z1 - 132.4) / 2, .7, z1 + 132.4);
  const g = group(p, x0, 0, -137, -PI / 2);
  for (const k of [-4.9, 4.9]) { solid(box(g, k, 2.9, 0, 1.2, 5.8, 1.2, 0xf6ecd2)); box(g, k, .6, 0, 1.5, 1.2, 1.5, LATERITE); hip(g, k, 5.8, 0, 2, 1, 2); }
  box(g, 0, 5, 0, 8.6, 1.9, .3, WOOD); for (const turn of [0, PI]) sign(scene, group(g, 0, 5, 0, turn), ['ഗുരുവായൂർ ആനക്കോട്ട', 'Guruvayoor Anakotta'], 0, 0, .17, 8.3, 1.65, '#7a1f14', '#ffe9a8');

  // An open shed over the elephants on the north side.
  for (const x of [22.5, 33.5, 44.5, 55.5]) for (const z of [-131.5, -122]) solid(cyl(p, x, 3.4, z, .28, 6.8, WOOD, .24, 9), 'post');
  hip(p, 39, 6.7, -126.7, 38, 3, 13); box(p, 39, 6.66, -126.7, 36, .24, 11.4, WOOD);
  for (const [x, z] of ELEPHANTS.slice(0, 5)) box(flat, x, -.05, z, 7, .15, 9, 0xa98a62);
  // Palm leaves to eat.
  const h = group(p, LEAVES.x, 0, LEAVES.z);
  for (let i = 0; i < 11; i++) {
    const l = group(h, Math.sin(i * 2.4) * .7, .35 + i * .09, Math.cos(i * 2.4) * .7, i * .85), c = [0x3c9a45, 0x4fae4a, 0x7fb04a][i % 3]; l.rotation.x = Math.sin(i) * .12; box(l, 0, 0, 0, .09, .09, 4, 0xa9b860);
    for (let n = 0; n < 9; n++) for (const k of [-1, 1]) { const w = 1.05 - Math.abs(n - 3) * .11, b = box(l, k * w * .42, -.05, -1.7 + n * .43, w, .035, .2, c); b.rotation.set(0, k * -.6, k * -.22); }
  }
  solid(cyl(h, 0, .5, 0, 1.1, 1, 0x3c7a3a, .8, 8), 'post');
  // The bathing pond, with a stone edge low enough to step over.
  const [x, z, w, d] = BATH; box(p, x, 0, z, w, .12, d, 0x4a9aa0);
  for (const k of [-1, 1]) { solid(box(p, x + k * (w / 2 + .5), .3, z, 1, .6, d + 2, STONE), 'post'); solid(box(p, x, .3, z + k * (d / 2 + .5), w + 2, .6, 1, STONE), 'post'); }
  // The office of the mahouts.
  const o = group(p, 64, 0, -128, -PI / 2); solid(box(o, 0, 1.9, 0, 8, 3.8, 6, 0xf3dfc0)); solid(hip(o, 0, 3.8, 0, 9.8, 2.4, 7.8)); box(o, 0, 1.5, 3.04, 1.4, 2.6, .1, WOOD); for (const k of [-2.6, 2.6]) box(o, k, 2, 3.04, 1.3, 1.2, .1, 0x274a54);
  [[14, -121], [14, -164], [47, -164], [68, -164], [68, -142], [20, -150], [75, -120], [75, -160]].forEach(([a, b], i) => palm(p, a, b, 8 + i % 4));
}
export const elephantWalls = wall => { for (const [x, z, turn] of ELEPHANTS) { const long = Math.abs(Math.sin(turn)) > .5; wall(x - (long ? 2.6 : 1.4), z - (long ? 1.4 : 2.6), x + (long ? 2.6 : 1.4), z + (long ? 1.4 : 2.6)); } };
