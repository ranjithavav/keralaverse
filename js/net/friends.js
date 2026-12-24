// Shows friends in the village, and runs the Friends screen and the ready-made messages.
import * as T from 'three';
import { t } from '../lang/index.js';
import { autoModel } from '../player/auto.js';
import { Character } from '../player/character.js';
import { wear } from '../player/look.js';
import { CODE, MODES, MOST, PHRASES, Room, cleanCode, randomName, typedName } from './room.js';

const $ = id => document.getElementById(id), HOLD = 5;
export const nameOf = p => (typeof p.name === 'string' ? p.name : t('friend.name', { colour: t(`friend.colours.${p.name[0]}`), animal: t(`friend.animals.${p.name[1]}`) })) + (p.no > 1 ? ` ${p.no}` : '');

// Words on a rounded card that always faces the camera.
function card(text, bg, fg, height) {
  const c = document.createElement('canvas'), q = c.getContext('2d'), font = '600 40px "Manjari","Segoe UI","Nirmala UI","Noto Sans Malayalam",sans-serif';
  q.font = font; c.width = Math.ceil(q.measureText(text).width) + 48; c.height = 72;
  q.font = font; q.fillStyle = bg; q.beginPath(); q.roundRect(0, 0, c.width, c.height, 18); q.fill();
  q.fillStyle = fg; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, c.width / 2, 39);
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace;
  const s = new T.Sprite(new T.SpriteMaterial({ map, fog: false }));
  s.scale.set(height * c.width / c.height, height, 1);
  return s;
}
const scrap = s => { if (s) { s.removeFromParent(); s.material.map.dispose(); s.material.dispose(); } };

export class Friends {
  // host: { scene, data, keep(), toast(text), state(), world(), setWorld(w), contest(all), onam(), sound, say(text, who, line) }
  constructor(host) {
    this.host = host; this.shown = new Map(); this.mine = null;
    this.room = new Room({ me: () => ({ name: host.data.friend, look: host.data.look }), state: host.state, world: host.world, contest: host.contest }, (type, d) => this.event(type, d));
    const room = this.room;
    $('f-name-new').addEventListener('click', () => { const old = String(host.data.friend); do host.data.friend = randomName(); while (String(host.data.friend) === old); $('f-own').value = ''; this.note = ''; host.keep(); this.paint(); });
    // A typed name also counts if the player goes straight on without pressing Save.
    const own = () => { const v = $('f-own').value.trim(), name = typedName(v); if (!v) return true; if (!name) { this.note = 'badName'; this.paint(); return false; } host.data.friend = $('f-own').value = name; host.keep(); return true; };
    if (typeof host.data.friend === 'string') $('f-own').value = host.data.friend;
    $('f-name-form').addEventListener('submit', e => { e.preventDefault(); if ($('f-own').value.trim() ? !own() : ($('f-own').focus(), true)) return; $('f-own').blur(); this.note = 'named'; this.paint(); });
    $('f-make').addEventListener('click', () => { if (!own()) return; this.note = 'making'; room.host(); this.paint(); });
    $('f-join').addEventListener('submit', e => { e.preventDefault(); const code = $('f-code').value = cleanCode($('f-code').value); if (code.length < CODE) { this.note = 'short'; return this.paint(); } if (!own()) return; $('f-code').blur(); this.note = 'joining'; room.join(code); this.paint(); });
    $('f-code').addEventListener('input', () => { $('f-code').value = cleanCode($('f-code').value); });
    $('f-share').addEventListener('click', () => this.share());
    $('f-lock').addEventListener('click', () => { room.open = !room.open; this.paint(); });
    $('f-mute').addEventListener('click', () => { room.muted = !room.muted; this.paint(); });
    $('f-leave').addEventListener('click', () => { room.leave(); this.clear(); this.note = 'left'; this.paint(); });
    $('f-list').addEventListener('click', e => { const id = e.target.dataset.id; if (id) room.remove(Number(id)); });
    $('say').addEventListener('click', () => { $('say').blur(); this.menu($('phrases').hidden); });
    $('phrases').addEventListener('click', e => { if (e.target.dataset.say) this.say(e.target.dataset.say); });
    addEventListener('pointerdown', e => { if (!e.target.closest('#phrases, #say')) this.menu(false); });
    addEventListener('keydown', e => { if (e.code === 'KeyT' && !e.repeat && !$('say').hidden && !$('hud').hidden && !e.ctrlKey && !e.metaKey) this.menu($('phrases').hidden); if (e.code === 'Escape') this.menu(false); });
    addEventListener('pagehide', () => { if (room.status !== 'off') { room.leave(); this.clear(); this.note = 'gone'; this.paint(); } });
    this.paint();
  }
  menu(on) {
    if (on) $('phrases').replaceChildren(...PHRASES.map(id => { const b = document.createElement('button'); b.dataset.say = id; b.textContent = t(`friend.phrases.${id}`); return b; }));
    $('phrases').hidden = !on;
  }
  say(id) {
    this.menu(false);
    if (!this.room.say(id)) return this.host.toast(t('friend.wait'));
    this.host.say(t(`friend.phrases.${id}`), `friend ${nameOf({ name: this.host.data.friend, no: this.room.no ?? 1 })}`, `say-${id}`);
    scrap(this.mine?.card); this.mine = { id, t: HOLD, card: card(t(`friend.phrases.${id}`), '#fffdf6', '#1d2b24', .55) }; this.host.scene.add(this.mine.card);
  }
  async share() {
    const url = new URL(location.pathname, location.origin); url.searchParams.set('room', this.room.code);
    try {
      if (navigator.share) await navigator.share({ title: 'KeralaVerse', text: t('friend.invite', { code: this.room.code }), url: url.href });
      else { await navigator.clipboard.writeText(url.href); this.note = 'copied'; this.paint(); }
    } catch (e) { if (e.name !== 'AbortError') { this.note = 'noCopy'; this.paint(); } }
  }

