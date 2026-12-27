// Inside the houses of the town: a hall with stairs, landings, and big rooms with several puzzles each.
import { THREE, mat, brass, box, cyl, ball, group, glow, textSprite, planks, tiles, wallpaper, nightSky, shell, wall, frame, windowFrame, curtains, cushion, door, fuse } from './kit.js';
import { sittingCat, sleepingCat } from './cats.js';
import { rug, portrait } from './rooms.js';
import { stage, nudge, ON_WALL } from './stages.js';
import { LOOKS, COLLARS, FIRST, TITLES } from './dreams.js';
import { FURNITURE, stairs } from './furniture.js';
import { PROPS, flag } from './props.js';
import { themeOf } from './themes.js';
import { settings, SUBJECTS } from './subjects.js';
import * as E from './endless.js';
import * as Town from './town.js';

const PI = Math.PI;
const WAKE = ['Mrrp! Is it breakfast?', '*yaaawn* … Who switched the morning on?', 'I was having the best dream. There was a river of cream.', 'Oh! A visitor! And my puzzles are all done!', 'Purrrr… you solved every one? With those little paws?', 'Hm? What? I was only resting my eyes.', 'Is that you, {name}? The whole street is talking about you!', 'Goodness. I have been lying on my own tail.'];
const plans = new Map();
export function planOf(g, n) { const k = g.state.lane.salt + ':' + n; if (!plans.has(k)) { if (plans.size > 12) plans.clear(); const p = Town.plan(g.state.lane.salt, n); p.shelf = Town.shelf(p); plans.set(k, p); } return plans.get(k); }
export const record = (g, n) => g.state.lane.homes[n] ??= { r: {}, shelf: null, done: false };
export const awake = (g, n) => { const h = g.state.lane.homes[n]; return h ? h.done ? planOf(g, n).rooms.length : planOf(g, n).rooms.filter(m => h.r[m.id]?.cat).length : 0; };
export function resident(seed, theme) { // a made-up cat, dressed for the house
  const r = E.rng(seed), [fur, dark, belly, eye, pattern] = E.pick(r, LOOKS);
  return { look: { fur, dark, belly, eye, pattern, collar: E.pick(r, COLLARS), glasses: r() < 0.15, beard: r() < 0.12, hat: theme }, name: E.pick(r, TITLES) + E.pick(r, FIRST), pitch: 0.8 + r() * 0.6, hello: E.pick(r, theme && r() < 0.7 ? themeOf(theme).wake : WAKE) };
}
export const headOf = p => { const c = resident(p.seed + 5, p.theme); return { ...c, look: { ...c.look, glasses: true }, name: `Grand${p.seed % 2 ? 'ma' : 'pa'} ${p.family}` }; };
const floorName = f => ['ground floor', 'first floor', 'top floor'][f];
const themeFor = (p, k) => { const L = themeOf(p.theme).looks; return L[k % L.length]; };
const pieces = { ...FURNITURE, ...PROPS }, piece = (k, T, n) => pieces[k](T, n);
function pennants(parent, p, T, y, z, w) { const th = themeOf(p.theme), G = group(parent, 0, y, z), n = 7; for (let i = 0; i < n; i++) { const f = flag(th.icons[i % 3], [T.rug[0], T.trim, T.panel][i % 3], [T.rug[1], T.rug[0], T.trim][i % 3], 0.62, 0.8), u = (i - (n - 1) / 2) / n; f.position.set(u * w, -u * u * 1.6, 0); f.rotation.z = -u * 0.35; G.add(f); } return G; }

export function home(g) { const a = g.state.lane.at; return typeof a.r === 'number' ? room(g, planOf(g, a.h), a.r) : hub(g, planOf(g, a.h), a.f || 0); }
const go = (g, d, to) => g.enter('home', d, () => { const a = g.state.lane.at; g.state.lane.at = { h: a.h, from: typeof a.r === 'number' ? 'r' + a.r : 'f' + (a.f || 0), ...to }; });

