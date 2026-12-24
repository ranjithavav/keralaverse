// Where the Onam contest is held, and the decorations around it.
import { box, cyl, group, solid } from '../engine/shapes.js';
export const ONAM = { x: 68, z: -42, r: 3, pookalams: [[68, -46.2], [68, -37.8]] };

export function festival(p, flat, ball) {
  const { x, z } = ONAM, wood = 0x6b3f25, gold = 0xe0a526, flowers = [0xf08a1c, 0xf9cf2e, 0xfffaf0, 0xc9203f];
  box(flat, x, -.04, z, 18, .15, 18, 0xc98a55);
  // Garlands hang between the poles on three sides. The side facing the road stays open.
  const poles = [[-8.4, -8.6], [0, -8.6], [8.4, -8.6], [8.4, 0], [8.4, 8.6], [0, 8.6], [-8.4, 8.6]];
  poles.forEach(([a, b], i) => {
    solid(cyl(p, x + a, 2.5, z + b, .14, 5, wood, .12, 7), 'post');
    const to = poles[i + 1]; if (!to) return;
    for (let k = 0; k <= 13; k++) { const f = k / 13; ball(p, .2, flowers[k % 3], x + a + (to[0] - a) * f, 4.8 - Math.sin(f * Math.PI) * 1.1, z + b + (to[1] - b) * f); }
  });
  // Tall brass lamps, and baskets heaped with flowers.
  for (const [a, b] of [[-7.6, 0], [6.4, 0]]) { const g = group(p, x + a, 0, z + b); solid(cyl(g, 0, .12, 0, .6, .24, gold, .5, 12), 'post'); solid(cyl(g, 0, 1.2, 0, .1, 2.2, gold, .1, 8), 'post'); cyl(g, 0, 2.3, 0, .2, .2, gold, .55, 12); cyl(g, 0, 2.65, 0, .06, .5, gold, .03, 7); }
  [[4.6, -1.6], [5.3, 0.2], [4.6, 1.8], [-5, -1.2], [-5, 1.2]].forEach(([a, b], i) => { solid(cyl(p, x + a, .3, z + b, .38, .6, 0x9a6b42, .55, 10), 'post'); const m = ball(p, .5, flowers[i % 4], x + a, .58, z + b); m.scale.y = .5; });
}
