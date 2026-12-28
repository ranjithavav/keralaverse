// Athirappilly: a wide waterfall over dark rock, with a pool to swim and bathe in.
import * as T from 'three';
import { ball, box, cyl, group, rbox, seat, solid } from '../engine/shapes.js';
import { FALLS } from './water.js';

const PI = Math.PI, ROCK = 0x5f5a55, DARK = 0x47433f, LEAF = 0x3c9a45, DEEP = 0x2f7f3a, WET = 0x6e6a66;
export const VALLEY = { x0: -79, x1: -35, z0: -109, z1: -50 }, FOOT = -62, HIGH = 17; // The rock face stands at z FOOT and is HIGH tall.
export const LEDGE = { x: -56, z: -64.4, y: .42 };
// Each stream: middle, width, height it falls from.
const STREAMS = [[-66.5, 5, 15.6], [-56, 7.5, 17], [-46.5, 4, 14.6]];

export function falls(scene, p, flat, { palm, sign, seats }) {
  const { x0, x1, z0, z1 } = VALLEY, [cx, cz, w, d] = FALLS;
  box(flat, (x0 + x1) / 2, -.057, (z0 + z1) / 2, x1 - x0, .15, z1 - z0, 0x5fa345); box(flat, -44, -.049, -96, 12, .15, 14, 0xb59a6c); box(p, cx, 0, cz, w, .12, d, 0x3f9fae);
  // The rock face: big stones in rows, going back as they go up.
  for (let j = 0; j < 6; j++) for (let i = 0; i < 13; i++) { const x = -78 + i * 3.6 + j % 2 * 1.5, k = (i * 7 + j * 5) % 6, hole = STREAMS.some(([a, b]) => Math.abs(x - a) < b / 2 - .3); ball(p, x, 1.2 + j * 2.9, FOOT + 2.2 + j * .32 + (hole ? 1 : 0), 2.7 + k * .12, 2 + k * .1, 2 + (hole ? 0 : k * .16), [ROCK, DARK, WET, ROCK, 0x55504b, WET][k]); }
  box(p, (x0 + x1) / 2, HIGH / 2 - .5, FOOT + 6, x1 - x0, HIGH - 1, 7, DARK); box(p, (x0 + x1) / 2, HIGH - .6, FOOT + 8, x1 - x0, 1, 12, 0x4d9a3a); for (const [x, b, y] of STREAMS) box(p, x, y - .1, FOOT + 5, b, .5, 9, 0x8fd0dc);
  // The forest on top and at the sides.
  for (let i = 0; i < 17; i++) { const x = -78 + i * 2.7, near = STREAMS.some(([a, b]) => Math.abs(x - a) < b / 2 + .8), z = FOOT + (near ? 11 : 5.5 + i % 3), s = 1 + i % 4 * .18; cyl(p, x, HIGH + 1.4 * s, z, .3 * s, 3.4 * s, 0x6b3f25, .22 * s, 7); for (let j = 0; j < 4; j++) ball(p, x + Math.cos(j * 1.6) * s, HIGH + (3.4 + j % 2) * s, z + Math.sin(j * 1.6) * s, 1.5 * s, 1.25 * s, 1.5 * s, j % 2 ? LEAF : DEEP); }
  for (const [x, z, s] of [[-77, -92, 1.3], [-76, -101, 1.1], [-37, -68, 1.2], [-77, -70, 1.4], [-52, -106, 1], [-62, -106.5, 1.2], [-72, -106, 1.1]]) { solid(cyl(p, x, 2 * s, z, .4 * s, 4.2 * s, 0x6b3f25, .28 * s, 8), 'post'); for (let i = 0; i < 6; i++) ball(p, x + Math.cos(i * 1.1) * 1.4 * s, (4.5 + i % 2 * 1.1) * s, z + Math.sin(i * 1.1) * 1.4 * s, 1.5 * s, 1.2 * s, 1.5 * s, i % 2 ? LEAF : DEEP); }
  // Stones around the pool, low enough to step over, and some in the water.
  for (let i = 0; i < 40; i++) { const t = i / 40 * (w + 2 * d), side = t < d ? 0 : t < d + w ? 1 : 2, x = side === 0 ? cx - w / 2 : side === 1 ? cx - w / 2 + (t - d) : cx + w / 2, z = side === 0 ? cz + d / 2 - t : side === 1 ? cz - d / 2 : cz - d / 2 + (t - d - w); ball(p, x, .1, z, 1 + i % 3 * .25, .42 + i % 2 * .1, .8 + i % 4 * .15, i % 3 ? WET : ROCK); }
  for (const [x, z, s] of [[-69, -65.5, 1.6], [-61.6, -64.4, 1], [-50.6, -64.3, 1.1], [-43, -65, 1.7], [-66, -79, .9], [-47, -80, .8]]) solid(ball(p, x, .1, z, s, s * .7, s, WET), 'post');
  solid(rbox(p, LEDGE.x, LEDGE.y - .35, LEDGE.z, 5, .7, 3, .25, 0x7a756f), 'post');
  // Hedges beside the way in, and the name.
  for (const [a, b] of [[x0, -50.4], [-37.6, x1]]) { solid(box(p, (a + b) / 2, .9, z0 + .5, b - a, 1.8, .8, 0x3f8a42), 'post'); for (let x = a + .6; x < b; x += 1.3) ball(p, x, 1.85, z0 + .5, .8, .35, .6, x % 2 > 1 ? LEAF : DEEP); }
  const g = group(p, -44, 0, z0 + .5); for (const k of [-6, 6]) { solid(cyl(g, k, 2.8, 0, .6, 5.6, ROCK, .45, 9)); ball(g, k, .3, .2, 1, .7, .9, WET); ball(g, k, 5.8, 0, .7, .5, .6, LEAF); } box(g, 0, 5.1, 0, 11.4, 1.7, .25, 0x6b3f25); for (const r of [0, PI]) sign(scene, group(g, 0, 5.1, 0, r), ['അതിരപ്പിള്ളി വെള്ളച്ചാട്ടം', 'Athirappilly Waterfalls'], 0, 0, .15, 11, 1.5, '#14506b', '#e9fbff');
  // A wooden place to look from.
  solid(box(p, -60, .15, -91, 7, .3, 4, 0x9a6b42), 'post'); for (const k of [-3.3, 0, 3.3]) solid(box(p, -60 + k, .8, -89.1, .16, 1.1, .16, 0x6b3f25), 'post'); box(p, -60, 1.3, -89.1, 6.8, .12, .14, 0x6b3f25); solid(box(p, -60, 1.15, -92, 3.4, .14, .8, 0xa8763f), 'post'); for (const k of [-1.4, 1.4]) box(p, -60 + k, .7, -92, .2, .8, .6, 0x6b3f25); seat(seats, p, -60, 1.22, -92, 0, 1.2);
  for (const [x, z] of [[-73, -88], [-37, -90], [-68, -98]]) palm(p, x, z, 9);
}
export function fallsWalls(wall) {
  const { x0, x1, z0, z1 } = VALLEY, [cx, cz, w, d] = FALLS; wall(x0 - 3, z0, x0 + .4, z1); wall(x1 - .4, z0, x1 + 3, z1); wall(x0, FOOT + .4, x1, z1);
  wall(x0 - 3, z0 - .2, -50.2, z0 + 1); wall(-37.8, z0 - .2, x1 + 6, z0 + 1); wall(cx - w / 2 - .6, cz - d / 2 - .6, cx + w / 2 + .6, cz + d / 2, true);
}

