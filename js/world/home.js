// The inside of a house. One room, far from the village, used for every house. The player's place
// outside stays at the front door, so friends, missions and buses are not affected.
import * as T from 'three';
import { add, bake, box, colliders, cyl, group, seat, seatNear, solid } from '../engine/shapes.js';
import { Walker } from '../engine/physics.js';

// Where people stand to go in, and where they come out, for a house at x, z facing f.
export const doorOf = ([x, z, f]) => ({ x: x + f * 4.6, z, outX: x + f * 6.9 });
export const ROOM = { x: 600, z: 0 };
const W = 7, D = 5.5, H = 5.2, PI = Math.PI, WOOD = 0x6b3f25, LIGHT = 0x8a5733, GOLD = 0xe0a526, WHITE = 0xfffaf0, STEEL = 0xc9ccd0;
const FRIDGE = { x: .1, z: -4.75 }, DOOR = { x: 0, z: D };
const ball = (p, x, y, z, r, c) => add(p, new T.IcosahedronGeometry(r, 1), c, x, y, z);
// Flat pieces on the walls can be seen only from inside the room, so the camera can look in from behind them.
function flat(p, wall, along, y, w, h, color, off = .02) {
  const m = add(p, new T.PlaneGeometry(w, h), color);
  if (wall === 'back') m.position.set(along, y, -D + off);
  if (wall === 'front') { m.position.set(along, y, D - off); m.rotation.y = PI; }
  if (wall === 'left') { m.position.set(-W + off, y, along); m.rotation.y = PI / 2; }
  if (wall === 'right') { m.position.set(W - off, y, along); m.rotation.y = -PI / 2; }
  return m;
}
function windowOn(p, wall, along, y, w, h) {
  flat(p, wall, along, y, w + .4, h + .4, WOOD); flat(p, wall, along, y, w, h, 0xbfe6f2, .04);
  for (let i = -2; i <= 2; i++) flat(p, wall, along + i * w / 5, y, .09, h, WOOD, .06);
}

// What is in the fridge. A drink is held to the mouth; food gets smaller with every bite.
export const FOODS = {
  mango: { make: g => { const m = ball(g, 0, 0, 0, .2, 0xf4a82a); m.scale.set(1, 1.25, .9); box(g, 0, .27, 0, .05, .1, .05, 0x5a7a2a); } },
  banana: { make: g => { for (let i = -1; i <= 1; i++) { const m = box(g, i * .1, 0, Math.abs(i) * .03, .11, .42, .13, 0xf6d23a); m.rotation.z = -i * .25; } box(g, 0, .24, 0, .14, .1, .12, 0x7a5a2a); } },
  watermelon: { make: g => { box(g, 0, .06, 0, .5, .24, .14, 0xe2394a); box(g, 0, -.1, 0, .54, .08, .16, 0x2f8a3c); for (const k of [-.14, .02, .16]) box(g, k, .08, .075, .04, .06, .02, 0x23180f); } },
  laddu: { make: g => { ball(g, -.12, 0, 0, .15, 0xf0a020); ball(g, .14, 0, .03, .15, 0xf0a020); ball(g, .01, .2, .01, .15, 0xf6b63a); } },
  payasam: { drink: true, make: g => { cyl(g, 0, 0, 0, .17, .34, STEEL, .2, 12); cyl(g, 0, .17, 0, .17, .03, 0xf3dcb0, .17, 12); } },
  sambharam: { drink: true, make: g => { cyl(g, 0, 0, 0, .13, .42, 0xdff0ee, .16, 12); cyl(g, 0, .2, 0, .135, .05, WHITE, .14, 12); ball(g, .03, .24, .02, .05, 0x3c9a45); } }
};
function food(id) { const g = new T.Group(); FOODS[id].make(g); const m = bake(g); m.children[0].receiveShadow = false; return m; }

