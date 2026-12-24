import * as T from 'three';
import { Input } from './engine/input.js';
import { Walker, clearPath } from './engine/physics.js';
import * as sound from './engine/sound.js';
import { AutoJob, PEOPLE } from './game/autojob.js';
import { MiniMap } from './game/map.js';
import { MISSIONS, Missions, VILLAGERS, levelOf, xpFor } from './game/missions.js';
import { TeaShop } from './game/teashop.js';
import { TeaShopView } from './game/teashop-view.js';
import { Villagers } from './game/villagers.js';
import { Auto } from './player/auto.js';
import { Character } from './player/character.js';
import { load, save } from './storage.js';
import { Sky } from './world/sky.js';
import { Buses } from './world/traffic.js';
import { PLACES, SPAWN, buildVillage, bus, isWet } from './world/village.js';

const $ = id => document.getElementById(id), play = $('play'), canvas = $('game');
const phone = matchMedia('(pointer: coarse)').matches;

function fail(text) { window.gameError = true; $('start').hidden = false; $('message').textContent = text; play.hidden = true; }

function start() {
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch { return fail('This browser cannot show 3D graphics. Try an up-to-date Chrome, Edge, Firefox or Safari.'); }
  let scale = Math.min(devicePixelRatio || 1, phone ? 1.5 : 2);
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = phone ? T.PCFShadowMap : T.PCFSoftShadowMap;

  const scene = new T.Scene(), camera = new T.PerspectiveCamera(55, 1, .2, 260), data = load();
  const { solids, glow, pools } = buildVillage(scene, phone), sky = new Sky(scene, glow, pools, phone, data.hour);
  const missions = new Missions(data, missionEvent), people = new Villagers(scene, solids, missions), buses = new Buses(scene, solids, bus);
  const body = new Walker(solids, SPAWN.x, SPAWN.z), hero = new Character();
  scene.add(hero.root);
  const auto = new Auto(solids, -2.6, -10, Math.PI);
  scene.add(auto.root);
  const input = new Input(canvas, $('stick'), $('jump')), map = new MiniMap($('map'));

  let yaw = 0, pitch = .28, distance = 9, shown = 9, heading = Math.PI, speed = 0, viewY = 0, playing = false, lookedAt = -9, driving = false, hudAt = 0, saveWarned = false;
  const from = new T.Vector3(), to = new T.Vector3(), found = new Set(PLACES.filter(p => data.places.includes(p.name)));
  let toastTimer;
  function toast(text) { $('toast').textContent = text; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 3200); }

  function keep() {
    data.places = [...found].map(p => p.name); data.hour = sky.hour;
    if (!save(data) && !saveWarned) { saveWarned = true; toast('This browser is blocking saves, so progress will be lost'); }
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
      setTimeout(() => { sound.cheer(); toast(`Level ${level}. You get a bonus of ${bonus} coins`); }, 1500);
    }
    showCoins(); keep();
  }
  function missionEvent(type, m) {
    if (type === 'finished') { sound.cheer(); earn(m.coins); return; }
    if (type === 'picked') sound.pick();
    if (type === 'progress' && m.kind !== 'meet') toast(`${m.title}: ${missions.have()} of ${missions.need()}`);
    if (type === 'ready' && m.kind !== 'meet') toast(`Done. Go back to ${VILLAGERS[m.from].name}`);
    if (type === 'failed') { sound.sad(); toast(`Too slow. Ask ${VILLAGERS[m.from].name} to try again`); }
    keep();
  }

  const job = new AutoJob(scene, auto, {
    board: (name, stop) => { sound.board(); toast(`${name} is going to ${stop}`); },
    paid: ({ name, total, tip, late }) => {
      data.trips++; sound.coins();
      toast(late ? `Late, so ${name} paid half: ${total} coins` : `${name} paid ${total} coins${tip ? `, with a ${tip} coin tip` : ''}`);
      earn(total); missions.count('trip');
    }
  });

  let working = false;
  const shop = new TeaShop(PEOPLE.map(([name]) => name), (type, e) => {
    if (type === 'ready' || type === 'fried') sound.ready();
    else if (type === 'poured') { (e.good ? sound.good : sound.tap)(); kada.hint(e.good ? 'Perfect glass' : e.early ? 'A bit weak. Hold longer next time' : 'Very full. Let go sooner next time'); }
    else if (type === 'spilled') { sound.sad(); kada.hint('Spilled. Let go in the green'); }
    else if (type === 'given') sound.tap();
    else if (type === 'left') { sound.sad(); kada.hint(`${e.name} got tired of waiting`); }
    else if (type === 'served') {
      sound.coins(); earn(e.total); missions.count('served');
      kada.hint(`${e.name} paid ${e.total} coins${e.tip ? `, ${e.tip} of it a tip` : ''}`);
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
    $('sum-coins').textContent = `You earned ${earned} coins${best && data.shifts > 1 ? ', your best shift yet' : ''}`;
    $('sum-more').textContent = `${served} served, ${lost} left waiting, ${perfect} perfect ${perfect === 1 ? 'glass' : 'glasses'}`;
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
  // The closest thing the player can use. A waiting passenger comes before making tea.
  function near() {
    if (driving || !body.grounded) return null;
    const p = people.nearest(body.x, body.z), list = [];
    if (p) list.push({ id: 'person', d: p.d, v: p.v, label: 'Talk' });
    if (nearAuto()) list.push({ id: 'auto', d: Math.hypot(body.x - auto.x, body.z - auto.z) - .8, label: 'Drive' });
    if (job.state !== 'ride' && shopGap() < 4.2) list.push({ id: 'shop', d: shopGap(), label: 'Make tea' });
    return list.sort((a, b) => a.d - b.d)[0] ?? null;
  }

  let talking = null, offer = null;
  const pause = on => { input.enabled = !on; if (on) { input.reset(); input.usedJump(); speed = 0; } };
  function talk(v) {
    const said = missions.talk(v.id);
    talking = v.id; offer = said.offer; pause(true); sound.tap();
    $('who').textContent = v.name; $('words').textContent = said.text;
    $('yes').textContent = offer ? `Help (${offer.coins} coins)` : 'Goodbye'; $('no').hidden = !offer;
    $('talk').hidden = false; $('yes').focus({ preventScroll: true });
  }
  function endTalk(help) {
    if (!talking) return;
    talking = null; $('talk').hidden = true; pause(false); input.actions.clear();
    if (help && offer) { missions.accept(offer.id, found.size); toast(offer.goal); if (missions.ready) toast(`Done already. Talk to ${VILLAGERS[offer.from].name} again`); }
    offer = null;
  }
  $('yes').addEventListener('click', () => endTalk(true));
  $('no').addEventListener('click', () => endTalk(false));

  function showMissions() {
    if (driving && Math.abs(auto.speed) > 2) return toast('Stop before you open the missions');
    pause(true);
    const level = levelOf(data.xp);
    $('m-level').textContent = `Level ${level}. ${xpFor(level + 1) - data.xp} more coins earned for level ${level + 1}.`;
    $('m-list').replaceChildren(...MISSIONS.map(m => {
      const li = document.createElement('li'), left = document.createElement('div'), note = document.createElement('small'), state = document.createElement('em');
      const done = data.done.includes(m.id), now = missions.mission === m;
      left.textContent = m.title; note.textContent = done || now ? m.goal : `Ask ${VILLAGERS[m.from].name}`; left.append(note);
      state.textContent = done ? 'Done' : now ? `${missions.have()} of ${missions.need()}` : level < (m.level ?? 1) ? `Level ${m.level}` : `${m.coins} coins`;
      li.className = done ? 'done' : now ? 'now' : ''; li.append(left, state);
      return li;
    }));
    $('m-drop').hidden = !missions.active; $('missions').hidden = false; $('m-close').focus({ preventScroll: true });
  }
  function hideMissions() { $('missions').hidden = true; pause(false); input.actions.clear(); }
  $('level').addEventListener('click', () => { $('level').blur(); if (playing && !working && !talking) showMissions(); });
  $('m-close').addEventListener('click', hideMissions);
  $('m-drop').addEventListener('click', () => { missions.drop(); hideMissions(); });
  addEventListener('keydown', e => { if (e.code !== 'Escape') return; if (talking) endTalk(false); else if (!$('missions').hidden) hideMissions(); });
  const showSound = () => { $('mute').textContent = data.sound ? 'Sound on' : 'Sound off'; sound.mute(!data.sound); };
  $('mute').addEventListener('click', () => { data.sound = !data.sound; showSound(); keep(); $('mute').blur(); });
  showSound();

  const nearAuto = () => !driving && body.grounded && Math.hypot(body.x - auto.x, body.z - auto.z) < 4.6;
  function use() {
    if (driving) {
      if (Math.abs(auto.speed) > 2) return toast('Stop before you get out');
      auto.park();
      const spot = auto.exit(body);
      if (!spot) { auto.unpark(); return toast('There is no room to get out here'); }
      driving = false; job.leave();
      Object.assign(body, spot, { vy: 0, grounded: true });
      viewY = body.y; heading = auto.heading; speed = 0;
      scene.add(hero.root); hero.root.scale.setScalar(1);
    } else if (near()?.id === 'person') return talk(near().v);
    else if (near()?.id === 'shop') return startShift();
    else if (near()?.id === 'auto') {
      driving = true; auto.unpark(); job.start();
      auto.shell.add(hero.root);
      hero.root.scale.setScalar(.8); hero.root.position.set(0, .72, .5); hero.root.rotation.y = 0;
      hero.sit();
    } else return;
    input.usedJump();
    $('jump').hidden = driving; $('horn').hidden = $('speed').hidden = !driving;
    $('keys').textContent = driving ? 'WASD to drive, Space to brake, H for horn, E to get out' : 'WASD to walk, Shift to run, Space to jump, drag to look';
  }

  function hud() {
    const at = driving ? auto : { x: body.x, z: body.z, heading }, on = job.state !== 'off';
    const goal = missions.target(at.x, at.z, people.where);
    map.draw(at.x, at.z, at.heading, on && job.path, on && job.stop, goal);
    $('sky').textContent = sky.label;
    $('act').hidden = !(driving ? Math.abs(auto.speed) < 2 : near());
    $('act').textContent = driving ? 'Get out' : near()?.label ?? '';
    const m = missions.mission, mine = m && !(driving && on) && job.state !== 'ride';
    $('job').hidden = !on && !mine;
    if (driving) $('speed').firstElementChild.textContent = Math.round(Math.abs(auto.speed) * 2.5);
    if (mine) {
      $('job').classList.toggle('late', !!m.seconds && !missions.ready && missions.active.time < 10);
      $('task').textContent = missions.ready ? `Go back to ${VILLAGERS[m.from].name}` : m.goal;
      $('far').textContent = goal ? `${Math.round(Math.hypot(goal.x - at.x, goal.z - at.z))} m` : '';
      $('time').hidden = $('fare').hidden = $('bar').hidden = false;
      $('time').textContent = m.seconds && !missions.ready ? `${Math.ceil(missions.active.time)} s` : `${missions.have()} of ${missions.need()}`;
      $('fare').textContent = `${m.coins} coins`;
      $('bar').firstElementChild.style.width = `${missions.have() / missions.need() * 100}%`;
      return;
    }
    if (!on) return;
    $('job').classList.remove('late');
    const ride = job.state === 'ride', left = Math.max(0, Math.ceil(job.time));
    $('task').textContent = !driving ? 'Get back in the auto' : ride ? `Take ${job.name} to ${job.stop.name}` : `Pick up ${job.name} at ${job.stop.name}`;
    $('far').textContent = `${Math.round(job.path?.length ?? 0)} m`;
    $('time').hidden = $('fare').hidden = $('bar').hidden = !ride;
    if (!ride) return;
    $('job').classList.toggle('late', job.time <= 0);
    $('time').textContent = job.time > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Late';
    $('fare').textContent = `${job.fare} coins`;
    $('bar').firstElementChild.style.width = `${Math.max(0, job.time / job.limit) * 100}%`;
  }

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

  function walk(d, amount, dt) {
    let target = amount * (d.run ? 12 : 7);
    if (isWet(body.x, body.z) && body.y < .3) target *= .55;
    speed += (target - speed) * Math.min(1, dt * 12);
    if (amount > .05) {
      const wanted = yaw + Math.PI + Math.atan2(-d.x, d.y);
      heading += Math.atan2(Math.sin(wanted - heading), Math.cos(wanted - heading)) * Math.min(1, dt * 14);
    }
    if (playing && input.wantsJump() && body.jump()) input.usedJump();
    body.move(Math.sin(heading) * speed, Math.cos(heading) * speed, dt);

    viewY += (body.y - viewY) * (body.grounded ? Math.min(1, dt * 18) : 1);
    hero.root.position.set(body.x, viewY, body.z);
    hero.root.rotation.y = heading;
    hero.animate(speed, body.grounded, dt);
  }

  function world(dt) {
    sky.update(dt, working ? -4 : body.x, working ? -4 : body.z);
    const others = working ? [] : [{ x: body.x, z: body.z, walking: !driving }];
    if (!driving) others.push({ x: auto.x, z: auto.z, parked: true });
    buses.update(playing ? dt : 0, others, (x, z) => sound.farHorn(1 - Math.hypot(x - body.x, z - body.z) / 60));
    if (!driving) buses.nudge(body);
    people.update(dt, body.x, body.z, talking);
    sound.ambience({ wet: sky.wet, night: sky.night, speed: auto.speed, driving });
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
    const look = input.look(), d = input.direction(), amount = playing ? Math.min(1, Math.hypot(d.x, d.y)) : 0;
    if (look.active) lookedAt = time;
    yaw -= look.x; pitch = T.MathUtils.clamp(pitch + look.y, -.15, 1.25);
    distance = T.MathUtils.clamp(distance * look.zoom, 4, 16);
    // With one thumb on the joystick, the camera turns to follow.
    if (!driving && input.stickId !== null && time - lookedAt > .6) yaw -= d.x * 1.3 * dt;

    if (playing && input.take('use')) use();
    if (input.take('horn') && driving) sound.horn();
    if (driving) {
      auto.drive(input.drive(), dt);
      if (auto.jammed > 2.5) { auto.toRoad(job.path); toast('Back on the road'); }
      body.x = auto.x; body.z = auto.z; body.y = viewY = 0;
      // Swing behind the auto, unless the player is looking around.
      const behind = auto.heading - Math.PI - yaw;
      if (time - lookedAt > 1 && Math.abs(auto.speed) > 1) yaw += Math.atan2(Math.sin(behind), Math.cos(behind)) * Math.min(1, dt * 2.6);
    } else walk(d, amount, dt);
    if (playing) { job.update(dt, driving); if (!talking) missions.update(dt, body.x, body.z); }

    const reach = distance + (driving ? 5.5 : 0);
    from.set(body.x, viewY + (driving ? 4.2 : 2.9), body.z);
    to.set(from.x + Math.sin(yaw) * Math.cos(pitch) * reach, Math.max(.5, from.y + Math.sin(pitch) * reach), from.z + Math.cos(yaw) * Math.cos(pitch) * reach);
    const clear = Math.max(1.2, clearPath(solids, from, to) * reach);
    shown = clear < shown ? clear : shown + (clear - shown) * Math.min(1, dt * 5);
    camera.position.copy(from).lerp(to, shown / reach);
    camera.lookAt(from);
    hero.root.visible = driving || shown > 1.6;

    if (playing) for (const p of PLACES) if (!found.has(p) && Math.hypot(body.x - p.x, body.z - p.z) < p.r) {
      found.add(p);
      keep(); missions.count('places');
      toast(found.size === PLACES.length ? 'You found every place in Payyur' : `Found: ${p.name} (${found.size} of ${PLACES.length} places)`);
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

  let last = 0;
  renderer.setAnimationLoop(ms => {
    const raw = (ms - last) / 1000; last = ms;
    update(Math.min(.05, Math.max(0, raw)), ms / 1000);
    renderer.render(scene, camera);
    if (playing) tune(raw);
  });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); renderer.setAnimationLoop(null); fail('The graphics stopped. Reload the page to continue.'); });

  play.textContent = 'Play';
  play.disabled = false;
  play.addEventListener('click', () => { $('start').hidden = true; $('hud').hidden = false; playing = input.enabled = true; play.blur(); sound.unlock(); });
  $('act').addEventListener('click', () => { input.actions.add('use'); $('act').blur(); });
  $('horn').addEventListener('pointerdown', e => { e.preventDefault(); sound.unlock(); input.actions.add('horn'); $('horn').classList.add('down'); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) $('horn').addEventListener(t, () => $('horn').classList.remove('down'));
  // iPhones do not offer full screen for games, so the button only appears where it works.
  if (phone && document.fullscreenEnabled) {
    $('full').hidden = false;
    $('full').addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}));
    document.addEventListener('fullscreenchange', () => { $('full').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });
  }
  window.gameReady = true;
  if (new URLSearchParams(location.search).has('debug')) window.game = { sky, buses, people, missions, talk, endTalk, earn, near, shop, kada, startShift, leaveShop, auto, job, data, use, body, input, renderer, camera, found, solids, view: () => ({ yaw, pitch, distance, shown, scale, speed }), face: v => { yaw = v; }, step: (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) update(dt, performance.now() / 1000); renderer.render(scene, camera); } };
}

try { start(); } catch (e) { console.error(e); fail('The game could not start. Reload the page to try again.'); }
