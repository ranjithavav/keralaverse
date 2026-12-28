import * as T from 'three';
import { bake, box, cyl } from '../engine/shapes.js';
import { getLang, t } from '../lang/index.js';
import { Character } from '../player/character.js';
import { POT, SWEET, TRAY } from './teashop.js';

const FRONT = -8, SPOTS = [-6.6, -4.6, -2.45], AWAY = -3.4, $ = id => document.getElementById(id);
const ICONS = {
  chaya: '<path d="M7 5h18l-3 23H10z" fill="#fff" fill-opacity=".9"/><path d="M8.3 11h15.4l-2.1 15.5H10.4z" fill="#c68a52"/><path d="M8 9h16v3H8z" fill="#f0dcc0"/>',
  black: '<path d="M7 5h18l-3 23H10z" fill="#fff" fill-opacity=".9"/><path d="M8 9h16l-2.4 17.5H10.4z" fill="#7d2f12"/>',
  snack: '<path d="M4 20C5 9 16 3 28 7c1 9-7 19-19 18-3 0-5-2-5-5z" fill="#e39a2b"/><path d="M9 19c2-6 8-9 14-8" fill="none" stroke="#a9630f" stroke-width="2.5" stroke-linecap="round"/>',
  pot: '<path d="M7 13h17v11a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4z" fill="#d99a2b"/><path d="M24 16h4v7h-4M10 13V9h11v4" fill="none" stroke="#d99a2b" stroke-width="2.5"/>'
};
const icon = k => `<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">${ICONS[k]}</svg>`;
const say = order => [...new Set(order)].map(k => `${order.filter(x => x === k).length} ${t(`menu.${k}`)}`).join(', ');