const LONG = 7;
// The moving water, the mist, and bathing.
export class Falls {
  constructor(scene) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const q = c.getContext('2d'); q.fillStyle = 'rgba(214,240,248,.72)'; q.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 150; i++) { const x = (i * 37.7) % 128, y = (i * 91.3) % 256, h = 40 + i * 13 % 90; for (const o of [0, -256]) { q.fillStyle = i % 3 ? `rgba(255,255,255,${.25 + i % 5 * .12})` : 'rgba(120,185,205,.35)'; q.fillRect(x, y + o, 1 + i % 4, h); } }
    this.map = new T.CanvasTexture(c); this.map.wrapS = this.map.wrapT = T.RepeatWrapping; this.map.colorSpace = T.SRGBColorSpace; this.root = new T.Group(); scene.add(this.root);
    const mat = this.mat = new T.MeshLambertMaterial({ map: this.map, transparent: true, depthWrite: false, side: T.DoubleSide, emissive: 0x3a4a50 });
    for (const [x, w, h] of STREAMS) { // Curved over the edge, then straight down and wider.
      const g = new T.PlaneGeometry(1, 1, 6, 14), v = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < v.count; i++) { const t = .5 - v.getY(i), a = v.getX(i), e = Math.min(1, t * 6); v.setXYZ(i, x + a * w * (1 + t * .28), h + .25 - t * (h + .2) - (1 - e) * .1 + (1 - e) * .3, FOOT + 1.6 - Math.sin(e * PI / 2) * 1.9 - t * .5 - Math.cos(a * 5) * .3); uv.setXY(i, (a + .5) * w / 4, -t * h / 9); }
      g.computeVertexNormals(); this.root.add(new T.Mesh(g, mat));
    }
    const dot = document.createElement('canvas'); dot.width = dot.height = 32; const z = dot.getContext('2d'), s = z.createRadialGradient(16, 16, 0, 16, 16, 16); s.addColorStop(0, 'rgba(255,255,255,.9)'); s.addColorStop(1, 'rgba(255,255,255,0)'); z.fillStyle = s; z.fillRect(0, 0, 32, 32); const soft = new T.CanvasTexture(dot);
    const points = (n, size, opacity) => { const m = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)), new T.PointsMaterial({ map: soft, color: 0xffffff, size, transparent: true, opacity, depthWrite: false })); m.frustumCulled = false; this.root.add(m); return m; };
    this.mist = points(70, 3.4, .35); this.drops = points(60, .3, .95); this.drops.visible = false; this.time = 0;
    // Rings of foam where the water lands.
    this.foam = STREAMS.map(([x, w]) => { const m = new T.Mesh(new T.CircleGeometry(w * .75, 20).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: soft, color: 0xffffff, transparent: true, opacity: .8, depthWrite: false })); m.position.set(x, .1, FOOT - 1.6); m.scale.z = .5; this.root.add(m); return m; });
  }
  // From anywhere at the pool.
  near(x, z) { const [cx, cz, w, d] = FALLS, dx = Math.max(0, Math.abs(x - cx) - w / 2), dz = Math.max(0, Math.abs(z - cz) - d / 2), e = Math.hypot(dx, dz); return e < 2.6 ? { id: 'bath', d: e + 1, label: 'falls.bathe' } : null; }
  // Everything main.js needs to show the player bathing.
  bathe(hero) {
    return {
      long: LONG, pose: (dt, t) => {
        const r = hero.root, k = Math.min(1, t * 2, (LONG - t) * 2); hero.animate(0, true, dt); r.position.set(LEDGE.x, LEDGE.y, LEDGE.z); r.rotation.set(-.06 * k, PI + Math.sin(t * .7) * .25, 0, 'YXZ'); if (hero.held) hero.held.visible = false;
        for (const s of [-1, 1]) { const a = Math.sin(t * 6 + s), low = Math.sin(t * 1.1) > .35; low ? hero.reach(s, -s * (.25 + a * .1), 1.9 + a * .2, .5, k) : hero.reach(s, s * (.3 + a * .08), 3.02 + a * .06, .28 + a * .1, k); }
        const v = this.drops.geometry.attributes.position; this.drops.visible = true; for (let i = 0; i < v.count; i++) { const f = (t * 1.3 + i * .0713) % 1, b = i * 2.4; f < .45 ? v.setXYZ(i, LEDGE.x + Math.cos(b) * .5, 8 - f * 10.5, LEDGE.z + Math.sin(b) * .4) : v.setXYZ(i, LEDGE.x + Math.cos(b) * (.5 + (f - .45) * 3.6), 3.4 + (f - .45) * 5 - (f - .45) ** 2 * 21, LEDGE.z + Math.sin(b) * (.4 + (f - .45) * 3)); } v.needsUpdate = true;
      }, view: aspect => [[LEDGE.x + 2.4, 3.6, LEDGE.z - (aspect < 1 ? 8 : 6.6)], [LEDGE.x, aspect < 1 ? 3 : 2.7, LEDGE.z]], end: () => { this.drops.visible = false; hero.root.rotation.x = 0; }
    };
  }
  // How loud the water is at this place, 0 to 1.
  level(x, z) { return Math.max(0, 1 - Math.hypot(x + 56, z - FOOT) / 58); }
  update(dt, x, z) {
    this.root.visible = Math.hypot(x + 56, z - FOOT) < 130; if (!this.root.visible) return; this.time += dt; const t = this.time; this.map.offset.y = t * .95 % 1;
    const v = this.mist.geometry.attributes.position; for (let i = 0; i < v.count; i++) { const [a, w] = STREAMS[i % 3], k = (t * .22 + i * .137) % 1, b = i * 2.4; v.setXYZ(i, a + Math.cos(b) * w * .6 + Math.sin(t + i) * .3, .2 + k * 4.6, FOOT - 1.4 - k * 3 + Math.sin(b) * .8); } v.needsUpdate = true; this.foam.forEach((m, i) => { m.scale.set(1 + Math.sin(t * 5 + i) * .07, 1, .5 + Math.cos(t * 4 + i) * .05); });
  }
}
