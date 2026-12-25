// Hotels: in Kerala this is a place to sit down and eat rice. The buildings, and one dining room used for all of them.
import * as T from 'three';
import { add, bake, ball, box, colliders, cyl, group, rbox, seat, seatNear, solid } from '../engine/shapes.js';
import { Walker } from '../engine/physics.js';
import { Character } from '../player/character.js';

const PI = Math.PI, WOOD = 0x6b3f25, LIGHT = 0x9a6238, STEEL = 0xc9ccd0, LEAF = 0x3c9a45, WHITE = 0xfffaf0;
// x, z, which way it faces, wall colour, and the names.
export const HOTELS = [[-15, -122, PI / 2, 0xf6d9a4, 'ഹോട്ടൽ നിള', 'Hotel Nila'], [17.6, 67, -PI / 2, 0xbfe0d2, 'ഹോട്ടൽ കുട്ടനാട്', 'Hotel Kuttanad'], [34, -105.8, 0, 0xf3c9b4, 'ഹോട്ടൽ മലബാർ', 'Hotel Malabar']]
  .map(([x, z, turn, wall, ml, en]) => ({ x, z, turn, wall, ml, en, door: { x: x + Math.sin(turn) * 4.7, z: z + Math.cos(turn) * 4.7 }, out: { x: x + Math.sin(turn) * 5.6, z: z + Math.cos(turn) * 5.6 } }));
