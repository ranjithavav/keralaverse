import * as T from 'three';
import { bake } from '../engine/shapes.js';

// Buses circle the village on a rounded rectangle that keeps to the left lane.
const X0 = 2.3, X1 = 51.7, Z0 = -95.7, Z1 = 43.7, R = 7, SPEED = 9, ARC = R * Math.PI / 2, LONG = Z1 - Z0 - 2 * R, WIDE = X1 - X0 - 2 * R;
export const LOOP = 2 * (LONG + WIDE) + 4 * ARC;
export function onLoop(s) {
  s = ((s % LOOP) + LOOP) % LOOP;
  const arc = (cx, cz, from, d) => { const a = from - d / R; return { x: cx + Math.cos(a) * R, z: cz + Math.sin(a) * R, heading: Math.atan2(Math.sin(a), -Math.cos(a)) }; };
  if (s < LONG) return { x: X0, z: Z0 + R + s, heading: 0 };
  if ((s -= LONG) < ARC) return arc(X0 + R, Z1 - R, Math.PI, s);
  if ((s -= ARC) < WIDE) return { x: X0 + R + s, z: Z1, heading: Math.PI / 2 };
  if ((s -= WIDE) < ARC) return arc(X1 - R, Z1 - R, Math.PI / 2, s);
  if ((s -= ARC) < LONG) return { x: X1, z: Z1 - R - s, heading: Math.PI };
  if ((s -= LONG) < ARC) return arc(X1 - R, Z0 + R, 0, s);
  if ((s -= ARC) < WIDE) return { x: X1 - R - s, z: Z0, heading: -Math.PI / 2 };
  return arc(X0 + R, Z0 + R, -Math.PI / 2, s - WIDE);
}
// Where buses stop, with the names in js/lang under stops: beside the shops, by the school and near each mall.
export const HALTS = [['bus', -14 - Z0 - R], ['school', LONG + 2 * ARC + WIDE + Z1 - R + 14], ['kaders', 4.7], ['shoba', LONG + ARC + 40 - X0 - R], ['hilight', LONG + 2 * ARC + WIDE + Z1 - R + 79]].map(([name, s]) => ({ name, s }));
const until = (b, h) => ((h.s - b.s) % LOOP + LOOP) % LOOP;
// Seats inside, measured from the middle of the bus: to the left and to the front.
const SEATS = [[1.25, .6], [-1.25, .6], [1.25, -1.2], [-1.25, -1.2], [1.25, -3], [-1.25, -3], [1.25, 2.4], [-1.25, -4.8]];

