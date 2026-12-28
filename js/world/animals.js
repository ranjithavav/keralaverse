// The animals of the zoo. Each faces +z and stands on y = 0. The head, legs and other moving parts are kept apart.
import * as T from 'three';
import { add, bake, box, cyl, group } from '../engine/shapes.js';
import { limb } from './elephant.js';

const PI = Math.PI, BLACK = 0x1c1614, WHITE = 0xf7f3ea, PINK = 0xc98a80;
const ball = (p, x, y, z, a, b, c, color) => { const big = Math.max(a, b, c), m = add(p, new T.SphereGeometry(1, ...(big < .14 ? [6, 4] : big < .3 ? [8, 6] : [12, 8])), color, x, y, z); m.scale.set(a, b, c); return m; };
const eyes = (g, x, y, z, r = .07, color = BLACK) => { for (const k of [-1, 1]) { ball(g, k * x, y, z, r, r * 1.15, r, color); ball(g, k * (x + r * .35), y + r * .4, z + r * .7, r * .3, r * .3, r * .3, 0xffffff); } };
const legs = (x, front, back, y) => [[-x, y, front], [x, y, front], [-x, y, back], [x, y, back]];
// A round body along z: each point is [height, z, thickness]. at(k) gives the same three numbers anywhere on it.
function trunk(g, points, color, steps = 14, sides = 14) {
  limb(g, points.map(([y, z, r]) => [0, y, z, r]), color, steps, sides);
  const curve = new T.CatmullRomCurve3(points.map(([y, z]) => new T.Vector3(0, y, z))), last = points.length - 1;
  return k => { const c = curve.getPoint(k), n = Math.min(last - 1, Math.floor(k * last)), f = k * last - n; return [c.y, c.z, points[n][2] + (points[n + 1][2] - points[n][2]) * f]; };
}
// A stripe painted over a round body, from angle a to angle b (0 is the back, pi the belly). It gets thin at both ends.
function stripe(g, at, k, a, b, width, color, lean = 0) {
  const n = 7, pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, [y, z, r] = at(Math.min(1, Math.max(0, k + lean * t))), q = a + (b - a) * t, w = width * (.12 + Math.sin(PI * Math.min(1, t * .8 + .2)) * .88) / 2;
    for (const s of [-1, 1]) { const [, , e] = at(Math.min(1, Math.max(0, k + lean * t + s * .01))); const u = Math.max(r, e) + .018; pos.push(Math.sin(q) * u, y + Math.cos(q) * u, z + s * w); }
    if (i) { const o = (i - 1) * 2; b > a ? idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3) : idx.push(o, o + 2, o + 1, o + 2, o + 3, o + 1); }
  }
  const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); m.setIndex(idx); m.computeVertexNormals(); add(g, m, color);
}
const spot = (g, at, k, a, size, color, long = 1) => { const [y, z, r] = at(k), m = ball(g, Math.sin(a) * (r - size * size / r / 3), y + Math.cos(a) * (r - size * size / r / 3), z, size, size * .22 + .02, size * long, color); m.rotation.z = -a; };

