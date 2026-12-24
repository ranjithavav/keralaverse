// Touch: left side is a joystick, the rest of the screen turns the camera, two fingers there zoom.
// Computer: WASD or arrows, Shift, Space, drag to look, wheel to zoom.
const RADIUS = 50, KEYS = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };

export class Input {
  constructor(canvas, stick, jumpButton) {
    this.stick = stick; this.knob = stick.firstElementChild; this.jumpButton = jumpButton;
    this.keys = new Set(); this.looks = new Map(); this.stickId = null;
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
      if (!this.enabled || e.ctrlKey || e.metaKey || e.altKey) return;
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
    if (touch && this.stickId === null && e.clientX < innerWidth * .45) {
      this.stickId = e.pointerId; this.ox = e.clientX; this.oy = e.clientY;
      Object.assign(this.stick.style, { left: `${this.ox - 62}px`, top: `${this.oy - 62}px`, bottom: 'auto' });
    } else this.looks.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }
  moved(e) {
    if (e.pointerId === this.stickId) {
      let x = e.clientX - this.ox, y = e.clientY - this.oy;
      const d = Math.hypot(x, y), k = d > RADIUS ? RADIUS / d : 1;
      x *= k; y *= k;
      this.knob.style.transform = `translate(${x}px, ${y}px)`;
      const live = d > 7;
      this.sx = live ? x / RADIUS : 0; this.sy = live ? -y / RADIUS : 0;
      return;
    }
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
  up(e) { if (e.pointerId === this.stickId) this.release(); this.looks.delete(e.pointerId); }
  release() {
    this.stickId = null; this.sx = this.sy = 0;
    this.knob.style.transform = '';
    Object.assign(this.stick.style, { left: '', top: '', bottom: '' });
  }
  reset() { this.release(); this.keys.clear(); this.looks.clear(); this.jumpButton.classList.remove('down'); }

  take(name) { return this.actions.delete(name); }
  // Pedals and steering, each -1 to 1. On touch any push drives; pulling down brakes, then reverses.
  drive() {
    if (this.stickId !== null) {
      const d = Math.min(1, Math.hypot(this.sx, this.sy));
      return { pedal: d < .15 ? 0 : this.sy < -.4 ? this.sy : d, steer: Math.sign(this.sx) * Math.abs(this.sx) ** 1.4, brake: false };
    }
    const on = (...k) => k.some(c => this.keys.has(c)) ? 1 : 0;
    return { pedal: on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown'), steer: on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft'), brake: !!on('Space') };
  }

  // Direction (x right, y forward) with length 0 to 1, and whether to run.
  direction() {
    let x = this.sx, y = this.sy, run = Math.hypot(x, y) > .92;
    if (!x && !y) {
      for (const k of this.keys) if (KEYS[k]) { x += KEYS[k][0]; y += KEYS[k][1]; }
      x = Math.sign(x); y = Math.sign(y);
      const d = Math.hypot(x, y) || 1; x /= d; y /= d;
      run = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    }
    return { x, y, run };
  }
  look() { const r = { x: this.dx, y: this.dy, zoom: this.zoom, active: this.looks.size > 0 }; this.dx = this.dy = 0; this.zoom = 1; return r; }
}