// Where the whole bus would be, so it can plan round bends, where its long front swings wide.
const WIDTH = 2.2, LENGTH = 6.6, VIEW = 36, SPOTS = [-1.35, 0, 1.35];
// An auto as circles: three along its length, or one large one if its direction is not known.
const outline = o => o.heading === undefined ? [[o.x, o.z, 2.6]] : SPOTS.map(k => [o.x + Math.sin(o.heading) * k, o.z + Math.cos(o.heading) * k, 1.35]);
// The sideways positions, as [distance ahead, from, to], where the bus would touch a circle.
function blocks(s, circles, far, gap) {
  const out = [];
  for (let d = 0; ; d = Math.min(far, d + .5)) {
    const p = onLoop(s + d), fx = Math.sin(p.heading), fz = Math.cos(p.heading);
    for (const [cx, cz, r] of circles) {
      const dx = cx - p.x, dz = cz - p.z, end = Math.max(0, Math.abs(dx * fx + dz * fz) - LENGTH), reach = r + gap;
      if (end < reach) { const side = dx * fz - dz * fx, w = WIDTH + Math.sqrt(reach * reach - end * end); out.push([d, side - w, side + w]); }
    }
    if (d >= far) return out;
  }
}
// How far the bus can go at this sideways position, up to far.
const room = (list, shift, far) => { for (const [d, lo, hi] of list) if (shift > lo && shift < hi) return d - .5; return far; };
const touches = (s, shift, circles, gap) => blocks(s, circles, 0, gap).some(([, lo, hi]) => shift > lo && shift < hi);
// Where to steer: the easiest free way through everything ahead, worked out backwards from the far end. The grid is
// sideways positions against distance ahead. The bus may also move sideways while it waits.
const LEFT = -8, GRID = .25, COUNT = 65;
// Which positions would brush a building or a post, for every metre of the road. Each metre is worked out when it is
// first needed, so the game opens faster.
function sides(solids) {
  const dots = [];
  for (const { min, max } of solids) {
    if (max.y < .9 || min.y > 5) continue;
    const nx = Math.ceil((max.x - min.x) / 1.2) || 1, nz = Math.ceil((max.z - min.z) / 1.2) || 1;
    if (nx > 40 || nz > 40) continue; // Fields and other large ground pieces.
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) if (!i || !j || i === nx || j === nz) dots.push([min.x + (max.x - min.x) * i / nx, min.z + (max.z - min.z) * j / nz, .1]);
  }
  const rows = [];
  return m => {
    if (rows[m]) return rows[m];
    const row = new Uint8Array(COUNT), p = onLoop(m), close = dots.filter(([x, z]) => Math.hypot(x - p.x, z - p.z) < 17);
    for (const [, lo, hi] of blocks(m, close, 0, .1)) for (let k = Math.max(0, Math.ceil((lo - LEFT) / GRID)); k < COUNT && LEFT + k * GRID < hi; k++) row[k] = 1;
    return rows[m] = row;
  };
}
function way(b, circles, brush) {
  const list = blocks(b.s, circles, VIEW, .15); if (!list.length) return 0;
  const rows = VIEW * 2 + 1, cost = [], next = [], shut = Array.from({ length: rows }, () => new Uint8Array(COUNT));
  for (const [d, lo, hi] of list) for (let k = Math.max(0, Math.ceil((lo - LEFT) / GRID)); k < COUNT && LEFT + k * GRID < hi; k++) shut[Math.round(d * 2)][k] = 1;
  for (let d = rows - 1; d >= 0; d--) {
    const c = new Float64Array(COUNT), to = new Uint8Array(COUNT), rub = brush(Math.floor((b.s + d / 2) % LOOP));
    for (let k = 0; k < COUNT; k++) { const x = LEFT + k * GRID; to[k] = k; c[k] = shut[d][k] ? Infinity : (Math.abs(x) + 4 * Math.max(0, x - 3, -6 - x)) * .1 + (b.plain ? 0 : rub[k] * 3) + (cost[d + 1]?.[k] ?? 0); }
    for (let k = 1; k < COUNT; k++) if (!shut[d][k] && c[k - 1] + 1 < c[k]) { c[k] = c[k - 1] + 1; to[k] = to[k - 1]; }
    for (let k = COUNT - 2; k >= 0; k--) if (!shut[d][k] && c[k + 1] + 1 < c[k]) { c[k] = c[k + 1] + 1; to[k] = to[k + 1]; }
    cost[d] = c; next[d] = to;
  }
  // Start from the closest free column, then follow the way.
  const at = (b.shift - LEFT) / GRID; let k = -1;
  for (const q of [Math.round(at), Math.floor(at), Math.ceil(at), Math.round(at) - 1, Math.round(at) + 1]) if (cost[0][q] < Infinity) { k = q; break; }
  if (k < 0) return b.shift;
  const first = k; let goal = next[0][k];
  // Move early: aim for the furthest position on the way that can be reached by moving over now.
  for (let d = 0; d < rows; d++) {
    k = next[d][k]; let ok = true;
    for (let q = Math.min(first, k); q <= Math.max(first, k) && ok; q++) ok = !shut[0][q];
    for (let e = 0; e <= d && ok; e++) ok = !shut[e][k];
    if (ok) goal = k;
  }
  return LEFT + goal * GRID;
}

