// Things sold at the malls. Each goes in one place on the body, so a new hat replaces the old one.
import { box, cyl, add } from '../engine/shapes.js';
import * as T from 'three';

const GOLD = 0xe0a526, DARK = 0x23282c;
const ball = (p, x, y, z, r, c) => add(p, new T.IcosahedronGeometry(r, 1), c, x, y, z);
// Heights: the middle of the head is 2.75, the shoulders 2.25. Things held in the hand are put away while sitting.
export const ITEMS = {
  hat: { place: 'head', icon: '👒', price: 80, make: g => { cyl(g, 0, 3.2, 0, .95, .07, 0xe3c27a, .95, 16); cyl(g, 0, 3.4, 0, .5, .4, 0xe3c27a, .42, 14); cyl(g, 0, 3.27, 0, .52, .12, 0xc8402a, .51, 14); } },
  sunglasses: { place: 'eyes', icon: '🕶️', price: 60, make: g => { for (const k of [-1, 1]) { box(g, k * .21, 2.81, .45, .34, .25, .07, DARK); box(g, k * .43, 2.84, .2, .04, .06, .54, DARK); } box(g, 0, 2.86, .45, .14, .06, .06, DARK); } },
  chain: { place: 'neck', icon: '📿', price: 150, make: g => { for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3; ball(g, Math.sin(a) * .3, 2.2 - Math.cos(a) * .32, .33, .055, GOLD); } ball(g, 0, 1.8, .35, .11, 0xffd15c); } },
  bag: { place: 'back', icon: '🎒', price: 100, make: g => { box(g, 0, 1.75, -.52, .86, 1, .42, 0x2c5f9e); box(g, 0, 1.5, -.77, .6, .45, .12, 0xf7c92b); for (const k of [-1, 1]) box(g, k * .32, 1.85, .32, .13, .9, .05, 0x24507d); } },
  headphones: { place: 'head', icon: '🎧', price: 120, make: g => { box(g, 0, 3.24, 0, 1.02, .1, .18, DARK); for (const k of [-1, 1]) { box(g, k * .49, 3, 0, .07, .5, .16, DARK); box(g, k * .5, 2.75, 0, .18, .4, .42, 0xc8402a); } } },
  balloon: { place: 'hand', icon: '🎈', price: 40, make: g => { box(g, .98, 2.5, .15, .03, 2.4, .03, 0xffffff); const m = ball(g, .98, 4.1, .15, .55, 0xe2394a); m.scale.y = 1.2; } },
  scarf: { place: 'neck', icon: '🧣', price: 50, make: g => { box(g, 0, 2.32, 0, .98, .2, .84, 0xc8402a); box(g, .22, 1.9, .36, .24, .8, .07, 0xc8402a); box(g, .22, 1.6, .37, .25, .1, .07, 0xfffaf0); } },
  stars: { place: 'eyes', icon: '⭐', price: 70, make: g => { for (const k of [-1, 1]) for (const r of [0, .785]) box(g, k * .22, 2.81, .46, .26, .26, .06, 0xf7c92b).rotation.z = r; box(g, 0, 2.83, .45, .16, .05, .05, DARK); } },
  crown: { place: 'head', icon: '👑', price: 300, make: g => { cyl(g, 0, 3.32, 0, .5, .24, GOLD, .54, 14); for (let i = 0; i < 7; i++) { const a = i * .8976; cyl(g, Math.cos(a) * .48, 3.55, Math.sin(a) * .48, .1, .3, GOLD, .01, 5); ball(g, Math.cos(a) * .48, 3.72, Math.sin(a) * .48, .06, 0xc42a4a); } } },
  garland: { place: 'neck', icon: '🌼', price: 50, make: g => { for (let i = 0; i < 13; i++) { const a = -1.5 + i * .25; ball(g, Math.sin(a) * .42, 2.25 - Math.cos(a) * .85, .37, .12, i % 2 ? 0xf08a1c : 0xf7c92b); } } },
  umbrella: { place: 'hand', icon: '☂️', price: 90, make: g => { cyl(g, .98, 2.9, .15, .04, 3.3, 0x6b3f25, .04, 6); cyl(g, .98, 4.45, .15, 1.3, .5, 0xc42a4a, .08, 12); cyl(g, .98, 4.18, .15, 1.32, .08, GOLD, 1.32, 12); ball(g, .98, 4.78, .15, .1, GOLD); } },
  wings: { place: 'back', icon: '🦋', price: 250, make: g => { for (const k of [-1, 1]) { const a = box(g, k * .72, 2.35, -.45, 1.15, .8, .06, 0x2f9fd0), b = box(g, k * .58, 1.6, -.45, .85, .6, .06, 0xf08ac0); a.rotation.z = k * .45; b.rotation.z = -k * .35; box(g, k * .8, 2.42, -.43, .4, .3, .06, 0xf7c92b).rotation.z = k * .45; } } }
};
// Each mall has its own things, in the order of MALLS.
export const SOLD = [['hat', 'sunglasses', 'chain', 'bag'], ['headphones', 'balloon', 'scarf', 'stars'], ['crown', 'garland', 'umbrella', 'wings']];
// Keeps only real things, and only one for each place.
export function cleanItems(list) {
  const out = {}; if (Array.isArray(list)) for (const id of list.slice(0, 20)) if (typeof id === 'string' && Object.hasOwn(ITEMS, id)) out[ITEMS[id].place] = id;
  return Object.values(out);
}
export const putOn = (worn, id) => worn.includes(id) ? worn.filter(i => i !== id) : cleanItems([...worn, id]);