function hang(g, w, label, colour) { const t = textSprite(0.66); t.position.set(0, 4.4, 0.4); t.material.depthTest = true; t.write(label, colour || '#4a2c58', '#fff'); w.add(t); return t; }
function catOn(g, G, c, x, z, ry, colour) { const cu = cushion(colour || c.look.collar, 1.05), slot = group(G, x, 0.2, z, ry), zz = sleepingCat(c.look), up = sittingCat(c.look); cu.position.set(x, 0, z); slot.add(zz, up); return { cu, slot, zz, up, tick(t, dt) { if (up.visible) up.tick(t, dt, g.camera.position); if (zz.visible) zz.tick(t); }, set(v) { zz.visible = !v; up.visible = v; }, love(n = 6) { g.hearts(slot.localToWorld(new THREE.Vector3(0, 1.9, 0)), n); } }; }
async function wake(g, k, c) { k.set(true); g.sfx.meow(c.pitch); k.love(5); await g.tween(0.7, q => { k.up.position.y = Math.sin(q * PI) * 0.5; g.shadow(); }); }
const lightsFor = T => ({ bg: T.sky[0], hemi: ['#fff0e0', T.panel, 1.05], key: [T.key, 330, [1.5, 8.2, 3], [0, 0.6, -1.5], 1.12], pts: [[T.side, 26, [-5.6, 3.8, -1]], [T.key, 24, [5.6, 3.8, -1]], ['#ffd9b0', 16, [0, 4.4, 5.4]]] });

/* ---- the map in the notebook: every floor, with a tap to walk back to a room you know ---- */
function pages(g, p, extra = []) {
  const h = record(g, p.n), a = g.state.lane.at, out = [...extra, g.el('h3', `${p.name}: ${awake(g, p.n)} of ${p.rooms.length} cats awake`)];
  for (let f = p.floors - 1; f >= 0; f--) {
    const row = g.el('div', undefined, { className: 'plan' }), cell = (name, note, seen, here, to) => { const b = g.el('button', undefined, { disabled: here || !seen }); b.append(g.el('b', seen ? name : 'Not visited yet'), g.el('span', here ? 'You are here' : seen ? note : '')); b.classList.toggle('here', here); b.onclick = () => { g.closeSheet(); go(g, null, to); }; row.append(b); };
    cell(f ? 'Landing' : 'Hall', f ? 'Stairs' : 'Front door', f === 0 || p.rooms.some(m => m.floor === f && h.r[m.id]) || h['f' + f], typeof a.r !== 'number' && (a.f || 0) === f, { f });
    for (const m of p.rooms.filter(q => q.floor === f)) { const s = h.r[m.id], n = s ? Object.values(s.s).filter(q => q.d).length : 0; cell(m.type.name, s?.cat ? 'Awake' : `${n} of ${m.kinds.length} puzzles`, !!s, a.r === m.id, { r: m.id }); }
    out.push(g.el('p', floorName(f)[0].toUpperCase() + floorName(f).slice(1)), row);
  }
  out.push(...subjects(g));
  const known = p.shelf.who.map((id, i) => h.r[id]?.cat ? p.shelf.clues[i] : null).filter(Boolean); if (known.length) { const u = g.el('ul'); u.append(...known.map(c => g.el('li', c))); out.push(g.el('h3', 'What the cats remember about the family shelf'), u); }
  return out;
}

/* switches for the school puzzles, also shown in the notebook out on the street */
export function subjects(g) {
  const names = { stem: 'Science, technology and grade 6 math', english: 'English' }, row = g.el('div', undefined, { className: 'plan' }); if (!SUBJECTS.stem && !SUBJECTS.english) return [];
  for (const k of Object.keys(names)) { if (!SUBJECTS[k]) continue; const b = g.el('button'), show = () => { const on = settings(g.state)[k]; b.replaceChildren(g.el('b', names[k]), g.el('span', on ? 'On. Tap to turn off' : 'Off. Tap to turn on')); b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on); }; b.onclick = () => { g.state.school = { ...g.state.school, [k]: !settings(g.state)[k] }; g.save(); show(); g.stale = true; }; show(); row.append(b); }
  return [g.el('h3', 'School puzzles'), row];
}

