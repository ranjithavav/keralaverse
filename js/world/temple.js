// The inside of a temple: a walled courtyard with the shrine in the middle. One courtyard, far from the village, is used
// for every temple. The deity is shown through sacred symbols, lamps and flowers.
import * as T from 'three';
import { add, bake, box, colliders, cyl, group, solid } from '../engine/shapes.js';
import { Walker } from '../engine/physics.js';
import { Character } from '../player/character.js';
import { limb } from './elephant.js';
import { TEMPLES } from './village.js';

const PI = Math.PI, W = 9, D = 9, H = 4.6, GOLD = 0xe0a526, BRASS = 0xc98f22, WOOD = 0x6b3f25, STONE = 0xa9a59c, TILE = 0xb5482e, WALL = 0xfbf6e6, LATERITE = 0xb0603f, WHITE = 0xfafafa, SKIN = 0xb87a50;
export const COURT = { x: 600, z: 200 };
const SHRINE = -4.4, PLINTH = .7, SPOT = { x: 0, z: 1 }, BELL = { x: -3.7, z: 1 }, STAND = { x: 3.9, z: 1 }, LAMPS = 7, PRAY = 8;
// Which signs belong to which temple, in the order of TEMPLES, and then Vadakkunnathan at the Pooram ground.
const SIGNS = ['krishna', 'durga', 'murugan', 'grove', 'shiva'];
const at = (x, z, turn, size, reach) => ({ x: x + Math.sin(turn) * reach * size, z: z + Math.cos(turn) * reach * size });
export const SHRINES = [...TEMPLES, [0, -224, 0, 1, 'gate', 'വടക്കുംനാഥ ക്ഷേത്രം', 'Vadakkunnathan Temple']].map(([x, z, turn, size, style, ml, en], i) => ({ turn, style, ml, en, sign: SIGNS[i], door: at(x, z, turn, size, i === 4 ? 6.1 : 7), out: at(x, z, turn, size, i === 4 ? 7 : 8.6) }));

