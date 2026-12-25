import * as T from 'three';
import { ball, add, bake, box, colliders, cyl, group, seat, solid } from '../engine/shapes.js';
import { alappuzha, shore } from './alappuzha.js';
import { anakotta, elephantWalls } from './anakotta.js';
import { BOUNDS, COAST, SHORE, VILLAGE } from './bounds.js';
import { zoo, zooWalls } from './zoo.js';
import { hotels } from './hotel.js';
import { VALLEY, falls, fallsWalls } from './falls.js';
import { chavakkad } from './chavakkad.js';
import { pooram, pooramWalls } from './pooram.js';
import { POND } from './water.js';
import { ONAM, festival } from './onam-ground.js';
import { LANES } from './roads.js';

const PI = Math.PI, GLASS = 0x274a54, LAMP = 0x274a55, C = { tile: 0xb5482e, cream: 0xf6ecd2, wood: 0x6b3f25, gold: 0xe0a526, laterite: 0xb0603f };
export const PLACES = [
  { name: 'Chaya kada', x: -6, z: -4, r: 6 }, { name: 'Bus stop', x: 7, z: -14, r: 5 }, { name: 'Paddy fields', x: 24, z: 4, r: 13 },
  { name: 'Vegetable shop', x: -6, z: -52, r: 6 }, { name: 'Textile shop', x: 6, z: -51, r: 6 }, { name: 'Pond', x: 32, z: -58, r: 11 }
];
export const SPAWN = { x: -1.2, z: 10 };
export const PADDIES = [[20, -1, 21, 15], [28, -19, 22, 15], [20, 17, 21, 15], [41, 28, 14, 22], [40, -82, 16, 18]];
// x, z, direction it faces, wall colour, two floors, name on the front, side of the tulsi plant
export const SEATS = []; // Filled while building: benches and verandahs anyone can sit on.
export const HOUSES = [
  [-14, 28, 1, 0xdfeee6, false, "Shivani's home"], [-14, 14, 1, 0xf3dfc0, false, "Adhu's home"], [-13.5, -20, 1, C.cream, false, "Ishani's home", -1], [-14, -37, 1, 0xdfeee6, true, '', -1], [-14, -68, 1, 0xf6d9c4, false, '', -1], [-14, -84, 1, C.cream],
  [13.5, 33, -1, 0xf6d9c4], [13.5, -33, -1, 0xf3dfc0, false, "Achu's home"], [13.5, -67, -1, 0xdfeee6, false, '', -1], [13.5, -84, -1, C.cream, true, '', -1],
  [68, 32, -1, C.cream], [68, 14, -1, 0xdfeee6], [68, -60, -1, 0xf3dfc0, true], [68, -80, -1, 0xf6d9c4]
];
// Temples. Their inside is in temple.js. x, z, which way they face, size, style, and their names.
export const TEMPLES = [
  [-17, 46, PI / 2, 1.2, 'tall', 'ഗുരുവായൂർ ക്ഷേത്രം', 'Guruvayoor Temple'], [41, 1, PI / 2, .9, 'round', 'പയ്യൂർക്കാവ് ദുർഗ്ഗാ ക്ഷേത്രം', 'Payyurkkavu Durga Temple'],
  [26.5, 32.5, 0, .95, 'gate', 'പയ്യൂർ സുബ്രഹ്മണ്യസ്വാമി ക്ഷേത്രം', 'Payyur Subrahmanyaswami Temple'], [44.5, -57, 0, .85, 'grove', 'മഹർഷിക്കാവ് ക്ഷേത്രം', 'Maharshikkavu Temple']
];
// Boards beside the road: x, z, which way its readers are going (1 north, -1 south, 'east' or 'west'), and the town.
const TOWNS = [
  [6.7, -5.5, 1, 'ഗുരുവായൂർ', 'Guruvayoor'], [-6.6, -40.3, 1, 'കുന്നംകുളം', 'Kunnamkulam'], [6.4, -89.5, 1, 'ചൂണ്ടൽ', 'Choondal'],
  [6.4, 37.5, -1, 'കേച്ചേരി', 'Kecheri'], [47.6, -24, 1, 'കൂനംമൂച്ചി', 'Koonammuchi'], [59.8, 39.5, -1, 'പെരിങ്ങോട്', 'Peringodu'],
  [47.6, 13, -1, 'പറന്നൂർ', 'Parannur'], [47.6, -69, 1, 'അരിയന്നൂർ', 'Ariyannur'], [6.7, 27, 1, 'ചാവക്കാട്', 'Chavakkad'], [20, -91.6, 'east', 'പാവറട്ടി', 'Pavaratty'], [22, 52.2, 'west', 'കാഞ്ഞാണി', 'Kanjani']
];
export const SHOPS = [[-10.5, -4], [-10.5, -52], [10.5, -51], [24.6, -31.3], [34.2, -31.3], [43.8, -31.3]];
// Malls: x, z, direction they face, wall colour, trim colour, and their names.
export const MALLS = [
  [-17, -100.5, 1, 0xf3ead8, 0xc42a4a, 'കാദേഴ്സ് മാൾ', 'Kaders Mall'], [69, 48.5, -1, 0xe6eef2, 0x2c5f9e, 'ശോഭ മാൾ', 'Shoba Mall'], [69, -98.5, -1, 0xf6f1e4, 0xe0752a, 'ഹൈലൈറ്റ് മാൾ', 'Hi Light Mall']
];
// Where people stand to go shopping.
export const mallDoor = ([x, z, face]) => ({ x: x + face * 7.6, z });
export const isMuddy = (x, z) => PADDIES.some(([a, b, w, d]) => Math.abs(x - a) < w / 2 && Math.abs(z - b) < d / 2);

let seed = 7;
const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function sign(scene, parent, lines, x, y, z, w, h, bg, fg) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = Math.round(512 * h / w);
  const q = c.getContext('2d');
  q.fillStyle = bg; q.fillRect(0, 0, c.width, c.height);
  q.fillStyle = fg; q.textAlign = 'center'; q.textBaseline = 'middle';
  lines.forEach((t, i) => {
    let f = c.height / lines.length * .68;
    do { q.font = `bold ${f}px "Manjari","Nirmala UI","Noto Sans Malayalam","Segoe UI",sans-serif`; f -= 2; } while (q.measureText(t).width > 470);
    q.fillText(t, 256, c.height * (i + .54) / lines.length);
  });
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }));
  m.position.set(x, y, z);
  parent.add(m); parent.updateWorldMatrix(true, true);
  scene.attach(m);
}

