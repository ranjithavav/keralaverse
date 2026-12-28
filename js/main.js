import * as T from 'three';
import { Input } from './engine/input.js';
import { Walker, clearPath } from './engine/physics.js';
import * as sound from './engine/sound.js';
import { hush, setVoices, speak, talking as speaking } from './engine/voice.js';
import './install.js';
import { AutoJob, PEOPLE } from './game/autojob.js';
import { MiniMap } from './game/map.js';
import { Zoo } from './game/zoo.js';
import { MISSIONS, Missions, VILLAGERS, levelOf, xpFor } from './game/missions.js';
import { Onam } from './game/onam-view.js';
import { ITEMS, SOLD, putOn } from './game/items.js';
import { Elephants } from './game/elephants.js';
import { Pooram } from './game/pooram-view.js';
import { Backwater, boatOf } from './game/backwater-view.js';
import { TeaShop } from './game/teashop.js';
import { TeaShopView } from './game/teashop-view.js';
import { Villagers } from './game/villagers.js';
import { getLang, setLang, t } from './lang/index.js';
import { Friends, nameOf } from './net/friends.js';
import { MODES, cleanCode, typedName } from './net/room.js';
import { Auto, BACK, sitBack } from './player/auto.js';
import { Character } from './player/character.js';
import { CHOICES, COLOR, SKIN, surprise, tidy, wear } from './player/look.js';
import { load, save, startOver } from './storage.js';
import { GATE, JETTY, ROD } from './world/alappuzha.js';
import { YARD } from './world/anakotta.js';
import { VILLAGE } from './world/bounds.js';
import { BEACH, Waves } from './world/chavakkad.js';
import { PARK } from './world/pens.js';
import { GROUND } from './world/pooram.js';
import { bed, waterAt } from './world/water.js';
import { Sky } from './world/sky.js';
import { Buses } from './world/traffic.js';
import { FOODS, Home, doorOf } from './world/home.js';
import { seatNear } from './engine/shapes.js';
import { SHRINES, Temple } from './world/temple.js';
import { DISHES, DiningRoom, HOTELS } from './world/hotel.js';
import { Falls, LEDGE, VALLEY } from './world/falls.js';
import { HOUSES, MALLS, PLACES, SEATS, SPAWN, buildVillage, bus, isMuddy, mallDoor } from './world/village.js';

const $ = id => document.getElementById(id), play = $('play'), canvas = $('game');
// Where the character stands while you choose a look, and the order of the choices.
const MIRROR = { x: 8, z: 11 }, ORDER = ['clothes', 'color', 'skin', 'hair', 'face', 'extra'];
const phone = matchMedia('(pointer: coarse)').matches;

function fail(text) { window.gameError = true; $('start').hidden = false; $('look').hidden = true; $('message').textContent = text; play.hidden = $('dress').hidden = $('friends-open').hidden = $('options').hidden = true; }

