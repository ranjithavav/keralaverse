import * as T from 'three';

// A full day takes about ten minutes. Nights pass faster than days.
const DAY = 14.5 / 420, NIGHT = 9.5 / 150;
const SKY = [[0, 0x1b2748], [5, 0x1b2748], [6.3, 0xf0b48c], [7.8, 0x9bd8ee], [16.6, 0x9bd8ee], [18.4, 0xee9d68], [19.6, 0x1b2748], [24, 0x1b2748]].map(([h, c]) => [h, new T.Color(c)]);
const mix = (a, b, t) => a + (b - a) * t, ramp = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));

export class Sky {
  // glow: material of windows and street lamps. pools: light under the lamps.
  constructor(scene, glow, pools, phone, hour = 9) {
    Object.assign(this, { scene, glow, pools, hour, wet: 0, raining: false, left: 100, fall: 0, color: new T.Color(), tmp: new T.Color() });
    scene.background = this.color; scene.fog = new T.Fog(0, 55, 175); scene.fog.color = this.color;
    this.hemi = new T.HemisphereLight(0xffffff, 0x7d8f6a, 2.4);
    this.sun = new T.DirectionalLight(0xffedc9, 2.5);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.setScalar(phone ? 1024 : 2048);
    Object.assign(this.sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 130 });
    this.sun.shadow.normalBias = .08;
    scene.add(this.hemi, this.sun, this.sun.target);
    // The drops repeat every 20 metres, so moving the whole block looks endless.
    const v = [], n = phone ? 260 : 600;
    for (let i = 0; i < n; i++) { const x = (Math.random() - .5) * 46, y = Math.random() * 20, z = (Math.random() - .5) * 46; for (const up of [0, 20]) v.push(x, y + up, z, x + .07, y + up + .9, z); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    this.rain = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xe4f0f7, transparent: true, opacity: 0, fog: false }));
    this.rain.frustumCulled = false; scene.add(this.rain);
  }
  get night() { return 1 - ramp(this.hour, 5, 6.8) * (1 - ramp(this.hour, 18, 19.4)); }
  get label() {
    const h = Math.floor(this.hour), m = Math.floor((this.hour % 1) * 6) * 10;
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}, ${this.wet > .4 ? 'rain' : this.night > .6 ? 'night' : 'clear'}`;
  }
  update(dt, x, z) {
    this.hour = (this.hour + dt * (this.hour > 5 && this.hour < 19.5 ? DAY : NIGHT)) % 24;
    if ((this.left -= dt) <= 0) { this.raining = !this.raining; this.left = this.raining ? 45 + Math.random() * 30 : 110 + Math.random() * 90; }
    this.wet += Math.sign(+this.raining - this.wet) * Math.min(Math.abs(+this.raining - this.wet), dt / 6);

    const i = SKY.findIndex(([h]) => h > this.hour), [h0, c0] = SKY[i - 1], [h1, c1] = SKY[i], night = this.night;
    this.color.lerpColors(c0, c1, (this.hour - h0) / (h1 - h0));
    const grey = mix(.5, .025, night);
    this.tmp.setRGB(grey * .82, grey * .95, grey); this.color.lerp(this.tmp, this.wet * .8);
    this.scene.fog.near = mix(55, 22, this.wet); this.scene.fog.far = mix(175, 120, this.wet);

    this.hemi.intensity = mix(2.4, 1.25, night) * mix(1, .85, this.wet);
    this.hemi.color.setRGB(mix(1, .5, night), mix(1, .62, night), 1);
    // The sun crosses the sky by day. At night a still, blue moon takes over.
    const day = this.hour > 5.9 && this.hour < 18.7, a = (this.hour - 6) / 12.6 * Math.PI;
    if (day) { this.sun.position.set(x + Math.cos(a) * 34, 12 + Math.sin(a) * 32, z + 20); this.sun.color.set(0xffedc9); } else { this.sun.position.set(x - 20, 38, z + 16); this.sun.color.set(0x9db8ff); }
    const bright = day ? 2.5 * Math.min(ramp(this.hour, 5.9, 7.4), 1 - ramp(this.hour, 17.2, 18.7)) : .7 * (this.hour < 12 ? 1 - ramp(this.hour, 5, 5.9) : ramp(this.hour, 18.7, 19.8));
    this.sun.intensity = bright * mix(1, .3, this.wet);
    this.sun.target.position.set(x, 0, z);

    this.glow.color.setRGB(mix(.02, 1, night), mix(.07, .62, night), mix(.09, .2, night));
    this.pools.opacity = night * .4;
    this.rain.visible = this.wet > .05; this.rain.material.opacity = this.wet * .5;
    this.fall = (this.fall + dt * 26) % 20; this.rain.position.set(x, -this.fall, z);
  }
}
