// The player is an upright box moving among fixed boxes. That is all walking needs.
const HALF = .5, HEIGHT = 3, STEP = .75, CLIMB = 2, GRAVITY = 32, JUMP = 12;

export class Walker {
  constructor(solids, x, z) {
    this.solids = solids;
    this.x = x; this.y = 0; this.z = z; this.vy = 0;
    this.grounded = true;
    this.ground = null; // (x, z) -> how low the ground is. Below 0 is water, where the body floats.
  }
  get wet() { return !!this.ground && this.ground(this.x, this.z) < 0; }
  hits(x, y, z) {
    return this.solids.filter(({ min, max, auto }) => // Some walls are only for the auto.

      !auto && x + HALF > min.x && x - HALF < max.x && z + HALF > min.z && z - HALF < max.z && y + HEIGHT > min.y && y + .01 < max.y);
  }
  floor(x, z, limit) {
    let top = this.ground?.(x, z) ?? 0;
    for (const { min, max, auto } of this.solids)
      if (!auto && max.y <= limit && max.y > top && x + HALF > min.x && x - HALF < max.x && z + HALF > min.z && z - HALF < max.z) top = max.y;
    return top;
  }
  slide(dx, dz) {
    const x = this.x + dx, z = this.z + dz, hit = this.hits(x, this.y, z);
    if (hit.length) {
      const top = Math.max(...hit.map(b => b.max.y));
      if (!this.grounded || top - this.y > (this.wet ? CLIMB : STEP) || this.hits(x, top, z).length) return;
      this.y = top;
    }
    this.x = x; this.z = z;
  }
  jump() {
    if (!this.grounded) return false;
    this.vy = JUMP; this.grounded = false;
    return true;
  }
  move(vx, vz, dt) {
    const n = Math.max(1, Math.ceil(dt * 60 - .01)), h = dt / n;
    for (let i = 0; i < n; i++) {
      this.slide(vx * h, 0);
      this.slide(0, vz * h);
      if (this.grounded) {
        const f = this.floor(this.x, this.z, this.y + .01);
        if (this.y - f <= STEP) { this.y = f; continue; }
        this.grounded = false; this.vy = 0;
      }
      this.vy -= GRAVITY * h;
      const y = this.y + this.vy * h;
      if (this.vy > 0) {
        if (this.hits(this.x, y, this.z).length) this.vy = 0; else this.y = y;
      } else {
        const f = this.floor(this.x, this.z, this.y + .01);
        if (y <= f) { this.y = f; this.vy = 0; this.grounded = true; } else this.y = y;
      }
    }
  }
}

// How far along from -> to (0 to 1) the camera can go before it meets a wall.
export function clearPath(solids, from, to, pad = .3) {
  let best = 1;
  for (const b of solids) {
    if (!b.camera) continue;
    let near = 0, far = 1;
    for (const k of ['x', 'y', 'z']) {
      const d = to[k] - from[k], lo = b.min[k] - pad, hi = b.max[k] + pad;
      if (Math.abs(d) < 1e-6) { if (from[k] < lo || from[k] > hi) far = -1; continue; }
      const a = (lo - from[k]) / d, c = (hi - from[k]) / d;
      near = Math.max(near, Math.min(a, c)); far = Math.min(far, Math.max(a, c));
    }
    if (near <= far && near > 0 && near < best) best = near;
  }
  return best;
}
