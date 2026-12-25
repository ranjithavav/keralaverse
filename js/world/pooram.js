// The Thrissur Pooram ground: two rows of decorated elephants, a temple gateway, the crowd and the stalls.
import * as T from 'three';
import { bake, box, cyl, group, solid } from '../engine/shapes.js';
import { EAR, TRUNK, ear, elephantBody, trunk } from './elephant.js';

const PI = Math.PI, GOLD = 0xe0a526, WOOD = 0x6b3f25, WALL = 0xf6ecd2, LAMP = 0x274a55;
export const GROUND = -180, ROW = [-192, -196.8, -201.6, -206.4, -211.2], SIDE = 17;
export const KUDAM = { x: -9, z: -186 }, FIRE = { x: 9, z: -186 };
const CLOTHES = [0xfafafa, 0xc8402a, 0x2f7fb8, 0xf5bd1f, 0x3a8f5a, 0x7a3f9e, 0xe07aa8];

function person(p, x, z, turn, i, y = 0, up = i % 3) {
  const g = group(p, x, y, z, turn), skin = [0x8f5a38, 0xb87a50, 0xd19a6b][i % 3], c = CLOTHES[i % 7];
  box(g, 0, .7, 0, .8, 1.3, .5, i % 2 ? 0xfafafa : 0x34404f); box(g, 0, 1.75, 0, .95, 1, .55, c); box(g, 0, 2.65, 0, .66, .66, .66, skin); box(g, 0, 2.98, -.04, .72, .2, .74, 0x1c1614);
  for (const k of [-1, 1]) up ? box(g, k * .6, 2.7, .1, .26, 1, .26, skin) : box(g, k * .6, 1.75, 0, .26, 1, .3, skin);
}
export function pooram(scene, p, flat, { palm, sign, hip }) {
  box(flat, 0, -.059, -206, 66, .15, 52, 0xb99a62);
  // The big gate of lights.
  const g = group(p, 0, 0, GROUND);
  for (const k of [-7, 7]) {
    solid(box(g, k, 5, 0, 1.6, 10, 1.6, WALL), 'post'); for (let i = 0; i < 6; i++) box(g, k, 1 + i * 1.6, 0, 1.7, .3, 1.7, i % 2 ? 0xc8402a : GOLD);
    for (let i = 0; i < 5; i++) for (const j of [-1, 1]) box(g, k, 1.8 + i * 1.6, j * .86, .5, .5, .06, LAMP); hip(g, k, 10, 0, 2.6, 1.6, 2.6); cyl(g, k, 11.9, 0, .14, .7, GOLD, .03, 7);
  }
  box(g, 0, 8.2, 0, 12.6, 2.4, .5, 0xa3231c); for (const turn of [0, PI]) sign(scene, group(g, 0, 8.2, 0, turn), ['തൃശ്ശൂർ പൂരം', 'Thrissur Pooram'], 0, 0, .27, 12, 2.1, '#a3231c', '#ffe9a8');
  for (let i = 0; i < 15; i++) for (const j of [-1, 1]) box(g, -5.6 + i * .8, 9.6 + Math.sin(i / 14 * PI) * .8, j * .2, .34, .34, .1, LAMP);

  // Vadakkunnathan's gateway, with three roofs.
  const v = group(p, 0, 0, -224);
  solid(box(v, 0, .4, 0, 22, .8, 10, 0xa9a59c)); solid(box(v, 0, 4, 0, 18, 6.4, 7, WALL)); box(v, 0, 3, 3.54, 4, 4.6, .12, WOOD); box(v, 0, 3, 3.62, .1, 4.4, .06, GOLD);
  for (const k of [-6.4, -3.8, 3.8, 6.4]) { box(v, k, 3.4, 3.54, 1.2, 2.4, .1, WOOD); box(v, k, 3.4, 3.6, .8, 2, .06, 0x274a54); }
  let y = 7.2; for (const [w, d, h] of [[21, 10, 2.6], [15, 7.6, 2.4], [10, 5.6, 3]]) { solid(hip(v, 0, y, 0, w, h, d)); if (h !== 3) box(v, 0, y + h + .4, 0, w * .55, 1.5, d * .5, WALL); y += h + 1; }
  for (const k of [-1.2, 0, 1.2]) cyl(v, k, y - .7, 0, .16, 1, GOLD, .03, 7);
  box(v, 0, 6.2, 3.7, 9, 1.9, .12, WOOD); sign(scene, v, ['വടക്കുംനാഥ ക്ഷേത്രം', 'Vadakkunnathan Temple'], 0, 6.2, 3.78, 8.7, 1.7, '#7a1f14', '#ffe9a8');
  for (const k of [-1, 1]) { solid(box(p, k * 22, 1.6, -226, 22, 3.2, .9, 0xb0603f)); box(p, k * 22, 3.3, -226, 22.2, .24, 1.2, 0xb5482e); solid(cyl(v, k * 7.6, 2.2, 7, .34, 4.4, 0x8f8b82, .16, 10), 'post'); for (let i = 0; i < 7; i++) cyl(v, k * 7.6, .5 + i * .6, 7, .85 - i * .09, .16, 0xa9a59c, .85 - i * .09, 10); }

  // The elephants. The people on top hold up the umbrellas, which js/game/pooram-view.js changes.
  for (const k of [-1, 1]) for (const z of ROW) {
    const e = group(p, k * SIDE, 0, z, -k * PI / 2); elephantBody(e, true); trunk(group(e, ...TRUNK)); for (const s of [-1, 1]) ear(group(e, s * EAR[0], EAR[1], EAR[2]), s);
    for (const [j, c] of [[.5, 0xfafafa], [-.7, 0xfafafa]]) { box(e, 0, 4.9, j, .95, 1.1, .6, 0xb87a50); box(e, 0, 5.8, j, .6, .6, .6, 0x8f5a38); box(e, 0, 6.1, j - .03, .66, .18, .66, 0x1c1614); box(e, 0, 4.5, j, 1.9, .3, .7, c); }
    for (const s of [-1, 1]) { box(e, s * .75, 6.1, -.7, .16, 1.1, .16, 0x8f5a38); cyl(e, s * .95, 7.1, -.7, .5, .08, s > 0 ? 0x2c8c74 : 0xfafafa, .5, 10).rotation.x = PI / 2; }
  }
  // Drummers in front of the west row, stalls, and the rockets.
  for (let i = 0; i < 8; i++) { const z = -193 - i * 2.4; person(p, -11.4, z, -PI / 2, i * 2 + 1, 0, 0); const d = cyl(p, -12.1, 1.5, z, .42, 1.3, 0x9a6b42, .42, 10); d.rotation.x = .2; cyl(p, -12.1, 2.17, z + .13, .44, .06, WALL, .44, 10).rotation.x = .2; }
  [[-27, -187, 0xc8402a, 'പൊരി', 'Snacks'], [27, -187, 0x2f7fb8, 'കളിപ്പാട്ടം', 'Toys'], [27, -217, 0x3a8f5a, 'ബലൂൺ', 'Balloons'], [-27, -217, 0xe0782a, 'വള', 'Bangles']].forEach(([x, z, c, ml, en], n) => {
    const s = group(p, x, 0, z, x < 0 ? PI / 2 : -PI / 2); solid(box(s, 0, .8, 0, 4.6, 1.6, 1.6, WOOD)); for (const k of [-2.2, 2.2]) for (const j of [-1.3, .7]) solid(cyl(s, k, 1.9, j, .09, 3.8, 0x9aa3a0, .09, 7), 'post');
    for (let i = 0; i < 8; i++) box(s, -2.27 + i * .65, 3.9, -.3, .65, .16, 3.2, i % 2 ? 0xfafafa : c).rotation.x = .12;
    for (let i = 0; i < 8; i++) cyl(s, -1.9 + i * .54, 1.8, .2, .2, .4, CLOTHES[(i + n) % 7], .1, 7); box(s, 0, 3.2, .85, 3.4, .95, .08, 0xfffdf6); sign(scene, s, [ml + '  ' + en], 0, 3.2, .9, 3.3, .85, '#fff3d6', '#a3231c');
  });
  for (const [at, ml, en, bg] of [[KUDAM, 'കുടമാറ്റം', 'Umbrella contest', '#a3231c'], [FIRE, 'വെടിക്കെട്ട്', 'Fireworks', '#24507d']]) {
    const s = group(p, at.x + Math.sign(at.x) * 3.4, 0, at.z); for (const k of [-1.3, 1.3]) solid(cyl(s, k, 1.5, -.1, .09, 3, WOOD, .09, 7), 'post'); box(s, 0, 2.6, 0, 3.5, 1.4, .1, 0xfffdf6); sign(scene, s, [ml, en], 0, 2.6, .06, 3.3, 1.25, bg, '#fffdf6');
  }
  const r = group(p, FIRE.x + .4, 0, FIRE.z - 2.6); solid(box(r, 0, .4, 0, 2.4, .8, 1, WOOD), 'post'); for (let i = 0; i < 6; i++) { cyl(r, -1 + i * .4, 1.15, 0, .13, .8, CLOTHES[i % 7 + (i ? 0 : 1)], .13, 7); cyl(r, -1 + i * .4, 1.7, 0, .15, .3, 0xc8402a, .01, 7); }
  [[-31, -194], [-31, -208], [31, -194], [31, -208], [-20, -184], [20, -184]].forEach(([x, z], i) => palm(p, x, z, 8 + i % 4));
}
export function pooramWalls(wall) { for (const k of [-1, 1]) wall(k * SIDE - 2.7, ROW[4] - 1.6, k * SIDE + 2.7, ROW[0] + 1.6); wall(-4.6, -212.5, 4.6, -193.5); wall(-13, -211, -10.8, -192); }

// Two halves of the crowd, so they can jump one after the other.
export function crowd(scene) {
  return [0, 1].map(h => { const g = new T.Group(); for (let i = h; i < 56; i += 2) person(g, -3.9 + (i % 7) * 1.3 + Math.sin(i * 5) * .25, -194.6 - Math.floor(i / 7) * 2.3 + Math.cos(i * 3) * .4, i % 7 < 3 ? PI / 2 : -PI / 2, i); const m = bake(g); scene.add(m); return m; });
}