  event(type, d) {
    const { host } = this;
    if (type === 'open') { host.onam().roomChanged(); this.note = this.room.hosting ? 'ready' : 'joined'; $('say').hidden = false; }
    if (type === 'failed' || type === 'closed') { this.clear(); this.note = d; if (type === 'closed') host.toast(t(`friend.notes.${d}`)); }
    if (type === 'joined') { host.toast(t('friend.came', { name: nameOf(d) })); host.sound.board(); }
    if (type === 'left') { if (this.room.hosting) host.onam().hear(d.id, 'leave'); this.take(d.id); host.toast(t('friend.went', { name: nameOf(d) })); }
    if (type === 'look') this.take(d.id); // Drawn again with the new look on the next frame.
    if (type === 'contest') { host.onam().follow(d); return; }
    if (type === 'act') { host.onam().hear(d.id, d.a); return; }
    if (type === 'world') { host.setWorld(d); return; }
    if (type === 'said') { d.player.words = { id: d.phrase, t: HOLD }; host.toast(t('friend.said', { name: nameOf(d.player), words: t(`friend.phrases.${d.phrase}`) })); host.say(t(`friend.phrases.${d.phrase}`), `friend ${nameOf(d.player)}`, `say-${d.phrase}`); return; }
    this.paint();
  }
  // The Friends screen.
  paint() {
    const { room, host } = this, off = room.status === 'off';
    $('f-out').hidden = room.on; $('f-in').hidden = !room.on;
    $('f-name').textContent = nameOf({ name: host.data.friend, no: room.on ? room.no ?? 1 : 1 }); $('f-name-new').hidden = !off; $('f-name-form').hidden = !off;
    $('f-make').disabled = $('f-go').disabled = $('f-code').disabled = !off;
    $('f-status').hidden = !this.note; if (this.note) $('f-status').textContent = t(`friend.notes.${this.note}`);
    if (!room.on) return;
    $('f-room').textContent = room.code; $('f-lock').hidden = !room.hosting;
    $('f-lock').textContent = t(room.open ? 'friend.shut' : 'friend.unshut'); $('f-mute').textContent = t(room.muted ? 'friend.unmute' : 'friend.mute');
    $('f-count').textContent = t('friend.count', { n: room.players.size + 1, all: MOST });
    $('f-list').replaceChildren(...[...room.players.values()].map(p => {
      const li = document.createElement('li'), who = document.createElement('span'); who.textContent = nameOf(p); li.append(who);
      if (room.hosting) { const b = document.createElement('button'); b.dataset.id = p.id; b.textContent = t('friend.remove'); li.append(b); }
      return li;
    }));
  }