export class TeaShopView {
  constructor(scene, shop, people, sounds) {
    Object.assign(this, { scene, shop, sounds, cast: new Map(), people: new Map(people), learn: false });
    const cups = new T.Group();
    this.low = this.cup(); this.high = this.cup(); this.high.rotation.x = 1.9;
    this.stream = new T.Mesh(new T.CylinderGeometry(.045, .03, 1, 8), new T.MeshLambertMaterial({ color: 0xc68a52 }));
    cups.add(this.low, this.high, this.stream);
    this.cups = cups; cups.visible = false; cups.position.set(-9.3, 1.85, -3.6);
    // Your own worktop. It fills the bottom of tall screens.
    const top = new T.Group();
    box(top, 0, -10.1, 0, 40, 20, .02, 0x5b3420); box(top, 0, -.05, 0, 40, .1, .03, 0xb57b46);
    this.worktop = bake(top); this.worktop.visible = false;
    scene.add(cups, this.worktop);

    this.bubbles = SPOTS.map((_, i) => {
      const b = document.createElement('button');
      b.className = 'order'; b.hidden = true;
      b.addEventListener('pointerdown', e => { e.preventDefault(); this.give(i); });
      b.addEventListener('click', e => { if (e.detail === 0) this.give(i); }); // Enter or Space on a focused bubble.
      $('orders').append(b);
      return b;
    });
    this.tray = Array.from({ length: TRAY }, (_, i) => {
      const b = document.createElement('button');
      b.addEventListener('click', () => { shop.discard(i); });
      $('tray').append(b);
      return b;
    });
    for (const [id, art] of [['boil', 'pot'], ['chaya', 'chaya'], ['black', 'black'], ['snack', 'snack']]) $(id).insertAdjacentHTML('afterbegin', icon(art));
    $('boil').addEventListener('click', () => this.boil());
    $('snack').addEventListener('click', () => this.snack());
    for (const kind of ['chaya', 'black']) {
      const b = $(kind);
      b.insertAdjacentHTML('beforeend', `<span class="fill"><i></i><em style="bottom:${SWEET[0] * 95}%;height:${(SWEET[1] - SWEET[0]) * 95}%"></em></span>`);
      b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* already ended */ } this.pour(kind); });
      for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => this.release(kind));
    }
    addEventListener('keydown', e => {
      if (!shop.open || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const act = { Digit1: () => this.boil(), Digit2: () => this.pour('chaya'), Digit3: () => this.pour('black'), Digit4: () => this.snack(), KeyA: () => this.give(0), KeyS: () => this.give(1), KeyD: () => this.give(2) }[e.code];
      if (act) { e.preventDefault(); act(); }
    });
    addEventListener('keyup', e => { if (e.code === 'Digit2') this.release('chaya'); if (e.code === 'Digit3') this.release('black'); });
    for (const t of ['blur', 'pagehide']) addEventListener(t, () => shop.open && shop.release());
  }
  cup() {
    const g = new T.Group();
    cyl(g, 0, .2, 0, .17, .4, 0xd9dde0, .22, 12); cyl(g, 0, .39, 0, .19, .03, 0xc68a52, .19, 12);
    return bake(g);
  }

  boil() { if (this.shop.boil()) this.sounds.tap(); else if (this.shop.pot) this.hint(t('tea.still')); }
  snack() {
    const s = this.shop;
    if (s.snack()) this.sounds.tap();
    else if (!s.frying && s.tray.length >= TRAY) this.hint(t('tea.full'));
  }
  pour(kind) {
    const s = this.shop;
    if (s.pour(kind)) return;
    if (!s.pot) this.hint(t(s.boiling ? 'tea.wait' : 'tea.first'));
    else if (s.tray.length >= TRAY) this.hint(t('tea.full'));
  }
  release(kind) { if (this.shop.pouring?.kind === kind) this.shop.release(); }
  give(i) {
    const c = this.shop.slots[i];
    if (c?.state === 'wait' && !this.shop.serve(i)) { this.hint(t('tea.wants', { name: t(`names.${c.name}`), list: say(c.need) })); this.bubbles[i].classList.remove('no'); void this.bubbles[i].offsetWidth; this.bubbles[i].classList.add('no'); }
  }
  hint(text) { this.message = text; this.until = performance.now() + 2200; }
  // On a first shift, always say what to do next.
  advice() {
    const s = this.shop;
    if (performance.now() < this.until) return this.message;
    if (!this.learn || s.served >= 2) return '';
    if (s.boiling) return t('tea.tipBoiling');
    if (s.pouring) return t('tea.tipGreen');
    const waiting = s.slots.find(c => c?.state === 'wait');
    if (waiting && waiting.need.some(k => s.tray.some(x => x.kind === k))) return t('tea.tipServe', { name: t(`names.${waiting.name}`) });
    if (!s.pot) return t('tea.tipBoil');
    if (waiting && waiting.need[0] === 'snack') return t(s.plate ? 'tea.tipTake' : 'tea.tipFry');
    return t(!waiting ? 'tea.tipComing' : waiting.need[0] === 'black' ? 'tea.tipBlack' : 'tea.tipChaya');
  }

  start(learn) { this.worktop.visible = true; this.learn = learn; this.until = 0; $('kada').hidden = false; $('orders').hidden = false; document.body.classList.add('working'); }
  stop() {
    $('kada').hidden = true; $('orders').hidden = true;
    this.cups.visible = this.worktop.visible = false;
    for (const c of this.cast.values()) c.root.visible = false;
    for (const b of this.bubbles) b.hidden = true;
  }
  person(name) {
    if (!this.cast.has(name)) { const c = new Character(this.people.get(name)); this.scene.add(c.root); this.cast.set(name, c); }
    return this.cast.get(name);
  }

  // Behind the counter, far enough back to fit all three customers. The near
  // edge of the view cuts away the back wall when a tall screen needs distance.
  aim(camera) {
    const half = Math.tan(camera.fov * Math.PI / 360), away = Math.max(5, 3.3 / (half * camera.aspect)), tall = camera.aspect < 1;
    camera.position.set(FRONT - away, 3.5, -4.5);
    camera.lookAt(FRONT, tall ? 1.6 : 3.2, -4.5);
    const near = Math.max(.2, away - 3.5);
    if (Math.abs(camera.near - near) > .01) { camera.near = near; camera.updateProjectionMatrix(); }
    // Hold the worktop just past that edge, covering everything below the counter.
    camera.updateMatrixWorld();
    const p = new T.Vector3(-9.8, .75, -4.5).applyMatrix4(camera.matrixWorldInverse), z = near + .03;
    this.worktop.position.set(0, p.y / -p.z * z, -z).applyMatrix4(camera.matrixWorld);
    this.worktop.quaternion.copy(camera.quaternion);
  }

  draw(dt, camera) {
    const s = this.shop, seen = new Set(), v = new T.Vector3();
    s.slots.forEach((c, i) => {
      const b = this.bubbles[i];
      b.hidden = !c || c.state === 'in';
      if (!c) return;
      const p = this.person(c.name), r = p.root, move = c.state === 'in' ? 1 - c.t / 1.3 : c.state === 'wait' ? 1 : Math.min(1, c.t / 1.3);
      seen.add(p); r.visible = true;
      const x = AWAY + (FRONT - AWAY) * move;
      r.position.set(x, x < -6.7 ? .3 : 0, SPOTS[i]);
      r.rotation.y = c.state === 'in' || c.state === 'wait' || move === 1 ? -Math.PI / 2 : Math.PI / 2;
      const worried = c.state === 'wait' && c.patience / c.max < .3;
      if (worried) r.position.y += Math.abs(Math.sin(performance.now() / 110)) * .08;
      p.animate(move > 0 && move < 1 ? 5 : 0, true, dt);
      if (b.hidden) return;
      v.set(x, 3.75, SPOTS[i]).project(camera);
      b.style.transform = `translate(${(v.x + 1) / 2 * innerWidth}px, ${Math.max(140, (1 - v.y) / 2 * innerHeight)}px) translate(-50%, -100%)`;
      const look = getLang() + (c.state === 'wait' ? c.need.join() : c.state), name = t(`names.${c.name}`);
      if (b.dataset.look !== c.name + look) {
        b.dataset.look = c.name + look;
        b.classList.toggle('end', c.state !== 'wait');
        b.innerHTML = c.state === 'wait' ? `<span>${name}</span><div>${c.need.map(icon).join('')}</div><i><u></u></i>` : `<span>${t(c.state === 'happy' ? 'tea.thanks' : 'tea.slow')}</span>`;
        b.setAttribute('aria-label', c.state === 'wait' ? t('tea.serve', { name, list: say(c.need) }) : b.textContent);
      }
      if (c.state === 'wait') {
        const left = c.patience / c.max, bar = b.querySelector('u');
        bar.style.width = `${left * 100}%`; bar.style.background = left < .3 ? '#c8402a' : left < .6 ? '#e0a526' : '#3c9a45';
      }
    });
    for (const p of this.cast.values()) if (!seen.has(p)) p.root.visible = false;

    // Pulling the tea: the upper glass rises as the lower one fills.
    this.cups.visible = !!s.pouring;
    if (s.pouring) {
      const h = .5 + Math.min(1, s.pouring.level) * 1.1;
      this.high.position.set(0, h + .5, -.32);
      this.stream.position.set(0, (h + .55) / 2, 0); this.stream.scale.y = h + .3;
      this.stream.material.color.set(s.pouring.kind === 'black' ? 0x7d2f12 : 0xc68a52);
    }

    const left = Math.max(0, Math.ceil(s.time));
    $('clock').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    $('served').textContent = t('tea.served', { n: s.served });
    $('earned').textContent = t('ui.nCoins', { n: s.earned });
    const text = (id, words) => { const e = $(id).querySelector('b'); if (e.textContent !== words) e.textContent = words; };
    text('boil', s.boiling ? t('tea.boiling') : s.pot ? t('tea.left', { n: s.pot, all: POT }) : t('tea.boil'));
    text('snack', s.frying ? t('tea.frying') : s.plate ? t('tea.plate', { n: s.plate }) : t('tea.fry'));
    $('boil').style.setProperty('--done', s.boiling ? s.boilDone : 0); $('snack').style.setProperty('--done', s.frying ? s.fryDone : 0);
    $('boil').classList.toggle('call', !s.pot && !s.boiling);
    for (const kind of ['chaya', 'black']) {
      const on = s.pouring?.kind === kind, b = $(kind);
      b.classList.toggle('pouring', on); b.classList.toggle('off', !s.pot);
      if (on) b.querySelector('i').style.height = `${Math.min(1, s.pouring.level) * 95}%`;
    }
    this.tray.forEach((b, i) => {
      const item = s.tray[i], look = getLang() + (item ? item.kind + item.good : '');
      if (b.dataset.look === look) return;
      b.dataset.look = look; b.disabled = !item;
      b.innerHTML = item ? icon(item.kind) : ''; b.classList.toggle('good', !!item?.good);
      b.setAttribute('aria-label', item ? t('tea.bin', { item: t(`menu.${item.kind}`) }) : t('tea.empty'));
    });
    const tip = this.advice();
    $('advice').hidden = !tip; if (tip && $('advice').textContent !== tip) $('advice').textContent = tip;
  }
}
