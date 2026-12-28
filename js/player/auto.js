import * as T from 'three';
import { bake, box } from '../engine/shapes.js';
import { nearest, onRoad } from '../world/roads.js';
import { wheel } from '../world/village.js';

const TOP = 14, OFF_ROAD = 7, REVERSE = 5, RADIUS = 1.3, SPOTS = [1.35, 0, -1.35], WHEELS = [[-1.1, -1.6, .35], [1.1, -1.6, .35], [0, 2, .3]];

export class Auto {
  constructor(solids, x, z, heading) {
    this.x = x; this.z = z; this.heading = heading; this.speed = 0; this.steer = 0; this.bump = 0; this.jammed = 0;
    this.fixed = solids.filter(b => b.max.y > .1 && b.min.y < 3.7);
    // While parked, these keep the player from walking through the auto.
    this.parked = SPOTS.map(() => ({ min: new T.Vector3(), max: new T.Vector3(), camera: false }));
    solids.push(...this.parked);
    this.root = new T.Group();
    this.shell = new T.Group();
    this.root.add(this.shell);
    this.shell.add(bake(model()));
    this.wheels = WHEELS.map(([wx, wz, w]) => {
      const hub = new T.Group(), parts = new T.Group();
      wheel(parts, 0, 0, 0, .5, w);
      box(parts, 0, 0, 0, w + .06, .1, .46, 0x7d8288);
      const spin = bake(parts);
      hub.add(spin); hub.position.set(wx, .5, wz); this.root.add(hub);
      return { hub, spin };
    });
    this.park();
    this.draw(0);
  }
  forward() { return [Math.sin(this.heading), Math.cos(this.heading)]; }
  park() {
    const [fx, fz] = this.forward();
    this.speed = 0;
    this.parked.forEach((b, i) => {
      const x = this.x + fx * SPOTS[i], z = this.z + fz * SPOTS[i];
      b.min.set(x - 1.15, 0, z - 1.15); b.max.set(x + 1.15, 3.8, z + 1.15);
    });
  }
  unpark() { for (const b of this.parked) { b.min.set(0, -99, 0); b.max.set(0, -98, 0); } }