function softDisc() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const q = c.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); q.fillStyle = g; q.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(c);
}
function palm(p, x, z, h) {
  const g = group(p, x, 0, z, R() * 6), n = 7, bend = .12 + R() * .16;
  let px = 0;
  for (let i = 0; i < n; i++) {
    px = bend * i * i * .16;
    cyl(g, px, h / n * (i + .5), 0, .34 - .02 * i, h / n + .12, i % 2 ? 0x8c7358 : 0x7d664d, .31 - .02 * i, 7).rotation.z = -bend * i * .12;
  }
  const post = box(p, x, 1.6, z, .5, 3.2, .5, 0x7d664d);
  solid(post, 'post');
  const top = group(g, px, h, 0);
  for (let i = 0; i < 4; i++) add(top, new T.IcosahedronGeometry(.3, 0), i % 2 ? 0x7fa63a : 0xb98b34, Math.cos(i * 1.57) * .45, -.25, Math.sin(i * 1.57) * .45);
  for (let i = 0; i < 10; i++) {
    let q = group(top, 0, 0, 0, i * PI / 5 + R() * .3);
    q.rotation.x = -.15 - R() * .3;
    for (let j = 0; j < 4; j++) {
      box(q, 0, 0, .65, [.7, 1, .85, .4][j], .08, 1.35, i % 2 ? 0x3c9a45 : 0x58b552);
      q = group(q, 0, 0, 1.25); q.rotation.x = .38;
    }
  }
}
function banana(p, x, z) {
  const g = group(p, x, 0, z, R() * 6);
  cyl(g, 0, 1.2, 0, .28, 2.4, 0x93a94c, .2, 7);
  solid(box(p, x, 1, z, .4, 2, .4, 0x93a94c), 'post');
  for (let i = 0; i < 7; i++) {
    const f = group(g, 0, 2.3, 0, i * .9); f.rotation.x = -.8;
    box(f, 0, 0, .8, .75, .06, 1.7, 0x6cc04a);
    const e = group(f, 0, 0, 1.6); e.rotation.x = .9;
    box(e, 0, 0, .5, .65, .06, 1.1, 0x7fd05a);
  }
}
function hip(p, x, y, z, w, h, d) {
  const g = new T.CylinderGeometry(.24, .7071, 1, 4).toNonIndexed();
  g.rotateY(PI / 4); g.scale(w, h, d); g.computeVertexNormals();
  return add(p, g, C.tile, x, y + h / 2, z);
}
// A block whose top is a different size from its bottom. With a very narrow top it is a gable.
function taper(p, x, y, z, w, h, d, tw, td, color) {
  const g = new T.BoxGeometry(1, 1, 1).toNonIndexed(), v = g.attributes.position;
  for (let i = 0; i < v.count; i++) { const up = v.getY(i) > 0; v.setXYZ(i, v.getX(i) * (up ? tw : w), v.getY(i) * h, v.getZ(i) * (up ? td : d)); }
  g.computeVertexNormals();
  return add(p, g, color, x, y + h / 2, z);
}
// A Kerala roof: rows of clay tiles, shallow at the edge and steep at the top, with a small wooden gable at each end of the ridge.
function tiled(p, y, z, w, d, h, rows = 5) {
  const at = t => { const s = Math.pow(t, .8); return [w - (w - w * .4) * s, d - (d - .5) * s]; };
  for (let i = 0; i < rows; i++) {
    const [w0, d0] = at(i / rows), [w1, d1] = at((i + 1) / rows), low = Math.pow(i / rows, 1.15) * h, top = Math.pow((i + 1) / rows, 1.15) * h;
    taper(p, 0, y + low - .07, z, w0 + .16, top - low + .07, d0 + .16, w1, d1, i % 2 ? 0xa63f27 : C.tile);
  }
  box(p, 0, y + h, z, w * .4 + .5, .22, .5, 0x8f3420);
  for (const k of [-1, 1]) {
    const e = group(p, k * w * .235, y + h * .52, z, k * PI / 2);
    taper(e, 0, 0, 0, 2.3, h * .52 + .1, 1.3, .1, 1.3, C.tile); taper(e, 0, 0, .1, 1.7, h * .4, 1.3, .08, 1.3, C.wood); cyl(e, 0, h * .52 + .3, .6, .08, .5, C.gold, .02, 6);
  }
  // The board under the edge of the tiles.
  for (const k of [-1, 1]) { box(p, 0, y - .08, z + k * d / 2, w, .2, .12, C.wood); box(p, k * w / 2, y - .08, z, .12, .2, d, C.wood); }
}
function windowIn(g, x, y, z, w = 1.5, h = 1.5) {
  box(g, x, y, z, w, h, .12, C.wood); box(g, x, y, z + .07, w - .3, h - .3, .05, GLASS);
  for (let i = -1; i <= 1; i++) box(g, x + i * (w - .3) / 4, y, z + .11, .07, h - .3, .05, C.wood);
  for (const k of [-1, 1]) box(g, x + k * (w / 2 + .3), y, z + .03, .5, h, .07, 0x3f6f5a);
}
function house(scene, p, x, z, rot, wall = C.cream, two = false, name = '', side = 1) {
  const g = group(p, x, 0, z, rot), red = 0x9c4a35;
  // Laterite base, polished red floor, whitewashed walls with a dark band at the foot.
  solid(box(g, 0, .3, .6, 10.4, .6, 9.4, C.laterite)); box(g, 0, .59, .6, 10.5, .06, 9.5, red);
  solid(box(g, 0, 2.6, -.6, 8.6, 4.2, 6, wall)); box(g, 0, .95, -.6, 8.68, .7, 6.08, red);
  const up = two ? 1.9 : 3.5, roof = solid(hip(g, 0, 4.4, 0, 11.4, up, 9.8)); roof.userData.color = C.tile;
  if (two) {
    taper(g, 0, 4.4, 0, 12.1, 1.9, 10.5, 7, 5.4, C.tile); box(g, 0, 4.32, 5.2, 12, .2, .12, C.wood); box(g, 0, 4.32, -5.2, 12, .2, .12, C.wood);
    box(g, 0, 6.6, -1, 6.4, 2.8, 4.6, wall); tiled(g, 7.9, -1, 8.6, 6.8, 2.7, 4);
    for (const k of [-2, 2]) windowIn(g, k, 6.9, 1.33, 1.1, 1.2);
    for (let i = 0; i < 15; i++) box(g, -3.15 + i * .45, 6.35, 2.2, .1, .9, .1, C.wood);
    box(g, 0, 6.85, 2.2, 6.6, .12, .16, C.wood); box(g, 0, 5.9, 1.8, 6.6, .12, 1, C.wood);
  } else tiled(g, 4.4, 0, 12, 10.4, 3.6);
  // The carved gable over the entrance.
  const y = two ? 4.75 : 4.95;
  taper(g, 0, y, 4, 5.9, 2.2, 3.4, .12, 3.4, C.tile); taper(g, 0, y - .02, 4.1, 5.1, 1.85, 3.4, .1, 3.4, C.wood);
  for (let i = -4; i <= 4; i++) { const h = 1.5 * (1 - Math.abs(i) / 5.6); box(g, i * .44, y + h / 2 + .05, 5.84, .1, h, .08, 0xb98348); }
  box(g, 0, y + .06, 5.86, 5, .14, .1, C.gold); cyl(g, 0, y + 2.4, 5.6, .1, .6, C.gold, .02, 7);
  // Round pillars, and the charupadi: a long seat with a slatted back.
  for (const k of [-4.4, -1.6, 1.6, 4.4]) { solid(cyl(g, k, 2.5, 4.2, .2, 3.9, C.wood, .16, 9), 'post'); box(g, k, .8, 4.2, .56, .45, .56, 0xf4efe0); box(g, k, 4.25, 4.2, .7, .22, .5, 0x8a5733); }
  for (const k of [-3, 3]) {
    solid(box(g, k, 1.42, 4.05, 2.5, .14, .62, 0x8a5733), 'post'); box(g, k, .98, 4.12, 2.4, .76, .3, 0xf4efe0); seat(SEATS, g, k, 1.49, 4, Math.PI, .7);
    for (let i = 0; i < 7; i++) { const s = box(g, k - 1.08 + i * .36, 1.86, 4.42, .08, .85, .07, C.wood); s.rotation.x = .3; }
    box(g, k, 2.29, 4.55, 2.5, .1, .14, C.wood);
  }
  // A carved double door with brass studs, and windows with wooden bars and shutters.
  box(g, 0, 2.1, 2.45, 2, 3.1, .14, 0x8a5733); box(g, 0, 2, 2.5, 1.5, 2.9, .14, C.wood); box(g, 0, 2, 2.59, .06, 2.7, .04, 0xb98348);
  for (const k of [-.38, .38]) for (const v of [1.2, 2, 2.8]) box(g, k, v, 2.6, .14, .14, .06, C.gold);
  for (const k of [-2.9, 2.9]) windowIn(g, k, 2.6, 2.45);
  solid(box(g, 0, .15, 5.7, 2.6, .3, .9, red), 'post');
  // The thulasithara: a tulsi plant on a small pillar in the front yard.
  const t = group(g, side * 4.3, 0, 6.2);
  solid(box(t, 0, .15, 0, 1, .3, 1, C.laterite), 'post'); box(t, 0, .65, 0, .62, .8, .62, 0xf4efe0); box(t, 0, 1.1, 0, .84, .14, .84, red); box(t, 0, .62, .32, .2, .26, .04, 0x3a2418);
  for (let i = 0; i < 5; i++) add(t, new T.IcosahedronGeometry(.24, 0), i % 2 ? 0x3c9a45 : 0x2f7f3a, Math.cos(i * 1.26) * .18, 1.45 + i * .1, Math.sin(i * 1.26) * .18);
  if (name) { box(g, 0, 4.5, 5.75, 5.3, 1.15, .12, C.wood); sign(scene, g, [name], 0, 4.5, 5.83, 5, .9, '#fffdf6', '#7a1f14'); }
}
// A walled hall with a tiled roof, an entrance tower, a gold flagpole and a lamp tower in front.
function temple(scene, p, x, z, rot, size, style, ml, en) {
  const g = group(p, x, 0, z, rot), stone = 0xa9a59c, wall = style === 'grove' ? C.laterite : 0xfbf6e6;
  g.scale.setScalar(size);
  solid(box(g, 0, .2, 0, 11, .4, 10, stone));
  solid(box(g, 0, 1.9, 0, 10, 3, 9, wall)); solid(hip(g, 0, 3.3, 0, 11.6, 2, 10.6));
  // Rows of small brass lamps along the walls.
  for (const y of [1.1, 1.8, 2.5]) for (let i = 0; i < 12; i++) {
    const k = -4.6 + i * .836;
    if (Math.abs(k) > 2.3) box(g, k, y, 4.55, .16, .16, .1, C.gold);
    for (const side of [-1, 1]) box(g, side * 5.04, y, k * .9, .1, .16, .16, C.gold);
  }
  // The shrine roof rising behind the entrance.
  if (style === 'round') { cyl(g, 0, 4.6, -1.8, 2.3, 1.6, wall, 2.3, 18); cyl(g, 0, 6.5, -1.8, 3, 2.4, C.tile, .1, 18); cyl(g, 0, 7.9, -1.8, .16, .7, C.gold, .03, 8); }
  else { box(g, 0, 4.8, -1.8, 4, 1.6, 4, wall); hip(g, 0, 5.4, -1.8, 5.6, 2.2, 5.6); cyl(g, 0, 7.8, -1.8, .16, .7, C.gold, .03, 8); }
  // Entrance, with one to three roofs.
  const floors = { tall: 3, gate: 2, round: 1, grove: 1 }[style];
  solid(box(g, 0, 2.3, 4.6, 4.4, 4, 1.8, wall));
  box(g, 0, 1.7, 5.54, 1.9, 2.7, .1, C.wood); box(g, 0, 1.7, 5.6, .06, 2.5, .04, C.gold);
  for (const k of [-1.3, 1.3]) solid(cyl(g, k, 1.9, 5.8, .16, 3.2, C.wood, .13, 8), 'post');
  let y = 4.1, w = 6;
  for (let i = 0; i < floors; i++) { hip(g, 0, y, 4.7, w, 1.3, 3.6 - i * .4); if (i < floors - 1) { box(g, 0, y + 1.3, 4.7, w - 2.6, 1.5, 1.7 - i * .2, wall); for (const k of [-.7, .7]) box(g, k, y + 1.4, 5.58 - i * .1, .5, .7, .06, C.wood); } y += 1.75; w -= .9; }
  for (const k of [-.7, 0, .7]) cyl(g, k, y - .3, 4.7, .11, .6, C.gold, .02, 7);
  box(g, 0, 3.72, 6.42, 6.5, 1.36, .1, C.wood); sign(scene, g, [ml, en], 0, 3.72, 6.49, 6.2, 1.16, '#7a1f14', '#ffe9a8');
  for (const k of [-3.1, 3.1]) solid(box(g, k, 1.75, 6.36, .16, 3.3, .16, C.wood), 'post');
  // Flagpole and lamp tower.
  solid(cyl(g, 4.2, .35, 7.4, .7, .7, stone, .6, 10)); solid(cyl(g, 4.2, 4.6, 7.4, .13, 8.4, C.gold, .09, 9), 'post'); box(g, 4.2, 8.5, 7.7, .08, .8, .6, 0xc8402a);
  for (let i = 0; i < 6; i++) cyl(g, -4.2, .35 + i * .55, 7.4, .72 - i * .09, .16, stone, .72 - i * .09, 10);
  solid(cyl(g, -4.2, 1.7, 7.4, .3, 3.4, 0x8f8b82, .16, 10));
}
function shop(scene, p, x, z, rot, wall, title, bg, stock) {
  const g = group(p, x, 0, z, rot);
  solid(box(g, 0, .15, .4, 8.4, .3, 6.8, 0x9a8f80));
  solid(box(g, 0, 2.3, -2.4, 8, 4.2, .3, wall));
  for (const k of [-3.9, 3.9]) solid(box(g, k, 2.3, -.6, .3, 4.2, 3.8, wall));
  for (const k of [-3.8, 0, 3.8]) solid(box(g, k, 2.4, 3.2, .26, 4.2, .26, C.wood), 'post');
  const r = solid(box(g, 0, 5.15, .5, 9.4, .3, 7.6, C.tile)); r.rotation.x = .16;
  for (let i = -6; i < 7; i++) box(g, i * .75, 5.33, .5, .14, .12, 7.6, 0x99391f).rotation.x = .16;
  box(g, 0, 5.35, 4.44, 5.6, 1.5, .08, C.wood);
  sign(scene, g, title, 0, 5.35, 4.5, 5.4, 1.35, bg, bg === '#f4c430' ? '#7a1f14' : '#fffdf6');
  solid(box(g, -1.4, 1, 1.3, 4.6, 1.4, 1.1, 0x8a5230));
  box(g, -1.4, 1.76, 1.3, 4.8, .14, 1.3, 0xb57b46);
  stock(g);
  // The chaya kada keeps its front clear for customers, so its bench stands at the side.
  const [bx, bz] = stock === teaStock ? [-6.6, 2.5] : [2.4, 4.7];
  solid(box(g, bx, .85, bz, 3.6, .14, .8, 0xb57b46), 'post'); seat(SEATS, g, bx, .92, bz, 0, 1.3, true);
  for (const k of [-1.4, 1.4]) box(g, bx + k, .4, bz, .16, .8, .7, C.wood);
}
const teaStock = g => {
  // Second counter with a snack case, for the customers further along.
  solid(box(g, 2.3, .85, 1.3, 2.8, 1.1, 1.1, 0x8a5230)); box(g, 2.3, 1.46, 1.3, 2.9, .12, 1.3, 0xb57b46);
  for (let i = 0; i < 10; i++) box(g, 1.4 + (i % 5) * .42, 1.6 + Math.floor(i / 5) * .16, 1.3, .32, .14, .5, 0xe39a2b);
  cyl(g, -3, 2.45, 1.2, .42, 1.25, 0xd99a2b, .36); cyl(g, -3, 3.2, 1.2, .36, .3, 0xd99a2b, .12);
  [[-2.1, 0xe9a13b], [-1.4, 0xc8402a], [-.7, 0xe8d28a]].forEach(([k, c]) => { cyl(g, k, 2.12, 1.1, .26, .55, c); cyl(g, k, 2.46, 1.1, .24, .14, 0xb42e22); });
  for (let i = 0; i < 4; i++) cyl(g, -.1 + (i % 2) * .32, 1.98, 1.15 + (i > 1 ? .32 : 0), .1, .28, 0xb8733d, .13);
  for (const b of [-3.5, 3.55]) for (let i = 0; i < 14; i++) { const a = i * 1.3; box(g, b + Math.cos(a) * .2, 4 - i * .075, 2.75 + Math.sin(a) * .2, .12, .32, .12, 0xf2c62e).rotation.z = Math.cos(a) * .6; }
  for (let j = 0; j < 2; j++) { box(g, -.4, 2.6 + j, -2.05, 5.6, .1, .5, C.wood); for (let i = 0; i < 8; i++) cyl(g, -2.8 + i * .68, 2.88 + j, -2.05, .16, .45, [0xc8402a, 0xe0a526, 0x3c9a45, 0xf1e3c2][(i + j) % 4]); }
};
const vegStock = g => {
  [0xd8352a, 0x3f9a3f, 0xf08a1c, 0x7a3f8f].forEach((c, i) => {
    box(g, -3.1 + i * 1.15, 1.95, 1.3, 1, .25, 1, 0xa8763f);
    for (let j = 0; j < 9; j++) add(g, new T.IcosahedronGeometry(.18, 0), c, -3.4 + i * 1.15 + (j % 3) * .3, 2.15, 1 + Math.floor(j / 3) * .3);
  });
};
const clothStock = g => {
  const cs = [0xc42a4a, 0xf7c92b, 0x2c5f9e, 0x2c8c74, 0x8d3fa8, 0xf08a1c];
  cs.forEach((c, i) => { box(g, -2.8 + i * 1.05, 3, -2.1, .85, 2, .1, c); box(g, -2.8 + i * 1.05, 2.1, -2.03, .85, .16, .06, C.gold); });
  for (let i = 0; i < 9; i++) box(g, -3 + (i % 3) * 1.3, 1.92 + Math.floor(i / 3) * .2, 1.3, 1, .18, .8, cs[(i * 2) % 6]);
};
const grocery = g => {
  const cs = [0x3c9a45, 0xf7c92b, 0xc8402a, 0xf1e3c2, 0x2c5f9e];
  for (let j = 0; j < 3; j++) { box(g, 0, 1.5 + j, -2.05, 7, .1, .5, C.wood); for (let i = 0; i < 12; i++) box(g, -3.2 + i * .58, 1.8 + j, -2.05, .36, .5, .3, cs[(i + j * 2) % 5]); }
  for (let i = 0; i < 6; i++) box(g, -3.2 + i * .7, 2, 1.3, .5, .4, .7, cs[(i * 3) % 5]);
};
const vessels = g => {
  for (let j = 0; j < 2; j++) { box(g, 0, 1.9 + j * 1.2, -2.05, 7, .1, .6, C.wood); for (let i = 0; i < 8; i++) { cyl(g, -3 + i * .86, 2.2 + j * 1.2, -2.05, .2, .5, (i + j) % 2 ? C.gold : 0xc9ccd0, .32); cyl(g, -3 + i * .86, 2.48 + j * 1.2, -2.05, .26, .08, (i + j) % 2 ? C.gold : 0xc9ccd0); } }
  for (let i = 0; i < 4; i++) { cyl(g, -3 + i * 1.05, 1.9, 1.3, .3, .14, C.gold); cyl(g, -3 + i * 1.05, 2.15, 1.3, .06, .5, C.gold); cyl(g, -3 + i * 1.05, 2.42, 1.3, .1, .1, C.gold, .26); }
};
const sacks = g => {
  [0xe8d28a, 0xb0603f, 0xfffaf0, 0x7fa63a].forEach((c, i) => { cyl(g, 1.6 + (i % 2) * 1.1, .75, .4 + Math.floor(i / 2) * 1.1, .45, .9, 0xcbb489, .5); cyl(g, 1.6 + (i % 2) * 1.1, 1.24, .4 + Math.floor(i / 2) * 1.1, .4, .14, c, .15); });
  for (let j = 0; j < 2; j++) { box(g, 0, 2 + j, -2.05, 7, .1, .5, C.wood); for (let i = 0; i < 9; i++) cyl(g, -3.1 + i * .76, 2.32 + j, -2.05, .2, .55, [0xc8402a, 0xe0a526, 0x2c8c74][(i + j) % 3]); }
  for (let i = 0; i < 4; i++) cyl(g, -3 + i * 1.05, 2.05, 1.3, .3, .5, [0xe0a526, 0xf1e3c2, 0xb0603f, 0x7fa63a][i], .26);
};
// Three floors of glass and a big name. The front is on +z before turning.
function mall(scene, p, x, z, rot, wall, trim, ml, en) {
  const g = group(p, x, 0, z, rot);
  solid(box(g, 0, .15, .8, 14, .3, 13, 0xb9b4aa));
  solid(box(g, 0, 5.6, -.6, 13, 10.8, 10, wall));
  for (let f = 0; f < 3; f++) {
    const y = 2.1 + f * 3.3;
    for (let i = 0; i < 6; i++) { const k = -5 + i * 2; if (f || Math.abs(k) > 2) box(g, k, y, 4.42, 1.8, 2.5, .08, GLASS); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) box(g, s * 6.52, y, -4 + i * 2.3, .08, 1.9, 1.7, GLASS);
    box(g, 0, y + 1.6, -.6, 13.5, .5, 10.5, trim);
  }
  // Tall fins at the corners, a roof edge, and machines on the roof.
  for (const k of [-6.4, 6.4]) solid(box(g, k, 6.2, 4.5, .7, 12, .9, trim));
  box(g, 0, 11.3, -.6, 13.3, .7, 10.3, wall);
  for (const [a, b] of [[-3.5, -2.5], [3, -3]]) { box(g, a, 12, b, 2.6, 1.2, 1.8, 0x9aa3a0); cyl(g, a, 12.7, b, .6, .2, 0x33383d); }
  // Glass doors under a canopy, and shop windows on both sides.
  box(g, 0, 1.75, 4.44, 4, 2.9, .1, 0x33383d); for (const k of [-1, 1]) { box(g, k * .92, 1.7, 4.5, 1.65, 2.6, .06, GLASS); box(g, k * .2, 1.7, 4.56, .07, 1, .07, 0xc9ccd0); }
  solid(box(g, 0, 3.6, 5.7, 6, .25, 2.8, trim)); for (const k of [-2.7, 2.7]) solid(cyl(g, k, 1.9, 6.8, .12, 3.3, 0xc9ccd0, .12, 8), 'post');
  [[-5, 0xc42a4a], [-3.6, 0xf7c92b], [3.6, 0x2c8c74], [5, 0x8d3fa8]].forEach(([k, c]) => { box(g, k, 1.7, 4.5, .7, 1.5, .06, c); box(g, k, 2.6, 4.5, .3, .3, .06, 0xd19a6b); });
  box(g, 0, 8.7, 4.62, 9.4, 2.6, .3, 0xfffdf6);
  sign(scene, g, [ml, en], 0, 8.7, 4.79, 9.1, 2.35, '#fffdf6', '#' + new T.Color(trim).lerp(new T.Color(0), .3).getHexString());
  for (const k of [-5.2, 5.2]) { solid(box(g, k, .6, 6.5, 2.2, .7, .8, 0x8f8b82), 'post'); for (let i = 0; i < 4; i++) add(g, new T.IcosahedronGeometry(.36, 0), i % 2 ? 0x3c9a45 : 0x58b552, k - .75 + i * .5, 1.15, 6.5); }
}
export function wheel(p, x, y, z, r, w = .35) {
  cyl(p, x, y, z, r, w, 0x1d1d1f, r, 14).rotation.z = PI / 2;
  cyl(p, x, y, z, r * .5, w + .04, 0xc9ccd0, r * .5, 10).rotation.z = PI / 2;
}
export function bus(scene, p) {
  const g = group(p);
  // Open windows, so people can look in and out.
  const RED = 0xc8402a, YELLOW = 0xf5bd1f, POLE = 0xe8c23a, SEAT = 0x2c5f9e;
  box(g, 0, 1, 0, 4.2, .2, 12.9, 0x4a4f52); box(g, 0, 5, 0, 4.4, .7, 13.1, C.cream);
  for (const k of [-1, 1]) {
    box(g, k * 2.08, 2, 0, .14, 2.2, 13, RED); box(g, k * 2.1, 2.65, 0, .16, .3, 13.06, YELLOW); box(g, 0, 2, k * 6.43, 4.3, 2.2, .14, RED); box(g, 0, 2.65, k * 6.45, 4.36, .3, .16, YELLOW);
    for (let i = 0; i < 8; i++) box(g, k * 2.1, 3.9, -5.9 + i * 1.68, .12, 1.75, .24, C.cream);
    box(g, k * 2.1, 3.85, 0, .05, .06, 12.6, POLE); box(g, k * .5, 4.45, -.6, .06, .06, 10.6, POLE);
    // Seats in two rows, facing forward.
    for (let z = -4.8; z < 3; z += 1.8) { box(g, k * 1.25, 1.75, z, 1.45, .2, .95, SEAT); box(g, k * 1.25, 2.1, z - .5, 1.45, .75, .14, SEAT); box(g, k * 1.25, 1.4, z, 1.1, .6, .12, 0x33383d); box(g, k * 1.25, 2.52, z - .5, 1.45, .08, .18, POLE); }
  }
  for (const k of [-2.02, 0, 2.02]) for (const j of [6.44, -6.44]) box(g, k, 3.9, j, .18, 1.7, .1, C.cream);
  // The driver, and two people who are always on their way somewhere.
  const person = (x, z, shirt, hair) => {
    const t = cyl(g, x, 2.35, z, .4, .9, shirt, .46, 10); t.scale.z = .62; ball(g, x, 2.78, z, .46, .13, .29, shirt); cyl(g, x, 2.92, z, .13, .2, 0x8f5a38, .13, 7); ball(g, x, 3.24, z, .31, .34, .31, 0x8f5a38); ball(g, x, 3.38, z - .05, .34, .25, .33, hair);
    for (const k of [-1, 1]) { ball(g, x + k * .12, 3.28, z + .28, .06, .06, .03, 0xffffff, true); ball(g, x + k * .12, 3.275, z + .3, .03, .037, .02, 0x1c1614, true); ball(g, x + k * .44, 2.6, z, .15, .28, .16, shirt, true); ball(g, x + k * .4, 2.3, z + .28, .1, .1, .28, 0x8f5a38, true); } box(g, x, 3.1, z + .29, .14, .03, .03, 0x7a2a22); box(g, x, 2, z + .4, .8, .3, .8, 0x34404f);
  };
  person(-1.2, 4.6, 0xb58a4a, 0x1c1614); person(1.25, 2.3 - 1.7 - 5.4, 0x8d3fa8, 0x1c1614); person(-1.25, 2.4, 0x3a8f5a, 0xd8d4cc);
  box(g, -1.2, 1.6, 4.6, 1.2, .9, .9, 0x33383d); cyl(g, -1.2, 2.75, 5.45, .5, .08, 0x23282c, .5, 14).rotation.x = 1.1; box(g, 0, 2.6, 6.1, 4, .5, .6, 0x33383d);
  sign(scene, g, ['KSRTC'], 0, 5, 6.58, 3.6, .62, '#14213d', '#ffd15c');
  for (const k of [-1.5, 1.5]) cyl(g, k, 1.7, 6.5, .3, .12, 0xfff3c4).rotation.x = PI / 2;
  box(g, 0, 1.05, 6.5, 4.3, .4, .3, 0x33383d); box(g, 0, 1.9, 6.52, 1.8, .5, .06, 0x33383d);
  for (const k of [-1, 1]) for (const j of [-4, 4]) wheel(g, k * 1.9, .8, j, .8, .6);
}
function school(scene, p, x, z, rot) {
  const g = group(p, x, 0, z, rot);
  solid(box(g, 0, .3, .6, 22, .6, 9.4, 0xa9a59c));
  solid(box(g, 0, 2.6, -.6, 20, 4.2, 6, 0xf5d56b));
  box(g, 0, 1.1, 2.42, 20, 1.2, .08, 0x3a6ea5);
  solid(hip(g, 0, 4.4, 0, 24, 3.2, 10.4));
  for (let i = 0; i < 6; i++) solid(box(g, -10 + i * 4, 2.5, 4.2, .34, 3.9, .34, 0xfafafa), 'post');
  for (const k of [-7.5, -2.5, 2.5, 7.5]) { box(g, k - 1, 2, 2.47, 1.3, 2.9, .14, C.wood); box(g, k + 1, 2.8, 2.47, 1.5, 1.4, .12, C.wood); box(g, k + 1, 2.8, 2.54, 1.2, 1.1, .05, GLASS); }
  sign(scene, g, ['സ്കൂൾ  School'], 0, 4.5, 5.3, 7, 1.1, '#24507d', '#fffdf6');
  box(g, 0, 4.5, 5.22, 7.2, 1.25, .1, C.wood);
  solid(box(g, 0, .15, 5.7, 5, .3, .9, 0xa9a59c), 'post');
}
function busStop(scene, p, x, z, rot) {
  const g = group(p, x, 0, z, rot);
  solid(box(g, 0, .15, 0, 6, .3, 3, 0xa9a59c)); solid(box(g, 0, 1.9, -1.3, 6, 3.4, .2, 0xf0d27a));
  for (const k of [-2.7, 2.7]) solid(box(g, k, 1.9, 1.2, .2, 3.4, .2, 0x3a5f56), 'post');
  solid(box(g, 0, 3.7, 0, 6.8, .25, 3.8, 0x2c6b5c)); solid(box(g, 0, 1, -.8, 4.6, .16, .8, C.wood), 'post'); seat(SEATS, g, 0, 1.08, -.7, 0, 1.8);
  sign(scene, g, ['പയ്യൂർ  Payyur'], 0, 3.75, 1.95, 3.4, .6, '#fffdf6', '#12352b');
}
function paddy(scene, p, x, z, w, d, n) {
  box(p, x, 0, z, w, .1, d, 0x7a9b46);
  for (const k of [-1, 1]) { solid(box(p, x + k * (w / 2 + .4), .2, z, .8, .45, d + 1.6, 0x9a6b42), 'post'); solid(box(p, x, .2, z + k * (d / 2 + .4), w + 1.6, .45, .8, 0x9a6b42), 'post'); }
  const blade = new T.ConeGeometry(.15, 1, 3, 1, true), M = new T.Object3D(), nx = Math.round(Math.sqrt(n * w / d)), nz = Math.floor(n / nx);
  const m = new T.InstancedMesh(blade, new T.MeshLambertMaterial({ color: 0xffffff }), nx * nz), cols = [0x79b832, 0x68a531, 0x93bd45].map(c => new T.Color(c));
  for (let a = 0, i = 0; a < nx; a++) for (let b = 0; b < nz; b++, i++) {
    M.position.set(x - w / 2 + .4 + (w - .8) * a / (nx - 1) + R() * .2, .5, z - d / 2 + .4 + (d - .8) * b / (nz - 1) + R() * .2);
    M.scale.y = .8 + R() * .6; M.rotation.z = (R() - .5) * .4; M.updateMatrix();
    m.setMatrixAt(i, M.matrix); m.setColorAt(i, cols[i % 3]);
  }
  m.receiveShadow = true;
  scene.add(m);
}

