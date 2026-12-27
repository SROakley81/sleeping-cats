// The House of Sleeping Cats: engine, controls, saving and menus.
import { THREE, group, ball, mat, glow, SIGN, box, brass, tube } from './kit.js';
import { COATS, catLook, sittingCat, sleepingCat, pawMesh } from './cats.js';
import { sound, sfx } from './audio.js';
import { ROOMS } from './rooms.js';
import { dream } from './dreams.js';
import { home } from './homes.js';
import { lane } from './lane.js';
import * as STORY from './story.js';
const { HINTS } = STORY;
Object.assign(ROOMS, { dream, home, lane });
const MADE_UP = new Set(['dream', 'home', 'lane']); // built afresh each time, then thrown away

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EYE = 1.55, KEY = 'sleeping-cats-v1', MICE = 9;

/* ---- saved progress ---- */
const blank = () => ({ name: 'Pip', coat: 'ginger', started: false, room: 'hall', solved: {}, clues: [], mice: [], hints: {}, china: null, mirrors: null, dream: { salt: 1 + Math.floor(Math.random() * 1e6), n: 1, roll: 0, board: null, done: false, cats: [] }, lane: { salt: 1 + Math.floor(Math.random() * 1e6), street: 1, open: 0, near: 1, side: null, at: { h: 2, f: 0 }, homes: {}, known: {}, woken: 0, finished: 0 } });
let state = blank();
try { state = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* private browsing: play without saving */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* same */ } };