  drive({ pedal, steer, brake }, dt) {
    this.steer += (steer - this.steer) * Math.min(1, dt * 7);
    this.bump = 0;
    const n = Math.max(1, Math.ceil(dt * 60 - .01)), h = dt / n;
    for (let i = 0; i < n; i++) {
      const v = this.speed, top = (onRoad(this.x, this.z) ? TOP : OFF_ROAD) * (1 - .6 * this.steer ** 2);
      if (brake) this.speed -= Math.sign(v) * Math.min(Math.abs(v), 24 * h);
      else if (pedal > 0 && v >= 0) this.speed = v > top * pedal ? Math.max(top * pedal, v - 12 * h) : Math.min(top * pedal, v + 9 * h);
      else if (pedal < 0 && v <= 0) this.speed = Math.max(REVERSE * pedal, v - 6 * h);
      else this.speed -= Math.sign(v) * Math.min(Math.abs(v), (pedal ? 22 : 7) * h);
      this.heading -= this.steer * this.speed / (2.1 + Math.abs(this.speed) * .5) * h;
      const [fx, fz] = this.forward();
      this.x += fx * this.speed * h; this.z += fz * this.speed * h;
      this.collide();
    }
    // Pushing the pedal without getting anywhere.
    this.jammed = pedal && Math.abs(this.speed) < .7 ? this.jammed + dt : Math.max(0, this.jammed - dt * .5);
    this.draw(dt);
  }
  // Faces the way the route goes, if there is one.
  toRoad(path) {
    const { at, dir } = nearest(this.x, this.z), [a, b] = path?.points ?? [], [fx, fz] = b ? [b[0] - a[0], b[1] - a[1]] : this.forward(), k = fx * dir[0] + fz * dir[1] < 0 ? -1 : 1;
    this.x = at[0] + dir[1] * k * 1.6; this.z = at[1] - dir[0] * k * 1.6;
    this.heading = Math.atan2(dir[0] * k, dir[1] * k);
    this.speed = this.steer = this.jammed = 0;
    this.collide(); this.draw(0);
  }
  collide() {
    const [fx, fz] = this.forward();
    for (const s of SPOTS) for (const { min, max } of this.fixed) {
      const cx = this.x + fx * s, cz = this.z + fz * s;
      let dx = cx - Math.min(max.x, Math.max(min.x, cx)), dz = cz - Math.min(max.z, Math.max(min.z, cz)), d = Math.hypot(dx, dz), push = RADIUS - d;
      if (push <= 0) continue;
      if (d < 1e-6) { // The centre is inside the box: leave by the closest side.
        const sides = [[cx - min.x, -1, 0], [max.x - cx, 1, 0], [cz - min.z, 0, -1], [max.z - cz, 0, 1]].sort((a, b) => a[0] - b[0])[0];
        push = sides[0] + RADIUS; dx = sides[1]; dz = sides[2]; d = 1;
      }
      dx /= d; dz /= d;
      this.x += dx * push; this.z += dz * push;
      const into = -(fx * dx + fz * dz) * Math.sign(this.speed);
      if (into > 0) { this.bump = Math.max(this.bump, into * Math.abs(this.speed)); this.speed *= 1 - into; }
    }
  }
  // Where a friend is driving it.
  follow(x, z, heading, speed, dt) { Object.assign(this, { x, z, heading, speed, steer: 0 }); this.draw(dt); }
  // Moves someone out of the parked auto, if it now stands where they were.
  nudge(walker) { if (!this.parked.some(b => walker.x + .5 > b.min.x && walker.x - .5 < b.max.x && walker.z + .5 > b.min.z && walker.z - .5 < b.max.z && walker.y < b.max.y && b.min.y > -50)) return; const spot = this.exit(walker); if (spot) Object.assign(walker, spot); }
  draw(dt) {
    this.root.position.set(this.x, 0, this.z);
    this.root.rotation.y = this.heading;
    this.shell.rotation.z = this.steer * this.speed * -.006;
    for (const w of this.wheels) w.spin.rotation.x += this.speed * dt / .5;
    this.wheels[2].hub.rotation.y = -this.steer * .5;
  }
  // A free spot beside the auto for someone to step out.
  exit(walker) {
    const [fx, fz] = this.forward();
    for (const [side, along] of [[2.6, 0], [-2.6, 0], [2.6, -2], [-2.6, -2], [0, -4], [0, 4.2]]) {
      const x = this.x + fz * side + fx * along, z = this.z - fx * side + fz * along;
      const y = walker.floor(x, z, .7);
      if (!walker.hits(x, y, z).length) return { x, y, z };
    }
    return null;
  }
}

// Someone on the back seat. There is room for two friends beside the passenger.
export const BACK = 2;
export function sitBack(body, seat) { body.root.scale.setScalar(.62); body.root.rotation.y = 0; body.root.position.set(seat ? 0 : .74, body.robe ? .75 : 1.1, -1.3); }
function model() {
  const g = new T.Group(), b = 0x20242a, y = 0xf5bd1f;
  box(g, 0, .75, -.4, 2.6, .3, 4.2, b); box(g, 0, 1.4, -2.35, 2.6, 1.5, .4, b); box(g, 0, 2.75, -2.4, 2.6, 1.3, .16, y); box(g, 0, 2.8, -2.5, 1.5, .62, .06, 0x9fd0dc);
  for (const k of [-1, 1]) { box(g, k * 1.24, 1.3, -1.5, .14, 1.2, 1.7, b); box(g, k * 1.24, 2.6, .1, .12, 2.2, .12, b); box(g, k * 1.05, 2.5, 1.45, .12, 2, .12, b); box(g, k, 1.2, -2.58, .36, .3, .06, 0xe23a24); }
  box(g, 0, 3.6, -.5, 2.8, .3, 4.3, y); box(g, 0, 3.78, -.6, 2.4, .16, 3.6, y); box(g, 0, 1.25, 1.7, 1.9, 1.1, .9, b); box(g, 0, 1.05, 2.2, 1.1, .5, .5, y); box(g, 0, 1.5, 2.48, .5, .42, .1, 0xfff3c4);
  box(g, 0, 1.35, -1.4, 2.2, .4, 1, 0x7c2b22); box(g, 0, 1.95, -1.9, 2.2, .9, .2, 0x7c2b22);
  return g;
}
