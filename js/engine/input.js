// Touch: arrow buttons on the left, the rest of the screen turns the camera, two fingers there zoom.
// Computer: WASD or arrows, Shift, Space, drag to look, wheel to zoom.
const HOLD = 700, ARROWS = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] }, KEYS = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };

export class Input {
  constructor(canvas, pad, jumpButton) {
    this.pad = pad; this.pads = new Map(); this.heldAt = 0; this.jumpButton = jumpButton;
    this.keys = new Set(); this.looks = new Map();
    this.sx = 0; this.sy = 0; this.dx = 0; this.dy = 0; this.zoom = 1; this.jumpAt = -1e9; this.actions = new Set();
    this.enabled = false;
    this.setTouch(matchMedia('(pointer: coarse)').matches);

    canvas.addEventListener('pointerdown', e => this.down(e, canvas));
    canvas.addEventListener('pointermove', e => this.moved(e));
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(t, e => this.up(e));
    canvas.addEventListener('wheel', e => { e.preventDefault(); this.zoom *= Math.exp(e.deltaY * .001); }, { passive: false });
    jumpButton.addEventListener('pointerdown', e => { e.preventDefault(); this.pressJump(); jumpButton.classList.add('down'); });
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) jumpButton.addEventListener(t, () => jumpButton.classList.remove('down'));
    for (const t of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(t, e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
    document.addEventListener('touchmove', e => { if (!e.target.closest?.('.scroll')) e.preventDefault(); }, { passive: false });

    addEventListener('keydown', e => {
      if (!this.enabled || e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (KEYS[e.code] || e.code === 'Space') { e.preventDefault(); this.setTouch(false); }
      if (e.code === 'Space' && !e.repeat) this.pressJump();
      if (e.code === 'KeyE' && !e.repeat) this.actions.add('use');
      if (e.code === 'KeyH' && !e.repeat) this.actions.add('horn');
      this.keys.add(e.code);
    });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => this.reset());
    document.addEventListener('visibilitychange', () => this.reset());
    // Turning the phone moves everything, so let go. A hiding address bar only changes the height.
    let width = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; this.release(); } });
  }
  setTouch(on) { document.body.classList.toggle('touch', on); }
  pressJump() { this.jumpAt = performance.now(); }
  // A press just before landing still counts.
  wantsJump() { return performance.now() - this.jumpAt < 130; }
  usedJump() { this.jumpAt = -1e9; }

  down(e, canvas) {
    if (!this.enabled) return;
    e.preventDefault();
    const touch = e.pointerType !== 'mouse';
    this.setTouch(touch);
    try { canvas.setPointerCapture(e.pointerId); } catch { /* the pointer already ended */ }
    if (touch && this.press(e)) {
      if (this.pads.size === 1) this.heldAt = performance.now();
    } else this.looks.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }
  moved(e) {
    if (this.pads.has(e.pointerId)) { this.press(e, true); return; }
    const p = this.looks.get(e.pointerId);
    if (!p) return;
    const before = this.spread();
    if (this.looks.size === 1) {
      const speed = e.pointerType === 'mouse' ? .0045 : .0065;
      this.dx += (e.clientX - p.x) * speed; this.dy += (e.clientY - p.y) * speed;
    }
    p.x = e.clientX; p.y = e.clientY;
    if (before && this.spread()) this.zoom *= before / this.spread();
  }
  spread() {
    if (this.looks.size !== 2) return 0;
    const [a, b] = [...this.looks.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  // Which arrow a finger is on. Between two arrows means both. A finger that slides off keeps its direction.
  press(e, sliding = false) {
    const r = this.pad.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = r.top + r.height / 2 - e.clientY, reach = r.width / 2 + 18;
    if (!r.width || !sliding && (Math.abs(x) > reach || Math.abs(y) > reach)) return false;
    if (Math.hypot(x, y) > 12) { const a = Math.round(Math.atan2(y, x) / (Math.PI / 4)) * Math.PI / 4; this.pads.set(e.pointerId, [Math.round(Math.cos(a)), Math.round(Math.sin(a))]); }
    else if (!sliding) this.pads.set(e.pointerId, [0, 0]);
    this.sum(); return true;
  }
  sum() {
    let x = 0, y = 0; for (const [a, b] of this.pads.values()) { x += a; y += b; }
    this.sx = Math.sign(x); this.sy = Math.sign(y);
    for (const b of this.pad.children) { const [i, j] = ARROWS[b.dataset.arrow]; b.classList.toggle('down', !!i && i === this.sx || !!j && j === this.sy); }
  }
  up(e) { if (this.pads.delete(e.pointerId)) this.sum(); this.looks.delete(e.pointerId); }
  release() { this.pads.clear(); this.sum(); }
  reset() { this.release(); this.keys.clear(); this.looks.clear(); this.jumpButton.classList.remove('down'); }

  take(name) { return this.actions.delete(name); }
  // Pedals and steering, each -1 to 1. On touch the up and side arrows drive; the down arrow brakes, then reverses.
  drive() {
    if (this.pads.size) {
      return { pedal: this.sy || (this.sx ? .6 : 0), steer: this.sx, brake: false };
    }
    const on = (...k) => k.some(c => this.keys.has(c)) ? 1 : 0;
    return { pedal: on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown'), steer: on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft'), brake: !!on('Space') };
  }

  // Direction (x right, y forward) with length 0 to 1, and whether to run.
  direction() {
    let x = this.sx, y = this.sy, run = performance.now() - this.heldAt > HOLD; // Holding an arrow starts a run.
    if (x || y) { const d = Math.hypot(x, y); x /= d; y /= d; } else {
      for (const k of this.keys) if (KEYS[k]) { x += KEYS[k][0]; y += KEYS[k][1]; }
      x = Math.sign(x); y = Math.sign(y);
      const d = Math.hypot(x, y) || 1; x /= d; y /= d;
      run = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    }
    return { x, y, run };
  }
  look() { const r = { x: this.dx, y: this.dy, zoom: this.zoom, active: this.looks.size > 0 }; this.dx = this.dy = 0; this.zoom = 1; return r; }
}
