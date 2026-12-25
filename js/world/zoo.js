// Puthur Zoological Park: the gate, the path and ten pens. The animals themselves are in js/game/zoo.js.
import * as T from 'three';
import { add, box, cyl, group, seat, solid } from '../engine/shapes.js';
import { FRONT, LONG, PARK, PENS, WIDE } from './pens.js';

const PI = Math.PI, WOOD = 0x6b3f25, LATERITE = 0xb0603f, STONE = 0xa9a59c, LEAF = 0x3c9a45, IRON = 0x3a4a44;
export function zoo(scene, p, flat, { palm, sign, hip, seats }) {
  const { x0, x1, z0, z1 } = PARK, cx = 56, ball = (g, x, y, z, a, b, c, color) => { const m = add(g, new T.IcosahedronGeometry(1, 1), color, x, y, z); m.scale.set(a, b, c); return m; };
  box(flat, (x0 + x1) / 2, -.0585, (z0 + z1) / 2, x1 - x0, .15, z1 - z0, 0x67a84a); box(flat, cx, -.05, (z0 + z1) / 2 + 1, FRONT[1] - FRONT[0], .15, z1 - z0 - 1, 0xc9b48c); box(flat, cx, -.052, -181, 9, .15, 6, 0xc9b48c);
  const wall = (x, z, w, d) => { solid(box(p, x, 1.4, z, w, 2.8, d, 0x5a8f4a)); box(p, x, 2.86, z, w + .2, .16, d + .2, STONE); box(p, x, .3, z, w + .12, .6, d + .12, LATERITE); };
  wall(x0, (z0 + z1) / 2, .6, z1 - z0); wall((x0 + 50.4) / 2, z1, 50.4 - x0, .6); wall((x1 + 61.6) / 2, z1, x1 - 61.6, .6); wall((x0 + x1) / 2, z0, x1 - x0, .6);
  // The gate: two stone pillars with paw prints, and the name between them.
  const g = group(p, cx, 0, z1);
  for (const k of [-1, 1]) {
    solid(box(g, k * 5.1, 3, 0, 1.5, 6, 1.5, 0x8f7a5a)); for (let i = 0; i < 5; i++) box(g, k * 5.1, .7 + i * 1.2, 0, 1.62, .12, 1.62, 0x6e5c42); hip(g, k * 5.1, 6, 0, 2.4, 1.1, 2.4);
    for (const s of [-1, 1]) { ball(g, k * 5.1, 3, s * .8, .3, .26, .06, 0xf7f3ea); for (const a of [-.36, -.13, .13, .36]) ball(g, k * 5.1 + a, 3.42 - Math.abs(a) * .35, s * .8, .1, .13, .06, 0xf7f3ea); }
  }
  box(g, 0, 5.3, 0, 8.8, 2, .3, WOOD); for (const turn of [0, PI]) sign(scene, group(g, 0, 5.3, 0, turn), ['പുത്തൂർ സുവോളജിക്കൽ പാർക്ക്', 'Puthur Zoological Park'], 0, 0, .17, 8.5, 1.75, '#1f5a34', '#fff3c4');
  for (let i = 0; i < 13; i++) ball(g, -4.2 + i * .7, 6.45 + i % 2 * .15, 0, .5, .32, .35, i % 2 ? LEAF : 0x2f7f3a);
  // The ticket office.
  const o = group(p, 47.6, 0, -180.1); solid(box(o, 0, 1.6, 0, 3, 3.2, 2.4, 0xf3dfc0)); hip(o, 0, 3.2, 0, 4, 1.4, 3.4); box(o, 0, 1.9, 1.22, 1.8, 1.2, .06, 0x274a54); box(o, 0, 1.2, 1.35, 2.2, .1, .5, WOOD); box(o, 0, 2.85, 1.24, 2.4, .5, .05, 0x1f5a34); sign(scene, o, ['ടിക്കറ്റ്  Tickets'], 0, 2.85, 1.28, 2.3, .44, '#1f5a34', '#fff3c4');

  const signs = [];
  for (const { kind, ground, ml, en, x, z, turn } of PENS) {
    const q = group(p, x, 0, z, turn), f = group(flat, x, 0, z, turn), H = WIDE / 2, cats = kind === 'tiger' || kind === 'lion';
    box(f, 0, -.045, -LONG / 2, WIDE, .15, LONG, { grass: 0x7cbb55, sand: 0xd8bd84, water: 0xcbb489 }[ground]);
    // Sides and back: rocks for the cats, hedges for the others.
    for (const s of [-1, 1]) { if (s === 1 || kind === 'deer' || kind === 'tiger') { box(q, s * H, 1.1, -LONG / 2, .4, 2.2, LONG, 0x3f8a42); for (let i = 0; i < 9; i++) ball(q, s * H, 2.25, -.8 - i * 1.6, .36, .22, .95, i % 2 ? LEAF : 0x2f7f3a); } }
    box(q, 0, .8, -LONG + .3, WIDE, 1.6, .5, STONE); for (let i = 0; i < 5; i++) ball(q, -3.4 + i * 1.7, .7 + i % 2 * .5, -LONG + .6, 1.1, 1 + i % 3 * .3, .6, i % 2 ? 0x8f8b82 : STONE);
    // The fence in front. Its bars are thin, so the animals can be seen.
    const high = cats ? 3.6 : kind === 'monkey' ? 2.6 : 1.5; box(q, 0, .2, 0, WIDE, .4, .4, STONE);
    if (high > 2) { for (let i = 0; i <= 16; i++) cyl(q, -H + i * WIDE / 16, high / 2, 0, .035, high, IRON, .035, 5); for (const y of [.5, high - .1]) box(q, 0, y, 0, WIDE, .08, .1, IRON); }
    else { for (let i = 0; i <= 4; i++) box(q, -H + i * WIDE / 4, high / 2, 0, .16, high, .16, WOOD); for (const y of [.75, 1.3]) box(q, 0, y, .02, WIDE, .12, .1, 0x8a5733); }
    // The board with the name.
    const b = group(q, -3, 0, .55); for (const k of [-.7, .7]) cyl(b, k, .6, -.05, .05, 1.2, WOOD, .05, 6); const t = group(b, 0, 1.25, 0); t.rotation.x = -.35; box(t, 0, 0, -.03, 2.1, .9, .06, WOOD); signs.push([t, [ml, en]]);
    if (ground === 'water') { box(f, 0, -.01, -5.4, WIDE - 1, .12, 8.6, 0x4f9a9a); for (const [a, c] of [[-3.3, -2], [3.2, -8.8], [-2.8, -9.4]]) { ball(q, a, .1, c, .6, .06, .6, LEAF); ball(q, a + .5, .12, c + .4, .35, .06, .35, 0x58b552); ball(q, a, .24, c, .16, .16, .16, 0xf2a0c0); } for (let i = 0; i < 8; i++) box(q, -3.6 + i * .16, .7, -10.2 + i % 3 * .2, .05, 1.5 + i % 3 * .3, .05, LEAF); }
    if (cats) { for (const [a, c, s] of [[-2.4, -10.8, 1.5], [1.6, -11.6, 1.9]]) ball(q, a, s * .3, c, s, s * .7, s * .8, 0x9a948a); cyl(q, 3, 1.5, -11.6, .3, 3, WOOD, .22, 8); for (let i = 0; i < 4; i++) ball(q, 3 + Math.cos(i * 1.6) * .9, 3.4 + i % 2 * .5, -11.6 + Math.sin(i * 1.6) * .9, 1, .8, 1, i % 2 ? LEAF : 0x2f7f3a); }
    if (kind === 'monkey') { // Logs and platforms to climb on. js/game/zoo.js puts the monkeys on them.
      for (const [a, c, h] of [[-2, -3.2, 1.6], [1.8, -4.6, 2.6], [-.6, -8, 3.4]]) { cyl(q, a, h / 2, c, .2, h, WOOD, .17, 8); cyl(q, a, h, c, .95, .14, 0xa8763f, .95, 12); }
      for (const [a, b2] of [[[-2, 1.5, -3.2], [1.8, 2.4, -4.6]], [[1.8, 2.4, -4.6], [-.6, 3.2, -8]]]) for (let i = 1; i < 12; i++) { const k = i / 12; ball(q, a[0] + (b2[0] - a[0]) * k, a[1] + (b2[1] - a[1]) * k - Math.sin(k * PI) * .5, a[2] + (b2[2] - a[2]) * k, .16, .07, .16, 0xc9a86a); }
      cyl(q, 3, 2.4, -9.6, .3, 4.8, WOOD, .24, 8); for (let i = 0; i < 6; i++) ball(q, 3 + Math.cos(i) * 1.1, 5 + i % 2 * .7, -9.6 + Math.sin(i) * 1.1, 1.2, 1, 1.2, i % 2 ? LEAF : 0x2f7f3a);
    }
    if (ground !== 'water' && !cats && kind !== 'monkey') { // Something to eat, and shade.
      const tall = kind === 'giraffe'; box(q, 3.1, tall ? 3.2 : .45, -11.8, 1.4, .5, .8, WOOD); if (tall) for (const k of [-.55, .55]) box(q, 3.1 + k, 1.5, -11.8, .14, 3, .14, WOOD); for (let i = 0; i < 7; i++) box(q, 2.6 + i * .17, tall ? 3.6 : .85, -11.8 + i % 3 * .15, .07, .55, .07, i % 2 ? LEAF : 0x8fbf4a).rotation.z = (i - 3) * .15;
      if (!tall) { cyl(q, -2.9, 1.7, -11.9, .24, 3.4, WOOD, .18, 8); for (let i = 0; i < 5; i++) ball(q, -2.9 + Math.cos(i * 1.3) * .9, 3.8 + i % 2 * .5, -11.9 + Math.sin(i * 1.3) * .9, 1.1, .85, 1.1, i % 2 ? LEAF : 0x2f7f3a); }
    }
  }
  for (const [at, names] of signs) sign(scene, at, names, 0, 0, .012, 2, .8, '#fff3d6', '#1f5a34');
  // Benches and flower beds along the middle of the path.
  for (const z of [-196, -213]) { solid(box(p, cx, .75, z, .9, .14, 3, 0xa8763f), 'post'); seat(seats, p, cx, .82, z, PI / 2, 1, true); for (const k of [-1.2, 1.2]) box(p, cx, .35, z + k, .7, .7, .16, STONE); }
  for (const z of [-204.5, -221.5]) { solid(cyl(p, cx, .25, z, 1.3, .5, LATERITE, 1.2, 14), 'post'); for (let i = 0; i < 14; i++) ball(p, cx + Math.cos(i * 2.4) * (.3 + i * .055), .65 + i % 3 * .1, z + Math.sin(i * 2.4) * (.3 + i * .055), .2, .2, .2, [0xe0252a, 0xf5bd1f, 0xe07aa8, LEAF][i % 4]); }
  for (const [x, z, h] of [[36.6, -179.6, 9], [41, -180.4, 8], [66, -180.2, 9], [73, -179.8, 8]]) palm(p, x, z, h);
}
// Nobody can climb into a pen.
export const zooWalls = wall => { for (const { x, z, turn } of PENS) { const out = Math.sign(turn); wall(Math.min(x + out * .2, x - out * LONG), z - WIDE / 2, Math.max(x + out * .2, x - out * LONG), z + WIDE / 2); } };