function cat({ coat, belly, mane = 0, striped = false }) {
  const ring = striped ? BLACK : coat;
  return {
    body(g) {
      const at = trunk(g, [[1.4, -1.6, .06], [1.42, -1.35, .4], [1.42, -.7, .5], [1.34, .1, .47], [1.42, .8, .55], [1.52, 1.25, .44], [1.68, 1.6, .28]], coat);
      ball(g, 0, 1.1, -.05, .36, .27, 1.05, belly); ball(g, 0, 1.35, 1.35, .3, .34, .3, mane || belly);
      if (striped) for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { stripe(g, at, .13 + i * .082, s * .06, s * (1.7 + i % 2 * .35), .13, BLACK, i % 2 ? .02 : -.02); if (i % 2) stripe(g, at, .17 + i * .082, s * .9, s * 2, .08, BLACK, .02); }
      limb(g, [[0, 1.5, -1.45, .11], [0, 1.15, -2, .1], [0, .75, -2.35, .085], [0, .7, -2.8, .08], [0, .95, -3.1, .06]], coat, 12, 7);
      if (striped) for (const [y, z] of [[1.3, -1.8], [.95, -2.17], [.72, -2.5], [.7, -2.8]]) ball(g, 0, y, z, .115, .1, .07, BLACK); ball(g, 0, .98, -3.12, striped ? .075 : .13, striped ? .08 : .15, striped ? .1 : .16, striped ? BLACK : 0x4a2c18);
    },
    head: [g => {
      if (mane) { ball(g, 0, -.08, -.18, .72, .8, .42, mane); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; ball(g, Math.sin(a) * .58, -.06 + Math.cos(a) * .62, .02, .2, .22, .24, i % 2 ? mane : 0x8a5426); } ball(g, 0, -.62, -.1, .42, .5, .36, mane); }
      ball(g, 0, 0, .12, .42, .4, .42, coat); for (const k of [-1, 1]) { ball(g, k * .13, -.14, .47, .16, .13, .14, WHITE); ball(g, k * .3, -.13, .25, .17, .2, .2, striped ? WHITE : coat); ball(g, k * .3, .36, .05, .14, .15, .07, striped ? BLACK : coat); ball(g, k * .29, .35, .1, .08, .09, .05, PINK); if (striped) ball(g, k * .17, .19, .43, .1, .06, .06, WHITE); }
      limb(g, [[0, .24, .4, .1], [0, .08, .52, .1], [0, -.03, .6, .09]], coat, 4, 7); ball(g, 0, -.03, .62, .09, .06, .05, 0xb8605a); ball(g, 0, -.25, .4, .14, .09, .13, WHITE); eyes(g, .17, .1, .47, .06, 0x3a2a08);
      if (striped) for (const [x, y, z, w, r] of [[0, .33, .37, .2, 0], [0, .4, .27, .3, 0], [-.33, .02, .4, .16, .5], [.33, .02, .4, .16, -.5], [-.39, -.1, .3, .16, .3], [.39, -.1, .3, .16, -.3]]) { const m = box(g, x, y, z, w, .045, .05, BLACK); m.rotation.z = r; }
    }, [0, 1.85, 1.65]],
    jaw: null,
    leg(g, front) { limb(g, front ? [[0, .42, 0, .03], [0, .15, 0, .24], [0, -.4, .02, .2], [0, -.95, .02, .15], [0, -1.12, .04, .16]] : [[0, .46, 0, .03], [0, .2, 0, .3], [0, -.3, .08, .24], [0, -.65, -.1, .14], [0, -1.12, 0, .15]], coat, 11, 9); ball(g, 0, -1.13, .1, .18, .12, .24, belly); if (striped) for (const y of [-.2, -.42, -.62]) for (const s of [-1, 1]) ball(g, s * .1, y, 0, .13, .035, .17, ring); },
    legs: legs(.32, .95, -1.05, 1.22), speed: 1.6, long: 1.9, call: 'roar', wide: .5
  };
}
function hoofed({ y, r, len, coat, belly, leg, foot, sock = coat, shape, neck, decorate, tail = 'tuft', tailColor = BLACK, ...rest }) {
  const f = len * .36, b = -len * .36;
  return {
    body(g) {
      const at = trunk(g, shape ?? [[y + r * .1, -len / 2, .05], [y + r * .06, -len * .44, r * .72], [y, -len * .25, r], [y - r * .04, 0, r * .98], [y, len * .25, r], [y + r * .12, len * .43, r * .76], [y + r * .2, len / 2, .2]], coat);
      if (belly !== coat) ball(g, 0, y - r * .42, 0, r * .72, r * .62, len * .36, belly); decorate?.(g, at);
      const s = Math.max(.6, r); limb(g, [[0, y + r * .5, -len * .47, .06 * s], [0, y + r * .1, -len * .56, .07 * s], [0, y - r * .9, -len * .57, .04 * s]], coat, 7, 6); if (tail === 'tuft') limb(g, [[0, y - r * .8, -len * .57, .05 * s], [0, y - r * 1.15, -len * .57, .11 * s], [0, y - r * 1.6, -len * .565, .02]], tailColor, 5, 6); else ball(g, 0, y - r * .1, -len * .55, .1, .26, .08, WHITE);
    },
    head: neck,
    leg(g, front) { const h = leg, w = r * .3; limb(g, front ? [[0, h * .3, 0, w * .1], [0, h * .12, 0, w * 1.25], [0, -h * .2, 0, w * .95], [0, -h * .5, .02, w * .62], [0, -h * .75, 0, w * .48], [0, -h * .93, 0, w * .52]] : [[0, h * .32, 0, w * .1], [0, h * .14, 0, w * 1.55], [0, -h * .18, .06, w * 1.2], [0, -h * .48, -.1 * h, w * .6], [0, -h * .75, -.03, w * .48], [0, -h * .93, 0, w * .52]], coat, 12, 8); if (sock !== coat) cyl(g, 0, -h * .74, front ? 0 : -.03, w * .6, h * .36, sock, w * .62, 8); cyl(g, 0, -h * .955, .02, w * .72, h * .1, foot, w * .56, 8); rest.legMarks?.(g, h, w); },
    legs: legs(r * .55, f, b, leg), long: len / 2 + .6, wide: r, ...rest
  };
}
// A neck that leans forward, with the head at the end of it. draw(neck, at) paints the neck, and face(head) makes the head.
const neckHead = (lean, length, thick, thin, coat, draw, face) => g => {
  const n = group(g); n.rotation.x = -PI / 2 + lean; const at = trunk(n, [[0, -.25, thick], [0, length * .35, (thick + thin) / 2], [0, length * .75, thin], [0, length, thin * .95], [0, length + .1, .05]], coat, 9, 10); draw?.(n, at);
  face(group(g, 0, Math.cos(lean) * length, Math.sin(lean) * length));
};
const muzzle = (g, coat, nose, l, w) => { limb(g, [[0, .1, -.12 * l, w * .5], [0, .08, .12 * l, w * 1.08], [0, -.06 * l, .5 * l, w * .8], [0, -.2 * l, .88 * l, w * .62], [0, -.24 * l, l, w * .5]], coat, 8, 10); ball(g, 0, -.24 * l, l * .98, w * .6, w * .52, w * .42, nose); for (const k of [-1, 1]) ball(g, k * w * .26, -.2 * l, l * 1.02 + w * .28, w * .1, w * .12, w * .06, BLACK); };
const earsOn = (g, x, y, z, s, coat, inside = PINK) => { for (const k of [-1, 1]) { const e = group(g, k * x, y, z); e.rotation.set(-.2, k * .3, -k * .9); ball(e, 0, s * .5, 0, s * .28, s * .6, s * .12, coat); ball(e, 0, s * .5, s * .08, s * .16, s * .42, s * .08, inside); } };