/* ---- renderer and one shared set of lights ---- */
const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
let ratio = Math.min(devicePixelRatio || 1, 2);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, 0.08, 130);
camera.rotation.order = 'YXZ'; scene.add(camera);
{ // a tiny glowing room for brass and china to reflect
  const s = new THREE.Scene(); s.background = new THREE.Color('#241629');
  for (const [c, x, y, z, w, h] of [['#ffb878', 0, 5, -2, 6, 3], ['#7f8cff', -6, 2, 2, 3, 6], ['#ff9aa8', 6, 1, 1, 2, 4]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(3), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  }
  const p = new THREE.PMREMGenerator(renderer); scene.environment = p.fromScene(s, 0.04).texture; scene.environmentIntensity = 0.5;
}
const hemi = new THREE.HemisphereLight(), key = new THREE.SpotLight('#fff', 1, 0, 1.0, 0.7, 2), pts = [0, 1, 2].map(() => new THREE.PointLight('#fff', 1, 14, 1.8));
key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 5;
scene.add(hemi, key, key.target, ...pts);
const motes = (() => {
  const n = 90, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = Math.random() * 12 - 6; p[i * 3 + 1] = Math.random() * 6; p[i * 3 + 2] = Math.random() * 12 - 6; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffe3b8', size: 0.03, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); m.raycast = () => {}; scene.add(m); return m;
})();

/* ---- little animation helper ---- */
const tweens = new Set();
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
function tween(sec, fn, e = ease) {
  return new Promise(ok => { const t = { t: 0, sec, fn, e, ok }; fn(0); tweens.add(t); });
}
const wait = s => tween(s, () => {});

/* ---- the game object that rooms talk to ---- */
const built = {};
let room, focus = null, move = null, busy = false, look = { yaw: 0, pitch: 0 }, floatT = 0;
const keys = new Set();
const g = {
  THREE, scene, camera, state, save, sfx, tween, wait, calm, sound,
  get room() { return room; }, get focus() { return focus; }, get busy() { return busy; }, set busy(v) { busy = v; },
  shadow() { renderer.shadowMap.needsUpdate = true; },
  // Make something tappable. `near` names the close-up you must be in before a tap does anything.
  act(o, a) { o.userData.act = a; return o; },
  goView, stepBack, enter, say, toast, clue, solve, openSheet, closeSheet, hud, mouse, roomCat, hearts, look: () => look,
  nameIt: s => s.replaceAll('{name}', state.name),
};
window.game = g;

function vfov() { return camera.aspect < 1 ? 74 : 54; }
function viewPose(v) {
  const at = new THREE.Vector3(...v.at), dir = new THREE.Vector3(...v.dir).normalize();
  const tv = Math.tan(vfov() * Math.PI / 360), room4ui = camera.aspect < 1 ? 1.1 : 1.32;
  const dist = Math.max(v.fit[1] * room4ui / 2 / tv, v.fit[0] * 1.06 / 2 / (tv * camera.aspect)) + (v.depth || 0);
  const pos = at.clone().addScaledVector(dir, dist);
  return { pos, yaw: Math.atan2(dir.x, dir.z), pitch: -Math.asin(dir.y) };
}
const near = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d; };
function glide(p, sec = 0.95) {
  if (move) { tweens.delete(move); move = null; }
  const a = camera.position.clone(), y0 = look.yaw, p0 = look.pitch, y1 = near(y0, p.yaw ?? y0), p1 = p.pitch ?? p0;
  const job = tween(sec, k => { camera.position.lerpVectors(a, p.pos, k); if (p.yaw !== undefined) look.yaw = y0 + (y1 - y0) * k; if (p.pitch !== undefined) look.pitch = p0 + (p1 - p0) * k; });
  move = [...tweens].pop(); const mine = move; return job.then(() => { if (move === mine) move = null; });
}
function setFocus(v) { focus = v; $('rules').hidden = !v?.rules; if (v?.rules) $('rules').textContent = v.rulesLabel; document.body.classList.toggle('focus', !!v && !v.quiet); }
function goView(name) {
  const v = room.views[name]; if (!v) return Promise.resolve();
  if (!focus) room.stand = { pos: camera.position.clone(), yaw: look.yaw };
  const f = { ...v, name }; setFocus(f); return glide(viewPose(v)).then(() => { if (focus === f) return v.onView?.(); });
}
function stepBack() {
  if (!focus || busy || talk) return; const v = focus, s = room.stand || room.start; setFocus(null); v.onLeave?.();
  const pos = clampWalk(new THREE.Vector3(s.pos.x ?? s.pos[0], EYE, s.pos.z ?? s.pos[2])); glide({ pos, pitch: 0 });
}
function clampWalk(p) {
  const w = room.walk; p.x = Math.min(w[1], Math.max(w[0], p.x)); p.z = Math.min(w[3], Math.max(w[2], p.z));
  if (w[4]) { const r = Math.hypot(p.x, p.z); if (r > w[4]) { p.x *= w[4] / r; p.z *= w[4] / r; } }
  for (const [x, z, r] of room.solid || []) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz) || 0.01; if (d < r) { p.x = x + dx / d * r; p.z = z + dz / d * r; } }
  p.y = EYE; return p;
}

/* ---- changing rooms ---- */
function light(L) {
  scene.background = new THREE.Color(L.bg); scene.fog = L.fog ? new THREE.Fog(L.bg, L.fog[0], L.fog[1]) : null;
  hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
  key.color.set(L.key[0]); key.intensity = L.key[1]; key.position.set(...L.key[2]); key.target.position.set(...L.key[3]); key.angle = L.key[4] || 1;
  pts.forEach((p, i) => { const q = L.pts[i]; p.intensity = q ? q[1] : 0; if (q) { p.color.set(q[0]); p.position.set(...q[2]); } });
}
function scrap(o) { // dreams are used once, so give their memory back
  scene.remove(o);
  o.traverse(m => { m.geometry?.dispose(); for (const x of [].concat(m.material || [])) { x.map?.dispose(); x.dispose(); } if (m.isInstancedMesh) m.dispose(); });
}
function show(name) {
  if (move) { tweens.delete(move); move = null; }
  if (room) room.group.visible = false;
  for (const k of MADE_UP) if (built[k]) { scrap(built[k].group); built[k] = null; }
  if (!built[name]) { built[name] = ROOMS[name](g); scene.add(built[name].group); }
  room = built[name]; room.name = name; room.group.visible = true; room.stand = null; setFocus(null);
  light(room.light); room.onEnter?.(); hud();
  const s = room.start; camera.position.set(...s.pos); look = { yaw: s.yaw || 0, pitch: s.pitch || 0 }; g.shadow();
}
async function enter(name, doorObj, prepare) {
  if (busy) return; busy = true; prepare?.(); sfx.door();
  if (doorObj) await tween(0.55, k => { doorObj.leaf.rotation.y = -1.2 * k; });
  $('fade').classList.add('on'); await wait(0.42);
  const from = room.name; show(name); room.cameFrom?.(from);
  if (doorObj) doorObj.leaf.rotation.y = 0;
  state.room = name; save(); $('toast').classList.remove('on'); renderer.render(scene, camera);
  $('fade').classList.remove('on'); busy = false; await wait(0.3); room.arrive?.();
}

