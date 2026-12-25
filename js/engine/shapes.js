import * as T from 'three';

// Shapes are placed as ordinary objects, then bake() joins them into a few
// meshes. Phones draw a few large meshes much faster than hundreds of small ones.
const paint = new T.MeshLambertMaterial({ vertexColors: true });

export function add(parent, geo, color, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo);
  m.userData.color = color;
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
export const box = (p, x, y, z, w, h, d, c) => add(p, new T.BoxGeometry(w, h, d), c, x, y, z);
export const cyl = (p, x, y, z, r, h, c, top = r, sides = 10) => add(p, new T.CylinderGeometry(top, r, h, sides), c, x, y, z);
// A box with round edges, r wide. foot: how wide the bottom is compared with the top (1 is the same).
export function rbox(p, x, y, z, w, h, d, r, c, foot = 1) {
  const s = Math.max(w, h, d) < .75 || Math.min(w, h, d) < .1 ? 3 : 5, g = new T.BoxGeometry(2, 2, 2, s, s, s), v = g.attributes.position, n = g.attributes.normal, o = new T.Vector3(), q = Math.min(r, w / 2, h / 2, d / 2);
  // Move the rows close to the edges, then push each corner in to a ball.
  const at = (u, half) => { const s = Math.sign(u), k = Math.abs(u); return s * (k > .9 ? half : k > .5 ? half - q * .42 : half - q); };
  for (let i = 0; i < v.count; i++) {
    const a = at(v.getX(i), w / 2), b = at(v.getY(i), h / 2), e = at(v.getZ(i), d / 2), lim = (u, half) => Math.max(q - half, Math.min(half - q, u)), ia = lim(a, w / 2), ib = lim(b, h / 2), ie = lim(e, d / 2);
    o.set(a - ia, b - ib, e - ie).normalize(); const py = ib + o.y * q, k = 1 + (foot - 1) * (.5 - py / h); v.setXYZ(i, (ia + o.x * q) * k, py, (ie + o.z * q) * k); n.setXYZ(i, o.x, o.y, o.z);
  }
  return add(p, g, c, x, y, z);
}
export function ball(p, x, y, z, a, b, c, color, low = false) { const m = add(p, new T.SphereGeometry(1, ...(low || Math.max(a, b, c) < .12 ? [7, 5] : [12, 8])), color, x, y, z); m.scale.set(a, b, c); return m; }
export function group(p, x = 0, y = 0, z = 0, ry = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.set(0, ry, 0, 'YXZ');
  p.add(g);
  return g;
}
// 'wall' blocks the player and the camera; 'post' blocks only the player.
export function solid(mesh, kind = 'wall') { mesh.userData.solid = kind; return mesh; }

export function colliders(root) {
  root.updateMatrixWorld(true);
  const out = [];
  root.traverse(m => {
    if (!m.userData.solid) return;
    const b = new T.Box3().setFromObject(m);
    out.push({ min: b.min, max: b.max, camera: m.userData.solid === 'wall' });
  });
  return out;
}

export function bake(root, cell = 0, pick = () => true, material = paint) {
  root.updateMatrixWorld(true);
  const toRoot = root.matrixWorld.clone().invert(), cells = new Map(), out = new T.Group();
  root.traverse(m => {
    if (!m.isMesh || m.userData.color === undefined || !pick(m)) return;
    const e = new T.Matrix4().multiplyMatrices(toRoot, m.matrixWorld);
    const key = cell ? `${Math.floor(e.elements[12] / cell)},${Math.floor(e.elements[14] / cell)}` : '';
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push({ m, e });
  });
  for (const list of cells.values()) {
    const pos = [], nor = [], col = [], idx = [], c = new T.Color();
    for (const { m, e } of list) {
      const g = m.geometry.applyMatrix4(e), base = pos.length / 3, p = g.attributes.position;
      c.set(m.userData.color);
      for (let i = 0; i < p.count; i++) {
        pos.push(p.getX(i), p.getY(i), p.getZ(i));
        nor.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i));
        col.push(c.r, c.g, c.b);
      }
      if (g.index) for (const i of g.index.array) idx.push(base + i);
      else for (let i = 0; i < p.count; i++) idx.push(base + i);
      g.dispose();
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    const mesh = new T.Mesh(g, material);
    mesh.castShadow = mesh.receiveShadow = true;
    out.add(mesh);
  }
  return out;
}

// Places to sit down. g: the group the seat is in, x y z: the middle of its top, turn: the way the person looks,
// wide: how far to each side one can sit, both: a bench without a back, used from either side.
export function seat(list, g, x, y, z, turn = 0, wide = 0, both = false) {
  g.updateWorldMatrix(true, false); const at = new T.Vector3(x, y, z).applyMatrix4(g.matrixWorld), way = new T.Vector3(Math.sin(turn), 0, Math.cos(turn)).transformDirection(g.matrixWorld);
  list.push({ x: at.x, y: at.y, z: at.z, turn: Math.atan2(way.x, way.z), wide, both });
}
// The closest seat, and where on it: beside the person who is standing at x, z.
export function seatNear(list, x, z, reach = 1.7) {
  let best = null; for (const s of list) {
    const fx = Math.sin(s.turn), fz = Math.cos(s.turn), dx = x - s.x, dz = z - s.z, along = Math.max(-s.wide, Math.min(s.wide, dx * fz - dz * fx)), px = s.x + fz * along, pz = s.z - fx * along, d = Math.hypot(x - px, z - pz);
    if (d < reach && (!best || d < best.d)) best = { id: 'seat', label: 'ui.sit', d, seat: { x: px, y: s.y, z: pz, turn: s.both && dx * fx + dz * fz < 0 ? s.turn + Math.PI : s.turn } };
  }
  return best;
}
