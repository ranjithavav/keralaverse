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
// Bus stop, then school.
const HALTS = [-14 - Z0 - R, LONG + 2 * ARC + WIDE + Z1 - R + 14];

export class Buses {
  constructor(scene, solids, build) {
    this.all = [0, 1].map(i => {
      const parts = new T.Group(), root = new T.Group();
      build(root, parts); root.add(bake(parts)); scene.add(root);
      const boxes = [-4.6, -1.6, 1.6, 4.6].map(along => ({ along, min: new T.Vector3(), max: new T.Vector3(), camera: false }));
      solids.push(...boxes);
      return { root, boxes, s: 45 + i * LOOP / 2, speed: SPEED, halt: 0, last: -1, shift: 0, stuck: 0, dodge: 0, pull: 0, honk: 0 };
    });
    this.update(0, [], () => {});
  }
  // others: [{ x, z, parked, walking }]. horn(x, z) sounds when someone is in the way.
  update(dt, others, horn) {
    for (const b of this.all) {
      const at = onLoop(b.s), fx = Math.sin(at.heading), fz = Math.cos(at.heading);
      let stop = false, soft = false, goal = 0;
      // Someone driving an auto gets two seconds to move, then the bus steers round them.
      if (b.stuck > 2) b.dodge = 7; else b.dodge -= dt;
      for (const o of others) {
        const dx = o.x - at.x, dz = o.z - at.z, ahead = dx * fx + dz * fz, side = dx * fz - dz * fx;
        if (o.parked || (b.dodge > 0 && !o.walking)) { if (ahead > -10 && ahead < 17 && Math.abs(side) < 3.7) goal = side > -1.1 ? side - 3.8 : side + 3.8; if (ahead > 6 && ahead < 10.5 && Math.abs(side - b.shift) < 3.3) { stop = true; soft = !o.parked; } }
        else if (ahead > 0 && ahead < 13 && Math.abs(side - b.shift) < (o.walking ? 2.7 : 3.2)) stop = soft = true;
      }
      for (const c of this.all) if (c !== b && ((c.s - b.s) % LOOP + LOOP) % LOOP < 22) { stop = true; soft = false; }
      b.shift += Math.sign(goal - b.shift) * Math.min(Math.abs(goal - b.shift), dt * 3.2);
      HALTS.forEach((h, i) => { const d = ((h - b.s) % LOOP + LOOP) % LOOP; if (d < .6 && b.last !== i) { b.halt = 5; b.last = i; } });
      if (b.halt > 0) { b.halt -= dt; b.speed = 0; }
      else {
        const next = Math.min(...HALTS.filter((_, i) => i !== b.last).map(h => ((h - b.s) % LOOP + LOOP) % LOOP));
        // After honking for a while, the bus creeps on, and whoever is in the way is moved aside.
        const top = stop ? (soft && b.stuck > 5 ? 1 : 0) : Math.min(SPEED, Math.max(1.2, Math.sqrt(2 * 5 * next)));
        b.speed += Math.max(-28 * dt, Math.min(4 * dt, top - b.speed));
      }
      b.stuck = stop && b.halt <= 0 && b.speed < 1.1 ? b.stuck + dt : 0;
      if (b.stuck > 1.5 && (b.honk -= dt) <= 0) { b.honk = 5; horn(at.x, at.z); }
      const pull = b.pull * Math.min(1, dt * 1.5); b.pull -= pull;
      b.s = (b.s + b.speed * dt + pull + LOOP) % LOOP;
      const p = onLoop(b.s), gx = Math.sin(p.heading), gz = Math.cos(p.heading), x = p.x + gz * b.shift, z = p.z - gx * b.shift;
      b.x = x; b.z = z;
      b.root.position.set(x, 0, z); b.root.rotation.y = p.heading;
      for (const q of b.boxes) { q.min.set(x + gx * q.along - 2.15, 0, z + gz * q.along - 2.15); q.max.set(x + gx * q.along + 2.15, 5.3, z + gz * q.along + 2.15); }
    }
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
