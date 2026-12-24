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