const ball = (p, x, y, z, a, b, c, color) => { const m = add(p, new T.SphereGeometry(1, 10, 7), color, x, y, z); m.scale.set(a, b, c); return m; };
function garland(g, r, y, z, colours, n = 22) { for (let i = 0; i < n; i++) { const a = i / n * PI * 2; ball(g, Math.sin(a) * r, y - Math.cos(a) * r * 1.35, z + (1 - Math.cos(a)) * .03, .085, .085, .085, colours[i % colours.length]); } }
function feather(g, x, y, z, lean, s = 1) { const f = group(g, x, y, z); f.rotation.z = lean; cyl(f, 0, .35 * s, 0, .015, .8 * s, 0x5f8a3a, .01, 5); ball(f, 0, .85 * s, 0, .17 * s, .25 * s, .03, 0x2f8a5a); ball(f, 0, .83 * s, .025, .11 * s, .15 * s, .02, 0xd8a72c); ball(f, 0, .81 * s, .045, .07 * s, .09 * s, .02, 0x2563b0); ball(f, 0, .79 * s, .062, .035 * s, .045 * s, .015, 0x14213d); }
function trident(g, x, h) { cyl(g, x, h / 2, 0, .035, h, GOLD, .035, 8); limb(g, [[x - .3, h + .5, 0, .012], [x - .27, h + .15, 0, .045], [x, h - .05, 0, .05], [x + .27, h + .15, 0, .045], [x + .3, h + .5, 0, .012]], GOLD, 14, 7); cyl(g, x, h + .3, 0, .05, .75, GOLD, .005, 7); }
const MARKS = {
  krishna(g) {
    ball(g, 0, 1.05, 0, .42, .75, .28, 0x23303f); cyl(g, 0, 1.95, 0, .3, .5, GOLD, .16, 12); ball(g, 0, 2.25, 0, .1, .12, .1, GOLD); feather(g, .08, 2, .16, -.18, 1);
    const f = cyl(g, 0, 1.25, .42, .045, 1.5, 0xd8a72c, .045, 8); f.rotation.z = PI / 2 - .22; garland(g, .42, 1.2, .3, [0x3c9a45, WHITE, 0x3c9a45]);
    for (const k of [-1, 1]) feather(g, k * .72, .45, -.1, -k * .25, 1.2);
  },
  durga(g) { ball(g, 0, 1, 0, .4, .7, .27, 0xa3231c); cyl(g, 0, 1.85, 0, .32, .55, GOLD, .12, 12); ball(g, 0, 2.17, 0, .09, .12, .09, GOLD); garland(g, .42, 1.15, .28, [0xc8402a, 0xe0252a, 0xf5bd1f]); trident(g, -.75, 1.75); limb(g, [[.72, .5, 0, .02], [.72, .75, 0, .16], [.74, 1, 0, .13], [.8, 1.2, .02, .02]], WHITE, 8, 9); },
  murugan(g) { cyl(g, 0, 1.05, .1, .04, 2.1, GOLD, .04, 8); const v = add(g, new T.OctahedronGeometry(.34), GOLD, 0, 2.35, .1); v.scale.set(.75, 1.5, .18); for (let i = 0; i < 9; i++) feather(g, (i - 4) * .09, .65, -.12 - Math.abs(i - 4) * .02, (4 - i) * .27, 1.35); garland(g, .4, 1.15, .25, [0xf08a1c, 0xf5bd1f]); for (const k of [-.5, .5]) ball(g, k, .35, .3, .13, .13, .13, 0xf08a1c); },
  grove(g) { for (const [x, s] of [[-.62, .8], [0, 1.15], [.62, .8]]) { limb(g, [[x, 0, 0, .28 * s], [x, .7 * s, 0, .27 * s], [x, 1.25 * s, 0, .17 * s], [x, 1.5 * s, 0, .02]], 0x4a4d50, 9, 9); ball(g, x, .85 * s, .24 * s, .07, .07, .04, 0xe0252a); ball(g, x, 1.02 * s, .22 * s, .1, .03, .03, 0xf5d36a); } garland(g, .4, .95, .32, [0xf5bd1f, WHITE]); for (const k of [-1, 1]) for (let i = 0; i < 4; i++) ball(g, k * (.95 + i % 2 * .15), .4 + i * .4, -.3, .3, .3, .2, i % 2 ? 0x3c9a45 : 0x2f7f3a); },
  shiva(g) { cyl(g, 0, .25, 0, .7, .3, 0x3a3d40, .55, 14); limb(g, [[0, .35, 0, .36], [0, 1, 0, .36], [0, 1.3, 0, .27], [0, 1.44, 0, .02]], 0xf1e3c2, 9, 12); for (const y of [.86, .95, 1.04]) box(g, 0, y, .35, .4, .035, .06, WHITE); ball(g, 0, .95, .39, .05, .05, .03, 0xe0252a); garland(g, .42, .95, .3, [0x3c9a45, 0x4fae4a, 0xf5bd1f]); trident(g, -.8, 1.8); const m = add(g, new T.TorusGeometry(.2, .04, 6, 14, PI), 0xf4f2e4, .8, 1.95, 0); m.rotation.z = PI + .5; cyl(g, .8, .95, 0, .035, 1.9, GOLD, .035, 7); }
};
// A tall brass lamp with five flames.
function lamp(p, fire, x, z, h = 2, y = 0) {
  solid(cyl(p, x, y + .1, z, .36, .2, BRASS, .28, 14), 'post'); cyl(p, x, y + h / 2, z, .06, h, GOLD, .06, 9); for (const k of [.3, .6]) ball(p, x, y + h * k, z, .12, .08, .12, BRASS); cyl(p, x, y + h, z, .1, .14, GOLD, .34, 14); cyl(p, x, y + h + .28, z, .05, .42, GOLD, .01, 8);
  for (let i = 0; i < 5; i++) { const a = i * PI * .4; flame(fire, x + Math.sin(a) * .28, y + h + .16, z + Math.cos(a) * .28); }
}
function flame(p, x, y, z, s = 1) { ball(p, x, y, z, .045 * s, .11 * s, .045 * s, 0xffb52e); ball(p, x, y - .02, z, .025 * s, .06 * s, .05 * s, 0xfff2b0); }

