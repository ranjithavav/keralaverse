import * as T from 'three';
import { Input } from './engine/input.js';
import { Walker, clearPath } from './engine/physics.js';
import { Character } from './player/character.js';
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
  const input = new Input(canvas, $('stick'), $('jump'));

  let yaw = 0, pitch = .28, distance = 9, shown = 9, heading = Math.PI, speed = 0, viewY = 0, playing = false, lookedAt = -9;
  const from = new T.Vector3(), to = new T.Vector3(), found = new Set();
  let toastTimer;
  function toast(text) { $('toast').textContent = text; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2600); }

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

  function update(dt, time) {
    const look = input.look(), d = input.direction(), amount = playing ? Math.min(1, Math.hypot(d.x, d.y)) : 0;
    if (look.active) lookedAt = time;
    yaw -= look.x; pitch = T.MathUtils.clamp(pitch + look.y, -.15, 1.25);
    distance = T.MathUtils.clamp(distance * look.zoom, 4, 16);
    // With one thumb on the joystick, the camera turns to follow.
    if (input.stickId !== null && time - lookedAt > .6) yaw -= d.x * 1.3 * dt;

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

    from.set(body.x, viewY + 2.9, body.z);
    to.set(from.x + Math.sin(yaw) * Math.cos(pitch) * distance, Math.max(.5, from.y + Math.sin(pitch) * distance), from.z + Math.cos(yaw) * Math.cos(pitch) * distance);
    const clear = Math.max(1.2, clearPath(solids, from, to) * distance);
    shown = clear < shown ? clear : shown + (clear - shown) * Math.min(1, dt * 5);
    camera.position.copy(from).lerp(to, shown / distance);
    camera.lookAt(from);
    hero.root.visible = shown > 1.6;

    sun.target.position.set(body.x, 0, body.z);
    sun.position.set(body.x + 24, 38, body.z + 20);

    if (playing) for (const p of PLACES) if (!found.has(p) && Math.hypot(body.x - p.x, body.z - p.z) < p.r) {
      found.add(p);
      $('count').textContent = `${found.size}/${PLACES.length}`;
      toast(found.size === PLACES.length ? 'You found every place in Payyur' : `Found: ${p.name}`);
    }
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
  play.addEventListener('click', () => { $('start').hidden = true; $('hud').hidden = false; playing = input.enabled = true; play.blur(); });
  // iPhones do not offer full screen for games, so the button only appears where it works.
  if (phone && document.fullscreenEnabled) {
    $('full').hidden = false;
    $('full').addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}));
    document.addEventListener('fullscreenchange', () => { $('full').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });
  }
  window.gameReady = true;
  if (new URLSearchParams(location.search).has('debug')) window.game = { body, input, renderer, camera, found, solids, view: () => ({ yaw, pitch, distance, shown, scale, speed }), face: v => { yaw = v; }, step: (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) update(dt, performance.now() / 1000); renderer.render(scene, camera); } };
}

try { start(); } catch (e) { console.error(e); fail('The game could not start. Reload the page to try again.'); }