export function hotels(scene, p, flat, { sign, hip }) {
  for (const { x, z, turn, wall, ml, en } of HOTELS) {
    const g = group(p, x, 0, z, turn); solid(box(g, 0, .1, .4, 9, .2, 8, 0xa9a59c)); solid(box(g, 0, 3.4, -.6, 8.4, 6.8, 5.8, wall)); solid(hip(g, 0, 6.8, -.6, 9.8, 1.9, 7.2)); box(g, 0, .7, 2.34, 8.4, 1.2, .05, 0x9c4a35);
    box(g, 0, 1.75, 2.36, 1.9, 3.1, .08, WOOD); for (const k of [-.45, .45]) { box(g, k, 1.75, 2.42, .8, 2.8, .05, 0x274a54); box(g, k * .3, 1.7, 2.46, .06, .5, .06, 0xe0a526); }
    for (const k of [-2.7, 2.7]) { box(g, k, 2, 2.36, 2.2, 1.7, .08, WOOD); box(g, k, 2, 2.42, 1.9, 1.4, .04, 0x274a54); box(g, k, 2, 2.45, .06, 1.4, .03, WOOD); } for (const k of [-2.7, 0, 2.7]) { box(g, k, 5.5, 2.34, 1.5, 1.3, .08, WOOD); box(g, k, 5.5, 2.4, 1.2, 1, .04, 0x274a54); }
    // A striped cloth over the front, a big name, and a board that says the rice is ready.
    for (let i = 0; i < 11; i++) box(g, -4 + i * .8, 3.35, 3.2, .8, .08, 1.9, i % 2 ? 0xfafafa : 0xc8402a).rotation.x = .28; box(g, 0, 4.25, 2.45, 7.4, 1.15, .1, WOOD); sign(scene, g, [ml + '  ' + en], 0, 4.25, 2.52, 7.2, 1, '#a3231c', '#ffe9a8');
    const b = group(g, 3.1, 0, 3.7, -.25); for (const k of [-.55, .55]) solid(cyl(b, k, .6, 0, .05, 1.2, WOOD, .05, 6), 'post'); box(b, 0, 1.35, 0, 1.7, 1.1, .08, WOOD); sign(scene, b, ['ഊണ് തയ്യാർ', 'Meals ready'], 0, 1.35, .05, 1.55, .95, '#1f5a34', '#fff3c4');
    solid(cyl(g, -3.6, .45, 3.5, .32, .7, 0xb0603f, .4, 10), 'post'); for (let i = 0; i < 7; i++) ball(g, -3.6 + Math.cos(i * 2.4) * .28, 1 + i % 3 * .2, 3.5 + Math.sin(i * 2.4) * .28, .24, .2, .24, i % 2 ? LEAF : 0x2f7f3a);
  }
}
// What is on the menu: price, how many mouthfuls, and what is put on the leaf. Every dish has the rice in the middle.
const bowl = (g, x, z, c, r = .13) => { cyl(g, x, .06, z, r * .8, .12, STEEL, r, 12); cyl(g, x, .115, z, r * .9, .03, c, r * .9, 12); };
const heap = (g, x, z, r, h, c, bits, n = 9) => { ball(g, x, .02, z, r, h, r, c); for (let i = 0; i < n; i++) { const a = i * 2.4, k = r * (.25 + i % 3 * .25); ball(g, x + Math.cos(a) * k, .02 + h * Math.sqrt(Math.max(0, 1 - (k / r) ** 2)), z + Math.sin(a) * k, .028, .02, .028, bits, true); } };
const pappadam = (g, x, z) => { const m = cyl(g, x, .05, z, .19, .015, 0xf2d58a, .19, 12); m.rotation.set(.12, 0, .1); for (let i = 0; i < 5; i++) ball(g, x + Math.cos(i * 1.3) * .1, .065, z + Math.sin(i * 1.3) * .1, .03, .012, .03, 0xf9e6b0, true); };
export const DISHES = {
  curd: { price: 10, rice: g => heap(g, 0, 0, .3, .16, 0xfffdf6, 0x3a2a1c, 12), side: [g => heap(g, -.48, -.12, .08, .04, 0xb3261c, 0xe0752a, 3), g => { for (const k of [0, .08]) ball(g, .48 + k, .03, -.1, .03, .025, .14, 0x3c9a45); }, g => pappadam(g, .5, .16)] },
  meals: { price: 20, rice: g => heap(g, 0, 0, .3, .2, WHITE, 0xe8d8c0, 10), side: [g => bowl(g, .46, .15, 0xc9721c), g => heap(g, -.55, -.16, .1, .06, 0xf0d98a, 0x3c9a45, 6), g => heap(g, -.34, -.24, .09, .05, 0x5a9a3a, 0xfffdf6, 6), g => heap(g, .3, -.25, .07, .04, 0xb3261c, 0xe0752a, 3), g => { for (let i = 0; i < 5; i++) ball(g, .52 + Math.cos(i * .5) * .1, .04, -.2 + Math.sin(i * .5) * .13, .04, .035, .04, 0xf6d23a); }, g => pappadam(g, -.55, .14), g => bowl(g, .62, 0, 0xf3dcb0, .09)] },
  fish: { price: 30, rice: g => heap(g, 0, 0, .3, .2, 0xf1dfd0, 0xc98a72, 10), side: [g => bowl(g, .48, .13, 0xb3341c, .15), g => { ball(g, -.5, .05, -.1, .2, .05, .09, 0x8a3f1c); const t = ball(g, -.72, .05, -.1, .06, .03, .1, 0x6e2f14); t.rotation.y = .3; for (const k of [-.06, .04]) box(g, -.5 + k, .098, -.1, .015, .01, .14, 0x4a1f0c); ball(g, -.35, .075, -.08, .02, .015, .02, WHITE, true); }, g => heap(g, .28, -.25, .09, .05, 0x5a9a3a, 0xfffdf6, 6), g => pappadam(g, -.5, .16)] },
  biryani: { price: 40, rice: g => { heap(g, 0, 0, .33, .22, 0xf0c04a, 0xfff3d0, 14); for (const [x, z] of [[-.1, .1], [.13, -.02]]) { ball(g, x, .2, z, .1, .07, .07, 0x9a4a1c); cyl(g, x + .1, .23, z, .018, .14, WHITE, .018, 6).rotation.z = 1.2; } }, side: [g => { ball(g, -.46, .06, -.12, .09, .07, .07, WHITE); ball(g, -.46, .1, -.1, .045, .035, .035, 0xf5b52a, true); }, g => bowl(g, .48, .1, 0xf7f3ea), g => heap(g, .34, -.24, .07, .04, 0xb3261c, 0xe0752a, 3), g => pappadam(g, -.52, .14)] }
};