export class Temple {
  constructor(scene) {
    this.at = COURT; this.root = new T.Group(); this.root.position.set(COURT.x, 0, COURT.z); this.root.visible = false; scene.add(this.root);
    const p = new T.Group(), floor = new T.Group(), fire = new T.Group();
    this.root.add(new T.Mesh(new T.BoxGeometry(120, 70, 120), new T.MeshBasicMaterial({ color: 0x9bd8ee, side: T.BackSide, fog: false })));
    box(floor, 0, -.35, 0, 118, .3, 118, 0x74b851); box(floor, 0, -.1, 0, W * 2, .2, D * 2, 0xc9b99a);
    for (let i = -4; i <= 4; i++) { box(floor, i * 2, .004, 0, .05, .01, D * 2, 0xa8977a); box(floor, 0, .004, i * 2, W * 2, .01, .05, 0xa8977a); }
    // Walls that can be seen only from inside, with rows of small lamps, pillars and a carved beam.
    for (const [len, x, z, r] of [[W, 0, -D, 0], [W, 0, D, PI], [D, -W, 0, PI / 2], [D, W, 0, -PI / 2]]) {
      const g = group(p, x, 0, z, r), side = (y, h, c, off) => add(g, new T.PlaneGeometry(len * 2, h), c, 0, y, off);
      side(H / 2, H, WALL, 0); side(.45, .9, LATERITE, .02); side(H - .2, .4, WOOD, .03); side(H - .45, .08, GOLD, .04);
      for (const y of [1.5, 2.3, 3.1]) for (let i = 0; i < 12; i++) { const k = (i - 5.5) * len / 6.2; if (r === PI && Math.abs(k) < 2.2) continue; const c = add(g, new T.CircleGeometry(.13, 8), BRASS, k, y, .03); c.scale.y = .6; if ((i + y * 10 | 0) % 2 === 0) { const f = group(fire, x, 0, z, r), m = add(f, new T.CircleGeometry(.1, 8), 0xffb52e, k, y + .14, .05), n = add(f, new T.CircleGeometry(.05, 8), 0xfff2b0, k, y + .11, .06); m.scale.set(.5, 1.2, 1); n.scale.set(.5, 1.2, 1); } }
    }
    for (const k of [-1, 1]) for (const z of [-6, -2, 2, 6]) { solid(cyl(p, k * (W - .7), H / 2, z, .17, H, WOOD, .15, 9), 'post'); box(p, k * (W - .7), .2, z, .6, .4, .6, STONE); box(p, k * (W - .7), H - .1, z, .5, .2, .7, 0x8a5733); }
    for (const [x, z, s] of [[-19, -17, 1.3], [-9, -21, 1], [4, -22, 1.4], [18, -18, 1.1], [21, -4, 1.3], [-22, -2, 1.2], [-21, 13, 1], [22, 12, 1.2]]) { cyl(p, x, 2 * s, z, .4 * s, 4.4 * s, WOOD, .3 * s, 7); for (let i = 0; i < 5; i++) ball(p, x + Math.cos(i * 1.26) * 1.4 * s, (4.8 + i % 2) * s, z + Math.sin(i * 1.26) * 1.4 * s, 1.6 * s, 1.4 * s, 1.6 * s, i % 2 ? 0x3c9a45 : 0x2f7f3a); }

    // The way out, with shoes left beside it.
    const door = group(p, 0, 0, D, PI), leaf = (x, y, w, h, c, off) => add(door, new T.PlaneGeometry(w, h), c, x, y, off); leaf(0, 1.95, 3, 3.9, 0x8a5733, .05); leaf(0, 1.85, 2.3, 3.6, WOOD, .07); leaf(0, 1.85, .06, 3.5, GOLD, .09); for (const k of [-.6, .6]) for (const y of [1, 2, 3]) leaf(k, y, .16, .16, GOLD, .09);
    [0x2f7fb8, 0x8a5733, 0xc8402a, 0x34404f].forEach((c, i) => { for (const k of [-.13, .13]) box(p, 2.4 + i * .75 + k, .04, D - .55, .2, .07, .5, c); });
    // A tulsi plant, and a stone for offerings.
    const tulsi = group(p, 6, 0, 5); solid(box(tulsi, 0, .15, 0, 1.4, .3, 1.4, LATERITE), 'post'); solid(box(tulsi, 0, .75, 0, .9, 1, .9, 0xf4efe0), 'post'); box(tulsi, 0, 1.3, 0, 1.1, .14, 1.1, LATERITE); for (let i = 0; i < 9; i++) ball(tulsi, Math.cos(i * 2.4) * .28, 1.6 + i * .1, Math.sin(i * 2.4) * .28, .24, .2, .24, i % 2 ? 0x3c9a45 : 0x2f7f3a);
    solid(cyl(p, -5.6, .25, 5, .8, .5, STONE, .7, 12), 'post'); cyl(p, -5.6, .65, 5, .5, .3, STONE, .6, 12); for (let i = 0; i < 9; i++) ball(p, -5.6 + Math.cos(i * 2.4) * .35, .84, 5 + Math.sin(i * 2.4) * .35, .08, .06, .08, [0xf5bd1f, 0xf08a1c, WHITE][i % 3]);

    // The shrine: a stone base, walls open in front, golden doors, and a roof. One is round and one is square.
    solid(box(p, 0, PLINTH / 2, SHRINE, 5.8, PLINTH, 5.6, STONE)); box(p, 0, PLINTH - .06, SHRINE, 6, .12, 5.8, 0x8f8b82); solid(box(p, 0, .24, SHRINE + 3.15, 2.6, .48, .7, STONE), 'post');
    for (const k of [-1, 1]) limb(p, [[k * 1.45, .75, SHRINE + 2.8, .12], [k * 1.45, .6, SHRINE + 3.3, .14], [k * 1.45, .2, SHRINE + 3.6, .16]], STONE, 5, 7);
    const make = f => { const g = new T.Group(); f(g); const m = bake(g); this.root.add(m); return m; }, high = 3.7, y = PLINTH + high / 2;
    const front = g => { for (const k of [-1, 1]) { const d = box(g, k * 1.62, PLINTH + 1.65, SHRINE + 2.62, .9, 3.3, .1, GOLD); d.rotation.y = -k * .5; for (let i = 0; i < 4; i++) box(g, k * 1.64, PLINTH + .55 + i * .75, SHRINE + 2.69, .6, .5, .06, BRASS).rotation.y = -k * .5; box(g, k * 1.2, PLINTH + 1.7, SHRINE + 2.45, .22, 3.4, .3, WOOD); } box(g, 0, PLINTH + 3.45, SHRINE + 2.45, 2.7, .3, .34, WOOD); for (let i = 0; i < 11; i++) { const k = (i - 5) * .23; ball(g, k, PLINTH + 3.2 - Math.cos(k * 1.2) * .12, SHRINE + 2.66, .1, .1, .1, i % 2 ? 0xf5bd1f : 0xf08a1c); } };
    this.square = make(g => {
      box(g, 0, y, SHRINE - 2.35, 4.9, high, .2, WALL); for (const k of [-1, 1]) { box(g, k * 2.4, y, SHRINE, .2, high, 4.9, WALL); box(g, k * 1.85, y, SHRINE + 2.4, 1.2, high, .2, WALL); for (const z of [-1.2, 1.2]) { box(g, k * 2.52, y, SHRINE + z, .06, 2, 1, WOOD); box(g, k * 2.56, y, SHRINE + z, .05, 1.6, .7, GOLD); } }
      const r = cyl(g, 0, PLINTH + high + .85, SHRINE, 4.7, 1.9, TILE, 1.5, 4); r.rotation.y = PI / 4; box(g, 0, PLINTH + high + 2.1, SHRINE, 1.7, .7, 1.7, WALL); const s = cyl(g, 0, PLINTH + high + 3.1, SHRINE, 1.9, 1.4, TILE, .1, 4); s.rotation.y = PI / 4; cyl(g, 0, PLINTH + high + 4, SHRINE, .14, .7, GOLD, .02, 8); front(g);
    });
    this.round = make(g => {
      for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * PI * 2; if (Math.cos(a) > .9) continue; box(g, Math.sin(a) * 2.5, y, SHRINE + Math.cos(a) * 2.5, .7, high, .2, i % 4 === 2 ? 0xf3dfc0 : WALL).rotation.y = a; }
      cyl(g, 0, PLINTH + high + 1.2, SHRINE, 3.7, 2.6, TILE, .12, 22); cyl(g, 0, PLINTH + high + 2.8, SHRINE, .16, .8, GOLD, .02, 8); front(g);
    });
    // Inside the shrine: dark stone, a pedestal and the lamps that light it.
    const inner = new T.Group(); box(inner, 0, 0, -2.2, 4.4, 3.6, .06, 0x5a2a1c); for (const k of [-1, 1]) box(inner, k * 2.2, 0, 0, .06, 3.6, 4.4, 0x4a2318); box(inner, 0, 1.78, 0, 4.4, .06, 4.4, 0x3a1c14); box(inner, 0, -1.8, 0, 4.4, .05, 4.4, 0x6e4a34);
    const arch = add(inner, new T.TorusGeometry(1.25, .1, 8, 24, PI), GOLD, 0, .15, -1.9); arch.scale.set(1, 1.15, 1); for (const k of [-1, 1]) cyl(inner, k * 1.25, -.8, -1.9, .1, 1.9, GOLD, .1, 9); for (let i = 0; i <= 12; i++) { const a = i / 12 * PI; ball(inner, Math.cos(a) * 1.4, .15 + Math.sin(a) * 1.6, -1.88, .1, .1, .08, 0xffd15c); }
    this.glow = new T.MeshBasicMaterial({ vertexColors: true, color: 0xd9b48a, fog: false }); const cell = bake(inner, 0, () => true, this.glow); cell.position.set(0, PLINTH + 1.82, SHRINE); this.root.add(cell); cell.children[0].castShadow = cell.children[0].receiveShadow = false;
    box(p, 0, PLINTH + .3, SHRINE - 1.2, 2, .6, 1.3, STONE); box(p, 0, PLINTH + .62, SHRINE - 1.2, 2.1, .06, 1.4, GOLD);
    this.marks = Object.fromEntries(Object.entries(MARKS).map(([id, f]) => { const g = new T.Group(); f(g); const m = bake(g, 0, () => true, new T.MeshLambertMaterial({ vertexColors: true, emissive: 0x6b4a22 })); m.position.set(0, PLINTH + .64, SHRINE - 1.2); this.root.add(m); return [id, m]; }));
    for (const k of [-1, 1]) lamp(p, fire, k * .95, SHRINE + 1.2, 1.1, PLINTH); for (const k of [-1, 1]) lamp(p, fire, k * 2.35, SHRINE + 3.6, 2); for (const k of [-1, 1]) { cyl(p, k * .55, PLINTH + .1, SHRINE + .1, .3, .08, BRASS, .36, 12); for (let i = 0; i < 6; i++) ball(p, k * .55 + Math.cos(i) * .17, PLINTH + .18, SHRINE + .1 + Math.sin(i) * .17, .09, .07, .09, [0xc8402a, 0xf5bd1f, WHITE][i % 3]); }

