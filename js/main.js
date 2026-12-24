import * as T from 'three';
import { Input } from './engine/input.js';
import { Walker, clearPath } from './engine/physics.js';
import * as sound from './engine/sound.js';
import { AutoJob, PEOPLE } from './game/autojob.js';
import { MiniMap } from './game/map.js';
import { TeaShop } from './game/teashop.js';
import { TeaShopView } from './game/teashop-view.js';
import { Auto } from './player/auto.js';
import { Character } from './player/character.js';
import { load, save } from './storage.js';
import { PLACES, SPAWN, buildVillage, isWet } from './world/village.js';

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

  const sky = 0x9bd8ee, scene = new T.Scene(), camera = new T.PerspectiveCamera(55, 1, .2, 260);
  scene.background = new T.Color(sky);
  scene.fog = new T.Fog(sky, 55, 175);
  scene.add(new T.HemisphereLight(0xffffff, 0x7d8f6a, 2.4));
  const sun = new T.DirectionalLight(0xffedc9, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 110 });
  sun.shadow.normalBias = .08;
  scene.add(sun, sun.target);

  const solids = buildVillage(scene, phone), body = new Walker(solids, SPAWN.x, SPAWN.z), hero = new Character();
  scene.add(hero.root);
  const auto = new Auto(solids, -2.6, -10, Math.PI);
  scene.add(auto.root);
  const input = new Input(canvas, $('stick'), $('jump')), map = new MiniMap($('map')), data = load();

  let yaw = 0, pitch = .28, distance = 9, shown = 9, heading = Math.PI, speed = 0, viewY = 0, playing = false, lookedAt = -9, driving = false, hudAt = 0, saveWarned = false;
  const from = new T.Vector3(), to = new T.Vector3(), found = new Set(PLACES.filter(p => data.places.includes(p.name)));
  let toastTimer;
  function toast(text) { $('toast').textContent = text; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 3200); }

  function keep() {
    data.places = [...found].map(p => p.name);
    if (!save(data) && !saveWarned) { saveWarned = true; toast('This browser is blocking saves, so progress will be lost'); }
  }
  const showCoins = () => { $('coins').textContent = data.coins.toLocaleString('en-IN'); $('count').textContent = `${found.size}/${PLACES.length}`; };
  showCoins();

  const job = new AutoJob(scene, auto, {
    board: (name, stop) => { sound.board(); toast(`${name} is going to ${stop}`); },
    paid: ({ name, total, tip, late }) => {
      data.coins += total; data.trips++;
      showCoins(); sound.coins();
      toast(late ? `Late, so ${name} paid half: ${total} coins` : `${name} paid ${total} coins${tip ? `, with a ${tip} coin tip` : ''}`);
      keep();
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
      data.coins += e.total; showCoins(); sound.coins(); keep();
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
    working = false; document.body.classList.remove('working'); input.enabled = true; input.actions.clear(); $('summary').hidden = true;
    camera.near = .2; camera.updateProjectionMatrix(); shown = 3;
  }
  $('quit').addEventListener('click', () => shop.close());
  $('again').addEventListener('click', startShift);
  $('done').addEventListener('click', leaveShop);

  const shopGap = () => Math.hypot(body.x + 6.4, body.z + 4);
  // A waiting passenger comes first, so the shop is closed to you during a trip.
  const nearShop = () => !driving && body.grounded && job.state !== 'ride' && shopGap() < 4.2 && !(nearAuto() && Math.hypot(body.x - auto.x, body.z - auto.z) < shopGap());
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
    } else if (nearShop()) return startShift();
    else if (nearAuto()) {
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
    map.draw(at.x, at.z, at.heading, on && job.path, on && job.stop);
    $('act').hidden = !(driving ? Math.abs(auto.speed) < 2 : nearShop() || nearAuto());
    $('act').textContent = driving ? 'Get out' : nearShop() ? 'Make tea' : 'Drive';
    $('job').hidden = !on;
    if (driving) $('speed').firstElementChild.textContent = Math.round(Math.abs(auto.speed) * 2.5);
    if (!on) return;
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

  function update(dt, time) {
    if (working) {
      shop.update(dt);
      kada.aim(camera);
      if (shop.open) kada.draw(dt, camera);
      hero.root.visible = false;
      sun.target.position.set(-8, 0, -4); sun.position.set(16, 38, 16);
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
    if (playing) job.update(dt, driving);

    const reach = distance + (driving ? 5.5 : 0);
    from.set(body.x, viewY + (driving ? 4.2 : 2.9), body.z);
    to.set(from.x + Math.sin(yaw) * Math.cos(pitch) * reach, Math.max(.5, from.y + Math.sin(pitch) * reach), from.z + Math.cos(yaw) * Math.cos(pitch) * reach);
    const clear = Math.max(1.2, clearPath(solids, from, to) * reach);
    shown = clear < shown ? clear : shown + (clear - shown) * Math.min(1, dt * 5);
    camera.position.copy(from).lerp(to, shown / reach);
    camera.lookAt(from);
    hero.root.visible = driving || shown > 1.6;

    sun.target.position.set(body.x, 0, body.z);
    sun.position.set(body.x + 24, 38, body.z + 20);

    if (playing) for (const p of PLACES) if (!found.has(p) && Math.hypot(body.x - p.x, body.z - p.z) < p.r) {
      found.add(p);
      showCoins(); keep();
      toast(found.size === PLACES.length ? 'You found every place in Payyur' : `Found: ${p.name}`);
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
    else if (sun.castShadow) sun.castShadow = false;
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
  if (new URLSearchParams(location.search).has('debug')) window.game = { shop, kada, startShift, leaveShop, auto, job, data, use, body, input, renderer, camera, found, solids, view: () => ({ yaw, pitch, distance, shown, scale, speed }), face: v => { yaw = v; }, step: (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) update(dt, performance.now() / 1000); renderer.render(scene, camera); } };
}

try { start(); } catch (e) { console.error(e); fail('The game could not start. Reload the page to try again.'); }