const W = 7.5, D = 6.5, H = 5, TABLE = { x: -2.7, z: 0 }, SEAT = { x: -2.7, z: -1.35 }, SPOT = { x: -.55, z: -1.35 }, SERVE = 2.6, BITE = 1.05, BITES = 7;
export const DINING = { x: 600, z: -200 };
export class DiningRoom {
  constructor(scene) {
    this.at = DINING; this.seats = []; this.root = new T.Group(); this.root.position.set(DINING.x, 0, DINING.z); this.root.visible = false; scene.add(this.root);
    const p = new T.Group(), floor = new T.Group(); this.root.add(new T.Mesh(new T.BoxGeometry(90, 60, 90), new T.MeshBasicMaterial({ color: 0x1d2b27, side: T.BackSide, fog: false })));
    for (let i = 0; i < 10; i++) for (let j = 0; j < 9; j++) box(floor, -W + .75 + i * 1.5, -.1, -D + .72 + j * 1.445, 1.5, .2, 1.445, (i + j) % 2 ? 0xe9dcc0 : 0xc98f6a);
    this.paint = new T.MeshLambertMaterial({ color: WHITE }); const flat = (g, x, y, w, h, c, off = .02) => add(g, new T.PlaneGeometry(w, h), c, x, y, off);
    for (const [len, x, z, r] of [[W, 0, -D, 0], [W, 0, D, PI], [D, -W, 0, PI / 2], [D, W, 0, -PI / 2]]) {
      const m = new T.Mesh(new T.PlaneGeometry(len * 2, H), this.paint); m.position.set(x, H / 2, z); m.rotation.y = r; m.receiveShadow = true; this.root.add(m);
      const g = group(p, x, 0, z, r); flat(g, 0, .7, len * 2, 1.4, 0x2c8c74); flat(g, 0, 1.43, len * 2, .08, 0xe0a526, .03); flat(g, 0, H - .12, len * 2, .24, WOOD, .03);
      if (r === PI) { flat(g, 0, 1.8, 2.4, 3.6, WOOD, .04); flat(g, 0, 1.75, 2, 3.3, LIGHT, .05); flat(g, 0, 1.75, .06, 3.3, WOOD, .06); }
      for (const k of r === PI ? [-4.6, 4.6] : r === 0 ? [-5.4] : [-3, 2.6]) { flat(g, k, 2.9, 2.2, 1.7, WOOD, .04); flat(g, k, 2.9, 1.9, 1.4, 0xbfe6f2, .05); for (const s of [-.5, 0, .5]) flat(g, k + s, 2.9, .07, 1.4, WOOD, .06); }
    }
    // The counter with sweets, the kitchen window, and a list of dishes on the wall.
    solid(box(p, 4.9, .95, -4.1, 4.4, 1.9, 1, LIGHT)); box(p, 4.9, 1.95, -4.1, 4.6, .12, 1.2, 0x3a3f42); for (const [x, c] of [[3.4, 0xf0a020], [4.2, 0xb3541c], [5, 0xf6d23a]]) { cyl(p, x, 2.28, -4.1, .24, .52, 0xdff0ee, .24, 12); cyl(p, x, 2.2, -4.1, .245, .3, c, .245, 12); cyl(p, x, 2.58, -4.1, .26, .08, 0xc8402a, .26, 12); } rbox(p, 6.2, 2.3, -4.1, .8, .55, .6, .08, 0x3a4a54); box(p, 6.2, 2.42, -3.79, .5, .16, .02, 0x9fe0b0);
    const back = group(p, 0, 0, -D); flat(back, 4.6, 3.1, 4.4, 1.9, WOOD, .04); flat(back, 4.6, 3.1, 4.1, 1.6, 0x3a2a20, .05); box(p, 4.6, 2.2, -D + .25, 4.2, .1, .5, WOOD); for (let i = 0; i < 5; i++) { cyl(p, 3.1 + i * .75, 2.5, -D + .3, .24, .45, i % 2 ? STEEL : 0xe0a526, .3, 12); cyl(p, 3.1 + i * .75, 2.74, -D + .3, .31, .04, i % 2 ? STEEL : 0xe0a526, .31, 12); }
    // Tables with benches. The first one is for the player.
    for (const [x, z] of [[TABLE.x, TABLE.z], [3.6, .6], [-3.4, 4.2]]) {
      const t = group(p, x, 0, z); if (z !== .6) for (const s of [-1, 1]) seat(this.seats, t, 0, .99, s * 1.35, s > 0 ? PI : 0, 1.1); box(t, 0, 1.62, 0, 3.2, .12, 1.3, 0xf3ead8); box(t, 0, 1.55, 0, 3.3, .06, 1.4, WOOD); solid(box(t, 0, .8, 0, 3.2, 1.5, .5, WOOD).translateY(0)); for (const s of [-1, 1]) { solid(box(t, 0, .92, s * 1.35, 3, .14, .7, LIGHT)); for (const k of [-1.2, 1.2]) box(t, k, .44, s * 1.35, .16, .86, .56, WOOD); }
      cyl(t, 1.35, 1.84, -.3, .12, .32, STEEL, .14, 12); cyl(t, 1.35, 1.84, .3, .1, .3, 0x9fd0e0, .12, 12); rbox(t, 0, 1.78, .5, .3, .2, .14, .03, 0x2f7fb8);
    }
    for (const [x, z] of [[3, .15], [4.2, 1.05]]) { const l = group(p, x, 1.69, z); this.leaf(l); DISHES.meals.rice(l); for (const s of DISHES.meals.side) s(l); }
    solid(cyl(p, 6.6, .45, 5.5, .45, .9, 0xb0603f, .55, 12), 'post'); for (let i = 0; i < 8; i++) ball(p, 6.6 + Math.cos(i * 2.4) * .4, 1.3 + i * .12, 5.5 + Math.sin(i * 2.4) * .4, .4, .3, .4, i % 2 ? LEAF : 0x2f7f3a);
    solid(box(p, 6.6, 1.3, 2.9, 1.2, .16, .9, STEEL)); box(p, 6.6, .6, 2.9, 1, 1.2, .7, 0xe9dcc0); cyl(p, 7.1, 1.7, 2.9, .05, .5, STEEL, .05, 7); box(p, 6.95, 1.95, 2.9, .35, .07, .07, STEEL); // Wash your hands here.
    // The ceiling fan.
    this.fan = new T.Group(); { const f = new T.Group(); cyl(f, 0, .3, 0, .04, .7, 0x3a3f42); cyl(f, 0, 0, 0, .22, .16, 0x3a3f42, .22, 14); for (let i = 0; i < 4; i++) { const b = group(f, 0, 0, 0, i * PI / 2); box(b, .95, 0, 0, 1.5, .03, .3, LIGHT).rotation.x = .2; } this.fan.add(bake(f)); } this.fan.position.set(.2, 5.3, 0); this.root.add(this.fan);
    // The waiter, the person at the counter, and two guests.
    this.waiter = new Character({ shirt: WHITE, mundu: true, skin: 0x8f5a38, extra: 'thorthu' }); this.others = [new Character({ shirt: 0x2f7fb8, mundu: true, skin: 0x7a4a2c, face: 'beard' }), new Character({ shirt: 0x3a8f5a, skin: 0xb87a50 }), new Character({ shirt: 0xb32d4e, sari: 0xf0d27a, skin: 0xd19a6b })];
    [[4.9, 0, -5.1, 0], [3, 0, -.75, 0], [4.2, 0, 1.95, PI]].forEach(([x, y, z, r], i) => { const c = this.others[i]; c.root.position.set(x, y, z); c.root.rotation.y = r; if (i) c.sit(); this.root.add(c.root); }); this.root.add(this.waiter.root);
    this.plate = new T.Group(); this.plate.position.set(SEAT.x, 1.69, TABLE.z - .28); this.root.add(this.plate); this.dishes = {}; { const g = new T.Group(); this.leaf(g); const m = bake(g); this.plate.add(m); this.leafMesh = m; }
    for (const [id, d] of Object.entries(DISHES)) { const part = f => { const g = new T.Group(); f(g); const m = bake(g); m.visible = false; this.plate.add(m); return m; }; this.dishes[id] = { rice: part(d.rice), side: d.side.map(part) }; }
    { const g = new T.Group(); ball(g, 0, 0, 0, .06, .05, .06, WHITE); this.bit = bake(g); this.bit.visible = false; }
    const list = colliders(p), wall = (a, b, c, d) => list.push({ min: new T.Vector3(a, -1, b), max: new T.Vector3(c, 20, d), camera: false });
    wall(-W - 2, -D - 2, W + 2, -D + .1); wall(-W - 2, D - .1, W + 2, D + 2); wall(-W - 2, -D, -W + .1, D); wall(W - .1, -D, W + 2, D); wall(2.6, -D, W, -3.6); for (const [x, z] of [[TABLE.x, TABLE.z], [3.6, .6], [-3.4, 4.2]]) wall(x - 1.6, z - 1.7, x + 1.6, z + 1.7);
    const ground = bake(floor); ground.children[0].castShadow = false; this.root.add(ground, bake(p)); this.walker = new Walker(list, 0, 5); this.time = 0; this.meal = null; this.tidy();
  }
  // A banana leaf to eat from.
  leaf(g) { const m = cyl(g, 0, 0, 0, .5, .02, LEAF, .5, 20); m.scale.set(1.72, 1, .82); box(g, 0, .012, 0, 1.6, .012, .035, 0x9ccf6a); for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) box(g, i * .17, .011, s * .17, .012, .008, .3 - Math.abs(i) * .035, 0x5fb04f).rotation.y = s * .35; }
  tidy() { this.leafMesh.visible = this.bit.visible = false; for (const d of Object.values(this.dishes)) for (const m of [d.rice, ...d.side]) m.visible = false; this.waiter.root.position.set(1.4, 0, -4.4); this.waiter.root.rotation.y = .4; this.waiter.animate(0, true, 1); }
  enter({ wall }) { this.root.visible = true; this.paint.color.set(wall).lerp(new T.Color(WHITE), .4); Object.assign(this.walker, { x: 0, y: 0, z: 4.6, vy: 0, grounded: true }); this.tidy(); }
  leave() { this.stop(); this.root.visible = false; }
  stop() { if (!this.meal) return; this.bit.removeFromParent(); this.meal = null; this.tidy(); }
  get busy() { return !!this.meal; }
  near() {
    if (this.busy) return null; const { x, z } = this.walker, a = Math.hypot(x - SPOT.x, z - SPOT.z), b = Math.hypot(x, z - D + .9), c = Math.hypot(x + 2.7, z - 2.1);
    return Math.min(a, c) < 1.4 && Math.min(a, c) < b ? { id: 'sit', d: Math.min(a, c), label: 'hotel.sit' } : b < 1.8 ? { id: 'out', d: b, label: 'home.out' } : seatNear(this.seats, x, z);
  }
  eat(id, hero) { this.stop(); this.meal = { id, hero, t: 0, bites: 0, given: 0 }; Object.assign(this.walker, { ...SPOT, y: 0, vy: 0 }); hero.palm().add(this.bit); this.bit.position.set(0, -.63, .05); }
  view() { const t = this.meal?.t; return t === undefined ? null : [[-1.2, 3.7, 3.1], [-2.7, 1.95, -.7]]; }
  // Returns 'serve' for each thing put on the leaf, 'bite' for each mouthful and 'done' at the end.
  update(dt) {
    this.time += dt; this.fan.rotation.y -= dt * 9; const m = this.meal;
    this.others.slice(1).forEach((c, i) => { c.sit(); const k = Math.max(0, Math.sin(this.time * 1.7 + i * 2)); c.reach(-1, -.2 + k * .06, 1.85 + k * .55, .8 - k * .2); });
    if (!m) return; m.t += dt; const { hero, t } = m, d = this.dishes[m.id], w = this.waiter, r = w.root;
    hero.root.position.set(DINING.x + SEAT.x, hero.robe ? .3 : .02, DINING.z + SEAT.z); hero.root.rotation.y = 0; hero.sit(); hero.reach(1, .45, 1.78, .62);
    // The waiter walks to the table, serves, and goes back.
    const go = T.MathUtils.smoothstep(t, 0, .9) - T.MathUtils.smoothstep(t, SERVE, SERVE + 1); r.position.set(1.4 - go * 2, 0, -4.4 + go * 3.5); w.animate(go > .02 && go < .98 ? 5 : 0, true, dt); r.rotation.y = t < .9 ? -.52 : t < SERVE ? -1.2 : t < SERVE + 1 ? 2.6 : .4; if (t > .9 && t < SERVE) w.reach(-1, -.3, 1.9 + Math.sin(t * 14) * .08, .9);
    this.leafMesh.visible = t > .9; const all = [d.rice, ...d.side], give = Math.floor((t - 1) / ((SERVE - 1) / all.length)) + 1; if (give > m.given && m.given < all.length) { all[m.given++].visible = true; return 'serve'; }
    const e = t - SERVE - .4; if (e < 0) return; const k = e / BITE % 1, n = Math.floor(e / BITE);
    if (n < BITES) {
      const up = T.MathUtils.smoothstep(k, .32, .55) - T.MathUtils.smoothstep(k, .8, .98); hero.reach(-1, -.12 + up * .02, 1.8 + up * .68, .98 - up * .4); this.bit.visible = k > .25 && k < .68;
      if (k > .62 && m.bites <= n) { m.bites = n + 1; const s = 1 - m.bites / BITES * .9; d.rice.scale.set(.35 + s * .65, s, .35 + s * .65); d.side.forEach((q, i) => { if (m.bites > 1 + i * 6 / d.side.length) q.visible = i === 0 && m.id !== 'curd' ? true : false; }); return 'bite'; }
    } else { d.rice.scale.set(1, 1, 1); this.stop(); hero.animate(0, true, 1); return 'done'; }
  }
}