/* =============================== A ROOM =============================== */
function room(g, p, id) {
  const m = p.rooms[id], h = record(g, p.n), rec = h.r[id] ??= { s: {}, cat: h.done }, T = themeFor(p, id + 1), deco = E.rng(m.seed + 17), pick = a => E.pick(deco, a), W = 16, D = 15, H = 7.6, c = resident(m.seed + 1, p.theme);
  const G = shell({ w: W, d: D, h: H, trim: T.trim, panel: T.panel, ceil: T.trim, paper: wallpaper(T.bg, T.fg, m.type.motif, [1, 1]), floor: m.type.floor === 'tiles' ? tiles(T.trim, T.panel, [8, 7.5]) : planks(...T.floor, [4, 4], m.seed % 50), wainscot: 1.2 + deco() * 0.7 });
  const R = { group: G, start: { pos: [0, 1.55, 6], pitch: 0.04 }, walk: [-6.4, 6.4, -1.6, 6.4], solid: [], views: {}, light: lightsFor(T), rules: null }, clutter = group(G); G.add(rug(2.3, ...T.rug, 0, 3.4)); g.save();

  /* two or three puzzles, one against each wall */
  const spots = E.shuffle(deco, [[0, -2, 0], [-2.5, 2.2, PI / 2], [2.5, 2.2, -PI / 2]]).sort((a, b) => (a[2] !== 0) - (b[2] !== 0)), stations = [], solved = i => !!rec.s[i]?.d || !!rec.cat;
  m.kinds.forEach((_, i) => {
    const [x, z, ry] = spots[i], S = group(G, x, 0, z, ry), old = rec.s[i], made = Town.puzzle(p, id, i, old?.roll || 0, old?.b && !old.k ? null : settings(g.state)), near = 's' + i, mark = made.school ? { k: made.kind } : { k: undefined }, st = stage(g, { G: S, T, look: c.look, r: deco, near, kind: made.kind, p: made.p, tz: -3.15, done: () => solved(i), load: () => rec.s[i]?.k === mark.k ? rec.s[i]?.b : null, store: b => { rec.s[i] = { ...rec.s[i], ...mark, b }; g.save(); }, win: () => won(i) });
    const bulb = ball(0.17, new THREE.MeshStandardMaterial({ color: '#8d7a90', emissive: '#ffd27a', emissiveIntensity: 0, roughness: 0.3 }), 0, 6.45, -5.2), halo = glow('#ffd27a', 1.8, 0, 6.45, -5.1, 0); S.add(cyl(0.05, 0.05, 0.3, brass(), 0, 6.7, -5.25), bulb, halo); st.lamp = v => { bulb.material.emissiveIntensity = v ? 2.2 : 0; halo.material.opacity = v ? 0.8 : 0; }; st.lamp(solved(i));
    if (!ON_WALL.has(made.kind)) { // something on the wall above
      const o = group(S, 0, 4.75, -5.48), way = pick(['window', 'art', 'window']); if (way === 'window') { o.add(windowFrame(nightSky(512, 300, { seed: Math.floor(deco() * 1e6), stops: T.sky, moon: deco() < 0.6 ? [100 + deco() * 300, 80 + deco() * 60, 22 + deco() * 20] : null }), 3.8, 2.2, mat(T.trim), [4, 2])); if (deco() < 0.6) { const q = curtains(3.8, 2.9, T.rug[0]); o.add(q); } }
      else for (const k of [-1.9, 0, 1.9]) { const l = pick(LOOKS), f = group(o, k, k ? 0 : 0.25); f.add(frame(portrait([l[0], l[2], l[3]], [T.panel, T.sky[0]]), 1.2, 1.5)); }
    }
    const read = () => g.openSheet(st.name, st.page()); st.read = read; st.view.rules = read; st.view.rulesLabel = made.kind === 'seats' ? 'Read the clues' : 'How to play';
    st.view.onView = () => { const k = g.state.lane.known; if (solved(i) || (k[made.kind] && (made.kind !== 'seats' || rec.s[i]?.read))) return; k[made.kind] = 1; rec.s[i] = { ...rec.s[i], read: 1 }; g.save(); read(); };
    const front = new THREE.Vector3(0, 0, -3.2).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); R.solid.push([x + front.x, z + front.z, ry ? 2.7 : 2.4]); R.views[near] = st.view; st.S = S; stations.push(st);
  });

  /* furniture in the free corners, and against the wall that has no puzzle */
  const props = m.type.props, put = (k, x, z, ry, s = 1) => { const f = piece(k, T, m.seed % 40 + Math.round(x)); f.position.set(x, 0, z); f.rotation.y = ry; f.scale.setScalar(s); clutter.add(f); };
  put(props[0], -6.1, 6.0, 2.5, 0.95); put(props[1 % props.length], 6.1, 6.0, -2.5, 0.95); if (m.kinds.length < 3) { const e = spots[2][2] < 0 ? 1 : -1; put(props[props.length - 1], e * 6.5, 2.0, -e * PI / 2, 1.1); const f = wall(G, e > 0 ? 'e' : 'w', e > 0 ? 2 : -2, 4.6); const l = pick(LOOKS); f.add(frame(portrait([l[0], l[2], l[3]], [T.panel, T.sky[0]]), 1.7, 2.1)); }

  pennants(clutter, p, T, 6.1, -4, 12); const th = themeOf(p.theme).props; put(th[m.id % 3], -5.7, -6.0, 0.35, 1.2); put(th[(m.id + 1) % 3], 3.95, -6.6, -0.15, 0.85);

  /* the sleeping cat */
  const k = catOn(g, clutter, c, -5.6, -3.3, 0.7); k.set(!!rec.cat); R.solid.push([-5.6, -3.3, 1.4]); R.views.cat = { at: [-5.6, 1.1, -3.3], dir: [0.7, 0.15, 0.8], fit: [2.4, 2.6] };
  g.act(k.zz, { label: `${c.name} (fast asleep)`, tap() { g.sfx.purr(); const n = left(); g.toast(`${c.name} is fast asleep. ${n === 1 ? 'One more puzzle' : `${n} more puzzles`} to solve in this room.`); } }); const clue = p.shelf.who.indexOf(id);
  g.act(k.up, { label: c.name, tap() { g.sfx.purr(); g.sfx.meow(c.pitch); k.love(); g.say(c.name, clue >= 0 ? `About our family shelf: ${p.shelf.clues[clue]}` : 'Purrrr. I like it here, now that everything is solved.'); } });
  for (const o of clutter.children) if (o !== k.slot) fuse(o);
  const left = () => stations.filter((_, i) => !solved(i)).length;

  /* doors */
  const back = wall(G, 's', 0), bd = door('#7c3f52', T.trim); back.add(bd); hang(g, back, m.floor ? 'Landing' : 'Hall'); g.act(bd, { label: m.floor ? 'Back to the landing' : 'Back to the hall', wide: true, tap: () => go(g, bd, { f: m.floor }) }); R.views.exit = { at: [0, 2.1, 7.4], dir: [0, 0.05, -1], fit: [3.6, 4.6] };
  const beside = m.next ?? (m.prev !== null ? m.prev : null); if (beside !== null) { const q = p.rooms[beside], w = wall(G, 'n', 6.3), d = door(themeFor(p, q.id + 1).panel, T.trim); w.add(d); hang(g, w, q.type.name); g.act(d, { label: q.type.name, wide: true, tap: () => go(g, d, { r: q.id }) }); }
  if (g.state.lane.at.from === 'r' + beside) { R.start.pos = [5.0, 1.55, 0.6]; R.start.yaw = 0.5; }

  async function won(i) {
    rec.s[i] = { ...rec.s[i], d: 1, b: null, k: undefined }; g.busy = true; g.save(); g.sfx.win(); await g.wait(0.9); stations[i].lamp(true); const n = left();
    if (n) { g.busy = false; g.stepBack(); return g.toast(n === 1 ? 'Solved! One more puzzle in this room.' : `Solved! ${n} more puzzles in this room.`); }
    rec.cat = true; rec.s = {}; m.kinds.forEach((_, q) => { rec.s[q] = { d: 1 }; }); g.state.lane.woken++; g.save(); g.hud(); await g.goView('cat'); await wake(g, k, c); g.busy = false; const all = p.rooms.every(q => h.r[q.id]?.cat), lines = [c.hello];
    if (clue >= 0) lines.push(`I remember something about our family shelf in the hall. ${p.shelf.clues[clue]}`); else lines.push('Thank you, {name}. You are the best puzzle solver on the whole street.');
    if (all) lines.push('That is everyone in the rooms awake! Go down to the hall. The family shelf is the last puzzle.'); await g.say(c.name, lines); await g.goView('exit');
  }
  const current = () => stations.find(s => s.near === g.focus?.name && !s.done()) || stations.find(s => !s.done());
  R.swap = () => { const st = current(), i = stations.indexOf(st); rec.s[i] = { roll: (rec.s[i]?.roll || 0) + 1 }; g.save(); go(g, null, { r: id }); };
  R.refresh = () => { if (!rec.cat) go(g, null, { r: id }); };
  R.help = () => { const st = current(); if (!st) return { lines: [p.rooms.every(q => h.r[q.id]?.cat) ? 'Every room is solved. The family shelf in the hall is the last puzzle of this house.' : 'This room is all done. Open your notebook to see a map of the house and which rooms still have puzzles.'] }; return { lines: [st.rule, ...st.tips], step: () => nudge(g, st), swap: R.swap }; };
  R.pages = () => pages(g, p, current() && g.focus?.name?.startsWith('s') ? [g.el('h3', current().name), ...current().page()] : []); R.badge = () => `Cats ${awake(g, p.n)}/${p.rooms.length}`; R.next = () => current().next(); R.stations = stations;
  R.arrive = () => { if (left()) g.toast(`${m.type.name}. ${c.name} is asleep. ${left() === 1 ? 'One puzzle' : `${left()} puzzles`} to solve in here.`); };
  R.update = (t, dt) => { k.tick(t, dt); const f = g.focus?.name, at = stations.find(s => s.near === f); clutter.visible = !at; for (const s of stations) s.S.visible = !at || s === at; };
  return R;
}