/* ---- cats who live in the rooms ---- */
function roomCat(R, id, x, y, z, ry, lines) {
  const slot = group(R.group, x, y, z, ry), zz = sleepingCat(catLook(id)), up = sittingCat(catLook(id)); up.visible = false; slot.add(zz, up);
  let here = !state.solved[id];
  zz.visible = here;
  const c = { slot, up, zz, awake: false,
    tick(t, dt) { if (up.visible) up.tick(t, dt, camera.position); if (zz.visible) zz.tick(t); },
    async wake() {
      c.awake = true; sfx.meow(lines.pitch); g.hearts(slot.localToWorld(new THREE.Vector3(0, 1.4, 0)), 4);
      zz.visible = false; up.visible = true; await tween(0.7, k => { up.position.y = Math.sin(k * Math.PI) * 0.5; up.scale.set(1, 0.85 + 0.15 * k, 1); g.shadow(); });
    },
  };
  g.act(zz, { label: `${SIGN[id]?.cat || 'The Professor'} (fast asleep)`, tap() { sfx.purr(); toast(lines.asleep); } });
  g.act(up, { label: SIGN[id]?.cat || 'The Professor', tap() { pet(slot, lines.pitch); say(SIGN[id]?.cat || 'Professor Tuppence', lines.awake); } });
  const was = R.onEnter; R.onEnter = () => { was?.(); if (state.solved[id] && id !== 'professor') { zz.visible = up.visible = false; } };
  return c;
}
function pet(o, p = 1) { sfx.purr(); if (Math.random() < 0.4) sfx.meow(p); hearts(o.localToWorld(new THREE.Vector3(0, 1.9, 0)), 5); }
let heartTex;
function hearts(at, n = 5) {
  if (!heartTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#ff8fa8'; x.beginPath(); x.moveTo(32, 56); x.bezierCurveTo(-10, 26, 14, -2, 32, 18); x.bezierCurveTo(50, -2, 74, 26, 32, 56); x.fill(); heartTex = new THREE.CanvasTexture(c); heartTex.colorSpace = THREE.SRGBColorSpace; }
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false })); s.raycast = () => {}; scene.add(s);
    const dx = (Math.random() - 0.5) * 0.9, d = i * 0.12;
    tween(1.7 + d, k => { const q = Math.max(0, k * (1.7 + d) - d) / 1.7; s.position.set(at.x + dx * (0.5 + q), at.y + q * 1.1, at.z + dx * 0.3); s.scale.setScalar(0.26 * Math.sin(Math.min(1, q * 1.6) * Math.PI / 2)); s.material.opacity = 1 - q; }, k => k).then(() => { scene.remove(s); s.material.dispose(); });
  }
}

