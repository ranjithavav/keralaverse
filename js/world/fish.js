// What you can catch: mathi (sardine), karimeen (pearl spot), chemmeen (prawn) and an old slipper.
// Each one is about 1 long and looks to +z, with its mouth at the middle point, so it can hang from the line.
import * as T from 'three';
import { add, bake, cyl } from '../engine/shapes.js';
import { limb } from './elephant.js';

const PI = Math.PI, BLACK = 0x15130f;
const ball = (g, x, y, z, a, b, c, color) => { const m = add(g, new T.SphereGeometry(1, ...(c < .015 ? [5, 3] : [10, 7])), color, x, y, z); m.scale.set(a, b, c); return m; };

// A smooth body through rings of [z, height above, depth below, half width]. skin(along 0-1, turn) gives the colour of each part; turn is 1 on the back and -1 on the belly.
function body(g, rings, skin, steps = 26, sides = 18) {
  const curve = k => { const at = k * (rings.length - 1), i = Math.min(rings.length - 2, Math.floor(at)), f = at - i, p = n => rings[Math.max(0, Math.min(rings.length - 1, n))]; return [0, 1, 2, 3].map(c => T.MathUtils.clamp(.5 * (2 * p(i)[c] + (p(i + 1)[c] - p(i - 1)[c]) * f + (2 * p(i - 1)[c] - 5 * p(i)[c] + 4 * p(i + 1)[c] - p(i + 2)[c]) * f * f + (3 * p(i)[c] - p(i - 1)[c] - 3 * p(i + 1)[c] + p(i + 2)[c]) * f * f * f), c ? .004 : -9, 9)); };
  const pos = [], idx = [], parts = new Map();
  for (let i = 0; i <= steps; i++) { const [z, up, down, w] = curve(i / steps); for (let j = 0; j < sides; j++) { const a = j / sides * PI * 2, s = Math.sin(a); pos.push(Math.cos(a) * w, s * (s > 0 ? up : down), z); } }
  for (let i = 0; i < steps; i++) for (let j = 0; j < sides; j++) {
    const k = (j + 1) % sides, u = i * sides, v = u + sides, tri = [u + j, v + j, u + k, u + k, v + j, v + k], c = skin((i + .5) / steps, Math.sin((j + .5) / sides * PI * 2)); idx.push(...tri);
    if (!parts.has(c)) parts.set(c, []); parts.get(c).push(...tri);
  }
  const all = new T.BufferGeometry(); all.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); all.setIndex(idx); all.computeVertexNormals();
  for (const [c, tri] of parts) { const p = all.clone(); p.setIndex(tri); add(g, p, c); }
  // How far out the skin is at a height y, for eyes and spots.
  return (z, y) => { let best = rings[0], near = 9; for (let i = 0; i <= 60; i++) { const r = curve(i / 60); if (Math.abs(r[0] - z) < near) { near = Math.abs(r[0] - z); best = r; } } return best[3] * Math.sqrt(Math.max(0, 1 - (y / best[y > 0 ? 1 : 2]) ** 2)); };
}
// A thin fin, drawn from the side as [z, y] points.
function fin(g, points, color, x = 0, thick = .014) {
  const s = new T.Shape(points.map(([z, y]) => new T.Vector2(z, y))), m = add(g, new T.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 4 }).rotateY(-PI / 2).translate(thick / 2, 0, 0), color, x); return m;
}
const eyes = (g, out, z, y, r, ring) => { for (const k of [-1, 1]) { const x = out(z, y); ball(g, k * (x - r * .1), y, z, r * .45, r, r, ring); ball(g, k * (x + r * .26), y, z, r * .25, r * .55, r * .55, BLACK); } };
const gill = (g, out, z, h, color) => { for (const k of [-1, 1]) limb(g, [-1, -.4, .3, 1].map(n => [k * (out(z - (1 - n * n) * .035, n * h) + .002), n * h, z - (1 - n * n) * .035, .007]), color, 8, 5); };

