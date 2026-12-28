// The road network, the stops on it, and the way from any point to a stop.
const NODES = [[0, 46], [0, -42], [0, -98], [54, 46], [54, -42], [54, -98], [0, 72], [0, -140], [0, -176], [-44, -140], [56, -176], [-44, -102]];
const EDGES = [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5], [0, 6], [2, 7], [7, 8], [7, 9], [8, 10], [9, 11]];
export const LANES = [ // x, z, width, depth of every road drawn on the ground
  [0, -52, 8, 252], [29, 46, 50, 7], [29, -42, 50, 7], [29, -98, 50, 7], [54, -26, 7, 151], [-24, -140, 48, 7], [31, -176, 54, 7], [-44, -120, 7, 38]
];
// The names people see are in js/lang. x, z is where the auto stops. px, pz is where the passenger waits.
export const STOPS = [
  { name: 'chaya', x: 0, z: -1, px: -5.2, pz: -1 }, { name: 'bus', x: 0, z: -14, px: 5.4, pz: -14 },
  { name: 'vegetable', x: 0, z: -51, px: -5.2, pz: -50.5 }, { name: 'textile', x: 0, z: -53, px: 5.7, pz: -53 },
  { name: 'north', x: 0, z: -86, px: -5.4, pz: -86 }, { name: 'pond', x: 32, z: -42, px: 32, pz: -46.8 },
  { name: 'school', x: 54, z: -14, px: 59, pz: -14 }, { name: 'paddy', x: 54, z: 6, px: 48.2, pz: 6 },
  { name: 'south', x: 27, z: 46, px: 27, pz: 40.4 }, { name: 'east', x: 54, z: -72, px: 59, pz: -72 },
  { name: 'shops', x: 36, z: -42, px: 36, pz: -37.2 }, { name: 'kaders', x: 0, z: -94, px: -5.4, pz: -94 }, { name: 'shoba', x: 54, z: 41, px: 58.6, pz: 42.4 }, { name: 'hilight', x: 54, z: -92, px: 59, pz: -92 },
  { name: 'alappuzha', x: 0, z: 70, px: -5.8, pz: 70 },
  { name: 'anakotta', x: 0, z: -128, px: 5.6, pz: -128 }, { name: 'chavakkad', x: -40, z: -140, px: -40, pz: -134.6 }, { name: 'pooram', x: 0, z: -172, px: 5.6, pz: -170 }, { name: 'zoo', x: 50, z: -176, px: 51.8, pz: -181 }, { name: 'falls', x: -44, z: -106, px: -49, pz: -105 }
];

const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const onRoad = (x, z) => LANES.some(([a, b, w, d]) => Math.abs(x - a) < w / 2 + 1.5 && Math.abs(z - b) < d / 2 + 1.5);

// Shortest distance between every pair of junctions, and the first step on the way.
const dist = NODES.map((_, i) => NODES.map((_, j) => i === j ? 0 : Infinity)), next = NODES.map(() => []);
for (const [a, b] of EDGES) { dist[a][b] = dist[b][a] = gap(NODES[a], NODES[b]); next[a][b] = b; next[b][a] = a; }
for (let k = 0; k < NODES.length; k++) for (let i = 0; i < NODES.length; i++) for (let j = 0; j < NODES.length; j++)
  if (dist[i][k] + dist[k][j] < dist[i][j]) { dist[i][j] = dist[i][k] + dist[k][j]; next[i][j] = next[i][k]; }

export function nearest(x, z) {
  let best = { d: Infinity };
  for (const [a, b] of EDGES) {
    const [ax, az] = NODES[a], [bx, bz] = NODES[b], len = gap(NODES[a], NODES[b]);
    const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (len * len)));
    const at = [ax + (bx - ax) * t, az + (bz - az) * t], d = gap(at, [x, z]);
    if (d < best.d) best = { d, a, b, at, dir: [(bx - ax) / len, (bz - az) / len] };
  }
  return best;
}
export function route(x, z, stop) {
  const s = nearest(x, z), e = nearest(stop.x, stop.z);
  if (s.a === e.a && s.b === e.b) return { points: [s.at, e.at], length: gap(s.at, e.at) };
  let best = { length: Infinity };
  for (const i of [s.a, s.b]) for (const j of [e.a, e.b]) {
    const length = gap(s.at, NODES[i]) + dist[i][j] + gap(NODES[j], e.at);
    if (length < best.length) best = { length, i, j };
  }
  const points = [s.at, NODES[best.i]];
  for (let k = best.i; k !== best.j;) { k = next[k][best.j]; points.push(NODES[k]); }
  points.push(e.at);
  return { points: points.filter((p, i) => !i || gap(p, points[i - 1]) > .01), length: best.length };
}