export const ANIMALS = {
  tiger: cat({ coat: 0xe5862b, belly: WHITE, striped: true }),
  lion: cat({ coat: 0xd3a357, belly: 0xe8cf9a, mane: 0x6e3f1c }),
  lioness: cat({ coat: 0xcf9f58, belly: 0xe8cf9a }),
  zebra: hoofed({
    y: 1.95, r: .56, len: 2.7, coat: WHITE, belly: WHITE, leg: 1.6, foot: 0x2c2826, speed: 1.8, call: 'neigh', graze: 1.45,
    decorate(g, at) { for (let i = 0; i < 12; i++) for (const s of [-1, 1]) stripe(g, at, .1 + i * .07, s * .02, s * (2.2 + i % 2 * .3), .12, BLACK, i < 4 ? .05 : 0); },
    legMarks(g, h, w) { for (let i = 0; i < 6; i++) cyl(g, 0, -h * (.2 + i * .115), i < 2 ? .02 : 0, w * (1.02 - i * .09), .055, BLACK, w * (1.02 - i * .09), 8); },
    neck: [neckHead(.75, 1.25, .42, .27, WHITE, (n, at) => {
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) stripe(n, at, .2 + i * .12, s * .02, s * 2.7, .1, BLACK); for (let i = 0; i < 9; i++) box(n, 0, .36 - i * .012, .05 + i * .15, .1, .28, .15, i % 2 ? WHITE : BLACK);
    }, h => { muzzle(h, WHITE, 0x2c2826, .85, .25); earsOn(h, .15, .25, -.02, .36, WHITE, 0x4a3c38); eyes(h, .24, .12, .22, .055); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const b = box(h, s * (.235 - i * .012), .06 - i * .05, .1 + i * .14, .03, .3 - i * .035, .04, BLACK); b.rotation.x = -.25; } box(h, 0, .32, .06, .1, .24, .16, BLACK); }), [0, 2.15, .95]]
  }),
  giraffe: hoofed({
    y: 3.55, r: .72, len: 2.7, coat: 0xf0d59a, belly: 0xf5e6c0, leg: 3.05, foot: 0x4a3324, speed: 1.5, call: 'snort', graze: .95, tailColor: 0x3a2418,
    shape: [[3.4, -1.4, .05], [3.42, -1.2, .52], [3.5, -.6, .7], [3.65, .1, .74], [3.85, .7, .76], [4.05, 1.12, .6], [4.2, 1.4, .3]],
    decorate(g, at) { for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) for (const s of [-1, 1]) spot(g, at, .15 + i * .1, s * (.22 + j * .43 + i % 2 * .16), .17 + (i * 7 + j * 3) % 4 * .02, 0xa9642c, 1.15); },
    legMarks(g, h, w) { for (let i = 0; i < 4; i++) for (const s of [-1, 1]) ball(g, s * w * (.8 - i * .15), -h * (.06 + i * .1), i % 2 * .1 - .04, w * .32, .13, w * .5, 0xa9642c); },
    neck: [neckHead(.42, 3.1, .5, .24, 0xf0d59a, (n, at) => { for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) for (const s of [-1, 1]) spot(n, at, .1 + i * .085, s * (.35 + j * .72 + i % 2 * .3), .15 - i * .006, 0xa9642c, 1.2); for (let i = 0; i < 14; i++) box(n, 0, .5 - i * .019, .1 + i * .215, .09, .2, .2, 0x8a4a22); },
      h => { muzzle(h, 0xf0d59a, 0xcfa877, 1, .26); earsOn(h, .2, .18, -.05, .42, 0xf0d59a); eyes(h, .25, .14, .22, .075); for (const k of [-1, 1]) { cyl(h, k * .12, .45, .02, .06, .42, 0xe0bf80, .045, 7); ball(h, k * .12, .68, .02, .09, .09, .09, 0x3a2418); spot(h, () => [.02, .3, .27], 0, k * 1.35, .1, 0xa9642c); } }), [0, 4.15, 1]]
  }),
  deer: hoofed({
    y: 1.42, r: .37, len: 1.85, coat: 0xb8713a, belly: WHITE, leg: 1.2, foot: 0x2c2826, speed: 1.9, call: 'snort', graze: 1.35, tail: 'short',
    decorate(g, at) { for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) for (const s of [-1, 1]) spot(g, at, .14 + i * .085, s * (.28 + j * .42 + i % 2 * .18), .05, 0xfff6e2); },
    neck: [neckHead(.6, .95, .26, .15, 0xb8713a, (n, at) => ball(n, 0, -.12, .5, .1, .08, .4, WHITE), h => { muzzle(h, 0xb8713a, 0x3a2a24, .56, .165); earsOn(h, .11, .14, -.04, .34, 0xb8713a); eyes(h, .15, .09, .13, .05); ball(h, 0, -.14, .3, .09, .06, .16, WHITE); }), [0, 1.62, .7]]
  }),
  gaur: hoofed({
    y: 2.35, r: .84, len: 3.5, coat: 0x3d2b25, belly: 0x33241f, leg: 1.75, foot: 0x1c1614, sock: 0xe9dfc8, speed: 1.2, call: 'low', graze: .8,
    shape: [[2.4, -1.78, .06], [2.4, -1.5, .6], [2.4, -.8, .8], [2.5, 0, .84], [2.68, .6, .92], [2.62, 1.15, .82], [2.5, 1.6, .55], [2.4, 1.85, .2]],
    neck: [g => { limb(g, [[0, .1, -.5, .62], [0, .05, .1, .55], [0, .1, .5, .42], [0, .12, .72, .1]], 0x3d2b25, 7, 11); ball(g, 0, -.4, .05, .16, .5, .5, 0x33241f); const h = group(g, 0, .1, .55); muzzle(h, 0x4a352d, 0x8f8078, 1.05, .36); ball(h, 0, .32, .12, .34, .24, .28, 0xb49a78); earsOn(h, .32, .18, -.02, .42, 0x3d2b25, 0x8a6a5a); eyes(h, .32, .14, .3, .07); for (const k of [-1, 1]) { limb(h, [[k * .24, .4, .05, .13], [k * .6, .5, .05, .12], [k * .82, .8, .1, .09], [k * .72, 1.12, .18, .05]], 0xd9c890, 9, 8); limb(h, [[k * .8, .88, .13, .075], [k * .72, 1.12, .18, .05], [k * .58, 1.27, .23, .008]], 0x2a201c, 5, 8); } }, [0, 2.6, 1.6]]
  }),
  hippo: {
    body(g) { trunk(g, [[1.35, -2.2, .08], [1.4, -1.85, .8], [1.42, -1, 1.12], [1.38, 0, 1.18], [1.42, .9, 1.1], [1.55, 1.6, .85], [1.6, 2, .4]], 0x8a7480, 16, 16); ball(g, 0, .85, -.2, .95, .55, 1.7, 0xb8949a); limb(g, [[0, 1.6, -2.1, .13], [0, 1.2, -2.35, .09], [0, .95, -2.36, .03]], 0x7a6672, 5, 7); for (const k of [-1, 1]) ball(g, k * .25, 1.35, 1.75, .5, .45, .3, 0x95808a); },
    head: [g => { limb(g, [[0, 0, -.3, .55], [0, .1, .25, .62], [0, .1, .75, .48], [0, .02, 1.25, .56], [0, 0, 1.6, .5], [0, -.02, 1.82, .1]], 0x8a7480, 12, 14); for (const k of [-1, 1]) { ball(g, k * .33, .02, 1.45, .38, .36, .4, 0x95808a); ball(g, k * .24, .42, 1.5, .1, .08, .12, BLACK); ball(g, k * .38, .62, .3, .16, .16, .18, 0x7a6672); ball(g, k * .47, .8, -.02, .13, .17, .07, 0xb8949a); limb(g, [[k * .42, -.28, 1.55, .08], [k * .42, -.55, 1.58, .06], [k * .42, -.62, 1.58, .01]], WHITE, 4, 7); } eyes(g, .46, .66, .42, .075); ball(g, 0, -.3, .95, .52, .16, .75, 0xc97f86); }, [0, 1.7, 1.75]],
    jaw: [g => { limb(g, [[0, 0, -.1, .4], [0, -.06, .5, .44], [0, -.05, 1.1, .5], [0, 0, 1.38, .42], [0, .02, 1.55, .08]], 0x95808a, 9, 12); ball(g, 0, .22, .72, .42, .24, .7, 0xd98f96); for (const k of [-1, 1]) limb(g, [[k * .32, .2, 1.28, .1], [k * .34, .55, 1.34, .085], [k * .34, .7, 1.33, .01]], WHITE, 4, 7); }, [0, -.42, .12]],
    leg(g) { cyl(g, 0, -.4, 0, .34, 1, 0x7a6672, .42, 10); for (const k of [-.16, 0, .16]) ball(g, k, -.84, .3, .09, .08, .08, 0xd9c9b8); }, legs: legs(.62, 1.15, -1.3, .9), speed: .7, long: 2.9, wide: 1.2, call: 'grunt', deep: -.62, act: 'open'
  },
  crocodile: {
    body(g) {
      const b = group(g); b.scale.set(1.25, .68, 1); const at = trunk(b, [[.75, -3.3, .02], [.62, -2.7, .12], [.62, -1.9, .24], [.68, -1.1, .42], [.72, -.2, .52], [.72, .7, .46], [.72, 1.3, .34], [.72, 1.6, .2]], 0x5d6b3c, 18, 12); ball(b, 0, .5, -.1, .4, .38, 1.4, 0xd5cf9a);
      for (let i = 0; i < 17; i++) { const [y, z, r] = at(.06 + i * .052); if (i < 7) cyl(b, 0, y + r + .09, z, .1, .24, 0x46532c, .01, 4); else for (const k of [-.45, 0, .45]) { const c = cyl(b, Math.sin(k) * r, y + Math.cos(k) * r + .05, z, .09, .16, 0x46532c, .01, 4); c.rotation.z = -k; } }
    },
    head: [g => { limb(g, [[0, 0, -.2, .3], [0, .06, .15, .3], [0, .02, .5, .2], [0, 0, 1, .15], [0, .02, 1.4, .17], [0, .02, 1.55, .04]], 0x5d6b3c, 12, 10); for (const k of [-1, 1]) { ball(g, k * .17, .3, .12, .1, .11, .12, 0x46532c); ball(g, k * .07, .17, 1.42, .05, .04, .05, BLACK); for (let i = 0; i < 7; i++) cyl(g, k * (.17 - (i > 1 && i < 5 ? .03 : 0)), -.12, .45 + i * .15, .005, .13, WHITE, .035, 5); } eyes(g, .21, .33, .18, .05, 0xc9a21a); for (const k of [-1, 1]) box(g, k * .262, .34, .21, .015, .1, .03, BLACK); }, [0, .55, 1.5]],
    jaw: [g => { limb(g, [[0, 0, -.1, .22], [0, -.02, .4, .17], [0, 0, .9, .13], [0, 0, 1.32, .14], [0, .02, 1.45, .03]], 0xa9ab6e, 10, 9); ball(g, 0, .09, .65, .11, .06, .6, 0xd98f86); for (const k of [-1, 1]) for (let i = 0; i < 6; i++) cyl(g, k * .12, .16, .5 + i * .15, .035, .12, WHITE, .005, 5); }, [0, -.12, .08]],
    leg(g, front, s) { limb(g, [[0, .02, 0, .17], [s * .28, -.08, front ? .1 : -.1, .13], [s * .4, -.34, .05, .1]], 0x55633a, 6, 7); for (const k of [-.12, 0, .12]) ball(g, s * .42 + k, -.38, .18, .05, .04, .14, 0x46532c); }, legs: legs(.42, .85, -.95, .42), speed: .8, long: 2.6, wide: .8, call: 'hiss', act: 'open'
  },
  // A lion-tailed macaque, sitting.
  monkey: {
    body(g) {
      const F = 0x23201f; limb(g, [[0, .1, -.1, .3], [0, .45, -.06, .36], [0, .85, .02, .28], [0, 1.1, .06, .16]], F, 8, 11); ball(g, 0, .55, .2, .2, .32, .14, 0x4a413c);
      for (const k of [-1, 1]) { limb(g, [[k * .2, .22, 0, .17], [k * .32, .5, .42, .14], [k * .28, .1, .5, .09]], F, 7, 8); ball(g, k * .28, .06, .6, .09, .06, .17, 0x3a3230); } limb(g, [[0, .15, -.32, .08], [0, .2, -.75, .06], [0, .65, -1, .055], [0, 1, -.92, .05]], F, 9, 7); ball(g, 0, 1.06, -.9, .13, .17, .13, 0xd8cdb8);
    },
    head: [g => { for (let i = 0; i < 13; i++) { const a = i / 13 * PI * 2; ball(g, Math.sin(a) * .31, Math.cos(a) * .33, -.04, .14, .15, .13, i % 2 ? 0xd9d2c4 : 0xb9b0a0); } ball(g, 0, .02, -.03, .27, .29, .25, 0x23201f); ball(g, 0, .02, .14, .2, .22, .13, 0x4a3a34); ball(g, 0, -.1, .26, .12, .1, .1, 0x5a4840); eyes(g, .085, .08, .25, .042); ball(g, 0, .13, .24, .16, .035, .05, 0x23201f); ball(g, 0, -.05, .35, .04, .025, .02, BLACK); }, [0, 1.3, .1]],
    leg(g, front, s) { limb(g, [[0, 0, 0, .12], [s * .12, -.3, .18, .09], [s * .04, -.55, .42, .07]], 0x23201f, 7, 7); ball(g, s * .04, -.57, .46, .07, .06, .09, 0x3a3230); }, legs: [[-.27, .95, .06], [.27, .95, .06]], speed: 0, long: .8, wide: .5, call: 'hoot', act: 'jump'
  },
  peacock: {
    body(g) {
      const B = 0x1f5fc0; limb(g, [[0, .95, -.6, .08], [0, .98, -.35, .27], [0, 1, 0, .33], [0, 1.1, .3, .25], [0, 1.4, .45, .13], [0, 1.75, .48, .095]], B, 13, 11); ball(g, 0, 1.08, -.18, .3, .24, .42, 0x9a8f78); for (const k of [-1, 1]) ball(g, k * .24, 1.02, -.18, .09, .2, .38, 0xb8a988); ball(g, 0, .85, 0, .2, .16, .3, 0x16304a);
    },
    head: [g => { ball(g, 0, 0, 0, .13, .13, .15, 0x1f5fc0); const k = cyl(g, 0, -.02, .2, .045, .16, 0x8f8878, .005, 6); k.rotation.x = PI / 2; for (const s of [-1, 1]) { ball(g, s * .1, .05, .06, .035, .03, .06, WHITE); ball(g, s * .1, -.05, .05, .035, .025, .06, WHITE); } eyes(g, .115, .01, .07, .025); for (let i = 0; i < 5; i++) { const c = group(g, 0, .1, -.02); c.rotation.z = (i - 2) * .22; cyl(c, 0, .12, 0, .008, .24, 0x23303f, .008, 4); ball(c, 0, .26, 0, .035, .045, .02, 0x2f9fc0); } }, [0, 1.85, .5]],
    leg(g) { cyl(g, 0, -.32, 0, .035, .68, 0x8a7a62, .05, 6); for (const k of [-.5, 0, .5]) { const t = box(g, Math.sin(k) * .1, -.66, .02 + Math.cos(k) * .1, .035, .035, .22, 0x8a7a62); t.rotation.y = k; } }, legs: [[-.13, .7, 0], [.13, .7, 0]], speed: 1, long: .9, wide: .4, call: 'may', act: 'fan',
    // The long tail, folded and open.
    train(g) { for (let i = 0; i < 9; i++) { const k = (i - 4) * .055; limb(g, [[k * .8, .05, 0, .06], [k * 2, -.2, -1, .1], [k * 3, -.62, -2.1 - (i % 2) * .25, .08], [k * 3.2, -.72, -2.5 - (i % 2) * .25, .01]], i % 2 ? 0x2f8a5a : 0x3a9a4a, 6, 6); ball(g, k * 3, -.53, -2.1 - (i % 2) * .25, .08, .04, .12, 0x2563b0); } },
    fan(g) { for (const [n, r, w] of [[15, 1.45, .15], [18, 2, .18], [21, 2.5, .2]]) for (let i = 0; i < n; i++) { const f = group(g, 0, 0, -r * .03); f.rotation.z = (i / (n - 1) - .5) * 3.3; const q = box(f, 0, r / 2, 0, .035, r, .02, 0x7fa63a); q.position.z = -.03; ball(f, 0, r, 0, w, w * 1.35, .03, 0x2f8a5a); ball(f, 0, r, .025, w * .68, w * .9, .025, 0xc99a2b); ball(f, 0, r - .02, .045, w * .46, w * .58, .025, 0x2f9fc0); ball(f, 0, r - .05, .065, w * .26, w * .3, .02, 0x14213d); } ball(g, 0, .45, .02, .75, .8, .05, 0x2f7a4a); }
  }
};
// Three males and one stag carry these. They are added to the head of the animal that has them.
export function antlers(g) { for (const k of [-1, 1]) { limb(g, [[k * .07, .68 * .825 + .55, .5, .04], [k * .25, 1.35, .3, .035], [k * .4, 1.75, .3, .028], [k * .3, 2.1, .5, .008]], 0x9a7a52, 9, 6); limb(g, [[k * .12, 1.12, .44, .03], [k * .16, 1.28, .7, .008]], 0x9a7a52, 3, 6); limb(g, [[k * .37, 1.65, .3, .025], [k * .52, 1.95, .18, .008]], 0x9a7a52, 3, 6); } }

