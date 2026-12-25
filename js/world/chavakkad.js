// Chavakkad Beach: sand, the sea, fishing boats, nets and a tender coconut stall.
import * as T from 'three';
import { add, bake, box, cyl, group, solid } from '../engine/shapes.js';
import { limb } from './elephant.js';
import { COAST } from './bounds.js';

const PI = Math.PI, WOOD = 0x6b3f25, SAND = 0xe9cf98, WET = 0xc9a970, SEA = 0x2f8fa8, THATCH = 0xb98f4e;
export const BEACH = -34; // Where the sand begins.

// A fishing boat: a curved hull with raised, pointed ends.
function vanchi(p, x, z, turn, colour, trim) {
  const g = group(p, x, .1, z, turn), N = 12, R = 6, pos = [], idx = []; g.rotation.z = .1;
  const wide = k => .98 * Math.pow(1 - Math.pow(Math.abs(k), 2.6), .6) + .03, rim = k => 1 + Math.pow(Math.abs(k), 3) * .95, keel = k => Math.pow(Math.abs(k), 4) * 1.15;
  for (const inside of [0, 1]) for (let i = 0; i <= N; i++) { const k = i / N * 2 - 1, w = Math.max(.01, wide(k) - inside * .1), low = Math.min(rim(k) - .04, keel(k) + inside * .3); for (let j = 0; j <= R; j++) { const a = j / R * PI; pos.push(-Math.cos(a) * w, rim(k) - Math.pow(Math.sin(a), .7) * (rim(k) - low), k * 4.7); } }
  const at = (s, i, j) => s * (N + 1) * (R + 1) + i * (R + 1) + j; for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) for (const s of [0, 1]) { const q = [at(s, i, j), at(s, i + 1, j), at(s, i, j + 1), at(s, i, j + 1), at(s, i + 1, j), at(s, i + 1, j + 1)]; idx.push(...(s ? q : q.reverse())); }
  for (const [s, c] of [[0, colour], [1, WOOD]]) { const h = new T.BufferGeometry(), half = pos.length / 2; h.setAttribute('position', new T.Float32BufferAttribute(pos.slice(s * half, s * half + half), 3)); h.setIndex(idx.filter(v => (v >= half / 3) === !!s).map(v => v - s * half / 3)); h.computeVertexNormals(); add(g, h, c); }
  for (const s of [-1, 1]) limb(g, Array.from({ length: 9 }, (_, i) => { const k = i / 4 - 1; return [s * wide(k * .99), rim(k * .99) + .02, k * 4.7, .075]; }), trim, 16, 5);
  for (const k of [-2.2, -.7, .8, 2.3]) box(g, 0, .85, k, wide(k / 4.7) * 1.6, .09, .42, 0x9a6b42);
  const block = solid(new T.Mesh(new T.BoxGeometry(1.7, .9, 6.4)), 'post'); block.position.y = .55; g.add(block);
}
export function chavakkad(scene, p, flat, { palm, sign }) {
  box(flat, (COAST + BEACH) / 2, -.06, -171, BEACH - COAST, .15, 122, SAND); box(flat, COAST + 1.6, -.056, -171, 5, .15, 122, WET);
  box(flat, COAST - 130, -.5, -240, 260, 1, 264, SEA);
  for (let i = 0; i < 60; i++) box(flat, COAST - 14 - (i * 37 % 110), .01, -112 - (i * 23 % 120), .16, .02, 2 + i % 4, i % 3 ? 0x57aec2 : 0x9fdbe2);
  for (let i = 0; i < 14; i++) { const m = cyl(flat, COAST - 3 - i * 4, -.1, -110.5 + (i % 3), 1.8 + i % 3 * .5, 1.8, i % 2 ? 0x7d7a74 : 0x8f8b82, 1, 6); m.rotation.y = i; }

  const gate = group(p, -33, 0, -140, PI / 2);
  for (const k of [-5.6, 5.6]) solid(cyl(gate, k, 2.8, 0, .22, 5.6, WOOD, .18, 8), 'post');
  box(gate, 0, 5.2, 0, 12, 1.7, .2, 0xfffdf6); for (const turn of [0, PI]) sign(scene, group(gate, 0, 5.2, 0, turn), ['ചാവക്കാട് ബീച്ച്', 'Chavakkad Beach'], 0, 0, .12, 11.6, 1.5, '#1c6f8c', '#fffdf6');

  [[-58, -124, .3, 0x2f7fb8, 0xf5bd1f], [-59, -133, -.2, 0xc8402a, 0xfafafa], [-57, -156, .5, 0x3a8f5a, 0xf08a1c], [-60, -176, 0, 0x7a3f9e, 0xf5bd1f], [-57, -190, .4, 0x2c8c74, 0xfafafa]].forEach(a => vanchi(p, ...a));
  // Nets drying on poles.
  for (const [x, z] of [[-49.6, -121], [-47, -167]]) {
    for (const k of [-4, 0, 4]) solid(cyl(p, x, 1.4, z + k, .08, 2.8, WOOD, .08, 6), 'post');
    for (let i = 0; i < 9; i++) { box(p, x, 2.6 - i * .26 - (i ? .1 : 0), z, .03, .03, 8, 0x2c6b7a); box(p, x, 1.5, z - 4 + i, .03, 2.2, .03, 0x2c6b7a); }
  }
  // Umbrellas with a mat, and the coconut stall.
  [[-52, -146, 0xc8402a], [-54, -115, 0xf5bd1f], [-50, -180, 0x2f7fb8], [-53, -203, 0xe07aa8]].forEach(([x, z, c]) => {
    solid(cyl(p, x, 1.6, z, .07, 3.2, 0xfafafa, .07, 7), 'post'); cyl(p, x, 3.3, z, 2, .7, c, .1, 8); cyl(p, x, 2.99, z, 2.05, .1, 0xfafafa, 2.02, 8); box(p, x + 1.2, .06, z + .4, 1.3, .06, 2.6, c);
  });
  const s = group(p, -42, 0, -149, PI);
  solid(box(s, 0, .9, 0, 5, 1.5, 1.4, 0x9a6b42)); box(s, 0, 1.7, 0, 5.3, .14, 1.7, WOOD); for (const k of [-2.4, 2.4]) for (const j of [-1.4, .8]) solid(cyl(s, k, 1.9, j, .1, 3.8, WOOD, .1, 7), 'post');
  const roof = cyl(s, 0, 4.4, -.3, 4.4, 1.5, THATCH, .8, 4); roof.rotation.y = PI / 4;
  for (let i = 0; i < 12; i++) cyl(s, -2 + (i % 6) * .75, 2.05 + (i > 5 ? .4 : 0), i > 5 ? .1 : i % 2 * .3, .3, .5, i % 3 ? 0x5f9a3a : 0x7fb04a, .2, 8);
  box(s, 0, 3.3, .95, 4.4, .95, .08, 0xfffdf6); sign(scene, s, ['കരിക്ക്  Tender coconut'], 0, 3.3, 1, 4.2, .85, '#24633a', '#fffdf6');
  // The lifeguard's chair.
  const l = group(p, -62.5, 0, -143, -PI / 2); for (const k of [-.7, .7]) for (const j of [-.7, .7]) solid(box(l, k, 1.3, j, .16, 2.6, .16, 0xfafafa), 'post');
  box(l, 0, 2.6, 0, 1.8, .16, 1.8, 0xc8402a); box(l, 0, 3.4, -.8, 1.8, 1.5, .14, 0xc8402a); const ring = new T.Mesh(new T.TorusGeometry(.42, .14, 7, 14)); ring.userData.color = 0xf08a1c; ring.position.set(0, 1.6, .85); l.add(ring);
  [[-37, -118], [-38, -127], [-36, -152], [-38, -160], [-37, -172], [-36, -184], [-39, -195], [-37, -208], [-40, -220], [-45, -228], [-55, -229]].forEach(([x, z], i) => palm(p, x, z, 8 + i % 4));
}

// Foam rolling in on the sand.
export class Waves {
  constructor(scene) {
    this.at = 0; this.list = [0, 1, 2].map(n => {
      const g = new T.Group(); for (let i = 0; i < 26; i++) box(g, Math.sin(i * 1.3 + n * 2) * .5, 0, -112 - i * 4.7, .5 + (i * 7 + n) % 3 * .25, .05, 4.9, 0xf4fbfb).rotation.y = Math.sin(i * 2.1 + n) * .12;
      const m = bake(g); m.children[0].castShadow = false; scene.add(m); return m;
    });
  }
  update(dt) { this.at += dt; this.list.forEach((m, i) => { const k = (this.at * .11 + i / 3) % 1; m.position.set(COAST - 13 + Math.sin(k * PI / 2) * 13.6, -.02 + Math.sin(k * PI) * .09, 0); }); }
}