/* ---- hidden toy mice ---- */
function mouse(R, id, x, y, z, ry = 0) {
  if (state.mice.includes(id)) return;
  const m = group(R.group, x, y, z, ry), c = mat('#f4c542', { metalness: 0.5, roughness: 0.35, emissive: '#8a5a00', emissiveIntensity: 0.35 });
  m.add(ball(0.1, c, 0, 0.08, 0, 0.8, 0.8, 1.35), ball(0.05, c, -0.055, 0.17, 0.06, 1, 1, 0.4), ball(0.05, c, 0.055, 0.17, 0.06, 1, 1, 0.4), ball(0.016, mat('#2c0f27'), 0, 0.08, 0.14), tube([[0, 0.05, -0.12], [0.08, 0.04, -0.24], [0, 0.04, -0.33]], 0.012, mat('#ff7d6b'), 12));
  g.act(m, { label: 'A toy mouse!', async tap() {
    if (state.mice.includes(id)) return; state.mice.push(id); save(); hud(); sfx.find();
    toast(state.mice.length === MICE ? 'That is all nine toy mice. The Professor will want to hear about this!' : `You found a toy mouse. ${state.mice.length} of ${MICE}.`);
    await tween(0.6, k => { m.position.y = y + k * 0.8; m.rotation.y = ry + k * 7; m.scale.setScalar(1 - k * 0.98); }); m.visible = false; g.shadow();
  } });
}

/* ---- words on screen ---- */
let toastT;
function toast(s) { const t = $('toast'); t.textContent = g.nameIt(s); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200 + s.length * 42); }
let talk = null;
function say(who, lines) {
  $('toast').classList.remove('on');
  return new Promise(ok => { talk = { lines: [].concat(lines), i: 0, ok }; $('who').textContent = who; $('talk').hidden = false; document.body.classList.add('talking'); line(); });
}
function line() { $('line').textContent = g.nameIt(talk.lines[talk.i]); $('next').textContent = talk.i < talk.lines.length - 1 ? 'Next' : 'Done'; }
function nextLine() {
  if (!talk) return; sfx.tap();
  if (++talk.i < talk.lines.length) return line();
  const t = talk; talk = null; $('talk').hidden = true; document.body.classList.remove('talking'); t.ok();
}
$('talk').onclick = nextLine;

function clue(id) { if (!state.clues.includes(id)) { state.clues.push(id); save(); toast('Added to your notebook.'); } }
async function solve(id) { state.solved[id] = true; save(); hud(); sfx.win(); }
function hud() {
  $('bells').innerHTML = Object.keys(SIGN).map(k => `<i class="${state.solved[k] ? '' : 'no'}" style="--c:${SIGN[k].color}"></i>`).join('');
  $('bells').setAttribute('aria-label', `${Object.keys(SIGN).filter(k => state.solved[k]).length} of 4 bells found`);
  const badge = room?.badge?.(); $('bells').hidden = !!badge; $('mice').textContent = badge || `Mice ${state.mice.length}/${MICE}`; $('mice').setAttribute('aria-label', $('mice').textContent);
}

let sheetDone, sheetFrom;
function openSheet(title, body) {
  sheetFrom = document.activeElement; $('toast').classList.remove('on'); $('sheetT').textContent = title; const b = $('sheetB'); b.replaceChildren(...body); $('sheet').hidden = false; $('sheet').firstElementChild.scrollTop = 0; $('close').focus(); sfx.paper();
  return new Promise(ok => { sheetDone = ok; });
}
function closeSheet() { if ($('sheet').hidden) return; $('sheet').hidden = true; sheetFrom?.focus?.(); sheetDone?.(); sheetDone = null; if (g.stale) { g.stale = false; setTimeout(() => { if (!busy) room.refresh?.(); }); } }
$('close').onclick = closeSheet; $('sheet').onclick = e => { if (e.target === $('sheet')) closeSheet(); };
const el = (tag, text, props = {}) => Object.assign(document.createElement(tag), { textContent: text === undefined ? '' : g.nameIt(text) }, props);
g.el = el;

