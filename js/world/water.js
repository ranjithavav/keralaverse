// Water deep enough to swim in. No graphics here.
import { COAST, SHORE, VILLAGE } from './bounds.js';
export const POND = [32, -58, 12, 12], BATH = [54, -152, 16, 12], FALLS = [-56, -74, 30, 24]; // The village pond, and the elephants' pond.
const POOLS = [POND, BATH, FALLS], FLOAT = 1.1;
// The height of the water at this place, or null on land.
export function waterAt(x, z) {
  if (z > SHORE + .35) return -.55;
  if (x < COAST && z < VILLAGE.z0) return 0;
  return POOLS.some(([a, b, w, d]) => Math.abs(x - a) < w / 2 && Math.abs(z - b) < d / 2) ? .06 : null;
}
// How deep someone sinks before they float.
export const bed = (x, z) => { const w = waterAt(x, z); return w === null ? 0 : w - FLOAT; };