export class Home {
  constructor(scene) {
    this.at = ROOM; this.seats = []; this.root = new T.Group(); this.root.position.set(ROOM.x, 0, ROOM.z); this.root.visible = false; scene.add(this.root);
    const p = new T.Group(), floor = new T.Group();
    box(floor, 0, -.1, 0, W * 2, .2, D * 2, 0xa34a34); for (const k of [-1, 1]) { box(floor, k * (W - .35), .005, 0, .16, .01, D * 2 - .5, 0x2a1c18); box(floor, 0, .005, k * (D - .35), W * 2 - .5, .01, .16, 0x2a1c18); }
    // Walls. Their colour changes to match the house.
    this.paint = new T.MeshLambertMaterial({ color: WHITE });
    for (const [w, h, x, z, r] of [[W * 2, H, 0, -D, 0], [W * 2, H, 0, D, PI], [D * 2, H, -W, 0, PI / 2], [D * 2, H, W, 0, -PI / 2]]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), this.paint); m.position.set(x, h / 2, z); m.rotation.y = r; m.receiveShadow = true; this.root.add(m); }
    for (const [wall, len] of [['back', W], ['front', W], ['left', D], ['right', D]]) { flat(p, wall, 0, .35, len * 2, .7, 0x9c4a35); flat(p, wall, 0, H - .15, len * 2, .3, WOOD); }
    const dark = new T.Mesh(new T.BoxGeometry(90, 60, 90), new T.MeshBasicMaterial({ color: 0x1d2b27, side: T.BackSide, fog: false })); this.root.add(dark);

    // The front door, seen from inside.
    flat(p, 'front', 0, 1.9, 2.7, 3.8, LIGHT); flat(p, 'front', 0, 1.8, 2.1, 3.5, WOOD, .04); flat(p, 'front', 0, 1.8, .07, 3.4, 0xb98348, .06); for (const k of [-.3, .3]) flat(p, 'front', k, 1.8, .12, .3, GOLD, .06);
    box(p, 0, .03, D - 1, 2.2, .06, 1.1, 0x7a8f4a);
    windowOn(p, 'left', -1.4, 2.8, 2, 1.7); windowOn(p, 'right', 1.2, 2.8, 2, 1.7); windowOn(p, 'back', 4, 3.5, 1.9, 1.3); windowOn(p, 'front', -4.2, 2.8, 1.8, 1.6); windowOn(p, 'front', 4.2, 2.8, 1.8, 1.6);

    // Kitchen: a counter with a stove, a sink, brass and steel vessels, and a shelf of jars.
    solid(box(p, 4, .75, -4.85, 5.8, 1.5, 1.2, 0xe9dcc0)); box(p, 4, 1.55, -4.85, 5.9, .12, 1.3, 0x3a3f42);
    for (const k of [2.4, 4, 5.6]) { box(p, k, .75, -4.23, 1.4, 1.2, .04, LIGHT); box(p, k + .5, .9, -4.2, .08, .26, .04, GOLD); }
    box(p, 2.5, 1.7, -4.8, 1.5, .18, .9, 0x23282c); for (const k of [2.15, 2.85]) cyl(p, k, 1.82, -4.8, .24, .06, 0x4a5054, .24, 12);
    cyl(p, 2.15, 2.02, -4.8, .27, .34, 0x2f3234, .33, 12); cyl(p, 2.85, 2.05, -4.8, .26, .4, STEEL, .26, 12); cyl(p, 2.85, 2.28, -4.8, .29, .06, STEEL, .2, 12); ball(p, 2.85, 2.35, -4.8, .06, 0x23282c);
    box(p, 5.4, 1.63, -4.8, 1.2, .04, .8, STEEL); box(p, 5.4, 1.64, -4.8, .9, .05, .55, 0x8f9699); cyl(p, 5.4, 1.95, -5.2, .05, .6, STEEL, .05, 8); box(p, 5.4, 2.24, -5.02, .08, .08, .4, STEEL);
    for (const [k, c, r] of [[3.7, GOLD, .22], [4.2, STEEL, .18]]) { cyl(p, k, 1.82, -5.05, r, .4, c, r * 1.3, 12); }
    box(p, 1.75, 3.2, -5.3, 1.5, .1, .5, WOOD); for (let i = 0; i < 4; i++) cyl(p, 1.2 + i * .36, 3.47, -5.3, .13, .42, [0xc8402a, GOLD, 0x7fa63a, 0xe8d28a][i], .13, 9);
    ball(p, 6.3, 1.85, -4.7, .28, 0x8c7358);

    // The fridge: a cabinet with an open front, shelves, and a door that swings.
    const f = group(p, FRIDGE.x, 0, FRIDGE.z), c = 0xdfe6e8; solid(box(f, 0, 1.8, -.62, 1.6, 3.6, .08, c)); for (const k of [-.76, .76]) solid(box(f, k, 1.8, 0, .08, 3.6, 1.2, c)); box(f, 0, 3.56, 0, 1.6, .08, 1.2, c); solid(box(f, 0, .12, 0, 1.6, .24, 1.2, c)); box(f, 0, 1.8, -.56, 1.44, 3.3, .03, 0xf4fbfd);
    for (const y of [1, 1.85, 2.7]) box(f, 0, y, -.08, 1.44, .05, .96, 0xb9d4da);
    [[.9, 0xf08a1c], [.6, 0x3c9a45], [.3, 0xc8402a]].forEach(([, k], i) => ball(f, -.45 + i * .45, .5, 0, .2, k));
    this.hinge = new T.Group(); this.hinge.position.set(FRIDGE.x - .8, 0, FRIDGE.z + .62); this.root.add(this.hinge);
    { const d = new T.Group(); box(d, .8, 1.8, .05, 1.6, 3.58, .1, 0xeef3f4); box(d, 1.45, 1.9, .14, .07, .9, .08, 0x8f9699); box(d, .8, 2.75, .105, 1.5, .03, .01, 0xaab4b7); box(d, .5, 2.2, .11, .3, .22, .02, 0xf7c92b); box(d, .85, 1.5, .11, .2, .2, .02, 0xc42a4a); for (const y of [.9, 1.9]) { box(d, .8, y, -.12, 1.3, .08, .2, 0xb9d4da); for (let i = 0; i < 3; i++) cyl(d, .4 + i * .38, y + .28, -.12, .09, .46, [0x2f8a3c, 0xf1e3c2, 0xb0603f][i], .09, 8); } this.hinge.add(bake(d)); }
    this.foods = {}; Object.keys(FOODS).forEach((id, i) => { const m = food(id); m.position.set(FRIDGE.x - .42 + (i % 2) * .84, [1.28, 2.13, 2.98][Math.floor(i / 2)], FRIDGE.z + .08); this.root.add(m); this.foods[id] = m; });

    // Dining table with a meal on banana leaves, and four stools.
    const t = group(p, 3.9, 0, -.4); solid(box(t, 0, 1.4, 0, 3.4, .16, 1.9, LIGHT)); for (const a of [-1.4, 1.4]) for (const b of [-.7, .7]) box(t, a, .7, b, .18, 1.4, .18, WOOD);
    for (const a of [-.85, .85]) { box(t, a, 1.5, 0, 1.2, .03, .75, 0x3c9a45); const rice = ball(t, a, 1.52, 0, .26, WHITE); rice.scale.y = .6; for (const [x, k] of [[-.4, 0xe0a526], [-.3, 0xc8402a], [.38, 0x7fa63a]]) { const m = ball(t, a + x, 1.53, -.2, .1, k); m.scale.y = .5; } cyl(t, a + .45, 1.68, .35, .1, .32, STEEL, .12, 10); }
    for (const [a, b] of [[-.85, 1.5], [.85, 1.5], [-.85, -1.5], [.85, -1.5]]) { solid(cyl(t, a, .85, b, .38, .12, WOOD, .38, 12), 'post'); seat(this.seats, t, a, .91, b, b > 0 ? Math.PI : 0); cyl(t, a, .42, b, .3, .84, LIGHT, .2, 8); }

    // Sitting place: a wooden sofa facing the television, a low table and a mat.
    box(p, -4, .02, -1.3, 4.2, .04, 3.4, 0xb32d4e); box(p, -4, .03, -1.3, 3.6, .04, 2.8, 0xe8d28a); box(p, -4, .04, -1.3, 3.2, .04, 2.4, 0x2c5f9e);
    seat(this.seats, p, -4, .93, 1, Math.PI, 1.1); solid(box(p, -4, .55, 1.2, 3.8, .3, 1.3, LIGHT)); box(p, -4, .8, 1.15, 3.5, .22, 1.1, 0x2c8c74); solid(box(p, -4, 1.3, 1.8, 3.8, 1.4, .2, WOOD)); for (const k of [-1.8, 1.8]) box(p, -4 + k, .95, 1.2, .2, .7, 1.3, WOOD); for (const k of [-1.1, 1.1]) box(p, -4 + k, 1.2, 1.55, 1, .7, .25, 0xf7c92b).rotation.x = .2;
    solid(box(p, -4, .6, -1.2, 1.8, .12, 1, WOOD)); for (const k of [-.7, .7]) box(p, -4 + k, .3, -1.2, .14, .6, .8, WOOD); box(p, -4.3, .69, -1.2, .6, .05, .45, WHITE); cyl(p, -3.5, .78, -1.1, .1, .24, 0xb8733d, .13, 10);
    solid(box(p, -4, .55, -5, 3.2, 1.1, .8, WOOD)); box(p, -4, 2, -5.1, 2.5, 1.5, .14, 0x16191b); box(p, -4, 2, -5.02, 2.3, 1.3, .02, 0x3f9fae); box(p, -4, 1.65, -5, 2.3, .55, .02, 0x58b552); box(p, -3.4, 2.3, -5, .35, .35, .02, 0xffd15c);

    // A cot, a brass lamp, family pictures and a clock.
    seat(this.seats, p, 4.5, 1.09, 3.6, -Math.PI / 2, 1); solid(box(p, 5.5, .7, 3.4, 2.6, .3, 3.8, WOOD)); box(p, 5.5, .95, 3.4, 2.4, .26, 3.6, 0xf1e3c2); box(p, 5.5, 1.02, 4.1, 2.44, .2, 2, 0x8d3fa8); box(p, 5.5, 1.18, 2, 1.7, .24, .7, WHITE); box(p, 5.5, 1.15, 1.5, 2.6, 1.3, .14, WOOD);
    solid(cyl(p, -2.5, .1, 4.6, .4, .2, GOLD, .34, 14), 'post'); solid(cyl(p, -2.5, .95, 4.6, .07, 1.6, GOLD, .07, 8), 'post'); cyl(p, -2.5, 1.75, 4.6, .12, .16, GOLD, .36, 14); cyl(p, -2.5, 2, 4.6, .05, .4, GOLD, .02, 8); for (let i = 0; i < 5; i++) ball(p, -2.5 + Math.cos(i * 1.257) * .3, 1.92, 4.6 + Math.sin(i * 1.257) * .3, .06, 0xffb63a);
    for (const [k, a, b] of [[1.6, 0xb32d4e, 0xd8a72c], [3.2, 0x2c5f9e, 0x2c8c74]]) { flat(p, 'left', k, 3, 1.1, 1.3, WOOD); flat(p, 'left', k, 3, .9, 1.1, WHITE, .04); for (const [s, c] of [[-.2, a], [.2, b]]) { flat(p, 'left', k + s, 2.75, .32, .5, c, .06); flat(p, 'left', k + s, 3.15, .22, .24, 0xb87a50, .06); } }
    flat(p, 'right', -2.2, 3.5, .9, .9, WOOD); flat(p, 'right', -2.2, 3.5, .74, .74, WHITE, .04); flat(p, 'right', -2.2, 3.62, .06, .28, 0x23282c, .06); flat(p, 'right', -2.12, 3.5, .22, .06, 0x23282c, .06);
    solid(cyl(p, -6.2, .4, -4.6, .4, .8, 0xb0603f, .5, 10), 'post'); for (let i = 0; i < 6; i++) { const m = box(p, -6.2 + Math.cos(i) * .3, 1.5, -4.6 + Math.sin(i) * .3, .3, 1.4, .06, i % 2 ? 0x3c9a45 : 0x58b552); m.rotation.set(Math.sin(i) * .5, i, Math.cos(i) * .5); }

    // The name of the house, above the television.
    const canvas = this.canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 96;
    this.map = new T.CanvasTexture(canvas); this.map.colorSpace = T.SRGBColorSpace;
    this.board = new T.Mesh(new T.PlaneGeometry(3.6, .68), new T.MeshBasicMaterial({ map: this.map, fog: false })); this.board.position.set(-4, 3.7, -D + .05); this.root.add(this.board);

    const s = colliders(p), wall = (a, b, c2, d) => s.push({ min: new T.Vector3(a, -1, b), max: new T.Vector3(c2, 20, d), camera: false });
    wall(-W - 2, -D - 2, W + 2, -D + .1); wall(-W - 2, D - .1, W + 2, D + 2); wall(-W - 2, -D, -W + .1, D); wall(W - .1, -D, W + 2, D);
    this.root.add(bake(floor), bake(p)); this.root.children.at(-2).children[0].castShadow = false;
    this.solids = s; this.walker = new Walker(s, 0, 4); // Positions in here are measured from the middle of the room.
    this.open = 0; this.wide = false; this.eaten = new Set(); this.meal = null;
  }
  enter({ wall, name }) {
    this.root.visible = true; this.paint.color.set(wall).lerp(new T.Color(WHITE), .35); this.board.visible = !!name;
    if (name) { const q = this.canvas.getContext('2d'); q.fillStyle = '#fffdf6'; q.fillRect(0, 0, 512, 96); q.strokeStyle = '#6b3f25'; q.lineWidth = 12; q.strokeRect(0, 0, 512, 96); q.fillStyle = '#7a1f14'; q.font = 'bold 50px "Manjari","Segoe UI",sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(name, 256, 52, 470); this.map.needsUpdate = true; }
    Object.assign(this.walker, { x: 0, y: 0, z: 2.8, vy: 0, grounded: true });
    this.eaten.clear(); for (const m of Object.values(this.foods)) m.visible = true; // Someone has filled the fridge again.
    this.open = 0; this.wide = false; this.hinge.rotation.y = 0;
  }
  leave() { this.stop(); this.root.visible = false; }
  near() {
    if (this.meal) return null;
    const { x, z } = this.walker, f = Math.hypot(x - FRIDGE.x, z - (FRIDGE.z + 1.5)), d = Math.hypot(x - DOOR.x, z - (DOOR.z - .8));
    return f < 1.9 ? { id: 'fridge', d: f, label: 'home.fridge' } : d < 1.7 ? { id: 'out', d, label: 'home.out' } : seatNear(this.seats, x, z);
  }
  eat(id, hero) {
    this.stop(); this.eaten.add(id); this.foods[id].visible = false;
    const item = food(id); item.position.set(0, -.62, .22); item.rotation.x = 1.9; hero.palm().add(item);
    this.meal = { id, item, hero, t: 0, bites: 0, drink: !!FOODS[id].drink };
  }
  stop() { if (this.meal) { this.meal.item.removeFromParent(); this.meal.item.traverse(m => m.geometry?.dispose()); this.meal = null; } }
  // Returns 'bite' for each mouthful and 'done' at the end.
  update(dt) {
    this.open += ((this.wide ? 1 : 0) - this.open) * Math.min(1, dt * 7); this.hinge.rotation.y = -this.open * 1.9;
    const m = this.meal; if (!m) return;
    m.t += dt; const up = Math.min(1, m.t * 3) * (m.t > 2.7 ? Math.max(0, 1 - (m.t - 2.7) * 3) : 1);
    const near = Math.max(0, Math.sin(m.t * 7.5 - 1)); m.hero.reach(-1, -.2, 2.2 + near * .22, .92 - near * .16, up);
    if (m.t > 3.05) { this.stop(); return 'done'; }
    if (m.bites < 3 && m.t > .55 + m.bites * .8) { m.bites++; if (!m.drink) { m.item.scale.setScalar(1 - m.bites * .28); if (m.bites === 3) m.item.visible = false; } return 'bite'; }
  }
}