$('bBook').onclick = () => {
  const { CLUES } = g.story, out = [];
  if (room.pages) out.push(...room.pages());
  else if (!state.clues.length) out.push(el('p', 'Nothing here yet. Look closely at letters, books, pictures and windows, and what you find is copied here for you.'));
  if (!room.pages) for (const id of state.clues) { const c = CLUES[id]; if (!c) continue; out.push(el('h3', c.title)); if (c.list) { const u = el('ul'); u.append(...c.list.map(x => el('li', x))); if (c.text) out.push(el('p', c.text)); out.push(u); } else out.push(el('p', c.text)); if (c.image) { const im = el('img', undefined, { src: c.image(), alt: c.alt }); out.push(im); } }
  const met = state.dream.cats; if (met.length) out.push(el('h3', `Dream cats you have woken: ${met.length}`), el('p', met.slice(-60).reverse().join(', ') + (met.length > 60 ? ' and more' : '') + '.'));
  openSheet('Your notebook', out);
};
g.story = STORY;
function puzzleNow() {
  if (room.name === 'hall') return Object.keys(SIGN).every(k => state.solved[k]) ? (state.solved.clock ? 'done' : 'clock') : 'hall';
  if (room.name === 'attic') return state.solved.stars ? 'done' : 'stars';
  return state.solved[room.name] ? 'done' : room.name;
}
$('bHint').onclick = () => {
  if (talk || busy) return;
  if (room.help) {
    const h = room.help(), out = h.lines.map(t => el('p', t));
    if (h.step) { const b = el('button', 'Show me the next step', { className: 'big' }); b.onclick = () => { closeSheet(); h.step(); }; out.push(b); }
    if (h.swap) { const b = el('button', 'Swap this puzzle for another', { className: 'other' }); b.onclick = () => { closeSheet(); h.swap(); }; out.push(b); }
    return void openSheet('A little hint', out);
  }
  const p = puzzleNow(), list = HINTS[p], n = Math.min(list.length, state.hints[p] || 1), out = list.slice(0, n).map(h => el('p', h));
  $('bHint').classList.remove('nudge');
  if (n < list.length) { const b = el('button', 'Give me a bigger hint', { className: 'big' }); b.onclick = () => { state.hints[p] = n + 1; save(); closeSheet(); $('bHint').onclick(); }; out.push(b); }
  state.hints[p] = n; save(); openSheet('A little hint', out);
};
$('bSound').onclick = () => { sound.start(); sound.set(!sound.on); $('bSound').classList.toggle('off', !sound.on); $('bSound').setAttribute('aria-label', sound.on ? 'Sound is on' : 'Sound is off'); };
$('back').onclick = stepBack; $('rules').onclick = () => { if (!busy && !talk) focus?.rules?.(); };

/* ---- the player's own paw ---- */
let paw, pawGoal = 0;
function makePaw() {
  if (paw) camera.remove(paw); paw = pawMesh(COATS[state.coat]); paw.scale.setScalar(0.34); camera.add(paw); paw.visible = false;
}
g.swipe = () => {
  if (!paw) return; paw.visible = true; const m = pawGoal, s = camera.aspect < 1 ? 0.55 : 1;
  tween(0.42, k => { const q = Math.sin(k * Math.PI); paw.position.set((0.42 - q * 0.26) * s + m * 0.25 * q, -0.86 + q * 0.52, -0.95 - q * 0.1); paw.rotation.set(-0.35 - q * 0.45, 0, 0.35 - q * 0.2); }, k => k).then(() => { paw.visible = false; });
};