const models = new Map();
function model(kind, part, make) { const id = kind + part; if (!models.has(id)) { const g = new T.Group(); make(g); models.set(id, bake(g)); } return models.get(id).clone(); }

export class Animal {
  // room: how far it may go: { x0, x1, z0, z1 }. All places are measured inside its pen.
  constructor(kind, room, { size = 1, stag = false, y = 0 } = {}) {
    const m = this.m = ANIMALS[kind], part = (name, make, at, to = this.root) => { const g = model(kind, name, make); g.position.set(...at); to.add(g); return g; };
    Object.assign(this, { kind, room, size, base: (m.deep ?? 0) + y, pace: 0, at: Math.random() * 20, step: 0, wait: Math.random() * 4, show: 0, called: null, turn: Math.random() * 6 }); this.root = new T.Group(); this.root.scale.setScalar(size);
    this.body = part('body', m.body, [0, 0, 0]); this.head = part('head' + (stag ? 'stag' : ''), g => { m.head[0](g); if (stag) antlers(g); }, m.head[1]); this.jaw = m.jaw ? part('jaw', m.jaw[0], m.jaw[1], this.head) : null;
    this.legs = m.legs.map((p, i) => { const s = Math.sign(p[0]), front = i < 2, g = part(`leg${front}${m.leg.length > 2 ? s : ''}`, q => m.leg(q, front, s), p); g.children[0].castShadow = false; return g; });
    if (m.fan) { this.train = part('train', m.train, [0, 1.05, -.45]); this.fan = part('fan', m.fan, [0, 1, -.5]); this.fan.visible = false; }
    this.x = (room.x0 + room.x1) / 2; this.z = (room.z0 + room.z1) / 2; this.goal = null; this.root.position.set(this.x, this.base, this.z); this.root.rotation.y = this.turn;
  }
  // Comes to the front of the pen and shows off. done is called when it gets there.
  come(done) { this.called = done; this.goal = this.m.speed ? { x: 0, z: -.9 - this.m.long * this.size } : null; this.wait = 0; this.show = 0; }
  update(dt) {
    const { m } = this; this.at += dt; let moving = 0;
    if (this.show > 0) this.show -= dt;
    else if (this.goal) {
      const dx = this.goal.x - this.x, dz = this.goal.z - this.z, d = Math.hypot(dx, dz), fast = this.called ? 2.4 : 1, go = m.speed * fast;
      if (d < .25) { this.goal = null; this.wait = 3 + Math.random() * 6; }
      else { const want = Math.atan2(dx, dz), off = Math.atan2(Math.sin(want - this.turn), Math.cos(want - this.turn)); this.turn += T.MathUtils.clamp(off, -dt * 2.6 * fast, dt * 2.6 * fast); moving = Math.max(0, Math.cos(off)) ** 2 * Math.min(1, d + .3); const s = Math.min(d, go * moving * dt); this.x += dx / d * s; this.z += dz / d * s; }
    } else if (this.called) { // Turn to the visitor first.
      const off = Math.atan2(Math.sin(-this.turn), Math.cos(-this.turn)); this.turn += T.MathUtils.clamp(off, -dt * 3.5, dt * 3.5); if (Math.abs(off) < .05) { this.called(); this.called = null; this.show = 4; }
    } else if (m.speed && (this.wait -= dt) <= 0) { const r = this.room; this.goal = { x: r.x0 + Math.random() * (r.x1 - r.x0), z: r.z0 + Math.random() * (r.z1 - r.z0) }; }
    this.pace += (moving - this.pace) * Math.min(1, dt * 6); this.step += dt * (2 + m.speed * 2.6) * (this.called ? 1.8 : 1) * this.pace / Math.sqrt(this.size * Math.max(.8, (m.legs[0][1] ?? 1) / 1.3));
    this.legs.forEach((l, i) => { l.rotation.x = m.speed ? Math.sin(this.step + (i === 0 || i === 3 ? 0 : PI)) * .5 * this.pace : Math.sin(this.at * .9 + i) * .12; });
    const k = this.show > 0 ? Math.min(1, this.show * 2, (4 - this.show) * 3) : 0, still = 1 - this.pace, t = this.at; let up = 0, nod = Math.sin(t * .8) * .06 + Math.sin(this.step * 2) * .05 * this.pace, open = 0;
    if (k && m.act === 'jump') up = Math.abs(Math.sin(this.show * 5)) * .8 * k; else if (k && m.act === 'open') { nod = -.45 * k; open = (.75 + Math.sin(t * 4) * .06) * k; } else if (k && m.act !== 'fan') nod = m.graze ? (this.kind === 'giraffe' ? .9 : .35 + Math.sin(t * 5) * .25) * k : (-.28 + Math.sin(t * 9) * .07) * k;
    else if (m.graze && !this.called) nod += m.graze * still * T.MathUtils.smoothstep(Math.sin(t * .35), .1, .5);
    this.head.rotation.x += (nod - this.head.rotation.x) * Math.min(1, dt * 4); this.head.rotation.y = m.graze ? 0 : Math.sin(t * .6) * .35 * still * (1 - k); if (this.jaw) this.jaw.rotation.x += (open - this.jaw.rotation.x) * Math.min(1, dt * 6);
    if (this.fan) { this.fan.visible = k > .02; this.train.visible = !this.fan.visible; this.fan.scale.setScalar(.15 + k * .85); this.fan.rotation.set(-.12, 0, Math.sin(t * 22) * .012); }
    this.root.position.set(this.x, this.base + up + (m.deep ? Math.sin(t) * .05 : 0), this.z); this.root.rotation.y = this.turn;
  }
}