    // The bell, hanging from a beam.
    for (const k of [-.8, .8]) solid(cyl(p, BELL.x + k, 1.9, BELL.z - 1, .1, 3.8, WOOD, .09, 8), 'post'); box(p, BELL.x, 3.75, BELL.z - 1, 2.1, .2, .24, WOOD);
    this.bell = make(g => { cyl(g, 0, -.3, 0, .02, .6, BRASS, .02, 6); cyl(g, 0, -.66, 0, .2, .16, GOLD, .08, 12); cyl(g, 0, -.95, 0, .3, .5, GOLD, .2, 14); cyl(g, 0, -1.22, 0, .38, .08, BRASS, .32, 14); ball(g, 0, -1.3, 0, .08, .1, .08, 0x6e4a12); cyl(g, 0, -1.6, 0, .02, .6, 0xc8402a, .02, 5); }); this.bell.position.set(BELL.x, 3.65, BELL.z - 1);
    // A stand with small lamps for visitors to light.
    const s = group(p, STAND.x, 0, STAND.z - 1); solid(box(s, 0, .55, 0, 2.9, 1.1, .7, STONE), 'post'); box(s, 0, 1.13, 0, 3.1, .08, .9, 0x8f8b82); this.flames = [];
    for (let i = 0; i < LAMPS; i++) { const x = (i - 3) * .4; cyl(s, x, 1.21, 0, .08, .1, 0xb0603f, .15, 10); const f = make(g => flame(g, 0, 0, 0, 1.5)); f.children[0].material = new T.MeshBasicMaterial({ vertexColors: true, fog: false }); f.position.set(STAND.x + x, 1.38, STAND.z - 1); this.flames.push(f); }