/* ---- touch, mouse and keys ---- */
const ray = new THREE.Raycaster(), nd = new THREE.Vector2();
function hitAt(x, y) {
  nd.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(nd, camera);
  outer: for (const h of ray.intersectObject(room.group, true)) {
    let act = null, floor = h.object.userData.floor;
    for (let o = h.object; o; o = o.parent) { if (!o.visible) continue outer; act ??= o.userData.act; }
    if (act?.off?.()) act = null;
    if (!act && h.object.userData.through) continue;
    return { act, floor, point: h.point };
  }
  return {};
}
function find(x, y, slop) {
  const h = hitAt(x, y); if (h.act || !slop) return h;
  for (const r of [12, 24]) for (let a = 0; a < 8; a++) { const q = hitAt(x + Math.cos(a * 0.785) * r, y + Math.sin(a * 0.785) * r); if (q.act && !q.act.wide) return q; }
  return h;
}
async function tapAt(x, y, touch) {
  if (busy || !room || document.body.classList.contains('titling')) return;
  if (talk) return nextLine();
  const h = find(x, y, touch);
  if (h.act) {
    const a = h.act; pawGoal = x / innerWidth * 2 - 1;
    if (a.near && focus?.name !== a.near) { sfx.step(); return goView(a.near); }
    sfx.tap(); if (a.near || a.paw) g.swipe(); return a.tap?.();
  }
  if (h.floor && !focus) { const p = clampWalk(h.point.clone()); const d = p.distanceTo(camera.position); if (d > 0.3) { sfx.step(); glide({ pos: p, pitch: look.pitch * 0.4 }, 0.45 + d * 0.13); } }
  else if (h.floor && focus) stepBack();
}
let drag = null;
canvas.addEventListener('pointerdown', e => { sound.start(); if (drag) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, far: 0 }; try { canvas.setPointerCapture(e.pointerId); } catch { /* old browsers */ } });
canvas.addEventListener('pointermove', e => {
  if (!drag) { if (e.pointerType === 'mouse') hover(e); return; } if (e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.far = Math.max(drag.far, Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy));
  if (drag.far < 9 || busy || document.body.classList.contains('titling')) return; $('tag').style.opacity = 0;
  if (move && focus) return;
  const s = 0.0021 * vfov() / 54 * (900 / Math.max(500, innerHeight)) * 1.25; look.yaw += dx * s; look.pitch = Math.max(-1.1, Math.min(1.25, look.pitch + dy * s));
});
const lift = e => { if (!drag || e.pointerId !== drag.id) return; $('tag').style.opacity = 0; const d = drag; drag = null; if (e.type === 'pointerup' && d.far < 9) tapAt(e.clientX, e.clientY, e.pointerType !== 'mouse'); };
canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
let hoverAt = 0;
function hover(e) {
  if (performance.now() - hoverAt < 60 || !room || document.body.classList.contains('titling')) return; hoverAt = performance.now();
  const a = busy || talk ? null : hitAt(e.clientX, e.clientY).act, t = $('tag'), label = a && (typeof a.label === 'function' ? a.label() : a.label);
  canvas.classList.toggle('hot', !!a); t.style.opacity = label ? 1 : 0;
  if (label) { t.textContent = label; t.style.transform = `translate(${Math.min(innerWidth - t.offsetWidth - 8, e.clientX + 16)}px,${Math.min(innerHeight - 40, e.clientY + 18)}px)`; }
}
canvas.addEventListener('pointerleave', () => { $('tag').style.opacity = 0; });
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('sheet').hidden) closeSheet(); else stepBack(); return; }
  if (e.target.matches?.('input, button') || document.body.classList.contains('titling') || !$('sheet').hidden) return;
  if (talk && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return nextLine(); }
  const k = e.key.toLowerCase(); if (/^(arrow(up|down|left|right)|[wasd])$/.test(k)) { e.preventDefault(); if (focus && /down|s$/.test(k)) stepBack(); else keys.add(k); }
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
function walkKeys(dt) {
  if (!keys.size || busy || talk || focus) return; const has = (...a) => a.some(k => keys.has(k));
  if (has('arrowleft', 'a')) look.yaw += dt * 1.9; if (has('arrowright', 'd')) look.yaw -= dt * 1.9;
  const f = (has('arrowup', 'w') ? 1 : 0) - (has('arrowdown', 's') ? 1 : 0);
  if (f && !move) { const p = camera.position; p.x -= Math.sin(look.yaw) * f * dt * 4; p.z -= Math.cos(look.yaw) * f * dt * 4; clampWalk(p); if ((floatT += dt) > 0.42) { floatT = 0; sfx.step(); } }
}

