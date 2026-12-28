// The living elephants of Anakotta: carrying palm leaves, feeding and bathing.
import * as T from 'three';
import { Elephant } from '../world/elephant.js';
import { ELEPHANTS, LEAVES } from '../world/anakotta.js';

export const LOAD = 5, FEED = 3, WASH = 5; // Leaves in one armful, coins for feeding, coins for a bath.
const HUNGRY = 45, DIRTY = 40; // Seconds until an elephant wants more.

export class Elephants {
  // host: { sound, toast(key, vars), earn(coins), count(event) }
  constructor(scene, host) {
    this.host = host; this.leaves = 0; this.all = ELEPHANTS.map(([x, z, turn, y]) => new Elephant(scene, x, z, turn, y)); this.bather = this.all.at(-1);
    for (const e of this.all) e.full = 0;
    const v = new Float32Array(40 * 3); this.drops = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(v, 3)), new T.PointsMaterial({ color: 0xe4f6fb, size: .28 }));
    this.drops.frustumCulled = false; this.drops.visible = false; scene.add(this.drops);
  }
  feeders() { return this.all.slice(0, -1); }
  // What the player can do here.
  near(x, z, swimming) {
    const gap = p => Math.hypot(p.x - x, p.z - z), out = [];
    if (!swimming) {
      if (this.leaves < LOAD && gap(LEAVES) < 3.4) out.push({ id: 'leaves', d: gap(LEAVES), label: 'ana.take' });
      if (this.leaves) for (const e of this.feeders()) if (!e.full && gap(e.head) < 3) out.push({ id: 'feed', d: gap(e.head), e, label: 'ana.feed' });
    }
    if (!this.bather.full && gap(this.bather) < 11.5) out.push({ id: 'wash', d: gap(this.bather), label: 'ana.wash' });
    return out.sort((a, b) => a.d - b.d)[0] ?? null;
  }
  // Where the feeding mission leads.
  goal(x, z) {
    if (!this.leaves) return LEAVES;
    return this.feeders().filter(e => !e.full).map(e => e.head).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0] ?? null;
  }
  use(n) {
    const { sound, toast, earn, count } = this.host;
    if (n.id === 'leaves') { this.leaves = LOAD; sound.pick(); toast('ana.taken', { n: LOAD }); }
    if (n.id === 'feed') { this.leaves--; n.e.full = HUNGRY; n.e.eat = 3; sound.munch(); earn(FEED); count('feed'); toast('ana.fed', { n: FEED, left: this.leaves }); }
    if (n.id === 'wash') { const e = this.bather; e.full = DIRTY; e.wash = 4; sound.splash(); setTimeout(() => sound.trumpet(), 900); earn(WASH); count('wash'); toast('ana.washed', { n: WASH }); }
  }
  update(dt, x, z) {
    for (const e of this.all) { e.full = Math.max(0, e.full - dt); e.root.visible = Math.hypot(e.x - x, e.z - z) < 110; if (e.root.visible) e.update(dt); }
    const b = this.bather; this.drops.visible = b.wash > 0 && b.root.visible; if (!this.drops.visible) return;
    // Water from the lifted trunk falls over its back.
    const a = this.drops.geometry.attributes.position, fx = Math.sin(b.turn), fz = Math.cos(b.turn);
    for (let i = 0; i < a.count; i++) { const k = (b.at * .9 + i / a.count) % 1, along = 3 - k * (4 + i % 3), side = Math.sin(i * 7) * 1.6 * k; a.setXYZ(i, b.x + fx * along + fz * side, 4.6 + 7 * k - 9.5 * k * k, b.z + fz * along - fx * side); }
    a.needsUpdate = true;
  }
}
