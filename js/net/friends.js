// Shows friends in the village, and runs the Friends screen, the messages and the scores.
import * as T from 'three';
import { t } from '../lang/index.js';
import { sitBack } from '../player/auto.js';
import { LEVEL } from '../world/alappuzha.js';
import { waterAt } from '../world/water.js';
import { Character } from '../player/character.js';
import { ITEMS } from '../game/items.js';
import { levelOf } from '../game/missions.js';
import { wear } from '../player/look.js';
import { CODE, MODES, MOST, PHRASES, Room, cleanCode, randomName, typedName } from './room.js';

const $ = id => document.getElementById(id), HOLD = 5, POPUP = 8000;
const short = s => [...s].length > 30 ? [...s].slice(0, 29).join('') + '…' : s;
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
  // host: { scene, data, keep(), play(), toast(text), state(), world(), setWorld(w), contest(all), race(all), onam(), sound, say(text, who, line), seat(x, z, id), aboard(), auto, boat(id), water, driving(), lifted() }
  constructor(host) {
    this.host = host; this.shown = new Map(); this.mine = null;
    this.room = new Room({ me: () => ({ name: host.data.friend, look: host.data.look, score: host.data.xp }), state: host.state, world: host.world, contest: host.contest, race: host.race }, (type, d) => this.event(type, d));
    const room = this.room;
    $('f-name-new').addEventListener('click', () => { const old = String(host.data.friend); do host.data.friend = randomName(); while (String(host.data.friend) === old); $('f-own').value = ''; this.note = ''; host.keep(); this.paint(); });
    // A typed name also counts if the player goes straight on without pressing Save.
    const own = () => { const v = $('f-own').value.trim(), name = typedName(v); if (!v) return true; if (!name) { this.note = 'badName'; this.paint(); return false; } host.data.friend = $('f-own').value = name; host.keep(); return true; };
    if (typeof host.data.friend === 'string') $('f-own').value = host.data.friend;
    $('f-name-form').addEventListener('submit', e => { e.preventDefault(); if ($('f-own').value.trim() ? !own() : ($('f-own').focus(), true)) return; $('f-own').blur(); this.note = 'named'; this.paint(); });
    $('f-make').addEventListener('click', () => { if (!own()) return; this.note = 'making'; room.host(); this.paint(); });
    $('f-join').addEventListener('submit', e => { e.preventDefault(); const code = $('f-code').value = cleanCode($('f-code').value); if (code.length < CODE) { this.note = 'short'; return this.paint(); } if (!own()) return; $('f-code').blur(); this.note = 'joining'; room.join(code); this.paint(); });
    $('f-code').addEventListener('input', () => { $('f-code').value = cleanCode($('f-code').value); this.paint(); });
    // Play straight from here. With a room code filled in, it joins that room first and starts as soon as it is in.
    $('f-play').addEventListener('click', () => {
      host.sound.unlock();
      if (room.on) return host.play();
      if (!own()) { $('friends').scrollTop = 0; return; }
      if ($('f-code').value.length >= CODE) { $('f-join').requestSubmit(); this.going = room.status !== 'off'; $('friends').scrollTop = 0; } else host.play();
    });
    $('f-close').addEventListener('click', () => { this.going = false; });
    $('f-share').addEventListener('click', () => this.share());
    $('f-lock').addEventListener('click', () => { room.open = !room.open; this.paint(); });
    $('f-mute').addEventListener('click', () => { room.muted = !room.muted; this.paint(); });
    $('f-leave').addEventListener('click', () => { room.leave(); this.clear(); this.note = 'left'; this.paint(); });
    $('f-list').addEventListener('click', e => {
      const { id, name } = e.target.dataset; if (id) room.remove(Number(id));
      if (name) { this.naming = Number(name); $('f-give-name').value = ''; this.paint(); $('f-give-name').focus(); }
    });
    // The host can give a friend a name that everyone in the room sees.
    $('f-give').addEventListener('submit', e => { e.preventDefault(); if (!room.rename(this.naming, $('f-give-name').value)) { this.note = 'badName'; return this.paint(); } $('f-give-name').blur(); this.naming = null; this.note = 'gave'; this.paint(); });
    $('say').addEventListener('click', () => { $('say').blur(); this.menu($('talkbox').hidden); });
    $('phrases').addEventListener('click', e => { if (e.target.dataset.say) this.say(e.target.dataset.say); });
    $('write').addEventListener('submit', e => { e.preventDefault(); this.write(); });
    addEventListener('pointerdown', e => { if (!e.target.closest('#talkbox, #say')) this.menu(false); });
    addEventListener('keydown', e => { if (e.code === 'KeyT' && !e.repeat && !$('say').hidden && !$('hud').hidden && !e.ctrlKey && !e.metaKey && e.target.tagName !== 'INPUT') { e.preventDefault(); const on = $('talkbox').hidden; this.menu(on); if (on) $('words-in').focus(); } if (e.code === 'Escape') this.menu(false); });
    addEventListener('pagehide', () => { if (room.status !== 'off') { room.leave(); this.clear(); this.note = 'gone'; this.paint(); } });
    this.paint();
  }
  menu(on) {
    if (on) $('phrases').replaceChildren(...PHRASES.map(id => { const b = document.createElement('button'); b.dataset.say = id; b.textContent = t(`friend.phrases.${id}`); return b; }));
    $('talkbox').hidden = !on; if (!on) $('words-in').blur();
  }
  say(id) {
    this.menu(false);
    if (!this.room.say(id)) return this.host.toast(t('friend.wait'));
    this.host.say(t(`friend.phrases.${id}`), `friend ${nameOf({ name: this.room.name, no: this.room.no ?? 1 })}`, `say-${id}`);
    this.mineSaid(t(`friend.phrases.${id}`));
  }
  write() {
    const words = $('words-in').value; if (!words.trim()) return this.menu(false);
    if (!this.room.quiet) return this.host.toast(t('friend.wait'));
    const text = this.room.write(words); if (!text) return this.host.toast(t('friend.plain'));
    $('words-in').value = ''; this.menu(false); this.mineSaid(text);
  }
  mineSaid(text) {
    scrap(this.mine?.card); this.mine = { t: HOLD, card: card(short(text), '#1fa855', '#fff', .55) }; this.host.scene.add(this.mine.card);
    this.popup(t('friend.me'), text, true);
  }
  // A green bubble on the screen for every message.
  popup(name, text, mine = false) {
    const p = document.createElement('p'), who = document.createElement('b'), said = document.createElement('span');
    who.textContent = name; said.textContent = text; p.append(who, said); if (mine) p.className = 'mine';
    $('chat').append(p); while ($('chat').children.length > 3) $('chat').firstElementChild.remove();
    setTimeout(() => p.classList.add('old'), POPUP - 400); setTimeout(() => p.remove(), POPUP);
  }
  // Everyone's level and score, best first.
  board() {
    const { room, host } = this, on = room.on; $('board').hidden = !on; if (!on) return;
    const all = [{ mine: true, name: nameOf({ name: room.name, no: room.no ?? 1 }), score: host.data.xp }, ...[...room.players.values()].map(p => ({ name: nameOf(p), score: p.score }))].sort((a, b) => b.score - a.score);
    const top = all.slice(0, 4); if (!top.some(p => p.mine)) top[3] = all.find(p => p.mine);
    $('board').replaceChildren(...top.map(p => {
      const li = document.createElement('li'), who = document.createElement('span'), lv = document.createElement('i'), n = document.createElement('b');
      who.textContent = p.name; lv.textContent = t('friend.lv', { n: levelOf(p.score) }); n.textContent = p.score.toLocaleString('en-IN'); if (p.mine) li.className = 'mine';
      li.value = all.indexOf(p) + 1; li.append(who, lv, n); return li;
    }));
  }
  async share() {
    const url = new URL(location.pathname, location.origin), typed = $('f-guest').value.trim(), name = typedName(typed);
    if (typed && !name) { this.note = 'badName'; return this.paint(); }
    url.searchParams.set('room', this.room.code); if (name) url.hash = `name=${encodeURIComponent(name)}`; // What follows # is not sent to the website.
    try {
      $('f-guest').value = '';
      if (navigator.share) await navigator.share({ title: 'KeralaVerse', text: t('friend.invite', { code: this.room.code }), url: url.href });
      else { await navigator.clipboard.writeText(url.href); this.note = 'copied'; this.paint(); }
    } catch (e) { if (e.name !== 'AbortError') { this.note = 'noCopy'; this.paint(); } }
  }

  event(type, d) {
    const { host } = this;
    if (type === 'open') { host.onam().roomChanged(); host.water.roomChanged(); this.note = this.room.hosting ? 'ready' : 'joined'; $('say').hidden = false; if (this.going) { this.going = false; host.play(); } }
    if (type === 'failed' || type === 'closed') { this.going = false; this.clear(); this.note = d; if (type === 'closed') host.toast(t(`friend.notes.${d}`)); }
    if (type === 'joined') { host.toast(t('friend.came', { name: nameOf(d) })); host.sound.board(); }
    if (type === 'left') { if (this.room.hosting) { host.onam().hear(d.id, 'leave'); host.water.hear(d.id, 'leave'); } this.take(d.id); host.toast(t('friend.went', { name: nameOf(d) })); }
    if (type === 'renamed') { if (d) { const f = this.shown.get(d.id); if (f) { scrap(f.tag); f.tag = null; } } else host.toast(t('friend.named', { name: nameOf({ name: this.room.name, no: this.room.no }) })); }
    if (type === 'scores') { this.board(); if (!$('friends').hidden && this.naming == null) this.paint(); return; }
    if (type === 'look') this.take(d.id); // Drawn again with the new look on the next frame.
    if (type === 'contest') { host.onam().follow(d); return; }
    if (type === 'act') { host.onam().hear(d.id, d.a); return; }
    if (type === 'race') { host.water.follow(d); return; }
    if (type === 'row') { host.water.hear(d.id, d.a); return; }
    if (type === 'world') { host.setWorld(d); return; }
    if (type === 'said') {
      const text = d.text ?? t(`friend.phrases.${d.phrase}`), who = nameOf(d.player);
      d.player.words = { text: short(text), t: HOLD }; this.popup(who, text); host.sound.message();
      if (d.phrase) setTimeout(() => { if (this.room.on) host.say(text, `friend ${who}`, `say-${d.phrase}`); }, 450);
      return;
    }
    this.paint();
  }
  // The Friends screen.
  paint() {
    const { room, host } = this, off = room.status === 'off'; this.board();
    $('f-out').hidden = room.on; $('f-in').hidden = !room.on;
    $('f-name').textContent = nameOf({ name: room.name, no: room.on ? room.no ?? 1 : 1 }); $('f-name-new').hidden = !off; $('f-name-form').hidden = !off;
    $('f-make').disabled = $('f-go').disabled = $('f-code').disabled = !off;
    $('f-play').disabled = !off && !room.on; $('f-play').textContent = t(off && $('f-code').value.length >= CODE ? 'friend.joinPlay' : 'ui.play');
    $('f-status').hidden = !this.note; if (this.note) $('f-status').textContent = t(`friend.notes.${this.note}`);
    if (!room.on) return;
    $('f-room').textContent = room.code; $('f-lock').hidden = !room.hosting;
    $('f-lock').textContent = t(room.open ? 'friend.shut' : 'friend.unshut'); $('f-mute').textContent = t(room.muted ? 'friend.unmute' : 'friend.mute');
    $('f-count').textContent = t('friend.count', { n: room.players.size + 1, all: MOST });
    $('f-list').replaceChildren(...[...room.players.values()].map(p => {
      const li = document.createElement('li'), who = document.createElement('span'); who.textContent = nameOf(p); const s = document.createElement('small'); s.textContent = t('friend.score', { level: levelOf(p.score), n: p.score.toLocaleString('en-IN') }); who.append(s); li.append(who);
      if (room.hosting) { const n = document.createElement('button'); n.dataset.name = p.id; n.textContent = t('friend.rename'); n.setAttribute('aria-label', t('friend.giveFor', { name: nameOf(p) })); li.append(n); const b = document.createElement('button'); b.dataset.id = p.id; b.textContent = t('friend.remove'); li.append(b); }
      return li;
    }));
    const who = room.players.get(this.naming); if (!who) this.naming = null;
    $('f-give').hidden = !who; if (who) $('f-give-label').textContent = t('friend.giveFor', { name: nameOf(who) });
  }

  // Drawing.
  take(id) { const f = this.shown.get(id); if (!f) return; f.body.remove(); f.boat?.removeFromParent(); scrap(f.tag); scrap(f.said?.card); this.shown.delete(id); }
  // The room shares one auto. The first person in it drives, and anyone who gets in after that sits on the back seat.
  // If two start at the same moment, the one who came to the room first keeps it.
  get pilot() { let best = null; for (const p of this.room.players.values()) if (p.state?.[5] === MODES.drive && (!best || p.id < best.id)) best = p; return best; }
  get back() { return [...this.room.players.values()].filter(p => p.state?.[5] === MODES.back).map(p => p.id).concat(this.host.lifted() ? this.room.id ?? 0 : []).sort((a, b) => a - b); }
  clear() { this.host.onam().roomChanged(); this.host.water.roomChanged(); for (const id of [...this.shown.keys()]) this.take(id); scrap(this.mine?.card); this.mine = null; this.room.no = undefined; $('say').hidden = $('board').hidden = true; $('chat').replaceChildren(); this.naming = null; this.menu(false); }
  relabel() { for (const f of this.shown.values()) { scrap(f.tag); f.tag = null; } this.paint(); }
  update(dt, me) {
    const { scene, auto } = this.host, pilot = this.pilot, back = this.back;
    for (const p of this.room.players.values()) {
      if (!p.state) continue;
      let f = this.shown.get(p.id), [x, y, z, heading, speed, mode] = p.state; const seatNo = back.indexOf(p.id);
      if (mode === MODES.drive && (p !== pilot || this.host.driving() && this.room.id < p.id)) mode = MODES.walk; // Will step out in a moment.
      if (!f) { f = { body: new Character(wear(p.look)), x, y, z, heading, speed: 0, mode: -1 }; scene.add(f.body.root); this.shown.set(p.id, f); }
      const level = levelOf(p.score); if (!f.tag || f.level !== level) { scrap(f.tag); f.level = level; f.tag = card(`${nameOf(p)}  ${t('friend.lv', { n: level })}`, '#12352be0', '#fff', .62); scene.add(f.tag); }
      const k = Math.min(1, dt * 9), far = Math.hypot(x - f.x, z - f.z) > 10;
      if (far) Object.assign(f, { x, y, z, heading });
      f.x += (x - f.x) * k; f.y += (y - f.y) * k; f.z += (z - f.z) * k; f.heading += Math.atan2(Math.sin(heading - f.heading), Math.cos(heading - f.heading)) * k; f.speed += (speed - f.speed) * k;
      if (mode !== f.mode) {
        f.mode = mode; const r = f.body.root;
        if (mode === MODES.ride) { scene.add(r); r.scale.setScalar(.8); f.body.sit(); }
        else if (mode === MODES.drive) { auto.shell.add(r); r.scale.setScalar(.8); r.position.set(0, .72, .5); r.rotation.y = 0; f.body.sit(); }
        else if (mode === MODES.back) { auto.shell.add(r); r.rotation.y = 0; f.body.sit(); if (this.host.driving()) { this.host.toast(t('ride.got', { name: nameOf(p) })); this.host.sound.board(); } }
        else { scene.add(r); r.scale.setScalar(1); if (mode === MODES.row) { f.boat ??= this.host.boat(p.id); scene.add(f.boat); } }
        if (mode !== MODES.row) f.boat?.removeFromParent();
      }
      const seat = mode === MODES.ride ? this.host.seat(x, z, p.id) : null; if (seat) Object.assign(f, seat);
      const lift = seat ? (this.host.aboard() ? 4 : 6) : mode === MODES.drive ? 4.7 : mode === MODES.back ? 5.5 + seatNo * .75 : (p.look.items.some(i => ITEMS[i].place === 'hand') ? 5 : 3.9) + f.y;
      if (mode === MODES.drive) { /* The auto itself is moved by the game. */ }
      else if (mode === MODES.back) { f.x = auto.x; f.z = auto.z; sitBack(f.body, seatNo); }
      else if (mode === MODES.row) { const now = performance.now() / 1000; f.boat.position.set(f.x, LEVEL + .28, f.z); f.boat.rotation.y = Math.PI / 2; f.boat.userData.oars.position.set(0, Math.max(0, Math.sin(now * 6.28)) * .4, Math.cos(now * 6.28) * .55); f.body.root.position.set(f.x - 5.6, LEVEL + .68, f.z); f.body.root.rotation.y = Math.PI / 2; f.body.animate(0, true, dt); }
      else if (mode === MODES.swim) f.body.swim(f.x, f.z, waterAt(f.x, f.z) ?? 0, f.heading, Math.abs(f.speed), dt);
      else if (mode === MODES.sit) { f.body.root.position.set(f.x, f.y, f.z); f.body.root.rotation.y = f.heading; f.body.sit(); }
      else if (seat) { f.body.root.position.set(f.x, f.y, f.z); f.body.root.rotation.y = f.heading; }
      else { f.body.root.position.set(f.x, f.y, f.z); f.body.root.rotation.y = f.heading; f.body.animate(Math.abs(f.speed), y < .8 || Math.abs(y - f.y) < .05, dt); }
      f.tag.position.set(f.x, lift, f.z);
      if (p.words && f.said?.words !== p.words) { scrap(f.said?.card); f.said = { words: p.words, card: card(p.words.text, '#1fa855', '#fff', .55) }; scene.add(f.said.card); }
      if (f.said) { f.said.card.position.set(f.x, lift + .85, f.z); if ((f.said.words.t -= dt) <= 0) { scrap(f.said.card); f.said = null; p.words = null; } }
    }
    if (this.mine) { this.mine.card.position.set(me.x, me.top, me.z); if ((this.mine.t -= dt) <= 0) { scrap(this.mine.card); this.mine = null; } }
  }
  // For the map, and so that buses stop for friends too.
  where() { return [...this.shown.values()].map(f => ({ x: f.x, z: f.z, walking: f.mode !== MODES.drive, riding: [MODES.ride, MODES.back, MODES.row].includes(f.mode) })); }
}