function start() {
  const data = load(); setLang(data.lang);
  const name = id => t(`names.${id}`);
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch { return fail(t('ui.no3d')); }
  let scale = Math.min(devicePixelRatio || 1, phone ? 1.5 : 2);
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  // On phones the shadows are drawn every second frame. They are half the work of a picture, and nobody can see the difference.
  renderer.shadowMap.autoUpdate = !phone;
  renderer.shadowMap.type = phone ? T.PCFShadowMap : T.PCFSoftShadowMap;

  const scene = new T.Scene(), camera = new T.PerspectiveCamera(55, 1, .2, 260);
  const { solids, glow, pools } = buildVillage(scene, phone), sky = new Sky(scene, glow, pools, phone, data.hour);
  const missions = new Missions(data, missionEvent), people = new Villagers(scene, solids, missions), buses = new Buses(scene, solids, bus);
  const body = new Walker(solids, SPAWN.x, SPAWN.z); body.ground = bed;
  let hero = new Character(wear(data.look));
  scene.add(hero.root);
  const home = new Home(scene);
  const auto = new Auto(solids, -2.6, -10, Math.PI);
  scene.add(auto.root);
  // How much room the instructions need at the top of an upright phone.
  const banner = () => {
    const job = $('job').offsetHeight, said = $('toast').classList.contains('on') ? $('toast').offsetHeight : 0, most = Math.max(job, said);
    $('hud').style.setProperty('--job', `${job}px`); $('hud').style.setProperty('--j', `${most ? most + 2 : 0}px`);
  };
  const sizes = new ResizeObserver(() => requestAnimationFrame(banner)), marks = new MutationObserver(banner);
  for (const id of ['job', 'toast']) { sizes.observe($(id)); marks.observe($(id), { attributes: true, attributeFilter: ['class', 'hidden'] }); }
  const input = new Input(canvas, $('pad'), $('jump')), map = new MiniMap($('map'));

  let yaw = 0, pitch = .28, distance = 9, shown = 9, heading = Math.PI, speed = 0, viewY = 0, playing = false, lookedAt = -9, driving = false, hudAt = 0, saveWarned = false;
  const from = new T.Vector3(), to = new T.Vector3(), found = new Set(PLACES.filter(p => data.places.includes(p.name)));
  let toastTimer, away = null; // away: the time and weather to come back to after the menu.
  function toast(text) { $('toast').textContent = text; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 3200); }

  let gone = false; // The player has left, so nothing may be saved any more.
  function keep() {
    if (gone) return;
    data.places = [...found].map(p => p.name); data.hour = (away ?? sky).hour;
    if (!save(data) && !saveWarned) { saveWarned = true; toast(t('ui.noSave')); }
  }
  const showCoins = () => { $('coins').textContent = data.coins.toLocaleString('en-IN');
    const level = levelOf(data.xp), low = xpFor(level);
    $('lv').textContent = level; $('count').textContent = `${data.done.length}/${MISSIONS.length}`;
    $('xp').firstElementChild.style.width = `${(data.xp - low) / (xpFor(level + 1) - low) * 100}%`;
  };
  showCoins();
  // Every coin earned also counts towards the next level. A new level brings a bonus.
  function earn(coins) {
    const before = levelOf(data.xp);
    data.coins += coins; data.xp += coins;
    const level = levelOf(data.xp);
    if (level > before) {
      const bonus = 25 * level;
      data.coins += bonus;
      setTimeout(() => { sound.cheer(); toast(t('ui.levelUp', { level, bonus })); }, 1500);
    }
    showCoins(); keep();
  }
  function missionEvent(type, m) {
    if (type === 'finished') { sound.cheer(); earn(m.coins); return; }
    if (type === 'picked') sound.pick();
    if (type === 'progress' && m.kind !== 'meet') toast(t('mission.step', { title: t(`story.${m.id}.title`), have: missions.have(), need: missions.need() }));
    if (type === 'ready' && m.kind !== 'meet') toast(t('mission.back', { name: name(m.from) }));
    if (type === 'failed') { sound.sad(); toast(t('mission.slow', { name: name(m.from) })); }
    keep();
  }

  const job = new AutoJob(scene, auto, {
    board: (who, stop) => { sound.board(); toast(t('job.board', { name: name(who), stop: t(`stops.${stop}`) })); say(t(`stops.${stop}`), who, `stop-${stop}`); },
    paid: ({ name: who, total, tip, late }) => {
      data.trips++; sound.coins();
      toast(t(late ? 'job.paidLate' : tip ? 'job.paidTip' : 'job.paid', { name: name(who), n: total, tip }));
      earn(total); missions.count('trip');
    }
  });

  let working = false, crafting = false;
  const shop = new TeaShop(PEOPLE.map(([name]) => name), (type, e) => {
    if (type === 'ready' || type === 'fried') sound.ready();
    else if (type === 'poured') { (e.good ? sound.good : sound.tap)(); kada.hint(t(e.good ? 'tea.perfect' : e.early ? 'tea.weak' : 'tea.over')); }
    else if (type === 'spilled') { sound.sad(); kada.hint(t('tea.spilled')); }
    else if (type === 'given') sound.tap();
    else if (type === 'left') { sound.sad(); kada.hint(t('tea.tired', { name: name(e.name) })); }
    else if (type === 'served') {
      sound.coins(); earn(e.total); missions.count('served'); say(t('tea.thanks'), e.name, 'paid');
      kada.hint(t(e.tip ? 'tea.paidTip' : 'tea.paid', { name: name(e.name), n: e.total, tip: e.tip }));
    } else if (type === 'closed') endShift(e);
  });
  const kada = new TeaShopView(scene, shop, PEOPLE, sound);
  function startShift() {
    working = true; input.enabled = false; input.reset(); input.usedJump(); speed = 0;
    $('summary').hidden = true; $('act').hidden = $('job').hidden = true; $('toast').classList.remove('on');
    shop.start(); kada.start(data.shifts === 0);
  }
  function endShift({ served, lost, earned, perfect }) {
    const best = earned > data.bestShift;
    data.shifts++; data.bestShift = Math.max(earned, data.bestShift); keep();
    kada.stop();
    $('sum-coins').textContent = t(best && data.shifts > 1 ? 'tea.best' : 'tea.earned', { n: earned });
    $('sum-more').textContent = t('tea.sum', { served, lost, perfect });
    $('summary').hidden = false;
  }
  function leaveShop() {
    working = false; keep(); document.body.classList.remove('working'); input.enabled = true; input.actions.clear(); $('summary').hidden = true;
    camera.near = .2; camera.updateProjectionMatrix(); shown = 3;
  }
  $('quit').addEventListener('click', () => shop.close());
  $('again').addEventListener('click', startShift);
  $('done').addEventListener('click', leaveShop);

  const shopGap = () => Math.hypot(body.x + 6.4, body.z + 4);
  // The closest thing the player can use. A waiting passenger comes before making tea,
  // and right at a door, going in comes before talking to someone who happens to stand there.
  function near() {
    if (buying || show) return null;
    if (inside) return choosing ? null : spot.near();
    if (resting) return { id: 'up', label: 'ui.stand' };
    if (riding) return Math.abs(riding.speed) < .5 ? { id: 'off', label: 'bus.off' } : null;
    if (lifted) return Math.abs(auto.speed) < 1.5 ? { id: 'down', label: 'ui.out' } : null;
    if (driving || !body.grounded) return null;
    if (swimming) return job.state === 'ride' ? null : herd.near(body.x, body.z, true) ?? cascade.near(body.x, body.z);
    const p = people.nearest(body.x, body.z), list = [];
    if (p) list.push({ id: 'person', d: p.d, v: p.v, label: 'ui.talk' });
    if (nearAuto()) {
      const d = Math.hypot(body.x - auto.x, body.z - auto.z) - .8;
      if (pilot == null) list.push({ id: 'auto', d, label: 'ui.drive' }); else if (Math.abs(auto.speed) < 1.5 && friends.back.length < BACK) list.push({ id: 'lift', d, label: 'ride.in' });
    }
    if (job.state !== 'ride' && shopGap() < 4.2) list.push({ id: 'shop', d: shopGap(), label: 'ui.tea' });
    if (job.state !== 'ride' && onam.near(body.x, body.z) < 3) list.push({ id: 'onam', d: onam.near(body.x, body.z), label: 'onam.join' });
    if (job.state !== 'ride') for (const h of HOUSES) { const d = doorOf(h), gap = Math.hypot(body.x - d.x, body.z - d.z); if (gap < 2.7) list.push({ id: 'house', d: gap - 1.2, h, label: 'home.in' }); }
    if (job.state !== 'ride') for (const s of SHRINES) { const gap = Math.hypot(body.x - s.door.x, body.z - s.door.z); if (gap < 3) list.push({ id: 'temple', d: gap - 1.2, s, label: 'temple.in' }); }
    if (job.state !== 'ride') for (const h of HOTELS) { const gap = Math.hypot(body.x - h.door.x, body.z - h.door.z); if (gap < 2.8) list.push({ id: 'hotel', d: gap - 1.2, h, label: 'hotel.in' }); }
    if (job.state !== 'ride') {
      const b = buses.nearest(body.x, body.z); if (b.d < 2.8 && b.b.speed < .5) list.push({ id: 'bus', d: b.d, b: b.b, label: 'bus.on' });
      for (const [id, at] of [['race', JETTY], ['fish', ROD]]) { const d = Math.hypot(body.x - at.x, body.z - at.z); if (d < 3.2) list.push({ id, d, label: `water.${id}In` }); }
      MALLS.forEach((m, i) => { const d = mallDoor(m), gap = Math.hypot(body.x - d.x, body.z - d.z); if (gap < 4) list.push({ id: 'mall', d: gap, i, label: 'mall.in' }); });
    }
    if (job.state !== 'ride') {
      for (const n of [seatNear(SEATS, body.x, body.z, 1.5), herd.near(body.x, body.z), pooram.near(body.x, body.z), zoo.near(body.x, body.z), cascade.near(body.x, body.z)]) if (n) list.push(n);
    }
    return list.sort((a, b) => a.d - b.d)[0] ?? null;
  }

  // Inside a house or a temple. The body stays outside at the front door and a second walker moves in the room.
  // spot: the room the player is in or was in last. inside[2] tells which way its front door faces.
  let inside = null, choosing = false, spot = home, temple = null, hotel = null;
  // A short scene the camera stops for, such as an animal or a bath. { long, view(aspect, fov), pose(dt, t), end() }
  let show = null, resting = null;
  // Sitting on a bench or a chair. The body stays where the person stood, so getting up is always safe.
  const sitDown = s => { resting = { ...s, y: s.y - (hero.robe ? .69 : .97) }; speed = 0; heading = resting.turn; input.usedJump(); sound.tap(); }, standUp = () => { resting = null; speed = 0; input.usedJump(); };
  const rest = () => { const { x, y, z, turn } = resting; hero.root.position.set(x, y, z); hero.root.rotation.y = heading = turn; hero.sit(); };
  function present(s) { endShow(); resting = null; show = { t: 0, ...s }; speed = 0; input.usedJump(); }
  function endShow() { if (!show) return; show.end?.(); show = null; hero.root.visible = true; shown = 3; }
  function bathe() {
    sound.splash(); swimming = false; Object.assign(body, { x: LEDGE.x, y: LEDGE.y, z: LEDGE.z, vy: 0, grounded: true }); viewY = body.y; heading = yaw = Math.PI; present(cascade.bathe(hero)); toast(t('falls.fresh'));
  }
  const sunny = () => { away ??= { hour: sky.hour, wet: sky.wet, raining: sky.raining, left: sky.left }; Object.assign(sky, { hour: 8.6, wet: 0, raining: false, left: 99 }); };
  const settle = () => { if (away) Object.assign(sky, away); away = null; };
  function goIn(h) {
    spot = home; home.enter({ wall: h[3], name: h[5] }); stepIn(h, doorOf(h).outX, h[1], .5);
    if (h[5]) toast(h[5]);
  }
  function goPray(s) {
    spot = temple ??= new Temple(scene); temple.enter(s); stepIn([s.out.x, s.out.z, s.turn / (Math.PI / 2)], s.out.x, s.out.z, .3);
    toast(s[getLang()]);
  }
  function goDine(h) {
    spot = hotel ??= new DiningRoom(scene); hotel.enter(h); stepIn([h.out.x, h.out.z, h.turn / (Math.PI / 2)], h.out.x, h.out.z, .4);
    toast(h[getLang()]);
  }
  // The menu of the hotel, on the same sheet as the fridge.
  function openMeals(note = 'hotel.pick') {
    choosing = true; pause(true); sound.tap(); $('food-title').textContent = t('hotel.title'); $('food-no').textContent = t('hotel.close'); $('food-note').textContent = t(note, { n: data.coins });
    $('foods').replaceChildren(...Object.entries(DISHES).map(([id, { price }]) => { const b = document.createElement('button'), s = document.createElement('small'); s.textContent = t('ui.nCoins', { n: price }); b.append(t(`hotel.dishes.${id}`), s); b.dataset.food = id; b.disabled = price > data.coins; return b; }));
    $('fridge').hidden = false; ($('foods').querySelector('button:enabled') ?? $('food-no')).focus({ preventScroll: true });
  }
  function stepIn(h, x, z, tilt) {
    inside = h; resting = null; sound.door(); input.usedJump(); input.actions.clear(); speed = 0;
    Object.assign(body, { x, z, y: body.floor(x, z, .7), vy: 0, grounded: true }); sunny();
    viewY = 0; heading = Math.PI; yaw = 0; pitch = tilt; shown = 3;
  }
  function goOut() {
    const h = inside; inside = null; resting = null; spot.leave(); settle(); sound.door(); input.usedJump(); speed = 0;
    viewY = body.y; heading = h[2] * Math.PI / 2; yaw = heading; pitch = .3; shown = 3;
  }
  function openFridge() {
    home.wide = choosing = true; pause(true); sound.tap(); $('food-title').textContent = t('home.title'); $('food-no').textContent = t('home.close');
    const left = Object.keys(FOODS).filter(id => !home.eaten.has(id));
    $('food-note').textContent = t(left.length ? 'home.choose' : 'home.empty');
    $('foods').replaceChildren(...left.map(id => { const b = document.createElement('button'); b.textContent = t(`home.foods.${id}`); b.dataset.food = id; return b; }));
    $('fridge').hidden = false; ($('foods').firstElementChild ?? $('food-no')).focus({ preventScroll: true });
  }
  function closeFridge(id) {
    if (!choosing) return;
    choosing = home.wide = false; $('fridge').hidden = true; pause(false); input.actions.clear();
    if (spot === hotel) { const price = DISHES[id]?.price; if (price && price <= data.coins) { data.coins -= price; showCoins(); keep(); sound.till(); hotel.eat(id, hero); heading = 0; } return; }
    if (id && !home.eaten.has(id)) { home.eat(id, hero); heading = 0; }
  }
  $('foods').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) closeFridge(b.dataset.food); });
  $('food-no').addEventListener('click', () => closeFridge());
  function indoors(dt, d, amount) {
    aim = null; point();
    const w = spot.walker, busy = spot === home ? home.meal : spot.busy; if (busy && spot === temple) heading = Math.PI;
    walk(d, busy ? 0 : amount, dt, w); hero.root.position.x += spot.at.x; hero.root.position.z += spot.at.z;
    const id = home.meal?.id, what = spot.update(dt);
    if (what === 'serve') sound.tap();
    if (what === 'bite') FOODS[id]?.drink ? sound.sip() : sound.munch();
    if (what === 'bell') sound.bell();
    if (what === 'done') { sound.good(); toast(t(spot === home ? `home.after.${id}` : spot === hotel ? 'hotel.done' : 'temple.done')); }
    hero.root.visible = true; const at = spot !== home && spot.view();
    if (at) {
      const [a, b] = at, wide = camera.aspect < 1 ? 1.25 : 1; to.set(b[0] + (a[0] - b[0]) * wide + spot.at.x, a[1], b[2] + (a[2] - b[2]) * wide + spot.at.z); from.set(b[0] + spot.at.x, b[1], b[2] + spot.at.z);
      camera.position.copy(to); camera.lookAt(from); return;
    }
    pitch = Math.max(spot === temple ? .12 : .3, pitch); const reach = Math.min(distance, 8.5);
    from.set(w.x, viewY + 2.3, w.z);
    to.set(from.x + Math.sin(yaw) * Math.cos(pitch) * reach, from.y + Math.sin(pitch) * reach, from.z + Math.cos(yaw) * Math.cos(pitch) * reach);
    if (spot === temple) to.lerpVectors(from, to, Math.max(.2, clearPath(temple.solids, from, to))); // The shrine must not hide the player.
    from.x += spot.at.x; from.z += spot.at.z; to.x += spot.at.x; to.z += spot.at.z;
    camera.position.copy(to); camera.lookAt(from);
  }

  // Riding in a bus. The player sits on a seat, and the view stays inside.
  let riding = null, facing = 0;
  const settled = () => { const s = buses.seat(riding, friends.room.on ? friends.room.id : 0); Object.assign(body, { x: riding.x, y: 0, z: riding.z, vy: 0, grounded: true }); hero.root.position.set(s.x, s.y, s.z); hero.root.rotation.y = heading = s.heading; hero.root.visible = !model; return s; };
  function getOn(b) {
    riding = b; if (b.halt > 0) b.halt = Math.max(b.halt, 1.5); sound.board(); speed = 0; input.usedJump(); $('jump').hidden = true;
    hero.root.scale.setScalar(.8); hero.sit(); facing = settled().heading; yaw = facing + Math.PI; pitch = .3; toast(t('bus.hint')); showKeys();
  }
  function getOff() {
    // The door is on the left. Buses move people they touch to the closest free side.
    const a = riding.root.rotation.y, spot = new Walker(solids, riding.x + Math.cos(a) * 1.5, riding.z - Math.sin(a) * 1.5);
    buses.nudge(spot); if (spot.hits(spot.x, spot.y, spot.z).length) return toast(t('ui.noRoom'));
    Object.assign(body, { x: spot.x, y: spot.y, z: spot.z, vy: 0, grounded: true }); viewY = body.y; riding = null; shown = 3; speed = 0; pitch = .28;
    hero.root.scale.setScalar(1); input.usedJump(); $('jump').hidden = false; sound.door(); showKeys();
  }
  function aboard() {
    aim = null; point();
    const s = settled(), a = s.heading, gx = Math.sin(a), gz = Math.cos(a), reach = 3.9;
    yaw += Math.atan2(Math.sin(a - facing), Math.cos(a - facing)); facing = a; pitch = T.MathUtils.clamp(pitch, -.1, .6);
    from.set(s.x, 3.55, s.z);
    const x = s.x + Math.sin(yaw) * Math.cos(pitch) * reach - riding.x, z = s.z + Math.cos(yaw) * Math.cos(pitch) * reach - riding.z;
    const side = T.MathUtils.clamp(x * gz - z * gx, -1.75, 1.75), along = T.MathUtils.clamp(x * gx + z * gz, -6.1, 5.6);
    camera.position.set(riding.x + gx * along + gz * side, T.MathUtils.clamp(3.55 + Math.sin(pitch) * reach, 2.9, 4.35), riding.z + gz * along - gx * side); camera.lookAt(from);
  }

  // Buying and wearing things at a mall.
  let buying = null;
  const wearing = () => data.look.items;
  function redress() {
    const old = hero.root, next = new Character(wear(data.look));
    old.parent.add(next.root); next.root.position.copy(old.position); next.root.rotation.copy(old.rotation); next.root.scale.copy(old.scale);
    hero.remove(); hero = next; if (driving || riding || lifted) hero.sit();
    keep(); friends.room.changedLook();
  }
  const goodsButton = (id, note) => {
    const b = document.createElement('button'), icon = document.createElement('i'), what = document.createElement('span'), price = document.createElement('b');
    icon.textContent = ITEMS[id].icon; what.textContent = t(`mall.items.${id}`); price.textContent = note; b.dataset.item = id; b.append(icon, what, price); return b;
  };
  function goods(note = t('mall.pick')) {
    $('mall-title').textContent = t(`stops.${['kaders', 'shoba', 'hilight'][buying.i]}`); $('mall-coins').textContent = data.coins.toLocaleString('en-IN'); $('mall-note').textContent = note;
    $('goods').replaceChildren(...SOLD[buying.i].map(id => {
      const own = data.owned.includes(id), on = wearing().includes(id), b = goodsButton(id, own ? t(on ? 'mall.off' : 'mall.wear') : t('mall.buy', { n: ITEMS[id].price }));
      b.className = own ? 'own' : ITEMS[id].price > data.coins ? 'dear' : ''; return b;
    }));
  }
  function goShopping(i) { buying = { i }; pause(true); sound.door(); goods(); $('mall').hidden = false; $('goods').scrollTop = 0; $('goods').firstElementChild.focus({ preventScroll: true }); }
  function endShopping() { if (!buying) return; buying = null; $('mall').hidden = true; pause(false); input.actions.clear(); }
  $('goods').addEventListener('click', e => {
    const id = e.target.closest('button')?.dataset.item; if (!id || !buying) return;
    const { price } = ITEMS[id], item = t(`mall.items.${id}`); let note;
    if (!data.owned.includes(id)) {
      if (price > data.coins) { sound.sad(); return goods(t('mall.short', { n: price - data.coins })); }
      data.coins -= price; data.owned.push(id); sound.till(); note = t('mall.bought', { item }); showCoins();
    } else sound.tap();
    data.look = { ...data.look, items: putOn(wearing(), id) }; redress(); goods(note);
    $('goods').querySelector(`[data-item=${id}]`).focus({ preventScroll: true });
  });
  $('mall-no').addEventListener('click', endShopping);

  let talking = null, offer = null;
  const pause = on => { input.enabled = !on; if (on) { input.reset(); input.usedJump(); speed = 0; } };
  // Everyone has their own voice. Friends get theirs from their made-up name.
  const VOICE = { raman: [.85], suresh: [1], gopi: [1.08], unni: [1.75, 1.08], kuttan: [.9, .95], leela: [1.45], sarasu: [1.35, 1.05], ammini: [1.55], vasu: [.75, .85], paru: [1.25, .82],
    Anu: [1.5], Joseph: [.9], Fathima: [1.4], Biju: [1.05], Meera: [1.6], Rahul: [1.12], Lakshmi: [1.3, .95], Hari: [.98], thoma: [.8, .95], mariamma: [1.35], appu: [1.7, 1.05], chandran: [.85], krishnan: [.95, .95], devaki: [1.35], bindu: [1.3] };
  const RECORDED = { Anu: 'w1', Meera: 'w1', Fathima: 'w2', Lakshmi: 'w2', Joseph: 'm1', Rahul: 'm1', Biju: 'm2', Hari: 'm2' };
  const say = (text, who, line) => {
    const n = [...String(who)].reduce((n, c) => n + c.charCodeAt(0), 0);
    speak(text, getLang(), ...(VOICE[who] ?? [.85 + n % 8 * .1, 1]).concat(1).slice(0, 2), `${who in VILLAGERS ? who : RECORDED[who] ?? ['w1', 'm1', 'w2', 'm2'][n % 4]}/${line}`);
  };
  function talk(v) {
    const said = missions.talk(v.id);
    talking = v.id; offer = said.offer; pause(true); sound.tap();
    $('who').textContent = name(v.id); $('words').textContent = said.text; say(said.text, v.id, said.line);
    $('yes').textContent = offer ? t('mission.help', { n: offer.coins }) : t('mission.bye'); $('no').hidden = !offer;
    $('talk').hidden = false; $('yes').focus({ preventScroll: true });
  }
  function endTalk(help) {
    if (!talking) return;
    talking = null; hush(); $('talk').hidden = true; pause(false); input.actions.clear();
    if (help && offer) { missions.accept(offer.id, found.size); toast(t(`story.${offer.id}.goal`)); if (missions.ready) toast(t('mission.already', { name: name(offer.from) })); }
    offer = null;
  }
  $('yes').addEventListener('click', () => endTalk(true));
  $('no').addEventListener('click', () => endTalk(false));

  function showMissions() {
    if (driving && Math.abs(auto.speed) > 2) return toast(t('ui.stopMissions'));
    pause(true);
    const level = levelOf(data.xp);
    $('m-level').textContent = t('mission.next', { level, n: xpFor(level + 1) - data.xp, next: level + 1 });
    $('m-list').replaceChildren(...MISSIONS.map(m => {
      const li = document.createElement('li'), left = document.createElement('div'), note = document.createElement('small'), state = document.createElement('em');
      const done = data.done.includes(m.id), now = missions.mission === m;
      left.textContent = t(`story.${m.id}.title`); note.textContent = done || now ? t(`story.${m.id}.goal`) : t('mission.ask', { name: name(m.from) }); left.append(note);
      state.textContent = done ? t('mission.done') : now ? t('ui.of', { have: missions.have(), need: missions.need() }) : level < (m.level ?? 1) ? t('mission.level', { n: m.level }) : t('ui.nCoins', { n: m.coins });
      li.className = done ? 'done' : now ? 'now' : ''; li.append(left, state);
      return li;
    }));
    $('m-drop').hidden = !missions.active; $('missions').hidden = false; $('m-close').focus({ preventScroll: true });
  }
  function hideMissions() { $('missions').hidden = true; pause(false); input.actions.clear(); }
  $('level').addEventListener('click', () => { $('level').blur(); if (playing && !working && !crafting && !talking && !choosing && !buying) showMissions(); });
  $('m-close').addEventListener('click', hideMissions);
  $('m-drop').addEventListener('click', () => { missions.drop(); hideMissions(); });
  addEventListener('keydown', e => { if (e.code !== 'Escape') return; if (talking) endTalk(false); else if (choosing) closeFridge(); else if (buying) endShopping(); else if (!$('missions').hidden) hideMissions(); });
  const showSound = () => { $('mute').textContent = t(data.sound ? 'ui.soundOn' : 'ui.soundOff'); sound.mute(!data.sound); setVoices(data.sound); };
  $('mute').addEventListener('click', () => { data.sound = !data.sound; showSound(); keep(); $('mute').blur(); });
  showSound();

  // Words that depend on what is going on. The rest are filled in by setLang.
  const showKeys = () => { $('keys').textContent = t(driving ? 'ui.keysDrive' : riding ? 'bus.keys' : lifted ? 'ride.keys' : 'ui.keysWalk'); };
  function words() {
    showKeys(); showSound();
    $('message').textContent = t('ui.intro');
    $('progress').hidden = !data.xp && !data.done.length;
    $('progress').textContent = t('ui.progress', { level: levelOf(data.xp), coins: data.coins.toLocaleString('en-IN'), done: data.done.length, all: MISSIONS.length });
    $('full').textContent = t(document.fullscreenElement ? 'ui.exitFull' : 'ui.full');
    for (const b of $('lang').children) b.setAttribute('aria-pressed', b.dataset.lang === getLang());
  }
  $('lang').addEventListener('click', e => { const l = e.target.dataset.lang; if (l) { setLang(data.lang = l); words(); friends.relabel(); onam.label(); keep(); } });

  // The menu always shows a sunny morning. The real time and weather come back when you play.
  function openMenu() {
    if (working || crafting || water.mode || talking || choosing || buying || !$('missions').hidden) return;
    if (driving && Math.abs(auto.speed) > 2) return toast(t('ui.stopMenu'));
    if (driving) auto.speed = 0;
    playing = false; pause(true); $('hud').hidden = true; $('start').hidden = false; friends.menu(false);
    endShow(); spot.stop(); sunny();
    words(); keep();
  }
  function closeMenu() {
    if (!inside) settle();
    $('start').hidden = true; $('hud').hidden = false; playing = true; pause(false); input.actions.clear(); play.blur(); sound.unlock();
  }
  $('menu').addEventListener('click', () => { $('menu').blur(); openMenu(); });

  // Choosing a look. A copy of the character stands beside the paddy field while you choose.
  let model = null, trying = null, turn = 0;
  function tryOn(look) {
    trying = look; model?.remove();
    model = new Character(wear(look)); model.root.position.set(MIRROR.x, 0, MIRROR.z); scene.add(model.root);
    for (const b of $('rows').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.own ? look.items.includes(b.dataset.own) : String(look[b.dataset.part]) === b.dataset.value);
  }
  function openLook() {
    const names = { hair: 'hairs', face: 'faces', clothes: 'outfits', extra: 'extras' };
    $('rows').replaceChildren(...Object.keys(CHOICES).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).map(part => {
      const row = document.createElement('div'), title = document.createElement('h3'), list = document.createElement('div');
      title.textContent = t(`look.${part}`); list.className = 'picks'; list.setAttribute('role', 'group'); list.setAttribute('aria-label', title.textContent);
      list.append(...CHOICES[part].map((v, i) => {
        const b = document.createElement('button');
        b.dataset.part = part; b.dataset.value = v;
        if (names[part]) b.textContent = t(`look.${names[part]}.${v}`);
        else { b.className = 'swatch'; b.style.background = `#${(part === 'skin' ? SKIN : COLOR)[i].toString(16).padStart(6, '0')}`; b.setAttribute('aria-label', t('look.choice', { what: title.textContent, n: i + 1 })); }
        b.addEventListener('click', () => tryOn({ ...trying, [part]: v }));
        return b;
      }));
      row.append(title, list);
      return row;
    }));
    if (data.owned.length) { // Things bought at the malls can be put on and taken off here too.
      const row = document.createElement('div'), title = document.createElement('h3'), list = document.createElement('div'); title.textContent = t('mall.mine'); list.className = 'picks';
      list.append(...data.owned.map(id => { const b = document.createElement('button'); b.dataset.own = id; b.textContent = `${ITEMS[id].icon} ${t(`mall.items.${id}`)}`; b.addEventListener('click', () => tryOn({ ...trying, items: putOn(trying.items, id) })); return b; }));
      row.append(title, list); $('rows').prepend(row);
    }
    $('start').hidden = true; $('look').hidden = false; $('rows').scrollTop = 0; turn = 0;
    for (const b of buses.all) b.root.visible = false;
    auto.root.visible = false; tryOn({ ...data.look });
  }
  function closeLook() {
    data.look = tidy(trying); model.remove(); model = null;
    for (const b of buses.all) b.root.visible = true;
    auto.root.visible = true; $('look').hidden = true; $('start').hidden = false;
    redress();
  }
  $('dress').addEventListener('click', openLook);
  $('look-done').addEventListener('click', closeLook);
  $('look-random').addEventListener('click', () => tryOn({ ...surprise(), items: trying.items }));

  // Frames the view so the scene sits clear of the card on top of it.
  function menuView(dt, time) {
    const tall = camera.aspect < 1, aim = to.set(0, 0, 0);
    if (model) {
      turn += dt;
      model.root.rotation.y = -Math.PI / 2 + Math.sin(turn * .8) * .9; model.animate(0, true, dt);
      const gap = tall ? 9 : 7;
      camera.position.set(MIRROR.x - gap, 2.6, MIRROR.z); aim.set(MIRROR.x, tall ? -1.7 : 1.7, MIRROR.z + (tall ? 0 : 2));
    } else {
      const sway = Math.sin(time * .12) * 1.6;
      if (tall) { camera.position.set(4 + sway, 8.5, 9); aim.set(-3, -3.5, -9); }
      else { camera.position.set(3 + sway, 7, 6.5); aim.set(-7.5, 2, -10); }
    }
    camera.lookAt(aim);
  }

  // Riding with a friend. A room has one auto: the first person in it drives, and the others can only sit and get out.
  let pilot = null, lifted = false, stood = null;
  const water = new Backwater({
    scene, camera, sound, hero: () => hero, earn: n => { if (n) earn(n); keep(); }, count: event => missions.count(event),
    toast, room: () => friends.room, send: a => friends.room.send({ t: 'r', a }), where: id => friends.shown.get(id)?.mode === MODES.row ? friends.shown.get(id).x : -99,
    name: id => { const p = friends.room.players.get(id); return p ? nameOf(p) : id === friends.room.id ? t('friend.me') : ''; },
    enter() { pause(true); friends.menu(false); document.body.classList.add('working'); $('act').hidden = $('job').hidden = true; $('toast').classList.remove('on'); },
    leave() { document.body.classList.remove('working'); pause(false); input.actions.clear(); shown = 3; viewY = body.y; hero.root.rotation.set(0, heading, 0); resize(); }
  });
  const buttons = () => { $('jump').hidden = driving || lifted; $('horn').hidden = $('speed').hidden = !driving; $('act').classList.toggle('bar', driving); showKeys(); };
  // Puts the player beside the auto. Returns false if there is nowhere to stand.
  function stepOut() {
    const spot = auto.exit(body); if (!spot) return false;
    driving = lifted = false; Object.assign(body, spot, { vy: 0, grounded: true });
    viewY = body.y; heading = auto.heading; speed = 0; shown = 3;
    scene.add(hero.root); hero.root.scale.setScalar(1); input.usedJump(); buttons(); return true;
  }
  function share(dt) {
    const p = friends.pilot, mine = driving && p && friends.room.id < p.id;
    if (driving && p && !mine) { // They were first, so this player steps out.
      job.cancel(); auto.speed = 0; if (!stepOut()) { auto.toRoad(); stepOut(); } toast(t('ride.taken', { name: nameOf(p) }));
    }
    if (p && !mine) {
      if (pilot == null) { auto.unpark(); job.cancel(); }
      const f = friends.shown.get(p.id); pilot = p.id; stood = p.state;
      if (f) auto.follow(f.x, f.z, f.heading, f.speed, dt);
    } else if (pilot != null) { // The driver got out or left, so it stands where they stopped.
      pilot = null; auto.follow(stood[0], stood[2], stood[3], 0, 0); auto.park(); if (!lifted) auto.nudge(outside);
    }
    const back = friends.back; job.squeeze(driving ? back.length : 0);
    if (!lifted) return;
    const seat = back.indexOf(friends.room.on ? friends.room.id : 0);
    if (seat >= BACK && stepOut()) return toast(t('ride.full')); // Three got in at the same moment.
    sitBack(hero, Math.min(seat, BACK - 1)); Object.assign(body, { x: auto.x, y: 0, z: auto.z, vy: 0, grounded: true }); viewY = 0;
  }

  let onam, sent = -1;
  const friends = new Friends({
    scene, data, keep, toast, sound, say, play: () => { $('friends').hidden = true; closeMenu(); }, aboard: () => !!riding, auto, boat: boatOf, water, driving: () => driving, lifted: () => lifted, seat: (x, z, id) => buses.seat(buses.nearest(x, z).b, id),
    state: () => water.mode === 'race' ? [...water.state(), MODES.row] : lifted ? [auto.x, 0, auto.z, auto.heading, 0, MODES.back] : driving ? [auto.x, 0, auto.z, auto.heading, auto.speed, MODES.drive] : riding ? [riding.x, 1, riding.z, riding.root.rotation.y, 0, MODES.ride] : resting && !inside ? [resting.x, resting.y, resting.z, resting.turn, 0, MODES.sit] : [body.x, body.y, body.z, inside ? Math.PI / 2 * inside[2] : heading, playing && !inside ? speed : 0, working || crafting || water.mode ? MODES.work : playing ? swimming ? MODES.swim : MODES.walk : MODES.menu],
    world: () => { const { hour, wet, raining, left } = away ?? sky; return { hour, wet, raining, left, buses: buses.all.map(b => b.s), auto: [auto.x, auto.z, auto.heading].map(v => Math.round(v * 100) / 100) }; },
    race: all => water.news(all), onam: () => onam, contest: all => { const c = onam.contest; if (!all && c.version === sent) return; sent = c.version; return c.pack(); },
    setWorld: ({ hour, wet, raining, left, buses: at, auto: [x, z, turn] }) => {
      // Everyone sees the parked auto in the same place as the host does.
      if (!driving && friends.pilot == null && pilot == null && Math.hypot(auto.x - x, auto.z - z) > .6) { job.cancel(); auto.follow(x, z, turn, 0, 0); auto.park(); if (!lifted) auto.nudge(outside); }
      const s = away ?? sky, gap = Math.abs(hour - s.hour);
      if (gap > .15 && gap < 23.85) s.hour = hour;
      if (Math.abs(wet - s.wet) > .4) s.wet = wet;
      Object.assign(s, { raining, left }); buses.follow(at);
    }
  });
  onam = new Onam({
    scene, canvas, camera, data, sound, toast, room: () => friends.room, earn: n => { if (n) earn(n); keep(); }, send: a => friends.room.send({ t: 'o', a }),
    enter(seat) { crafting = true; pause(true); friends.menu(false); $('act').hidden = $('job').hidden = true; $('toast').classList.remove('on'); Object.assign(body, { x: seat.x, y: 0, z: seat.z, vy: 0, grounded: true }); viewY = 0; heading = seat.turn; },
    leave() { crafting = false; pause(false); input.actions.clear(); shown = 3; yaw = -Math.PI / 2; resize(); }
  });
  const herd = new Elephants(scene, { sound, toast: (key, vars) => toast(t(key, vars)), earn, count: event => missions.count(event) }), waves = new Waves(scene);
  const zoo = new Zoo(scene, { sound, toast: key => toast(t(key)), see: i => missions.see(i), present }), cascade = new Falls(scene);
  const pooram = new Pooram({
    scene, sound, toast, count: event => missions.count(event), earn, lookUp() { pitch = -.15; yaw = 0; },
    enter() { crafting = true; pause(true); friends.menu(false); document.body.classList.add('working'); $('act').hidden = $('job').hidden = true; $('toast').classList.remove('on'); },
    leave() { crafting = false; document.body.classList.remove('working'); pause(false); input.actions.clear(); shown = 3; }
  });
  function openFriends() { $('start').hidden = true; $('friends').hidden = false; $('friends').scrollTop = 0; friends.paint(); }
  $('friends-open').addEventListener('click', openFriends);
  $('f-close').addEventListener('click', () => { $('friends').hidden = true; $('start').hidden = false; });

  const nearAuto = () => !swimming && !driving && !lifted && body.grounded && Math.hypot(body.x - auto.x, body.z - auto.z) < 4.6;
  function use() {
    if (near()?.id === 'seat') return sitDown(near().seat);
    if (near()?.id === 'up') return standUp();
    if (inside) { const n = near()?.id; if (n === 'fridge') openFridge(); else if (n === 'sit') openMeals(); else if (n === 'out') goOut();
      else if (n === 'pray') { temple.pray(hero); speed = 0; heading = Math.PI; } else if (n === 'bell') { temple.ring(); sound.bell(); } else if (n === 'lamp') { sound.pick(); if (temple.light()) toast(t('temple.lit')); } return; }
    if (riding) { if (near()) getOff(); return; }
    if (lifted) { if (near()) { if (stepOut()) sound.door(); else toast(t('ui.noRoom')); } return; }
    if (driving) {
      if (Math.abs(auto.speed) > 2) return toast(t('ui.stopOut'));
      auto.park();
      if (!stepOut()) { auto.unpark(); return toast(t('ui.noRoom')); }
      job.leave();
    } else if (near()?.id === 'person') return talk(near().v);
    else if (near()?.id === 'shop') return startShift();
    else if (near()?.id === 'onam') return onam.join();
    else if (near()?.id === 'house') return goIn(near().h);
    else if (near()?.id === 'temple') return goPray(near().s);
    else if (near()?.id === 'hotel') return goDine(near().h);
    else if (near()?.id === 'bath') return bathe();
    else if (near()?.id === 'bus') return getOn(near().b);
    else if (near()?.id === 'mall') return goShopping(near().i);
    else if (near()?.id === 'race' || near()?.id === 'fish') return water.start(near().id);
    else if (['leaves', 'feed', 'wash'].includes(near()?.id)) { herd.use(near()); return; }
    else if (near()?.id === 'animal') return zoo.use(near());
    else if (['kudam', 'fire'].includes(near()?.id)) return pooram.use(near());
    else if (near()?.id === 'lift') { lifted = true; speed = 0; auto.shell.add(hero.root); hero.sit(); sound.board(); toast(t('ride.hint')); }
    else if (near()?.id === 'auto') {
      driving = true; auto.unpark(); job.start();
      auto.shell.add(hero.root);
      hero.root.scale.setScalar(.8); hero.root.position.set(0, .72, .5); hero.root.rotation.y = 0;
      hero.sit();
    } else return;
    input.usedJump();
    buttons();
  }

  // The arrow beside the task. It turns with the view, so up always means straight ahead.
  let aim = null;
  function point() {
    $('way').classList.toggle('on', !!aim); if (!aim) return;
    const x = aim.x - body.x, z = aim.z - body.z, ahead = -x * Math.sin(yaw) - z * Math.cos(yaw), right = x * Math.cos(yaw) - z * Math.sin(yaw);
    $('way').style.transform = `rotate(${Math.atan2(right, ahead).toFixed(2)}rad)`;
  }
  // In the auto the arrow follows the road: towards the next corner, and then the stop itself.
  const alongRoad = () => job.path?.points.find((p, i) => i && Math.hypot(p[0] - auto.x, p[1] - auto.z) > 9) ?? [job.stop.x, job.stop.z];

  function hud() {
    const at = driving ? auto : { x: body.x, z: body.z, heading }, on = job.state !== 'off', unseen = PLACES.filter(p => !found.has(p)).sort((a, b) => Math.hypot(a.x - at.x, a.z - at.z) - Math.hypot(b.x - at.x, b.z - at.z))[0];
    const goal = missions.target(at.x, at.z, people.where) ?? (missions.mission?.event === 'feed' ? herd.goal(at.x, at.z) : null) ?? (missions.mission?.event === 'trip' && !driving ? auto : missions.mission?.event === 'places' ? unseen : null) ?? null;
    map.draw(at.x, at.z, at.heading, on && job.path, on && job.stop, goal, friends.where());
    $('sky').textContent = away ? Object.assign(Object.create(sky), away).label : sky.label;
    $('act').hidden = !(driving ? Math.abs(auto.speed) < 2 : near());
    $('act').textContent = driving ? t('ui.out') : near() ? t(near().label) : '';
    if (riding) {
      aim = null; const here = buses.at(riding), next = buses.next(riding); $('job').hidden = false; $('job').classList.remove('late'); $('time').hidden = $('fare').hidden = $('bar').hidden = true;
      $('task').textContent = t(here ? 'bus.here' : 'bus.next', { stop: t(`stops.${here || next.name}`) }); $('far').textContent = here ? '' : t('ui.metres', { n: Math.round(next.d) });
      return;
    }
    if (lifted) {
      const p = friends.room.players.get(pilot); aim = null; $('job').hidden = false; $('job').classList.remove('late'); $('time').hidden = $('fare').hidden = $('bar').hidden = true;
      $('task').textContent = p ? t('ride.with', { name: nameOf(p) }) : t('ride.alone'); $('far').textContent = ''; return;
    }
    const m = missions.mission, mine = m && !(driving && on) && job.state !== 'ride', next = on || m || inside ? null : missions.offer(at.x, at.z, people.where);
    aim = inside ? null : mine || next ? goal ?? next : on && driving ? (([x, z]) => ({ x, z }))(alongRoad()) : on ? auto : null;
    $('job').hidden = !on && !mine && !next;
    if (next) { // No mission yet, so show the way to someone who has one.
      $('job').classList.remove('late'); $('task').textContent = t('mission.nextTask', { name: name(next.id) }); $('far').textContent = t('ui.metres', { n: Math.round(next.d) });
      $('time').hidden = $('fare').hidden = $('bar').hidden = true; return;
    }
    if (driving) $('speed').firstElementChild.textContent = Math.round(Math.abs(auto.speed) * 2.5);
    if (mine) {
      $('job').classList.toggle('late', !!m.seconds && !missions.ready && missions.active.time < 10);
      $('task').textContent = missions.ready ? t('mission.goBack', { name: name(m.from) }) : t(`story.${m.id}.goal`);
      $('far').textContent = goal ? t('ui.metres', { n: Math.round(Math.hypot(goal.x - at.x, goal.z - at.z)) }) : '';
      $('time').hidden = $('fare').hidden = $('bar').hidden = false;
      $('time').textContent = m.seconds && !missions.ready ? t('ui.seconds', { n: Math.ceil(missions.active.time) }) : t('ui.of', { have: missions.have(), need: missions.need() });
      $('fare').textContent = t('ui.nCoins', { n: m.coins });
      $('bar').firstElementChild.style.width = `${missions.have() / missions.need() * 100}%`;
      return;
    }
    if (!on) return;
    $('job').classList.remove('late');
    const ride = job.state === 'ride', left = Math.max(0, Math.ceil(job.time));
    $('task').textContent = !driving ? t('job.getIn') : t(ride ? 'job.take' : 'job.pickup', { name: name(job.name), stop: t(`stops.${job.stop.name}`) });
    $('far').textContent = t('ui.metres', { n: Math.round(job.path?.length ?? 0) });
    $('time').hidden = $('fare').hidden = $('bar').hidden = !ride;
    if (!ride) return;
    $('job').classList.toggle('late', job.time <= 0);
    $('time').textContent = job.time > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : t('job.late');
    $('fare').textContent = t('ui.nCoins', { n: job.fare });
    $('bar').firstElementChild.style.width = `${Math.max(0, job.time / job.limit) * 100}%`;
  }

  const outside = body; let area = '', swimming = false, strokeAt = 0, told = false;
  // The places with a greeting of their own.
  const areaAt = (x, z) => z > GATE ? 'welcome' : x > PARK.x0 && z < -171 ? 'inZoo' : z < GROUND ? 'inPooram' : x < VALLEY.x1 && z > VALLEY.z0 && z < VALLEY.z1 ? 'inFalls' : z > VILLAGE.z0 ? '' : x < BEACH ? 'inChavakkad' : x > YARD.x0 && z > YARD.z0 ? 'inAnakotta' : '';
  const ripple = new T.Mesh(new T.RingGeometry(.8, 1, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); ripple.visible = false; scene.add(ripple);
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(scale);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 68 : 55; // Portrait needs a taller view to see the sides.
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  function walk(d, amount, dt, body = outside) {
    if (resting) { if (amount > .3 || input.wantsJump()) standUp(); else { rest(); return; } }
    let target = amount * (d.run ? 12 : 7);
    const level = body === outside ? waterAt(body.x, body.z) : null, was = swimming; swimming = level !== null && body.y < level - .4;
    if (swimming) target *= .62; else if (body === outside && isMuddy(body.x, body.z) && body.y < .3) target *= .55;
    if (swimming && !was) { sound.splash(); if (!told) { told = true; toast(t('ui.swim')); } }
    speed += (target - speed) * Math.min(1, dt * 12);
    if (amount > .05) {
      const wanted = yaw + Math.PI + Math.atan2(-d.x, d.y);
      heading += Math.atan2(Math.sin(wanted - heading), Math.cos(wanted - heading)) * Math.min(1, dt * 14);
    }
    if (playing && input.wantsJump() && body.jump()) input.usedJump();
    body.move(Math.sin(heading) * speed, Math.cos(heading) * speed, dt);

    viewY += (body.y - viewY) * (body.grounded ? Math.min(1, dt * 18) : 1);
    ripple.visible = swimming;
    if (swimming) {
      hero.swim(body.x, body.z, level, heading, speed, dt); strokeAt -= speed * dt; if (strokeAt < 0) { strokeAt = 4.5; sound.paddle(); }
      const k = performance.now() / 1400 % 1; ripple.position.set(body.x, level + .03, body.z); ripple.scale.setScalar(1 + k * 1.6); ripple.material.opacity = (1 - k) * .55; return;
    }
    hero.root.position.set(body.x, viewY, body.z);
    hero.root.rotation.y = heading;
    hero.animate(speed, body.grounded, dt);
  }

  function world(dt) {
    const seen = water.mode ? water.at : working ? { x: -4, z: -4 } : model ? MIRROR : inside && playing ? spot.at : away ? { x: 0, z: -4 } : body;
    sky.update(away ? 0 : dt, seen.x, seen.z);
    const others = working || riding || lifted || water.mode ? [] : [{ x: body.x, z: body.z, walking: !driving }];
    if (!driving && pilot == null) others.push({ x: auto.x, z: auto.z, heading: auto.heading, parked: true });
    others.push(...friends.where().filter(f => !f.riding));
    // With friends around, the village keeps going while the menu is open.
    buses.update(playing || friends.room.on ? dt : 0, others, (x, z) => sound.farHorn(1 - Math.hypot(x - body.x, z - body.z) / 60));
    if (!driving && !riding && !lifted) buses.nudge(body);
    people.update(dt, body.x, body.z, talking, speaking());
    // People too far away to make out are not drawn.
    for (const v of people.all) { const p = v.body.root.position; v.body.root.visible = !model && Math.hypot(p.x - seen.x, p.z - seen.z) < (phone ? 62 : 85); if (!playing) v.mark.visible = false; }
    const row = water.mode === 'race';
    friends.update(dt, row ? { x: water.at.x - 5.6, z: water.at.z, top: 4.4 } : inside && playing ? { x: spot.at.x + spot.walker.x, z: spot.at.z + spot.walker.z, top: spot.walker.y + 4.2 } : { x: body.x, z: body.z, top: driving ? 5.4 : lifted ? 6.4 : riding ? 4.1 : body.y + 4.2 });
    share(dt);
    onam.update(dt, sky.night); water.tick(dt); herd.update(dt, seen.x, seen.z); zoo.update(dt, seen.x, seen.z); cascade.update(dt, seen.x, seen.z); pooram.update(dt, seen.x, seen.z, sky.night); if (seen.z < VILLAGE.z0 + 90) waves.update(dt);
    sound.ambience({ wet: sky.wet, night: sky.night, coast: playing && !inside && body.z < VILLAGE.z0 + 25 ? Math.max(0, 1 - Math.max(0, body.x + 66) / 45) : 0, drums: playing && !inside ? pooram.level : 0, water: playing && !inside ? cascade.level(body.x, body.z) : 0, speed: riding ? riding.speed : auto.speed, driving: (driving || lifted || !!riding) && playing });
  }

  function update(dt, time) {
    world(dt);
    if (working) {
      shop.update(dt);
      kada.aim(camera);
      if (shop.open) kada.draw(dt, camera);
      hero.root.visible = false;
      return;
    }
    if (water.mode) return water.update(dt);
    if (crafting) {
      hero.root.visible = true; hero.root.position.set(body.x, 0, body.z); hero.root.rotation.y = heading; hero.animate(0, true, dt);
      return (pooram.on ? pooram : onam).aim(camera);
    }
    if (!playing) {
      hero.root.visible = !model;
      if (riding) facing = settled().heading; else if (resting && !inside) rest();
      else if (!driving && !lifted) { if (swimming) hero.swim(body.x, body.z, waterAt(body.x, body.z) ?? 0, heading, 0, dt); else { hero.root.position.set(body.x, body.y, body.z); hero.root.rotation.y = heading; hero.animate(0, true, dt); } }
      return menuView(dt, time);
    }
    const look = input.look(), d = input.direction(), amount = playing ? Math.min(1, Math.hypot(d.x, d.y)) : 0;
    if (look.active) lookedAt = time;
    yaw -= look.x; pitch = T.MathUtils.clamp(pitch + look.y, -.15, 1.25);
    distance = T.MathUtils.clamp(distance * look.zoom, 4, 16);
    // With a thumb on the arrows, the camera turns to follow.
    if (!driving && !lifted && input.pads.size && time - lookedAt > .6) yaw -= d.x * 1.3 * dt;

    if (playing && input.take('use')) use();
    if (inside) { if (!talking) missions.update(dt, body.x, body.z); indoors(dt, d, amount); if (time - hudAt > .1) { hudAt = time; hud(); } return; }
    if (show) {
      show.t += dt; if (show.t > show.long || show.t > .6 && amount > .3) endShow();
      else {
        show.pose?.(dt, show.t); hero.root.visible = !!show.pose; const [a, b] = show.view(camera.aspect, camera.fov * Math.PI / 180); camera.position.set(...a); camera.lookAt(...b);
        aim = null; point(); if (time - hudAt > .1) { hudAt = time; hud(); } return;
      }
    }
    if (riding) { aboard(); if (!talking) missions.update(dt, body.x, body.z); if (time - hudAt > .1) { hudAt = time; hud(); } return; }
    if (input.take('horn') && driving) sound.horn();
    if (driving || lifted) {
      if (driving) auto.drive(input.drive(), dt);
      if (driving && auto.jammed > 2.5) { auto.toRoad(job.path); toast(t('ui.back')); }
      body.x = auto.x; body.z = auto.z; body.y = viewY = 0;
      // Swing behind the auto, unless the player is looking around.
      const behind = auto.heading - Math.PI - yaw;
      if (time - lookedAt > 1 && Math.abs(auto.speed) > 1) yaw += Math.atan2(Math.sin(behind), Math.cos(behind)) * Math.min(1, dt * 2.6);
    } else walk(d, amount, dt);
    if (playing) { job.update(dt, driving); if (!talking) missions.update(dt, body.x, body.z); }

    const reach = distance + (driving || lifted ? 5.5 : 0);
    from.set(body.x, viewY + (driving || lifted ? 4.2 : 2.9), body.z);
    to.set(from.x + Math.sin(yaw) * Math.cos(pitch) * reach, Math.max(.5, from.y + Math.sin(pitch) * reach), from.z + Math.cos(yaw) * Math.cos(pitch) * reach);
    const clear = Math.max(1.2, clearPath(solids, from, to) * reach);
    shown = clear < shown ? clear : shown + (clear - shown) * Math.min(1, dt * 5);
    point();
    camera.position.copy(from).lerp(to, shown / reach);
    camera.lookAt(from);
    hero.root.visible = driving || lifted || shown > 1.6;

    const here = areaAt(body.x, body.z); if (here !== area) { area = here; if (area && playing) toast(t(`ui.${area}`)); }
    if (playing) for (const p of PLACES) if (!found.has(p) && Math.hypot(body.x - p.x, body.z - p.z) < p.r) {
      found.add(p);
      keep(); missions.count('places');
      toast(found.size === PLACES.length ? t('ui.foundAll') : t('ui.found', { place: t(`places.${p.name}`), n: found.size, all: PLACES.length }));
    }
    if (playing && time - hudAt > .1) { hudAt = time; hud(); }
  }

  // If the phone struggles, lower the resolution first, then turn off shadows.
  let frames = 0, since = 0;
  function tune(raw) {
    if (raw > .25) { frames = since = 0; return; }
    frames++; since += raw;
    if (since < 2.5) return;
    const fps = frames / since;
    frames = since = 0;
    if (fps >= 38) return;
    if (scale > .8) { scale = Math.max(.75, scale * .8); resize(); }
    else if (sky.sun.castShadow) sky.sun.castShadow = false;
  }

  // Leaving the game starts it over, so it asks first. Most browsers do not let a page close its own tab,
  // so a goodbye screen covers everything, and nothing runs behind it.
  const byeScreen = left => {
    $('bye-title').textContent = t(left ? 'ui.bye' : 'ui.exitAsk'); $('bye-note').textContent = t(left ? 'ui.wasReset' : 'ui.exitNote');
    $('bye-yes').hidden = $('bye-no').hidden = left; $('bye-back').hidden = !left;
    $('start').hidden = true; $('bye').hidden = false; $(left ? 'bye-back' : 'bye-no').focus({ preventScroll: true });
  };
  const stay = () => { $('bye').hidden = true; $('start').hidden = false; $('exit').focus({ preventScroll: true }); };
  $('exit').addEventListener('click', () => byeScreen(false));
  $('bye-no').addEventListener('click', stay);
  addEventListener('keydown', e => { if (e.code === 'Escape' && !gone && !$('bye').hidden) stay(); });
  $('bye-yes').addEventListener('click', () => {
    hush(); if (friends.room.status !== 'off') $('f-leave').click();
    gone = true; startOver(data); sound.mute(true); byeScreen(true);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    close();
  });
  // Loading the page again gives a completely new game.
  $('bye-back').addEventListener('click', () => location.reload());

  let last = 0, count = 0, missed = 0;
  renderer.setAnimationLoop(ms => {
    const raw = (ms - last) / 1000; last = ms;
    if (gone) return;
    count++;
    // Behind the menu a phone draws half as often, to save battery.
    if (phone && !playing && !model && count % 2) { missed = raw; return; }
    update(Math.min(.05, Math.max(0, raw + missed)), ms / 1000); missed = 0;
    // The haze hides everything past its far end, so there is no need to draw it.
    const far = inside ? 260 : sky.scene.fog.far + 4; if (Math.abs(camera.far - far) > 1) { camera.far = far; camera.updateProjectionMatrix(); }
    if (phone && (count % 2 || !playing)) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    if (playing) tune(raw);
  });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); renderer.setAnimationLoop(null); fail(t('ui.graphics')); });

  openMenu(); play.hidden = $('dress').hidden = $('friends-open').hidden = $('options').hidden = false;
  const invited = cleanCode(new URLSearchParams(location.search).get('room'));
  if (invited) { const u = new URL(location.href), name = new URLSearchParams(u.hash.slice(1)).get('name'); u.searchParams.delete('room'); u.hash = ''; history.replaceState(null, '', u); $('f-code').value = invited; const called = typedName(name); if (called) { $('f-own').value = called; friends.note = 'called'; } openFriends(); }
  play.addEventListener('click', closeMenu);
  $('act').addEventListener('click', () => { input.actions.add('use'); $('act').blur(); });
  // A click is not sent while another finger holds an arrow, so touches are read here.
  const down = on => $('act').classList.toggle('down', on);
  $('act').addEventListener('touchstart', () => { sound.unlock(); down(true); }, { passive: true });
  $('act').addEventListener('touchcancel', () => down(false));
  $('act').addEventListener('touchend', e => {
    e.preventDefault(); down(false); const p = e.changedTouches[0], r = $('act').getBoundingClientRect();
    if (p.clientX > r.left - 12 && p.clientX < r.right + 12 && p.clientY > r.top - 12 && p.clientY < r.bottom + 12) input.actions.add('use');
  });
  $('horn').addEventListener('pointerdown', e => { e.preventDefault(); sound.unlock(); input.actions.add('horn'); $('horn').classList.add('down'); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) $('horn').addEventListener(t, () => $('horn').classList.remove('down'));
  // iPhones do not offer full screen for games, so the button only appears where it works.
  if (phone && document.fullscreenEnabled) {
    $('full').hidden = false;
    $('full').addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}));
    document.addEventListener('fullscreenchange', words);
  }
  window.gameReady = true;
  if (new URLSearchParams(location.search).has('debug')) window.game = { water, herd, zoo, pooram, swimming: () => swimming, pilot: () => pilot, lifted: () => lifted, friends, onam, home, temple: () => temple, goPray, hotel: () => hotel, goDine, cascade, showing: () => show, resting: () => resting, indoors: () => inside, riding: () => riding, buying: () => buying, openMenu, sky, buses, people, missions, talk, endTalk, earn, near, shop, kada, startShift, leaveShop, auto, job, data, use, body, input, renderer, camera, found, solids, view: () => ({ yaw, pitch, distance, shown, scale, speed }), face: v => { yaw = v; }, step: (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) update(dt, performance.now() / 1000); renderer.render(scene, camera); } };
}

// The village signs are painted once, so the Malayalam font has to be here first. Slow connections go ahead without it.
const fonts = [400, 700].map(w => document.fonts.load(`${w} 20px "Manjari"`, 'മ'));
await Promise.race([Promise.allSettled(fonts), new Promise(r => setTimeout(r, 2500))]);
try { start(); } catch (e) { console.error(e); fail(t('ui.crash')); }