  // Drawing.
  take(id) { const f = this.shown.get(id); if (!f) return; f.body.remove(); f.auto?.removeFromParent(); scrap(f.tag); scrap(f.said?.card); this.shown.delete(id); }
  clear() { this.host.onam().roomChanged(); for (const id of [...this.shown.keys()]) this.take(id); scrap(this.mine?.card); this.mine = null; this.room.no = undefined; $('say').hidden = true; this.menu(false); }
  relabel() { for (const f of this.shown.values()) { scrap(f.tag); f.tag = null; } this.paint(); }
  update(dt, me) {
    const { scene } = this.host;
    for (const p of this.room.players.values()) {
      if (!p.state) continue;
      let f = this.shown.get(p.id); const [x, y, z, heading, speed, mode] = p.state;
      if (!f) { f = { body: new Character(wear(p.look)), x, y, z, heading, speed: 0, mode: -1 }; scene.add(f.body.root); this.shown.set(p.id, f); }
      if (!f.tag) { f.tag = card(nameOf(p), '#12352be0', '#fff', .62); scene.add(f.tag); }
      const k = Math.min(1, dt * 9), far = Math.hypot(x - f.x, z - f.z) > 10;
      if (far) Object.assign(f, { x, y, z, heading });
      f.x += (x - f.x) * k; f.y += (y - f.y) * k; f.z += (z - f.z) * k; f.heading += Math.atan2(Math.sin(heading - f.heading), Math.cos(heading - f.heading)) * k; f.speed += (speed - f.speed) * k;
      if (mode !== f.mode) {
        f.mode = mode; const r = f.body.root;
        if (mode === MODES.drive) { f.auto ??= autoModel(); scene.add(f.auto); f.auto.add(r); r.scale.setScalar(.8); r.position.set(0, .72, .5); r.rotation.y = 0; f.body.sit(); }
        else { f.auto?.removeFromParent(); scene.add(r); r.scale.setScalar(1); }
      }
      const lift = mode === MODES.drive ? 4.7 : 3.9 + f.y;
      if (mode === MODES.drive) { f.auto.position.set(f.x, 0, f.z); f.auto.rotation.y = f.heading; }
      else { f.body.root.position.set(f.x, f.y, f.z); f.body.root.rotation.y = f.heading; f.body.animate(Math.abs(f.speed), y < .8 || Math.abs(y - f.y) < .05, dt); }
      f.tag.position.set(f.x, lift, f.z);
      if (p.words && f.said?.words !== p.words) { scrap(f.said?.card); f.said = { words: p.words, card: card(t(`friend.phrases.${p.words.id}`), '#fffdf6', '#1d2b24', .55) }; scene.add(f.said.card); }
      if (f.said) { f.said.card.position.set(f.x, lift + .85, f.z); if ((f.said.words.t -= dt) <= 0) { scrap(f.said.card); f.said = null; p.words = null; } }
    }
    if (this.mine) { this.mine.card.position.set(me.x, me.top, me.z); if ((this.mine.t -= dt) <= 0) { scrap(this.mine.card); this.mine = null; } }
  }
  // For the map, and so that buses stop for friends too.
  where() { return [...this.shown.values()].map(f => ({ x: f.x, z: f.z, walking: f.mode !== MODES.drive })); }
}
