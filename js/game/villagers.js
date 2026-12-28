import * as T from 'three';
import { bake, box, cyl } from '../engine/shapes.js';
import { Character } from '../player/character.js';
import { waterAt } from '../world/water.js';
import { MISSIONS, VILLAGERS } from './missions.js';

function badge(text, bg) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const q = c.getContext('2d');
  q.fillStyle = bg; q.beginPath(); q.arc(32, 32, 29, 0, 7); q.fill();
  q.strokeStyle = '#fff'; q.lineWidth = 5; q.stroke();
  q.fillStyle = '#fff'; q.font = 'bold 44px "Segoe UI",sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, 32, 35);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  return new T.SpriteMaterial({ map: t, fog: false });
}

export class Villagers {
  constructor(scene, solids, missions) {
    this.missions = missions;
    this.marks = { offer: badge('!', '#c8402a'), finish: badge('?', '#1f9e4a'), meet: badge('?', '#24507d') };
    this.all = Object.entries(VILLAGERS).map(([id, v]) => {
      const body = new Character(v.look), mark = new T.Sprite(this.marks.offer), size = v.small ? .72 : 1;
      body.root.scale.setScalar(size); body.root.position.set(v.x, v.y ?? 0, v.z); body.root.rotation.y = v.turn ?? 0;
      mark.scale.setScalar(1.1 / size); mark.position.y = 4.3; body.root.add(mark);
      scene.add(body.root);
      if (!v.walk) solids.push({ min: new T.Vector3(v.x - .4, 0, v.z - .4), max: new T.Vector3(v.x + .4, 3.2, v.z + .4), camera: false });
      return { id, ...v, body, mark, turn: v.turn ?? 0, facing: v.turn ?? 0, toward: 1 };
    });
    this.byId = Object.fromEntries(this.all.map(v => [v.id, v]));
    // Things to pick up, one set per mission.
    this.things = MISSIONS.filter(m => m.kind === 'collect').map(m => ({ m, list: m.spots.map(([x, z]) => { const g = thing(m.item); g.position.set(x, waterAt(x, z) ?? 0, z); g.visible = false; scene.add(g); return g; }) }));
  }
  where = id => { const p = this.byId[id].body.root.position; return { x: p.x, z: p.z }; };
  nearest(x, z) {
    let best = null;
    for (const v of this.all) { const p = v.body.root.position, d = Math.hypot(p.x - x, p.z - z); if (d < 3.6 && (!best || d < best.d)) best = { v, d }; }
    return best;
  }
  update(dt, x, z, talking, speaking) {
    const now = performance.now();
    for (const v of this.all) {
      const p = v.body.root.position, dx = x - p.x, dz = z - p.z, close = Math.hypot(dx, dz) < 5 || talking === v.id;
      let want = v.turn, pace = 0;
      if (close) want = Math.atan2(dx, dz);
      else if (v.walk) {
        const goal = v.toward > 0 ? v.walk[1] : v.z, step = Math.sign(goal - p.z) * 2.2 * dt;
        if (Math.abs(goal - p.z) < .2) v.toward *= -1; else { p.z += step; pace = 2.6; }
        want = goal > p.z ? 0 : Math.PI;
      }
      v.facing += Math.atan2(Math.sin(want - v.facing), Math.cos(want - v.facing)) * Math.min(1, dt * 6);
      v.body.root.rotation.y = v.facing;
      v.body.animate(pace, true, dt);
      if (speaking && talking === v.id) v.body.gesture(now);
      const m = this.marks[this.missions.mood(v.id)];
      v.mark.visible = !!m;
      if (m) { v.mark.material = m; v.mark.position.y = 4.3 + Math.sin(now / 300) * .12; }
    }
    const active = this.missions.active;
    for (const { m, list } of this.things) list.forEach((g, i) => {
      const on = active?.id === m.id, got = on && active.got.includes(i), lamp = m.item === 'lamp';
      // Lamps that have been lit stay lit.
      const lit = lamp && (got || this.missions.data.done.includes(m.id));
      g.visible = lit || (on && !got);
      if (!g.visible) return;
      if (lamp) { g.userData.flame.visible = lit; g.userData.ring.visible = !lit; } else { g.userData.body.position.y = .25 + Math.sin(now / 350 + i) * .12; g.userData.body.rotation.y = now / 900; }
    });
  }
}

function thing(kind) {
  const g = new T.Group(), p = new T.Group();
  if (kind === 'marble') p.add(solidBall(.34, 0x2f6fe0, 0, .4, 0));
  if (kind === 'rice') { for (let i = 0; i < 7; i++) { const b = box(p, Math.sin(i) * .16, .65, Math.cos(i * 2) * .16, .14, 1.3, .14, i % 2 ? 0xe5c34f : 0xd1a83a); b.rotation.z = (i - 3) * .09; } box(p, 0, .6, 0, .62, .18, .5, 0x8d5a3b); }
  if (kind === 'flower') { cyl(p, 0, .4, 0, .05, .8, 0x3c9a45); for (let i = 0; i < 5; i++) { const a = i * 1.257; p.add(solidBall(.17, 0xfffdf6, Math.cos(a) * .2, .85, Math.sin(a) * .2)); } p.add(solidBall(.13, 0xf7c92b, 0, .9, 0)); }
  if (kind === 'coconut') { const c = solidBall(.5, 0x7fa63a, 0, .15, 0); c.scale.y = 1.15; p.add(c); cyl(p, 0, .75, 0, .12, .2, 0x8a6530); }
  if (kind === 'shell') { for (let i = 0; i < 5; i++) { const b = box(p, (i - 2) * .16, .42 - Math.abs(i - 2) * .06, 0, .15, .62 - Math.abs(i - 2) * .1, .2, i % 2 ? 0xffd9c9 : 0xfffaf0); b.rotation.z = (2 - i) * .22; } cyl(p, 0, .1, 0, .14, .16, 0xe8a58a); }
  if (kind === 'lamp') { cyl(p, 0, .1, 0, .45, .2, 0xe0a526); cyl(p, 0, 1, 0, .09, 1.7, 0xe0a526); cyl(p, 0, 1.85, 0, .18, .18, 0xe0a526, .42); }
  const body = bake(p), ring = new T.Mesh(new T.RingGeometry(.75, 1, 28), new T.MeshBasicMaterial({ color: 0xffc93c, transparent: true, opacity: .75, side: T.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .16;
  g.add(body, ring); Object.assign(g.userData, { body, ring });
  if (kind === 'lamp') {
    const flame = new T.Group(), hot = new T.MeshBasicMaterial({ color: 0xffb52e, fog: false });
    for (let i = 0; i < 4; i++) { const f = new T.Mesh(new T.ConeGeometry(.08, .32, 6), hot); f.position.set(Math.cos(i * 1.57) * .28, 2.1, Math.sin(i * 1.57) * .28); flame.add(f); }
    g.add(flame); g.userData.flame = flame;
  }
  return g;
}
function solidBall(r, color, x, y, z) {
  const m = new T.Mesh(new T.IcosahedronGeometry(r, 1)); m.userData.color = color; m.position.set(x, y, z); return m;
}