function karimeen(g) {
  const BACK = 0x55704a, SIDE = 0x86a071, BAR = 0x5f7a50, BELLY = 0xd9d6a8, FIN = 0x5b7350;
  const out = body(g, [[0, .02, .02, .02], [-.07, .1, .09, .055], [-.2, .23, .19, .1], [-.38, .32, .27, .115], [-.56, .29, .25, .095], [-.72, .17, .15, .055], [-.82, .085, .08, .03], [-.88, .08, .08, .02]], (k, turn) => turn < -.72 ? BELLY : turn > .8 ? BACK : k > .28 && k < .93 && Math.floor(k * 22) % 3 === 0 ? BAR : SIDE);
  // The long back fin has spines in front and a tall soft tip behind. The one below matches it.
  const back = [[-.2, .2], [-.24, .32], [-.29, .31], [-.33, .39], [-.38, .37], [-.43, .42], [-.49, .39], [-.55, .43], [-.62, .4], [-.72, .47], [-.82, .4], [-.77, .27], [-.74, .13], [-.55, .24], [-.38, .27]];
  fin(g, back, FIN); fin(g, [[-.42, -.22], [-.46, -.33], [-.52, -.31], [-.57, -.37], [-.63, -.35], [-.73, -.42], [-.82, -.35], [-.77, -.24], [-.74, -.11], [-.57, -.2]], FIN);
  fin(g, [[-.85, .07], [-.94, .13], [-1.08, .23], [-1.05, .1], [-1.04, 0], [-1.05, -.1], [-1.08, -.23], [-.94, -.13], [-.85, -.07]], FIN);
  for (const k of [-1, 1]) {
    const s = fin(g, [[0, .04], [-.1, .075], [-.2, .03], [-.21, -.03], [-.12, -.07], [0, -.03]], 0xc9b45e, k * (out(-.25, -.03) + .006)); s.position.set(k * (out(-.25, -.03) + .006), -.03, -.25); s.rotation.y = -k * .4;
    ball(g, k * out(-.245, -.03), -.03, -.24, .012, .04, .03, BLACK); fin(g, [[-.27, -.17], [-.31, -.33], [-.42, -.3], [-.4, -.22]], FIN, k * .045).rotation.z = k * .18;
    // The pearls.
    for (let r = -2; r <= 3; r++) for (let n = 0; n < 7; n++) { const z = -.3 - n * .068 - (r & 1) * .034, y = r * .068, x = out(z, y); if (x > .03) ball(g, k * x, y, z, .006, .011, .011, 0xf2f3d8); }
  }
  eyes(g, out, -.125, .055, .036, 0xe8b93c); gill(g, out, -.215, .13, BACK); for (const k of [-1, 1]) limb(g, [[k * .012, -.012, -.004, .008], [k * out(-.05, -.02), -.03, -.05, .007]], 0x4a3b2c, 3, 5);
}
function mathi(g) {
  const BACK = 0x2f6480, MID = 0x6fa3b5, SIDE = 0xd3dde2, BELLY = 0xf3f5f3, GOLD = 0xd8c06a, FIN = 0x9fb0b4;
  const out = body(g, [[0, .015, .02, .015], [-.07, .055, .065, .04], [-.2, .1, .115, .068], [-.4, .115, .14, .075], [-.6, .09, .105, .055], [-.78, .045, .05, .028], [-.86, .032, .034, .014]], (k, turn) => turn > .72 ? BACK : turn > .42 ? MID : turn > .2 && k > .2 ? GOLD : turn > -.6 ? SIDE : BELLY);
  fin(g, [[-.38, .1], [-.42, .22], [-.47, .18], [-.54, .13], [-.55, .085]], FIN); fin(g, [[-.66, -.07], [-.69, -.12], [-.79, -.075], [-.78, -.04]], FIN); fin(g, [[-.84, .025], [-.93, .1], [-1.08, .19], [-.98, .03], [-.95, 0], [-.98, -.03], [-1.08, -.19], [-.93, -.1], [-.84, -.025]], 0x6d8790);
  for (const k of [-1, 1]) {
    const s = fin(g, [[0, .02], [-.13, .015], [-.15, -.02], [-.06, -.045], [0, -.02]], FIN, 0); s.position.set(k * (out(-.22, -.07) + .004), -.07, -.22); s.rotation.y = -k * .35; fin(g, [[-.45, -.12], [-.48, -.18], [-.54, -.12]], FIN, k * .025);
    for (let n = 0; n < 6; n++) { const z = -.27 - n * .075; ball(g, k * out(z, .035), .035, z, .005, .012, .012, 0x35566a); }
  }
  eyes(g, out, -.09, .018, .03, 0xf4f2e4); gill(g, out, -.19, .075, 0x8aa0aa); for (const k of [-1, 1]) limb(g, [[k * .008, -.008, -.003, .006], [k * out(-.05, -.025), -.03, -.05, .005]], 0x46606c, 3, 5);
}
function chemmeen(g) {
  const SHELL = 0xf0956a, DEEP = 0xd9683f, PALE = 0xf9c4a0;
  // Hard front part, then six rings that curl down, and a tail like a fan.
  limb(g, [[0, 0, 0, .015], [0, .01, -.06, .055], [0, .015, -.18, .1], [0, 0, -.34, .115], [0, 0, -.38, .1]], SHELL, 10, 12); limb(g, [[0, .035, -.06, .02], [0, .06, .05, .014], [0, .1, .17, .002]], DEEP, 5, 5);
  const curl = n => { const a = n * .3; return [-.36 - Math.sin(a) * .36, -(1 - Math.cos(a)) * .36, a]; };
  for (let n = 0; n < 6; n++) { const [z, y, a] = curl(n), [z2, y2] = curl(n + 1.15), r = .112 - n * .0125; limb(g, [[0, y, z, r], [0, y2, z2, r * .84]], n % 2 ? SHELL : PALE, 2, 12); const e = limb(g, Array.from({ length: 9 }, (_, i) => { const t = -.15 + i / 8 * 3.44; return [Math.cos(t) * r * 1.01, 0, Math.sin(t) * r * 1.01, .009]; }), DEEP, 10, 5); e.position.set(0, y, z); e.rotation.x = -PI / 2 - a; }
  const [tz, ty, ta] = curl(6); const tail = new T.Group(); tail.position.set(0, ty, tz); tail.rotation.x = -ta; g.add(tail);
  for (const k of [-2, -1, 0, 1, 2]) { const p = ball(tail, k * .055, 0, -.1 + Math.abs(k) * .015, .036, .009, .12, k % 2 ? DEEP : SHELL); p.rotation.y = -k * -.33; }
  for (const k of [-1, 1]) {
    limb(g, [[k * .03, .05, -.07, .012], [k * .075, .075, -.045, .011]], SHELL, 2, 5); ball(g, k * .085, .08, -.04, .024, .024, .024, BLACK);
    limb(g, [[k * .025, .0, -.02, .01], [k * .12, .12, .1, .007], [k * .24, .14, -.15, .005], [k * .3, .02, -.55, .003]], DEEP, 14, 4); limb(g, [[k * .015, -.01, -.01, .008], [k * .04, .03, .12, .005], [k * .08, -.01, .22, .002]], DEEP, 5, 4);
    for (let i = 0; i < 5; i++) { const z = -.13 - i * .05; limb(g, [[k * .05, -.06, z, .013], [k * .1, -.13, z + .04, .01], [k * .07, -.22, z + .02 - i * .015, .003]], DEEP, 5, 4); }
    for (let i = 0; i < 4; i++) { const [z, y, a] = curl(i + .6), r = .1 - i * .012; limb(g, [[k * .035, y - Math.cos(a) * r, z + Math.sin(a) * r, .014], [k * .045, y - Math.cos(a) * (r + .08), z + Math.sin(a) * (r + .08) - .03, .004]], PALE, 2, 4); }
  }
}
function slipper(g) {
  const shape = (s, y, h, color) => { const o = new T.Shape(); o.moveTo(0, 0); o.bezierCurveTo(.2 * s, 0, .24 * s, -.2, .19 * s, -.45); o.bezierCurveTo(.16 * s, -.6, .2 * s, -.72, .17 * s, -.85); o.bezierCurveTo(.13 * s, -1, -.13 * s, -1, -.17 * s, -.85); o.bezierCurveTo(-.18 * s, -.7, -.13 * s, -.6, -.15 * s, -.45); o.bezierCurveTo(-.2 * s, -.2, -.17 * s, 0, 0, 0); add(g, new T.ExtrudeGeometry(o, { depth: h, bevelEnabled: false, curveSegments: 10 }).rotateX(PI / 2), color, 0, y, 0); };
  shape(1, 0, .05, 0x24507d); shape(.93, .025, .025, 0xe9e2cf);
  for (const k of [-1, 1]) limb(g, [[0, .02, -.2, .02], [k * .06, .1, -.26, .026], [k * .15, .1, -.42, .028], [k * .17, 0, -.56, .024]], 0x2f7fb8, 8, 7);
  cyl(g, 0, .05, -.19, .022, .09, 0x2f7fb8); // A bit of water weed on it.
  for (let i = 0; i < 4; i++) limb(g, [[-.05 + i * .04, .03, -.7, .014], [-.1 + i * .07, .08, -.86, .016], [-.12 + i * .08, -.03, -1.08 - i % 2 * .1, .003]], 0x4f8a3a, 6, 5);
}
export const catchOf = id => { const g = new T.Group(); ({ karimeen, mathi, chemmeen, slipper })[id](g); return bake(g); };