/* ---- title screen ---- */
let hero; const heroHome = new THREE.Vector3(0, 0.03, 1.2);
function dress() {
  if (hero) scene.remove(hero); hero = sittingCat({ ...COATS[state.coat], collar: '#ff7d6b' }); hero.position.copy(heroHome); scene.add(hero); g.shadow();
}
function heroCam() {
  const tall = camera.aspect < 1; const tv = Math.tan(vfov() * Math.PI / 360);
  if (tall) { camera.position.set(0, 1.5, 1.2 + Math.max(4.6, 1.15 / (tv * camera.aspect) + 0.6)); look = { yaw: 0, pitch: -0.06 }; }
  else { camera.position.set(-1.15, 1.35, 5.2); look = { yaw: 0.02, pitch: 0.02 }; }
}
$('coats').append(...Object.entries(COATS).map(([k, c]) => {
  const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', c.name); b.title = c.name; b.dataset.k = k;
  b.style.setProperty('--f', c.pattern === 'patches' ? 'conic-gradient(#e2873e 0 33%, #f7ede2 0 66%, #38303a 0)' : c.pattern === 'tabby' ? `repeating-linear-gradient(100deg, ${c.fur} 0 9px, ${c.dark} 9px 13px)` : c.fur);
  b.onclick = () => { state.coat = k; pick(); dress(); sound.start(); sfx.meow(1.35); }; return b;
}));
const pick = () => { for (const b of $('coats').children) b.setAttribute('aria-checked', b.dataset.k === state.coat); };
$('name').value = state.name === 'Pip' ? '' : state.name;
function begin(name) {
  state.name = $('name').value.trim() || 'Pip'; state.room = name; save(); sound.start(); sfx.win(); $('name').blur(); makePaw();
  document.body.classList.remove('titling'); scene.remove(hero); hero = null; show(name); if (MADE_UP.has(name)) room.arrive();
}
$('town').onclick = () => begin(state.room === 'home' ? 'home' : 'lane');
$('start').onclick = async () => {
  const first = !state.started; state.started = true; begin(first ? 'hall' : state.room in ROOMS ? state.room : 'hall'); if (first) { await wait(0.5); await say(state.name, g.story.OPENING); goView('letter'); }
};
$('fresh').onclick = () => { const keep = { name: state.name, coat: state.coat, dream: state.dream, lane: state.lane }; state = Object.assign(blank(), keep); save(); location.reload(); };

/* ---- frame loop ---- */
function resize() {
  renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = vfov(); camera.updateProjectionMatrix();
  if (document.body.classList.contains('titling')) heroCam(); else if (focus) { const p = viewPose(focus); if (move) { tweens.delete(move); move = null; } camera.position.copy(p.pos); look.yaw = p.yaw; look.pitch = p.pitch; }
}
addEventListener('resize', resize);
let last = 0, slow = 0, frames = 0;
export function frame(now) {
  const raw = (now - last) / 1000, dt = Math.min(0.05, raw), t = now / 1000; last = now;
  if (raw < 0.2 && ++frames > 30) { slow = slow * 0.95 + raw * 0.05; if (slow > 0.03 && ratio > 1 && frames > 120) { ratio = Math.max(1, ratio - 0.35); frames = 0; slow = 0; resize(); } }
  for (const w of [...tweens]) { w.t = Math.min(1, w.t + dt / w.sec); w.fn(w.e(w.t)); if (w.t >= 1) { tweens.delete(w); w.ok(); } }
  walkKeys(dt);
  const sway = calm || focus ? 0 : Math.sin(t * 0.9) * 0.004;
  camera.rotation.set(look.pitch + sway, look.yaw + sway * 0.7, 0);
  if (!calm) { motes.rotation.y = t * 0.012; motes.position.y = Math.sin(t * 0.2) * 0.25; }
  hero?.tick(t, dt, camera.position); if (hero) hero.rotation.y = camera.aspect < 1 ? 0 : -0.12;
  room.update?.(t, dt);
  if (tweens.size && frames % 2) g.shadow();
  renderer.render(scene, camera);
}
g.renderer = renderer; g.frame = frame;

show('hall'); dress(); pick(); hud(); resize();
document.fonts?.ready.then(() => { built.hall.fonts?.(); });
if (state.started) { $('start').textContent = 'Keep exploring'; $('fresh').hidden = false; } else $('start').textContent = 'Wake up the house';
$('start').disabled = $('town').disabled = false;
if (!window.__still) renderer.setAnimationLoop(frame);