    // The name of the temple over the shrine door.
    const canvas = this.canvas = document.createElement('canvas'); canvas.width = 768; canvas.height = 192; this.map = new T.CanvasTexture(canvas); this.map.colorSpace = T.SRGBColorSpace;
    this.board = new T.Mesh(new T.PlaneGeometry(4.2, 1.05), new T.MeshBasicMaterial({ map: this.map, fog: false })); this.board.position.set(0, PLINTH + high + .28, SHRINE + 3.42); this.root.add(this.board); box(p, 0, PLINTH + high + .28, SHRINE + 3.36, 4.4, 1.22, .08, WOOD); for (const k of [-1.9, 1.9]) box(p, k, PLINTH + high + .3, SHRINE + 2.9, .1, .1, 1, WOOD);

    // The priest with the lamp of worship, and two people praying.
    const thread = c => { const g = new T.Group(); for (const z of [.32, -.32]) box(g, 0, 1.75, z, .05, 1.3, .03, WHITE).rotation.z = Math.sign(z) * .65; c.root.add(bake(g)); return c; };
    this.priest = thread(new Character({ shirt: SKIN, skin: SKIN, mundu: true, face: 'none' })); this.priest.root.position.set(-1.35, PLINTH, SHRINE + 1.5); this.priest.root.rotation.y = 2.3; this.priest.root.scale.setScalar(.88);
    const plate = new T.Group(), light = new T.Group(); cyl(plate, 0, 0, 0, .26, .05, GOLD, .32, 12); plate.position.y = -1.2; for (let i = 0; i < 5; i++) flame(light, Math.sin(i * 1.257) * .18, .12, Math.cos(i * 1.257) * .18, 1.3); this.plate = new T.Group(); this.plate.position.set(0, -.68, .1); this.plate.rotation.x = 1.4; plate.position.y = 0; this.plate.add(bake(plate), bake(light, 0, () => true, new T.MeshBasicMaterial({ vertexColors: true, fog: false }))); this.priest.palm().add(this.plate);
    this.people = [new Character({ sari: 0xf8efd8, shirt: 0x2c8c74, skin: 0x8f5a38 }), thread(new Character({ shirt: 0x9a6440, skin: 0x9a6440, mundu: true }))]; this.people.forEach((c, i) => { c.root.position.set(i ? 5.4 : -1.9, 0, i ? -2.6 : .7); c.root.rotation.y = i ? -PI / 2 : PI - .25; c.pray(1); this.root.add(c.root); }); this.root.add(this.priest.root);
    // Flower petals that fall while the player prays.
    this.petals = new T.InstancedMesh(new T.PlaneGeometry(.13, .1), new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false }), 46); this.petals.frustumCulled = false; for (let i = 0; i < 46; i++) this.petals.setColorAt(i, new T.Color([0xf5bd1f, 0xe0252a, 0xf08a1c, 0xffffff][i % 4])); this.petals.visible = false; this.root.add(this.petals); this.dummy = new T.Object3D();

    const list = colliders(p), wall = (a, b, c, d) => list.push({ min: new T.Vector3(a, -1, b), max: new T.Vector3(c, 20, d), camera: false });
    wall(-W - 2, -D - 2, W + 2, -D + .1); wall(-W - 2, D - .1, W + 2, D + 2); wall(-W - 2, -D, -W + .1, D); wall(W - .1, -D, W + 2, D); for (const c of this.people) wall(c.root.position.x - .4, c.root.position.z - .3, c.root.position.x + .4, c.root.position.z + .3);
    list.push({ min: new T.Vector3(-2.9, -1, SHRINE - 2.8), max: new T.Vector3(2.9, 7, SHRINE + 3.5), camera: true });
    const ground = bake(floor); ground.children[0].castShadow = false; this.fire = bake(fire, 0, () => true, new T.MeshBasicMaterial({ vertexColors: true, fog: false })); for (const m of [this.fire.children[0], ...this.flames.map(f => f.children[0])]) m.castShadow = m.receiveShadow = false;
    this.root.add(ground, bake(p), this.fire); this.solids = list; this.walker = new Walker(list, 0, 6); this.time = 0; this.swing = 0; this.lit = 0; this.praying = 0; this.gift = null;
  }
  enter(s) {
    this.root.visible = true; this.round.visible = s.style === 'round'; this.square.visible = !this.round.visible; for (const [id, m] of Object.entries(this.marks)) m.visible = id === s.sign;
    const q = this.canvas.getContext('2d'); q.fillStyle = '#7a1f14'; q.fillRect(0, 0, 768, 192); q.strokeStyle = '#e0a526'; q.lineWidth = 8; q.strokeRect(8, 8, 752, 176); q.fillStyle = '#ffe9a8'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = 'bold 66px "Manjari","Segoe UI",sans-serif'; q.fillText(s.ml, 384, 72, 710); q.font = 'bold 44px "Segoe UI",sans-serif'; q.fillText(s.en, 384, 142, 710); this.map.needsUpdate = true;
    Object.assign(this.walker, { x: 0, y: 0, z: 6, vy: 0, grounded: true }); this.lit = 0; this.praying = this.swing = 0;
  }
  leave() { this.stop(); this.root.visible = false; }
  stop() { this.praying = 0; this.petals.visible = false; this.dropGift(); }
  dropGift() { if (this.gift) { this.gift.removeFromParent(); this.gift.traverse(m => m.geometry?.dispose()); this.gift = null; } }
  get busy() { return this.praying > 0; }
  near() {
    if (this.busy || !this.walker.grounded) return null; const { x, z } = this.walker, d = (px, pz) => Math.hypot(x - px, z - pz);
    return [{ id: 'pray', d: d(SPOT.x, SPOT.z), far: 1.9, label: 'temple.pray' }, { id: 'bell', d: d(BELL.x, BELL.z), far: 1.6, label: 'temple.bell' }, this.lit < LAMPS && { id: 'lamp', d: d(STAND.x, STAND.z), far: 1.9, label: 'temple.light' }, { id: 'out', d: d(0, D - .9), far: 1.8, label: 'home.out' }].filter(n => n && n.d < n.far).sort((a, b) => a.d - b.d)[0] ?? null;
  }
  ring() { this.swing = 1; }
  light() { this.lit++; return this.lit === LAMPS; }
  pray(hero) { this.dropGift(); this.hero = hero; this.praying = PRAY; this.rung = 0; Object.assign(this.walker, { ...SPOT }); }
  // Where the camera goes while praying: first the folded hands, then the shrine. Null at other times.
  view() { return !this.busy ? null : PRAY - this.praying < 2.7 ? [[3.3, 2.8, -.2], [-.2, 2, 1]] : [[1.7, 3.6, 6.2], [0, 2.4, -2.6]]; }
  // Returns 'bell' when a bell should sound and 'done' at the end of the prayer.
  update(dt) {
    this.time += dt; const t = this.time; this.swing = Math.max(0, this.swing - dt * .4); this.bell.rotation.z = Math.sin(t * 9) * .4 * this.swing; this.fire.children[0].material.color.setScalar(.92 + Math.sin(t * 13) * .05 + Math.sin(t * 7.3) * .04);
    this.flames.forEach((f, i) => { f.visible = i < this.lit; f.scale.y = 1 + Math.sin(t * 11 + i) * .12; }); this.people.forEach((c, i) => { c.root.rotation.x = .06 + Math.sin(t * .8 + i * 2) * .05; });
    const on = this.busy, arm = this.priest.hand(); arm.rotation.x += ((on ? -1.75 + Math.sin(t * 2.6) * .3 : -1) - arm.rotation.x) * Math.min(1, dt * 6); arm.rotation.z += ((on ? Math.cos(t * 2.6) * .32 : 0) - arm.rotation.z) * Math.min(1, dt * 6); this.plate.rotation.x = -arm.rotation.x;
    this.glow.color.setHex(0xd9b48a).multiplyScalar(on ? 1.25 + Math.sin(t * 9) * .05 : 1);
    if (this.gift && (this.giftLeft -= dt) <= 0) this.dropGift(); else if (this.gift && !on) { this.hero.reach(-1, -.3, 1.85, .72); this.gift.quaternion.copy(this.hero.hand().quaternion).multiply(this.hero.palm().quaternion).invert(); }
    if (!on) return;
    this.praying = Math.max(0, this.praying - dt); const gone = PRAY - this.praying; this.hero.pray(Math.min(1, gone * 2.2, this.praying * 2.2 + .001));
    this.petals.visible = gone > 2.4; for (let i = 0; i < 46; i++) { const k = (gone * .42 + i * .137) % 1; this.dummy.position.set(Math.sin(i * 12.9) * 2.1 + Math.sin(t * 2 + i) * .15, 4.6 - k * 4.4, SHRINE + 3.4 + Math.cos(i * 7.7) * .9); this.dummy.rotation.set(t * 3 + i, i, t * 2); this.dummy.updateMatrix(); this.petals.setMatrixAt(i, this.dummy.matrix); } this.petals.instanceMatrix.needsUpdate = true;
    if (!this.praying) {
      this.petals.visible = false; this.hero.pray(0); // Prasadam on a piece of banana leaf.
      const g = new T.Group(); box(g, 0, 0, 0, .55, .03, .42, 0x3c9a45); ball(g, -.1, .06, 0, .13, .07, .12, 0xf3dcb0); ball(g, .14, .05, .05, .06, .04, .06, 0xe8c24a); ball(g, .1, .05, -.1, .06, .05, .06, 0xe0252a); this.gift = bake(g); this.gift.position.set(-.02, -.62, .12); this.hero.palm().add(this.gift); this.giftLeft = 4; return 'done';
    }
    if (gone > this.rung * 1.3 + .3 && this.rung < 5) { this.rung++; this.swing = Math.max(this.swing, .5); return 'bell'; }
  }
}