export class Buses {
  constructor(scene, solids, build) {
    this.brush = sides(solids); this.ready = 0;
    this.all = [0, 1].map(i => {
      const parts = new T.Group(), root = new T.Group();
      build(root, parts); root.add(bake(parts)); scene.add(root);
      const boxes = [-4.6, -1.6, 1.6, 4.6].map(along => ({ along, min: new T.Vector3(), max: new T.Vector3(), camera: false }));
      solids.push(...boxes);
      return { root, boxes, s: 45 + i * LOOP / 2, speed: SPEED, halt: 0, last: -1, shift: 0, stuck: 0, dodge: 0, pull: 0, honk: 0, goal: 0, wait: 0, back: 0, plain: false };
    });
    this.update(0, [], () => {});
  }
  // others: [{ x, z, heading, parked, walking }]. horn(x, z) sounds when someone is in the way.
  update(dt, others, horn) {
    if (this.ready < LOOP) this.brush(this.ready++); // One more metre each time, so none of it is noticed.
    for (const b of this.all) {
      const at = onLoop(b.s), fx = Math.sin(at.heading), fz = Math.cos(at.heading);
      let stop = false, soft = false, goal = 0; const round = [], still = []; // What to steer round, and which of it never moves.
      // Someone driving an auto gets two seconds to move, then the bus steers round them.
      if (b.stuck > 2) b.dodge = 7; else b.dodge -= dt;
      for (const o of others) {
        const dx = o.x - at.x, dz = o.z - at.z, ahead = dx * fx + dz * fz, side = dx * fz - dz * fx;
        if (o.parked || (b.dodge > 0 && !o.walking)) { if (Math.hypot(dx, dz) < 50) { const c = outline(o); if (!touches(b.s, b.shift, c, 0)) { round.push(...c); if (o.parked) still.push(...c); } } }
        else if (ahead > 0 && ahead < 13 && Math.abs(side - b.shift) < (o.walking ? 2.7 : 3.2)) stop = soft = true;
      }
      for (const c of this.all) if (c !== b && ((c.s - b.s) % LOOP + LOOP) % LOOP < 22) { stop = true; soft = false; }
      if (round.length) {
        if ((b.wait -= dt) <= 0) { b.wait = .1; b.goal = way(b, round, this.brush); }
        goal = b.goal;
        const far = b.speed * b.speed / 56 + 1;
        if (room(blocks(b.s, round, far, .1), b.shift, far) < far) { stop = true; soft = room(blocks(b.s, still, far, .1), b.shift, far) === far; }
      }
      else { b.wait = 0; b.plain = false; }
      // Boxed in by something parked: back up, then take the simplest way past.
      if (stop && !soft && still.length && b.back <= 0 && b.stuck > 3 && room(blocks(b.s, still, 2, .1), b.shift, 2) < 2) { b.back = 12; b.plain = true; b.stuck = 0; }
      const shift = b.shift + Math.sign(goal - b.shift) * Math.min(Math.abs(goal - b.shift), dt * 3.2);
      if (!touches(b.s, shift, still, .05)) b.shift = shift;
      HALTS.forEach((h, i) => { if (b.last !== i && until(b, h) < .6) { b.halt = 7; b.last = i; } });
      if (b.halt > 0) { b.halt -= dt; b.speed = 0; }
      else {
        const next = this.next(b).d;
        // After honking for a while, the bus creeps on, and whoever is in the way is moved aside.
        const top = stop ? (soft && b.stuck > 5 ? 1 : 0) : Math.min(SPEED, Math.max(1.2, Math.sqrt(2 * 5 * next)));
        b.speed += Math.max(-28 * dt, Math.min(4 * dt, top - b.speed));
      }
      b.stuck = stop && b.halt <= 0 && b.speed < 1.1 ? b.stuck + dt : 0;
      if (b.stuck > 1.5 && (b.honk -= dt) <= 0) { b.honk = 5; horn(at.x, at.z); }
      const pull = b.pull * Math.min(1, dt * 1.5); b.pull -= pull;
      if (b.back > 0) {
        b.back -= 3 * dt; b.speed = 0;
        const r = (b.s - 3 * dt + LOOP) % LOOP, behind = this.all.some(c => c !== b && ((b.s - c.s) % LOOP + LOOP) % LOOP < 18);
        if (behind || touches(r, b.shift, still, 0) || others.some(o => o.walking && touches(r, b.shift, [[o.x, o.z, 1]], 0))) b.back = 0; else b.s = r;
      }
      const s = (b.s + b.speed * dt + pull + LOOP) % LOOP;
      if (touches(s, b.shift, still, 0)) b.speed = 0; else b.s = s; // Never into something parked.
      const p = onLoop(b.s), gx = Math.sin(p.heading), gz = Math.cos(p.heading), x = p.x + gz * b.shift, z = p.z - gx * b.shift;
      b.x = x; b.z = z;
      b.root.position.set(x, 0, z); b.root.rotation.y = p.heading;
      for (const q of b.boxes) { q.min.set(x + gx * q.along - 2.15, 0, z + gz * q.along - 2.15); q.max.set(x + gx * q.along + 2.15, 5.3, z + gz * q.along + 2.15); }
    }
  }
  // The stop the bus is at, if it is standing at one, and the one it goes to next.
  at(b) { return b.halt > 0 ? HALTS[b.last].name : ''; }
  next(b) { let best = null; HALTS.forEach((h, i) => { const d = until(b, h); if (i !== b.last && (!best || d < best.d)) best = { name: h.name, d }; }); return best; }
  // The closest bus, and how far it is from its side.
  nearest(x, z) {
    let best = null;
    for (const b of this.all) { const a = b.root.rotation.y, fx = Math.sin(a), fz = Math.cos(a), dx = x - b.x, dz = z - b.z, d = Math.hypot(Math.max(0, Math.abs(dx * fx + dz * fz) - 6.5), Math.max(0, Math.abs(dx * fz - dz * fx) - 2.15)); if (!best || d < best.d) best = { b, d }; }
    return best;
  }
  seat(b, i) {
    const [side, along] = SEATS[i % SEATS.length], a = b.root.rotation.y, fx = Math.sin(a), fz = Math.cos(a);
    return { x: b.x + fx * along + fz * side, y: 1.02, z: b.z + fz * along - fx * side, heading: a };
  }
  // Moves towards where the room's host sees the buses, a little at a time when they are close.
  follow(places) {
    this.all.forEach((b, i) => { const d = ((places[i] - b.s) % LOOP + LOOP * 1.5) % LOOP - LOOP / 2; if (Math.abs(d) > 25) { b.s = (b.s + d + LOOP) % LOOP; b.pull = 0; } else b.pull = d; });
  }
  // Moves someone a bus has touched to the closest free side.
  nudge(body) {
    const b = this.all.find(o => o.boxes.some(q => body.x + .5 > q.min.x && body.x - .5 < q.max.x && body.z + .5 > q.min.z && body.z - .5 < q.max.z));
    if (!b) return;
    const a = b.root.rotation.y, fx = Math.sin(a), fz = Math.cos(a), side = ((body.x - b.x) * fz - (body.z - b.z) * fx) < 0 ? -1 : 1;
    for (const k of [side, -side]) for (let d = .2; d < 7; d += .2) {
      const x = body.x + fz * k * d, z = body.z - fx * k * d, y = body.floor(x, z, body.y + .8);
      if (!body.hits(x, y, z).length) { body.x = x; body.z = z; body.y = y; return; }
    }
  }
}