/* =============================== HALLS AND LANDINGS =============================== */
function hub(g, p, f) {
  const h = record(g, p.n), T = themeFor(p, 0), W = 15, D = 13, H = 7.6, top = p.floors - 1, deco = E.rng(p.seed + f * 77); h['f' + f] = 1; g.save();
  const G = shell({ w: W, d: D, h: H, trim: T.trim, panel: T.panel, ceil: T.trim, paper: wallpaper(T.bg, T.fg, [themeOf(p.theme).icons[f % 3], themeOf(p.theme).icons[(f + 1) % 3]], [1, 1]), floor: planks(...T.floor, [4, 3], 5 + f), wainscot: 1.6 });
  const R = { group: G, start: { pos: [0, 1.55, 5.2], pitch: 0.06 }, walk: [-6, 6, f ? -4.6 : -1.4, 5.4], solid: [], views: {}, light: lightsFor(T) }, clutter = group(G); G.add(rug(2.7, ...T.rug, 0, 1.6));
  const mine = p.rooms.filter(m => m.floor === f), slots = [['w', 2.6], ['w', -2.4], ['e', -2.4], ['e', 2.6]], from = g.state.lane.at.from, stand = (side, z) => { R.start.pos = [side === 'w' ? -3.8 : 3.8, 1.55, z + 0.8]; R.start.yaw = side === 'w' ? -0.7 : 0.7; };
  mine.forEach((m, i) => { const [side, z] = slots[i], w = wall(G, side, side === 'w' ? -z : z), d = door(themeFor(p, m.id + 1).panel, T.trim), on = !!h.r[m.id]?.cat || h.done; w.add(d); hang(g, w, m.type.name, on ? '#a8641a' : '#4a2c58'); w.add(ball(0.15, new THREE.MeshStandardMaterial({ color: '#8d7a90', emissive: '#ffd27a', emissiveIntensity: on ? 2.2 : 0 }), 0, 4.75, 0.3)); if (on) w.add(glow('#ffd27a', 1.6, 0, 4.75, 0.4, 0.75)); g.act(d, { label: m.type.name, wide: true, tap: () => go(g, d, { r: m.id }) }); if (from === 'r' + m.id) stand(side, z); });
  const chand = group(clutter, 0, 5.9, 1.2); chand.add(cyl(0.04, 0.04, 1.8, brass(), 0, 0.9, 0), ball(0.42, mat(T.rug[1], { emissive: T.rug[1], emissiveIntensity: 0.9 }), 0, 0, 0), glow(T.rug[1], 3, 0, 0, 0, 0.5)); chand.traverse(o => { o.castShadow = false; });
  const rise = (side, u, up) => { const w = wall(G, side, u), s = stairs(up, T.trim, T.floor[0]); w.add(s); hang(g, w, up ? 'Upstairs' : 'Downstairs').position.y = 4.75; g.act(s, { label: up ? 'Upstairs' : 'Downstairs', wide: true, tap: () => { g.sfx.step(); go(g, null, { f: up ? f + 1 : f - 1 }); } }); };
  for (const x of [-6.4, 6.4]) { const q = piece(themeOf(p.theme).props[(f + (x > 0 ? 1 : 0)) % 3], T, p.n + f); q.position.set(x * 0.95, 0, f ? -5.2 : 5.2); q.rotation.y = f ? -Math.sign(x) * 0.4 : -Math.sign(x) * 2.4; clutter.add(q); }
  pennants(clutter, p, T, 6.1, -3.4, 11);
  R.badge = () => `Cats ${awake(g, p.n)}/${p.rooms.length}`; R.pages = () => pages(g, p); const rest = () => p.rooms.filter(m => !h.r[m.id]?.cat).length;
  if (f) { // a landing
    const w = wall(G, 'n', f < top ? 3.2 : 0, 4.2); w.add(windowFrame(nightSky(512, 400, { seed: p.seed % 1000 + f, stops: T.sky, moon: [360, 110, 34] }), f < top ? 4.2 : 6, 3.4, mat(T.trim), [4, 3]), curtains(f < top ? 4.2 : 6, 4.2, T.rug[0])); if (f < top) rise('n', -3.2, true); rise('s', 0, false); if (from === 'f' + (f + 1)) R.start = { pos: [-2.6, 1.55, -1.5], yaw: PI - 0.5 };
    const bench = group(clutter, f < top ? 3.2 : 0, 0, -5.6); bench.add(box(3, 0.5, 0.9, mat(T.panel), 0, 0.35, 0), box(3, 0.22, 0.95, mat(T.rug[0], { roughness: 1 }), 0, 0.7, 0, 0.1));
    R.help = () => ({ lines: [mine.some(m => !h.r[m.id]?.cat) ? 'A lamp above a door lights up when the cat in that room is awake. Try a door with no light.' : f < top ? 'Everyone on this floor is awake. Try the stairs going up.' : 'Everyone on this floor is awake. Look at the map in your notebook to see who is still asleep.'] });
    R.arrive = () => g.toast(`${p.name}, ${floorName(f)}.`); R.update = () => {}; return R;
  }
  { const q = piece(themeOf(p.theme).props[2], T, p.n); q.position.set(5.1, 0, -5.0); q.rotation.y = -0.4; q.scale.setScalar(1.25); clutter.add(q); }
  /* the hall: front door, family shelf, and the head of the family */
  rise('e', 2.6, true); if (from === 'f1') stand('e', 2.6); const out = wall(G, 's', 0), fd = door(T.rug[0], T.trim); out.add(fd); hang(g, out, 'Outside'); g.act(fd, { label: 'Out to the street', wide: true, tap: () => g.enter('lane', fd, () => { g.state.lane.near = p.n; g.state.lane.street = Town.streetOf(p.n); }) }); R.views.exit = { at: [0, 2.1, 6.4], dir: [0, 0.05, -1], fit: [3.6, 4.6] };
  const S = group(G, 0, 0, -1), c = headOf(p), sh = p.shelf, st = stage(g, { G: S, T, look: c.look, r: deco, near: 'shelf', kind: 'seats', p: { ...sh, clues: [] }, load: () => h.shelf, store: b => { h.shelf = b; g.save(); }, win: () => won(),
    done: () => { if (h.done) return true; if (!rest()) return false; g.toast(`Everyone in the rooms must be awake first. ${rest() === 1 ? 'One cat is' : `${rest()} cats are`} still asleep.`); return true; } });
  const known = () => sh.who.map((id, i) => h.r[id]?.cat ? sh.clues[i] : null).filter(Boolean), read = () => { const cl = known(), u = g.el('ul'); u.append(...cl.map(t => g.el('li', t))); return g.openSheet('The Family Shelf', [g.el('p', 'The china cats must sit in just the right order. Each cat you wake in this house may remember a rule. Tap one china cat, then another, to swap them.'), ...(cl.length ? [u] : [g.el('p', 'Nobody has told you a rule yet.')]), ...(cl.length < sh.clues.length ? [g.el('p', `Rules still to find: ${sh.clues.length - cl.length}.`)] : [])]); };
  R.views.shelf = { ...st.view, rules: read, rulesLabel: 'Read the rules', onView: () => { if (!h.done) read(); } }; R.solid.push([0, -4.6, 2.6]); const art = group(S, 0, 4.6, -5.48); for (const x of [-2.4, 0, 2.4]) { const l = resident(p.rooms[(x + 2.4) / 2.4 % p.rooms.length].seed + 1).look, q = group(art, x, x ? 0 : 0.3); q.add(frame(portrait([l.fur, l.belly, l.eye], [T.panel, T.sky[0]]), 1.4, 1.75)); }
  const k = catOn(g, clutter, c, -4.6, -5.0, 0.6); k.slot.scale.setScalar(1.15); k.set(h.done); R.views.cat = { at: [-4.6, 1.3, -5.0], dir: [0.6, 0.15, 0.85], fit: [2.8, 3] }; g.act(k.zz, { label: `${c.name} (fast asleep)`, tap() { g.sfx.purr(); g.toast(`${c.name} is snoring. Solve the family shelf to end the snoring.`); } }); g.act(k.up, { label: c.name, tap() { g.sfx.purr(); g.sfx.meow(0.8); k.love(); g.say(c.name, 'Our door is always open to you, {name}.'); } });
  const family = p.rooms.slice(0, 4).map((m, i) => { const q = resident(m.seed + 1, p.theme), s = sittingCat(q.look); s.position.set([-2.6, -0.9, 0.9, 2.6][i], 0, -1.2 + (i % 3 ? 0.4 : 0)); s.visible = h.done; clutter.add(s); g.act(s, { label: q.name, tap() { g.sfx.purr(); g.sfx.meow(q.pitch); g.hearts(s.localToWorld(new THREE.Vector3(0, 1.9, 0)), 5); } }); return s; }); if (h.done) R.solid.push([0, -1, 1.6]);
  async function won() {
    h.done = true; h.shelf = null; h.r = Object.fromEntries(p.rooms.map(m => [m.id, { s: {}, cat: true }])); g.state.lane.woken++; g.state.lane.finished++; g.busy = true; g.save(); g.sfx.win(); await g.wait(0.9); await g.goView('cat'); await wake(g, k, c); g.busy = false;
    await g.say(c.name, ['*SNORT* … What? Who? Where is my tea?', `You woke all of ${p.name}, {name}? Every room? Every floor?`, 'Then this house is your house too. Look outside: our windows are lit up again!']); for (const s of family) s.visible = true; g.shadow(); R.solid.push([0, -1, 1.6]); await g.goView('exit');
  }
  R.next = () => st.next(); R.stations = [st];
  R.help = () => h.done ? { lines: ['Everyone here is awake. Go outside and try another house.'] } : rest() ? { lines: ['A lamp above a door lights up when the cat in that room is awake. Try a door with no light, or the stairs.', 'Your notebook has a map of the house.'] } : { lines: ['Everyone in the rooms has woken up. The family shelf is the last puzzle. All the rules are in your notebook.', ...st.tips], step: () => nudge(g, st) };
  R.arrive = () => { if (!rest() && !h.done) g.toast('Everyone in the rooms is awake. Now solve the family shelf.'); else if (!h.done) g.toast(`${p.name}. ${themeOf(p.theme).hello} ${rest()} to wake.`); };
  R.update = (t, dt) => { k.tick(t, dt); for (const s of family) if (s.visible) s.tick(t, dt, g.camera.position); clutter.visible = g.focus?.name !== 'shelf'; }; return R;
}