export function buildVillage(scene, phone) {
  const p = new T.Group();
  // Ground and road stay separate so their large faces do not join the culling chunks.
  const flat = new T.Group();
  box(flat, 22, -.55, (SHORE - 340) / 2, 340, 1, SHORE + 340, 0x74b851);
  LANES.forEach(([x, z, w, d], i) => {
    const y = -.05 - i * .004; // Slightly different heights stop the crossings from flickering.
    box(flat, x, y, z, w, .15, d, 0x5c6063);
    box(flat, x, y - .012, z, w + (w < d ? 3.2 : 0), .15, d + (w < d ? 0 : 3.2), 0xb87649);
    const long = Math.max(w, d);
    for (let k = 5; k < long - 3; k += 5) w < d ? box(flat, x, .035, z - d / 2 + k, .22, .02, 2.4, 0xf4f1e4) : box(flat, x - w / 2 + k, .035, z, 2.4, .02, .22, 0xf4f1e4);
  });
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * PI * 2, m = add(flat, new T.SphereGeometry(1, 14, 8), i % 2 ? 0x5fa868 : 0x4d9a62, 22 + Math.cos(a) * 128, -5, -26 + Math.sin(a) * 134 + (Math.sin(a) > .5 ? 120 : Math.sin(a) < -.6 ? -136 : 0)); // Room for the water in the south and the festival ground in the north.
    m.scale.set(24, 16 + (i * 7 % 11), 24);
  }
  for (const z of [-150, -190, -230, -265]) { const m = add(flat, new T.SphereGeometry(1, 14, 8), z % 20 ? 0x5fa868 : 0x4d9a62, 148, -5, z); m.scale.set(24, 20, 24); }
  festival(p, flat, (q, r, c, x, y, z) => add(q, new T.IcosahedronGeometry(r, 1), c, x, y, z));
  for (const place of [alappuzha, chavakkad, anakotta, pooram, zoo, hotels, falls]) place(scene, p, flat, { palm, sign, hip, seats: SEATS });
  const ground = bake(flat);
  ground.children[0].castShadow = false;
  scene.add(ground);

  const L = PI / 2;
  for (const [x, z, face, wall, two, name, side] of HOUSES) house(scene, p, x, z, face * L, wall, two, name, side);
  school(scene, p, 68, -14, -L);
  shop(scene, p, -10.5, -4, L, 0x2f9a92, ['ചായക്കട', 'Chaya Kada'], '#f4c430', teaStock);
  shop(scene, p, -10.5, -52, L, 0x86b35a, ['പച്ചക്കറി', 'Vegetables'], '#24633a', vegStock);
  shop(scene, p, 10.5, -51, -L, 0xd98fa6, ['തുണിക്കട', 'Textiles'], '#7d2550', clothStock);
  shop(scene, p, 24.6, -31.3, PI, 0x7fb069, ['ഗ്രീൻസ്റ്റാർ', 'Greenstar'], '#1f7a3d', grocery);
  shop(scene, p, 34.2, -31.3, PI, 0xe8c27a, ['വെങ്കടേശ്വര', 'Venkateswara'], '#8a2318', vessels);
  shop(scene, p, 43.8, -31.3, PI, 0x8fb7d1, ['തരകൻ', 'Tharakan'], '#24507d', sacks);
  for (const [x, z, face, ...rest] of MALLS) mall(scene, p, x, z, face * L, ...rest);
  busStop(scene, p, 8, -14, -L);
  const n = phone ? 750 : 1700;
  for (const [x, z, w, d] of PADDIES) paddy(scene, p, x, z, w, d, n);

  box(p, 32, .0, -58, 12, .12, 12, 0x3f9fae);
  for (const k of [-1, 1]) { solid(box(p, 32 + k * 6.5, .3, -58, 1, .6, 14, C.laterite), 'post'); solid(box(p, 32, .3, -58 + k * 6.5, 14, .6, 1, C.laterite), 'post'); }

  [[-7, -12.5], [-20, -10], [-21, -28], [-8, -29], [8.5, -24], [-7.5, -45], [35, 8], [36, -8], [-22, 4], [-19, 7], [20, -48], [-24, -46], [8.5, -58], [-8, -60],
   [-25, 20], [-24, 35], [-24, -60], [-25, -76], [24, -76], [26, -90], [-7, -76], [7, -75], [-7, 21], [41, -48], [46, -8], [44, -26], [61, 24], [61, 2], [61, -32], [61, -52], [61, -70], [61, -90], [30, 54], [12, 53], [44, 54], [24, -104], [44, -105], [-28, 53]].forEach(([x, z], i) => palm(p, x, z, 8.5 + i % 4));
  for (let i = 0; i < 9; i++) { palm(p, -37 - i % 3, 55 - i * 19, 9 + i % 3); palm(p, 84 + i % 3, 52 - i * 19, 9 + i % 3); }
  [[-21, -13], [-9, -44], [9.5, -27], [-23, 9], [-22, -3], [-8.5, 36], [74, 2], [-22, -92], [22, -60]].forEach(a => banana(p, ...a));

  // Laterite wall around the village. The invisible part is taller, so it cannot be jumped.
  const { x0, z0 } = VILLAGE, { x1, z1 } = BOUNDS, cz = (z0 + SHORE) / 2;
  for (const x of [x0, x1]) box(p, x, .7, cz, .7, 1.4, SHORE - z0, C.laterite);
  // The road north goes through a gap in the wall.
  solid(box(p, (x0 - 5.6) / 2, .7, z0, -5.6 - x0, 1.4, .7, C.laterite), 'post'); solid(box(p, (x1 + 5.6) / 2, .7, z0, x1 - 5.6, 1.4, .7, C.laterite), 'post');

  for (const t of TEMPLES) temple(scene, p, ...t);
  for (const [x, z] of [[38, -54], [38.6, -62], [48.4, -47.6], [48.4, -65], [44, -65]]) palm(p, x, z, 7.5);
  for (const [x, z, way, ml, en] of TOWNS) {
    const g = group(p, x, 0, z, { 1: 0, '-1': PI, east: -L, west: L }[way]);
    for (const k of [-1.35, 1.35]) solid(cyl(g, k, 2.4, -.12, .09, 4.8, 0x9aa3a0, .09, 7), 'post');
    box(g, 0, 4.1, 0, 3.6, 1.6, .1, 0xfffdf6); sign(scene, g, [ml, en], 0, 4.1, .06, 3.4, 1.4, '#0f6b3c', '#fffdf6');
  }

  // Bus stop signs near the malls: x, z and which way the sign faces.
  for (const [x, z, way] of [[6.6, -87.2, 0], [44.5, 38.9, -L], [47, -81.5, PI]]) {
    const g = group(p, x, 0, z, way); solid(cyl(g, 0, 1.7, -.1, .09, 3.4, 0x9aa3a0, .09, 7), 'post');
    box(g, 0, 3.1, 0, 1.9, 1.1, .1, 0xc8402a); sign(scene, g, ['ബസ് സ്റ്റോപ്പ്', 'Bus stop'], 0, 3.1, .06, 1.75, .98, '#c8402a', '#fffdf6');
  }

  { // The name of the festival, on a board by the junction.
    const g = group(p, ONAM.x - 7.2, 0, ONAM.z - 5.6, -PI / 2);
    for (const k of [-1.5, 1.5]) solid(cyl(g, k, 1.6, -.1, .09, 3.2, C.wood, .09, 7), 'post');
    box(g, 0, 2.7, 0, 3.9, 1.5, .1, 0xfffdf6); sign(scene, g, ['ഓണപ്പൂക്കളം', 'Onam Pookalam'], 0, 2.7, .06, 3.7, 1.3, '#fff3d6', '#a3231c');
  }

  // Street lamps: a post, a glass that glows at night, and a pool of light on the ground.
  const spots = [];
  for (const [x, z, dx, dz] of [[-6, 22, 1, 0], [6, 4, -1, 0], [-6, -27, 1, 0], [6, -45.5, -1, 0], [-6, -62, 1, 0], [6, -76, -1, 0], [-6, -92, 1, 0], [18, 40.8, 0, 1], [38, 50.4, 0, -1], [30, -37.4, 0, -1], [59, 20, -1, 0], [59, -28, -1, 0], [59, -56, -1, 0], [59, -84, -1, 0], [6.2, 58, -1, 0], [-9.5, 72, 1, 0], [10.4, 72, -1, 0], [-6, -122, 1, 0], [6, -152, -1, 0], [-20, -134.6, 0, -1], [-44, -145.4, 0, 1], [-6, -168, 1, 0], [-16, -183, 0, -1], [16, -183, 0, -1], [30, -171, 0, -1], [52.2, -213.1, 1, 0], [-49.6, -118, 1, 0]]) {
    solid(cyl(p, x, 2.8, z, .12, 5.6, 0x3a4a44, .09, 7), 'post');
    box(p, x + dx * .7, 5.5, z + dz * .7, Math.abs(dx) * 1.5 + .1, .1, Math.abs(dz) * 1.5 + .1, 0x3a4a44);
    box(p, x + dx * 1.35, 5.32, z + dz * 1.35, .5, .26, .5, LAMP);
    spots.push([x + dx * 1.6, z + dz * 1.6]);
  }
  const pools = new T.MeshBasicMaterial({ color: 0xffb95e, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, map: softDisc() });
  const disc = new T.InstancedMesh(new T.PlaneGeometry(13, 13).rotateX(-PI / 2), pools, spots.length);
  spots.forEach(([x, z], i) => disc.setMatrixAt(i, new T.Matrix4().makeTranslation(x, .09, z)));
  scene.add(disc);

  const solids = colliders(p), wall = (ax, az, bx, bz, auto = false) => solids.push({ min: new T.Vector3(ax, -3, az), max: new T.Vector3(bx, 60, bz), camera: false, auto }), far = BOUNDS.z0, west = BOUNDS.x0;
  wall(x0 - 3, z0, x0 + .4, z1); wall(x1 - .4, far, x1 + 3, z1); wall(x0, z1 - .4, x1, z1 + 3); wall(west - 3, z0, VALLEY.x0, z0 + 3); wall(west - 3, far, west + .4, z0); wall(west, far - 3, x1, far + .4);
  shore(wall); wall(COAST - .6, far, COAST, z0, true); elephantWalls(wall); pooramWalls(wall); zooWalls(wall); fallsWalls(wall);
  const glow = new T.MeshBasicMaterial(), glass = m => m.userData.color === GLASS || m.userData.color === LAMP;
  const lit = bake(p, 0, glass, glow);
  lit.children[0].castShadow = lit.children[0].receiveShadow = false;
  scene.add(lit, bake(p, 32, m => !glass(m)));
  return { solids, glow, pools };
}
