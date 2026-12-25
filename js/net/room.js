// Private rooms. One player hosts; everyone else connects to them and they pass messages on.
// Everything that arrives is checked here, because it comes from someone else's device.
// Ready-made messages travel as ids from a fixed list. Names and messages can also be typed, and those are cut down
// to plain words, without links or long numbers, both before they are sent and when they arrive.
import { cleanRace, cleanRow } from '../game/backwater.js';
import { cleanContest } from '../game/onam.js';
import { tidy } from '../player/look.js';
import { BOUNDS, SHORE } from '../world/bounds.js';

const LIB = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js', SRI = 'sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu';
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', PREFIX = 'keralaverse-room-', VERSION = 7;
export const CODE = 6, MOST = 8, COLOURS = 8, ANIMALS = 10;
export const PHRASES = ['hi', 'come', 'follow', 'wait', 'drive', 'tea', 'pond', 'great', 'thanks', 'yes', 'no', 'bye'];
export const MODES = { walk: 0, drive: 1, work: 2, menu: 3, ride: 4, back: 5, row: 6, swim: 7, sit: 8 };
const SEND = 100, CHAT_GAP = 1000, PATIENCE = 45000; // Long enough to switch to another app and send the code.

const num = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null;
const whole = (v, below) => Number.isInteger(v) && v >= 0 && v < below;
export const makeCode = () => [...crypto.getRandomValues(new Uint32Array(CODE))].map(n => LETTERS[n % LETTERS.length]).join('');
export const cleanCode = s => [...String(s ?? '').toUpperCase()].filter(c => LETTERS.includes(c)).slice(0, CODE).join('');
// A name someone typed: letters of any language, spaces and at most 4 digits, so a phone number does not fit.
export const NAME = 16;
export function typedName(s) {
  let digits = 0;
  const ok = typeof s === 'string' ? s.slice(0, 200).normalize('NFC').replace(/[\u3164\u115f\u1160\uffa0]/g, '').replace(/[^\p{L}\p{M}\p{N}\u200c\u200d ]/gu, '').replace(/\p{N}/gu, d => ++digits > 4 ? '' : d).replace(/(\p{M}{3})\p{M}+/gu, '$1').replace(/^[\p{M}\u200c\u200d\s]+/u, '').replace(/\s+/g, ' ') : '';
  const name = [...ok].slice(0, NAME).join('').replace(/[\s\u200c]+$/u, '');
  return /[\p{L}\p{N}]/u.test(name) ? name : '';
}
// A typed message: words, simple punctuation and emoji. A dot between letters gets a space, so links do not work,
// and at most 4 digits stay, so a phone number does not fit.
export const LONGEST = 80;
export function typedChat(s) {
  let digits = 0;
  const ok = typeof s === 'string' ? s.slice(0, 400).normalize('NFC').replace(/[\u3164\u115f\u1160\uffa0]/g, '').replace(/[^\p{L}\p{M}\p{N}\p{Extended_Pictographic}\u{1f3fb}-\u{1f3ff}\u200c\u200d\s.,!?'"():;+-]/gu, '').replace(/\p{N}/gu, d => ++digits > 4 ? '' : d).replace(/(\p{M}{3})\p{M}+/gu, '$1').replace(/\.(?=[\p{L}\p{N}])/gu, '. ').replace(/([^\p{L}\p{N}\s])\1{3,}/gu, '$1$1$1').replace(/\s+/g, ' ').trim() : '';
  const text = [...ok].slice(0, LONGEST).join('').trim();
  return /[\p{L}\p{N}\p{Extended_Pictographic}!?]/u.test(text) ? text : '';
}
const cleanScore = n => Number.isSafeInteger(n) && n >= 0 && n < 1e9 ? n : 0;
export const cleanName = n => typedName(n) ? typedName(n) : Array.isArray(n) && whole(n[0], COLOURS) && whole(n[1], ANIMALS) ? [n[0], n[1]] : [0, 0];
export const randomName = () => [Math.floor(Math.random() * COLOURS), Math.floor(Math.random() * ANIMALS)];
// Position, height, direction, speed and what they are doing.
export function cleanState(s) {
  if (!Array.isArray(s) || s.length !== 6 || !whole(s[5], 9)) return null;
  const out = [num(s[0], BOUNDS.x0 - 4, BOUNDS.x1 + 4), num(s[1], -3, 20), num(s[2], BOUNDS.z0 - 4, BOUNDS.z1 + 4), num(s[3], -1e4, 1e4), num(s[4], -10, 20)];
  return out.includes(null) ? null : [...out, s[5]];
}
export function cleanWorld(w) {
  if (!w || typeof w !== 'object' || !Array.isArray(w.buses) || w.buses.length !== 2) return null;
  const hour = num(w.hour, 0, 23.99), wet = num(w.wet, 0, 1), left = num(w.left, 0, 300), buses = w.buses.map(s => num(s, 0, 1000));
  const auto = Array.isArray(w.auto) && w.auto.length === 3 ? [num(w.auto[0], BOUNDS.x0, BOUNDS.x1), num(w.auto[1], BOUNDS.z0, SHORE), num(w.auto[2], -1e4, 1e4)] : [null];
  return [hour, wet, left, ...buses, ...auto].includes(null) ? null : { hour, wet, left, raining: w.raining === true, buses, auto };
}
const cleanPlayer = p => p && whole(p.id, 1e6) ? { id: p.id, name: cleanName(p.name), no: whole(p.no, 100) ? p.no : 1, look: tidy(p.look), score: cleanScore(p.score), state: cleanState(p.state) } : null;

const cleanAct = a => ['join', 'go', 'leave'].includes(a) ? a : Array.isArray(a) && whole(a[0], 100) && whole(a[1], 100) ? [a[0], a[1]] : null;

let library;
function loadPeer() {
  if (window.Peer) return Promise.resolve(window.Peer);
  library ??= new Promise((done, fail) => {
    const s = document.createElement('script');
    Object.assign(s, { src: LIB, integrity: SRI, crossOrigin: 'anonymous', onload: () => done(window.Peer), onerror: () => { s.remove(); library = null; fail(new Error('network')); } });
    document.head.append(s);
  });
  return library;
}

export class Room {
  // give: { me() -> { name, look, score }, state(), world(), contest(all) -> the Onam contest if it changed, or always when all is true, race(all) -> the same for the boat race }
  // events(type, data): open, failed(reason), closed(reason), joined, left, look, renamed(player, or nothing for yourself), scores, said({ player, phrase or text }), world, contest, act({ id, a }), race, row({ id, a })
  constructor(give, events, getPeer = loadPeer) {
    Object.assign(this, { give, events, getPeer, status: 'off', hosting: false, code: '', open: true, players: new Map(), links: new Map(), muted: false });
  }
  get on() { return this.status === 'on'; }
  get name() { return this.given ?? cleanName(this.give.me().name); } // The host may have given this player a name.

  async host(tries = 3) {
    if (this.status !== 'off') return;
    this.status = 'busy'; const turn = this.turn = {};
    this.hosting = true; this.open = true; this.next = 1; this.code = makeCode();
    const Peer = await this.library(turn); if (!Peer) return;
    const peer = this.peer = new Peer(PREFIX + this.code, { debug: 0 });
    this.limit(turn);
    peer.on('open', () => { if (this.turn === turn && this.status === 'busy') this.begin(0); });
    peer.on('connection', link => this.turn === turn ? this.greet(link) : link.close());
    peer.on('disconnected', () => { if (this.turn === turn && this.on) setTimeout(() => { if (this.turn === turn && !peer.destroyed && peer.disconnected) peer.reconnect(); }, 3000); });
    peer.on('error', e => {
      if (this.turn !== turn || this.on) return; // Once the room is open, a broken introduction service only stops new arrivals.
      this.leave();
      if (e.type === 'unavailable-id' && tries > 0) this.host(tries - 1); else this.events('failed', reason(e.type));
    });
  }
  async join(code) {
    if (this.status !== 'off') return;
    this.status = 'busy'; const turn = this.turn = {};
    this.hosting = false; this.code = cleanCode(code);
    const Peer = await this.library(turn); if (!Peer) return;
    const peer = this.peer = new Peer({ debug: 0 });
    this.limit(turn);
    peer.on('open', () => {
      if (this.turn !== turn || this.link) return;
      const link = this.link = peer.connect(PREFIX + this.code, { reliable: true, serialization: 'json' });
      link.on('open', () => this.turn === turn && link.send({ t: 'hi', v: VERSION, ...this.give.me() }));
      link.on('data', m => { if (this.turn === turn) this.fromHost(m); });
      link.on('close', () => { if (this.turn === turn) this.end(this.why ?? 'gone'); });
    });
    peer.on('error', e => { if (this.turn === turn && !this.on) this.end(reason(e.type)); });
  }
  async library(turn) {
    try { const P = await this.getPeer(); return this.turn === turn ? P : null; } catch { if (this.turn === turn) this.end('network'); return null; }
  }
  limit(turn) { setTimeout(() => { if (this.turn === turn && this.status === 'busy') this.end('slow'); }, 20000); }
  begin(id) {
    this.status = 'on'; this.id = id; this.heard = this.last = Date.now();
    this.timer = setInterval(() => this.tick(), SEND); this.ticks = 0;
    this.events('open');
  }
  // Stops everything. The reason is for the player to read.
  end(why) {
    const was = this.status; if (was === 'off') return;
    this.leave(); this.events(was === 'on' ? 'closed' : 'failed', why);
  }
  leave() {
    clearInterval(this.timer);
    if (this.hosting) this.all({ t: 'end' });
    const { peer } = this;
    Object.assign(this, { turn: null, peer: null, link: null, status: 'off', why: undefined, given: undefined });
    this.links.clear(); this.players.clear();
    if (peer) setTimeout(() => peer.destroy(), 150); // Leaves time for the last message to go.
  }

  tick() {
    const now = Date.now(), state = this.give.state().map(v => Math.round(v * 100) / 100); this.ticks++;
    // After this phone has been asleep, everyone gets a fresh chance to be heard.
    if (now - (this.last ?? now) > 4000) { this.heard = now; for (const p of this.links.values()) p.heard = now; }
    this.last = now;
    if (!this.hosting) {
      if (now - this.heard > PATIENCE) return this.end('gone');
      if (this.link?.open) { this.link.send({ t: 's', s: state }); if (this.ticks % 10 === 1) this.link.send({ t: 'p', p: this.give.me().score }); }
      return;
    }
    for (const [link, p] of [...this.links]) if (now - p.heard > PATIENCE) this.drop(link);
    this.all({ t: 'a', a: [[0, state], ...[...this.players.values()].filter(p => p.state).map(p => [p.id, p.state])] });
    if (this.ticks % 10 === 1) { this.all({ t: 'w', w: this.give.world() }); this.all({ t: 'p', p: [[0, this.give.me().score], ...[...this.players.values()].map(p => [p.id, p.score])] }); }
    const o = this.give.contest(this.ticks % 10 === 1); if (o !== undefined) this.all({ t: 'o', o });
    const r = this.give.race(this.ticks % 10 === 1); if (r !== undefined) this.all({ t: 'r', r });
  }
  all(m, but) { for (const [link, p] of this.links) if (p.id !== undefined && link !== but && link.open) link.send(m); }

  // Host: someone new is knocking.
  greet(link) {
    if (this.links.size >= MOST + 4) return link.close();
    const p = { heard: Date.now(), count: 0, since: Date.now(), said: 0 };
    this.links.set(link, p);
    setTimeout(() => { if (p.id === undefined && this.links.has(link)) this.drop(link); }, 10000);
    link.on('data', m => { if (this.links.has(link)) this.fromGuest(link, p, m); });
    link.on('close', () => this.drop(link)); link.on('error', () => this.drop(link));
  }
  refuse(link, why) { this.links.delete(link); if (link.open) link.send({ t: 'no', why }); setTimeout(() => link.close(), 400); }
  drop(link) {
    const p = this.links.get(link); if (!p) return;
    this.links.delete(link); link.close();
    if (p.id !== undefined) { this.players.delete(p.id); this.all({ t: '-', id: p.id }); this.events('left', p); }
  }
  // Takes someone out and closes the door, so they cannot walk straight back in.
  remove(id) {
    for (const [link, p] of this.links) if (p.id === id) {
      if (link.open) link.send({ t: 'no', why: 'removed' });
      this.links.delete(link); this.players.delete(id); this.all({ t: '-', id }); this.open = false; setTimeout(() => link.close(), 400); this.events('left', p);
    }
  }
  number(name, but) { let n = 1; const same = [this.self(), ...this.players.values()].filter(p => p !== but && String(p.name).toLowerCase() === String(name).toLowerCase()).map(p => p.no); while (same.includes(n)) n++; return n; }
  self() { const { name, look, score } = this.give.me(); return { id: this.id, name: cleanName(name), no: this.no ?? 1, look: tidy(look), score: cleanScore(score), state: null }; }
  // Host: gives a friend a name that everyone sees.
  rename(id, typed) {
    const name = typedName(typed), p = this.players.get(id); if (!this.hosting || !p || !name) return false;
    p.no = this.number(name, p); p.name = name; this.all({ t: 'n', id, name, no: p.no }); this.events('renamed', p);
    return true;
  }
  score(p, n) { const s = cleanScore(n); if (p && p.score !== s) { p.score = s; return true; } return false; }

  fromGuest(link, p, m) {
    const now = Date.now(); p.heard = now;
    if (now - p.since > 1000) { p.since = now; p.count = 0; }
    if (++p.count > 80) return this.drop(link); // Far more than the game ever sends.
    if (!m || typeof m !== 'object') return;
    if (p.id === undefined) {
      if (m.t !== 'hi') return;
      if (m.v !== VERSION) return this.refuse(link, 'version');
      if (!this.open) return this.refuse(link, 'shut');
      if (this.players.size >= MOST - 1) return this.refuse(link, 'full');
      const name = cleanName(m.name);
      Object.assign(p, { no: this.number(name), id: this.next++, name, look: tidy(m.look), score: cleanScore(m.score), state: null });
      const show = ({ id, name, no, look, score, state }) => ({ id, name, no, look, score, state });
      link.send({ t: 'in', id: p.id, no: p.no, all: [this.self(), ...this.players.values()].map(show), w: this.give.world() });
      this.players.set(p.id, p); this.all({ t: '+', p: show(p) }, link); this.events('joined', p);
    } else if (m.t === 's') p.state = cleanState(m.s) ?? p.state;
    else if (m.t === 'o') { const a = cleanAct(m.a); if (a) this.events('act', { id: p.id, a }); }
    else if (m.t === 'r') { const a = cleanRow(m.a); if (a) this.events('row', { id: p.id, a }); }
    else if (m.t === 'l' && now - (p.dressed ?? 0) >= 400) { p.dressed = now; p.look = tidy(m.l); this.all({ t: 'l', id: p.id, l: p.look }, link); this.events('look', p); }
    else if (m.t === 'c' && PHRASES.includes(m.c) && now - p.said >= CHAT_GAP * .8) { p.said = now; this.all({ t: 'c', id: p.id, c: m.c }, link); this.hear(p, m.c); }
    else if (m.t === 'm' && now - p.said >= CHAT_GAP * .8) { const text = typedChat(m.m); if (text) { p.said = now; this.all({ t: 'm', id: p.id, m: text }, link); this.hear(p, null, text); } }
    else if (m.t === 'p') { if (this.score(p, m.p)) this.events('scores'); }
  }
  fromHost(m) {
    if (!m || typeof m !== 'object') return;
    this.heard = Date.now();
    if (m.t === 'no') { this.why = ['full', 'shut', 'version', 'removed'].includes(m.why) ? m.why : 'gone'; return this.end(this.why); }
    if (m.t === 'end') return this.end('gone');
    if (!this.on) {
      if (m.t !== 'in' || !whole(m.id, 1e6) || !Array.isArray(m.all)) return;
      this.no = whole(m.no, 100) ? m.no : 1;
      for (const p of m.all.slice(0, MOST - 1).map(cleanPlayer)) if (p && p.id !== m.id) this.players.set(p.id, p);
      this.begin(m.id); this.news(m.w);
      return;
    }
    const p = this.players.get(m.id);
    if (m.t === 'a' && Array.isArray(m.a)) { for (const e of m.a.slice(0, MOST)) if (Array.isArray(e)) { const who = this.players.get(e[0]); if (who) who.state = cleanState(e[1]) ?? who.state; } }
    else if (m.t === 'w') this.news(m.w);
    else if (m.t === 'o') { const o = cleanContest(m.o); if (o !== undefined) this.events('contest', o); }
    else if (m.t === 'r') { const r = cleanRace(m.r); if (r !== undefined) this.events('race', r); }
    else if (m.t === '+') { const q = cleanPlayer(m.p); if (q && q.id !== this.id && !this.players.has(q.id) && this.players.size < MOST - 1) { this.players.set(q.id, q); this.events('joined', q); } }
    else if (m.t === '-' && p) { this.players.delete(p.id); this.events('left', p); }
    else if (m.t === 'l' && p) { p.look = tidy(m.l); this.events('look', p); }
    else if (m.t === 'c' && p && PHRASES.includes(m.c) && Date.now() - (p.said ?? 0) >= CHAT_GAP * .5) { p.said = Date.now(); this.hear(p, m.c); }
    else if (m.t === 'm' && p && Date.now() - (p.said ?? 0) >= CHAT_GAP * .5) { const text = typedChat(m.m); if (text) { p.said = Date.now(); this.hear(p, null, text); } }
    else if (m.t === 'p' && Array.isArray(m.p)) { let fresh = false; for (const e of m.p.slice(0, MOST)) if (Array.isArray(e) && this.score(this.players.get(e[0]), e[1])) fresh = true; if (fresh) this.events('scores'); }
    else if (m.t === 'n' && typedName(m.name)) {
      const no = whole(m.no, 100) ? m.no : 1;
      if (m.id === this.id) { this.given = typedName(m.name); this.no = no; this.events('renamed'); } else if (p) { p.name = typedName(m.name); p.no = no; this.events('renamed', p); }
    }
  }
  news(w) { const clean = cleanWorld(w); if (clean) this.events('world', clean); }
  hear(player, phrase, text) { if (!this.muted) this.events('said', { player, phrase, text }); }

  get quiet() { return Date.now() - (this.lastSaid ?? 0) >= CHAT_GAP; } // Long enough since the last message.
  say(phrase) {
    if (!this.on || !PHRASES.includes(phrase) || !this.quiet) return false;
    this.lastSaid = Date.now(); this.send({ t: 'c', id: this.id, c: phrase });
    return true;
  }
  // Sends typed words and returns them as everyone will see them.
  write(words) {
    const text = typedChat(words); if (!this.on || !text || !this.quiet) return '';
    this.lastSaid = Date.now(); this.send({ t: 'm', id: this.id, m: text });
    return text;
  }
  changedLook() { if (this.on) this.send({ t: 'l', id: this.id, l: this.give.me().look }); }
  send(m) { if (this.hosting) this.all(m); else if (this.link?.open) this.link.send(m); }
}
const reason = type => type === 'peer-unavailable' ? 'nobody' : type === 'browser-incompatible' ? 'browser' : 'network';
