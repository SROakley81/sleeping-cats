// The six rooms: what is in them and how their puzzles behave.
import { THREE, rng, paint, mat, brass, glass, mesh, box, cyl, ball, lathe, tube, ring, group, pad, glow, textSprite, draw, SIGN, disc, planks, tiles, wallpaper, rugTex, nightSky, shell, wall, frame, windowFrame, curtains, cushion, lamp, plant, bell, door } from './kit.js';
import { chinaCat, sittingCat, catLook, COATS } from './cats.js';
import { NOTES } from './audio.js';
import * as P from './puzzles.js';

const PI = Math.PI;
const flat = (o, y = 0.012) => { o.rotation.x = -PI / 2; o.position.y = y; return o; };
export const rug = (r, a, b, c, x = 0, z = 0) => { const o = flat(mesh(new THREE.CircleGeometry(r, 72), new THREE.MeshStandardMaterial({ map: rugTex(a, b, c), roughness: 1 }), x, 0, z, false)); o.userData.floor = true; return o; };

export function portrait(fur, bg, extra) {
  return paint(256, 320, (c) => {
    const g = c.createRadialGradient(128, 130, 20, 128, 160, 220); g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]); c.fillStyle = g; c.fillRect(0, 0, 256, 320);
    c.fillStyle = fur[0]; c.beginPath(); c.ellipse(128, 330, 98, 130, 0, 0, 7); c.fill(); draw.cat(c, 128, 150, 66, fur[0]);
    c.fillStyle = fur[1]; c.beginPath(); c.ellipse(128, 300, 46, 80, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(108, 176, 24, 18, 0, 0, 7); c.ellipse(148, 176, 24, 18, 0, 0, 7); c.fill();
    for (const k of [-1, 1]) { c.fillStyle = fur[2]; c.beginPath(); c.ellipse(128 + k * 27, 140, 14, 13, 0, 0, 7); c.fill(); c.fillStyle = '#1a0d18'; c.beginPath(); c.ellipse(128 + k * 27, 140, 5, 11, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(128 + k * 40, 174 + i * 6); c.lineTo(128 + k * 96, 166 + i * 12); c.stroke(); } }
    c.fillStyle = '#e8808f'; c.beginPath(); c.ellipse(128, 163, 9, 6, 0, 0, 7); c.fill();
    extra?.(c);
  });
}
const hat = (c) => { c.fillStyle = '#2b1a33'; c.fillRect(92, 26, 72, 58); c.fillRect(72, 80, 112, 12); c.fillStyle = '#c8405a'; c.fillRect(92, 66, 72, 13); };
const ruff = (c) => { c.fillStyle = '#fff4ea'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(68 + i * 15, 222 + Math.sin(i / 8 * PI) * 16, 16, 0, 7); c.fill(); } };
const monocle = (c) => { c.strokeStyle = '#e8b84a'; c.lineWidth = 5; c.beginPath(); c.arc(155, 140, 21, 0, 7); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(172, 154); c.lineTo(196, 250); c.stroke(); };
const specs = (c) => { c.strokeStyle = '#e8b84a'; c.lineWidth = 5; for (const x of [101, 155]) { c.beginPath(); c.arc(x, 140, 21, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(121, 138); c.lineTo(135, 138); c.stroke(); };

function reader(g, id, after) { // a close-up that opens a page, then steps back
  return async () => { const { title } = g.story.CLUES[id]; const c = g.story.CLUES[id], out = []; if (c.text) out.push(g.el('p', c.text)); if (c.list) { const u = g.el('ul'); u.append(...c.list.map(x => g.el('li', x))); out.push(u); } if (c.image) out.push(g.el('img', undefined, { src: c.image(), alt: c.alt }));
    await g.openSheet(title, out); g.stepBack(); g.clue(id); after?.(); };
}
function exitDoor(g, G, side, u) {
  const w = wall(G, side, u), d = door('#7c3f52', G.userData.size.trim); w.add(d);
  g.act(d, { label: 'Back to the hall', wide: true, tap: () => g.enter('hall', d) }); return d;
}
export function armchair(color) {
  const g = new THREE.Group(), m = mat(color, { roughness: 0.95 });
  g.add(box(1.7, 0.5, 1.5, m, 0, 0.55, 0, 0.18), box(1.7, 1.6, 0.42, m, 0, 1.35, -0.6, 0.2), box(0.4, 0.75, 1.5, m, -0.85, 0.85, 0, 0.18), box(0.4, 0.75, 1.5, m, 0.85, 0.85, 0, 0.18), box(1.25, 0.26, 1.2, mat(color, { roughness: 1 }), 0, 0.88, 0.1, 0.12));
  for (const x of [-0.7, 0.7]) for (const z of [-0.6, 0.6]) g.add(cyl(0.07, 0.04, 0.32, mat('#3a1c22'), x, 0.16, z));
  return g;
}
let spine;
export function bookcase(w, h, d, m, seed, gapAt) {
  const g = new THREE.Group(), r = rng(seed), rows = Math.round(h / 0.95), rh = (h - 0.2) / rows, list = [];
  spine ??= paint(64, 128, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 128); c.fillStyle = 'rgba(60,30,0,.55)'; for (const y of [14, 20, 96, 102]) c.fillRect(0, y, 64, 3); c.fillStyle = 'rgba(255,215,120,.9)'; c.fillRect(0, 17, 64, 3); c.fillRect(0, 99, 64, 3); draw.paw(c, 32, 56, 13, 'rgba(255,215,120,.9)'); });
  g.add(box(w, h, 0.06, m, 0, h / 2, 0.03), box(0.12, h, d, m, -w / 2 + 0.06, h / 2, d / 2), box(0.12, h, d, m, w / 2 - 0.06, h / 2, d / 2), box(w + 0.16, 0.16, d + 0.1, m, 0, h, d / 2));
  for (let i = 0; i < rows; i++) {
    const y = 0.1 + i * rh; g.add(box(w - 0.12, 0.08, d - 0.02, m, 0, y, d / 2, 0.02));
    let x = -w / 2 + 0.16; const gap = gapAt === i ? w * 0.36 : -9;
    while (x < w / 2 - 0.3) {
      const t = 0.08 + r() * 0.12, bh = rh * (0.6 + r() * 0.24);
      if (x > gap && x < gap + 0.62 && gapAt === i) { x = gap + 0.62; continue; }
      if (r() > 0.95) { x += 0.22; continue; }
      list.push([x + t / 2, y + 0.04 + bh / 2, d * 0.52, t, bh, d * 0.68, r() > 0.93 ? 0.14 : 0]); x += t + 0.006;
    }
  }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ map: spine, roughness: 0.7 }), list.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  const cs = ['#a8324a', '#2f6f73', '#d58a35', '#4c3a86', '#3d7a4a', '#7c2f63', '#c9b58f', '#355a97'];
  list.forEach((b, i) => { q.setFromEuler(new THREE.Euler(0, 0, -b[6])); M.compose(new THREE.Vector3(b[0], b[1], b[2]), q, new THREE.Vector3(b[3], b[4], b[5])); im.setMatrixAt(i, M); im.setColorAt(i, col.set(cs[Math.floor(r() * cs.length)]).offsetHSL(0, 0, r() * 0.08 - 0.04)); });
  im.castShadow = im.receiveShadow = true; g.add(im); g.rowY = i => 0.14 + i * rh; return g;
}

/* =============================== HALL =============================== */
function hall(g) {
  const s = g.state, W = 14, D = 14, H = 9;
  const G = shell({ w: W, d: D, h: H, trim: '#6b2f3f', panel: '#59263a', ceil: '#3a1a35', paper: wallpaper('#8a3550', '#c06a72', ['cat', 'paw'], [1, 1]), floor: planks('#8f5330', '#6d3a26', [3, 3]), wainscot: 1.7 });
  const R = { group: G, start: { pos: [0, 1.55, 5.4], pitch: 0.13 }, walk: [-5.6, 5.6, -3.4, 5.6], solid: [[2.3, 2.1, 1.1]],
    light: { bg: '#1c0a20', hemi: ['#ffd2bd', '#4a2140', 1.0], key: ['#ffd6a6', 260, [1.5, 8.4, 3.5], [0, 0, -1.5], 1.05], pts: [['#ffb066', 26, [-5.4, 4.2, 0.1]], ['#ffb066', 26, [5.4, 4.2, 0.1]], ['#9db4ff', 14, [0, 4.4, 6]]] }, views: {} };
  G.add(rug(3.3, '#5a1f45', '#f2a65a', '#f7d9c4'));
  const doors = {};
  for (const [id, side, z, col] of [['library', 'w', -2.4, '#4d3a86'], ['kitchen', 'w', 2.5, '#c06a2c'], ['music', 'e', -2.4, '#b8486f'], ['moon', 'e', 2.5, '#1f7a86']]) {
    const w = wall(G, side, side === 'w' ? -z : z), d = door(col, '#4a1f33'), sg = disc(id, 0.36); w.add(d); d.leaf.add(sg); sg.position.set(1.05, 2.45, 0.14); doors[id] = d;
    const L = group(w, 0, 4.45, 0.25); L.add(cyl(0.05, 0.05, 0.3, brass(), 0, 0.2, -0.1)); d.bulb = ball(0.16, new THREE.MeshStandardMaterial({ color: '#8d7a90', emissive: SIGN[id].color, emissiveIntensity: 0, roughness: 0.3 }), 0, 0, 0); d.halo = glow(SIGN[id].color, 1.6, 0, 0, 0.1, 0); L.add(d.bulb, d.halo);
    const nm = { library: 'The library', kitchen: 'The kitchen', music: 'The music room', moon: 'The moon room' }[id];
    g.act(d, { label: nm, wide: true, tap: () => g.enter(id, d) });
  }
  for (const [x, y, side, t, w = 1.25, h = 1.55] of [[-5.1, 4.3, 'n', portrait(['#e58b43', '#ffe6cb', '#9be06a'], ['#4d7a77', '#1d3440'], hat)], [5.1, 4.3, 'n', portrait(['#efe6df', '#ffffff', '#66b9ec'], ['#7d3a5c', '#3a1430'], ruff)], [0, 4.3, 'w', portrait(['#3a3444', '#55506a', '#d6ee4c'], ['#a37b3c', '#4a2c18'], monocle)], [0, 4.3, 'e', portrait(['#a5714e', '#fff3e2', '#62c7a0'], ['#5a4a9a', '#22183f'], specs)]]) { const f = wall(G, side, x, y); f.add(frame(t, w * 1.2, h * 1.2)); }
  for (const side of ['w', 'e']) for (const z of [-4.9, 5.1]) { const f = wall(G, side, side === 'w' ? -z : z, 3.1); const l = lamp(0, -0.3, 0.3); l.scale.setScalar(0.8); f.add(l); }
  const win = wall(G, 's', 0, 4.1); win.add(windowFrame(nightSky(512, 512, { moon: [350, 130, 44] }), 4, 4.4, mat('#4a1f33'), [4, 4]), curtains(4, 5.2, '#8f2f4c')); win.children[1].position.y = -0.1;
  { // the dream door: always open, and never the same twice
    const w = wall(G, 's', -4.75), d = door('#6a4fc0', '#4a1f33'), sg = new THREE.Group(), t = paint(128, 128, c => { c.fillStyle = '#2a1a5a'; c.fillRect(0, 0, 128, 128); draw.star(c, 64, 66, 44, '#ffd98a'); }); w.add(d);
    sg.add(mesh(new THREE.CircleGeometry(0.36, 40), new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.6 }), 0, 0, 0.012, false), ring(0.36, 0.032, brass(), 0, 0, 0.01)); sg.position.set(1.05, 2.45, 0.14); d.leaf.add(sg); w.add(glow('#a98cff', 5.5, 0, 2, 0.5, 0.45));
    g.act(d, { label: 'The dream door', wide: true, tap: () => g.enter('dream', d) });
  }
  { // the front door, out to the rest of the town
    const w = wall(G, 's', 4.75), d = door('#2f7f72', '#4a1f33'); w.add(d, glow('#8fe8c8', 5, 0, 2, 0.5, 0.35)); g.act(d, { label: 'Out to Whisker Lane', wide: true, tap: () => g.enter('lane', d, () => { Object.assign(g.state.lane, { street: 1, near: 1, side: null }); }) });
  }
  // chandelier
  const ch = group(G, 0, 7.1, 0.6); ch.add(cyl(0.04, 0.04, 1.9, brass(), 0, 0.95, 0), ball(0.24, brass(), 0, 0, 0)); const hoop = ring(1.35, 0.06, brass(), 0, 0, 0); hoop.rotation.x = PI / 2; ch.add(hoop); hoop.castShadow = false;
  for (let i = 0; i < 8; i++) { const a = i * PI / 4, x = Math.cos(a) * 1.35, z = Math.sin(a) * 1.35; const c = cyl(0.055, 0.055, 0.3, mat('#fff1da', { emissive: '#ffcf8a', emissiveIntensity: 0.5 }), x, 0.18, z, 12); c.castShadow = false; const arm = tube([[0, 0, 0], [x * 0.5, -0.22, z * 0.5], [x, 0, z]], 0.025, brass(), 14); arm.castShadow = false; ch.add(c, arm, glow('#ffc070', 0.75, x, 0.45, z, 0.8)); }
  // letter table
  const T = group(G, 2.3, 0, 2.1); T.add(cyl(0.62, 0.62, 0.08, mat('#5f2d2a', { roughness: 0.4 }), 0, 0.86, 0, 40), lathe([[0.36, 0], [0.3, 0.08], [0.09, 0.2], [0.13, 0.5], [0.07, 0.84]], mat('#5f2d2a', { roughness: 0.4 }), 0, 0, 0));
  T.add(lamp(-0.3, 0.9, -0.25)); const paper = box(0.42, 0.015, 0.56, mat('#fff3dc'), 0.12, 0.91, 0.12, 0.005); paper.rotation.y = 0.35; T.add(paper, cyl(0.055, 0.055, 0.02, mat('#d8374f'), 0.2, 0.922, 0.27)); const lg = glow('#ffd9a0', 0.9, 0.12, 1.0, 0.12, 0.35); T.add(lg);
  g.act(T, { label: 'A letter', tap: () => g.goView('letter') });
  R.views.letter = { at: [2.4, 0.95, 2.2], dir: [0.35, 1, 0.8], fit: [1.3, 1.1], onView: reader(g, 'letter', () => g.toast('Drag to look around. Tap the floor to walk there. Tap a door to open it.')) };
  for (const [x, z, sd] of [[-6.1, -6.1, 4], [6.1, -6.1, 5]]) { const p = plant(1.15, '#c9695a', '#4b8f63', sd); p.position.set(x, 0, z); G.add(p); }

  // the great cat clock
  const C = wall(G, 'n', 0, 0, 0.72), wood = mat('#5b2432', { roughness: 0.42 }), wood2 = mat('#7c3645', { roughness: 0.42 });
  C.add(box(3.7, 0.5, 1.5, wood, 0, 0.25, 0, 0.1), box(0.45, 3.6, 1.2, wood2, -1.35, 2.2, 0), box(0.45, 3.6, 1.2, wood2, 1.35, 2.2, 0), box(2.3, 3.4, 0.08, mat('#27101f'), 0, 2.2, -0.5));
  C.add(box(3.6, 0.28, 1.4, wood, 0, 5.32, 0, 0.08), box(3.6, 0.24, 1.4, wood, 0, 3.98, 0, 0.08), box(3.1, 1.2, 0.1, mat('#3a1628'), 0, 4.65, -0.35), box(0.3, 1.2, 1.1, wood2, -1.55, 4.65, 0), box(0.3, 1.2, 1.1, wood2, 1.55, 4.65, 0));
  const hd = group(C, 0, 6.55, 0.1); const skull = cyl(1.42, 1.42, 1.0, wood2, 0, 0, 0, 56); skull.rotation.x = PI / 2; hd.add(skull);
  for (const k of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(0.56, 1.15, 28), wood2, k * 0.93, 1.28, 0); e.scale.z = 0.7; e.rotation.z = -k * 0.42; const n = mesh(new THREE.ConeGeometry(0.34, 0.72, 28), mat('#e2808a'), k * 0.92, 1.25, 0.24); n.scale.z = 0.5; n.rotation.z = -k * 0.42; hd.add(e, n); }
  const face = paint(512, 512, c => { c.fillStyle = '#fff0db'; c.fillRect(0, 0, 512, 512); c.translate(256, 256); c.strokeStyle = '#6b2f3f'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 236, 0, 7); c.stroke(); for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * PI / 6); draw[i % 3 ? 'paw' : 'fish'](c, 0, -194, i % 3 ? 21 : 27, i % 3 ? '#a14d5d' : '#d9742e'); c.restore(); } c.fillStyle = '#e2808a'; c.beginPath(); c.moveTo(-20, 42); c.lineTo(20, 42); c.lineTo(0, 64); c.fill(); c.strokeStyle = '#6b2f3f'; c.lineWidth = 5; c.lineCap = 'round'; for (const k of [-1, 1]) { c.beginPath(); c.arc(k * 20, 66, 20, 0.2, 2.94); c.stroke(); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(k * 52, 62 + i * 12); c.lineTo(k * 128, 48 + i * 24); c.stroke(); } } });
  hd.add(mesh(new THREE.CircleGeometry(1.24, 56), new THREE.MeshStandardMaterial({ map: face, roughness: 0.5, emissive: '#ffffff', emissiveMap: face, emissiveIntensity: 0.12 }), 0, 0, 0.51), ring(1.26, 0.07, brass(), 0, 0, 0.52));
  const eyes = [-1, 1].map(k => { hd.add(ball(0.24, mat('#fffaf0'), k * 0.4, 0.26, 0.5, 1, 1.1, 0.3)); const p = ball(0.12, mat('#22301c', { roughness: 0.2 }), k * 0.4, 0.26, 0.565, 0.6, 1.3, 0.3); hd.add(p); return p; });
  const hands = [[0.62, 0.05], [0.9, 0.035]].map(([l, w]) => { const h = group(hd, 0, 0, 0.6); h.add(box(w * 2, l, 0.03, mat('#4a1f33'), 0, l / 2, 0, 0.015)); return h; }); hd.add(ball(0.08, brass(), 0, 0, 0.62));
  const dr = group(C, -1.12, 0.5, 0.45); dr.add(box(2.24, 0.14, 0.1, brass(), 1.12, 0.07, 0), box(2.24, 0.14, 0.1, brass(), 1.12, 3.3, 0), box(0.12, 3.3, 0.1, brass(), 0.06, 1.7, 0), box(0.12, 3.3, 0.1, brass(), 2.18, 1.7, 0), mesh(new THREE.PlaneGeometry(2.1, 3.2), glass('#ffd9b8', 0.1), 1.12, 1.7, 0));
  const pend = group(C, 0, 3.7, 0.05); pend.add(tube([[0, 0, 0], [0, -1.2, 0], [0.1, -1.8, 0], [0.42, -2.1, 0], [0.62, -1.8, 0], [0.5, -1.6, 0]], 0.09, mat('#33202e'), 40), ball(0.09, mat('#33202e'), 0.5, -1.6, 0));
  const stair = group(C, 0, 0.5, -0.42); stair.visible = false; stair.add(mesh(new THREE.PlaneGeometry(2.2, 3.3), new THREE.MeshBasicMaterial({ color: '#4c3a9a' }), 0, 1.65, 0, false)); for (let i = 0; i < 7; i++) stair.add(box(2.2 - i * 0.12, 0.42, 0.08, mat('#c98a5a', { emissive: '#7a4a5a', emissiveIntensity: 0.6 }), 0, 0.2 + i * 0.42, 0.45 - i * 0.055)); stair.add(glow('#b9a8ff', 4.6, 0, 2.6, 0.5, 0.6));
  R.views.clock = { at: [0, 4.55, -6.2], dir: [0, -0.1, 1], fit: [4.1, 2.9] };
  g.act(hd, { label: 'The great cat clock', tap: () => g.goView('clock') }); g.act(C, { label: 'The great cat clock', tap: () => s.solved.clock ? g.enter('attic') : g.goView('clock') });
  const bells = {}, lamps = []; let order = [];
  P.BELLS.forEach((id, i) => {
    const x = -1.05 + i * 0.7, b = bell(SIGN[id].color, 1.15), hook = group(C, x, 5.02, 0.3); hook.add(b, cyl(0.02, 0.02, 0.2, brass(), 0, 0.17, 0)); bells[id] = hook;
    const pl = disc(id, 0.2); pl.position.set(x, 3.98, 0.72); C.add(pl);
    const lp = ball(0.06, new THREE.MeshStandardMaterial({ color: '#5a3344', emissive: '#ffd27a', emissiveIntensity: 0 }), x, 5.32, 0.72); C.add(lp); lamps.push(lp);
    const hit = pad(0.66, 1.6, 0.7, 0, -0.45, 0.2); hook.add(hit);
    g.act(hook, { label: `${SIGN[id].cat}’s bell`, near: 'clock', tap: () => ringBell(id) });
  });
  async function ringBell(id) {
    const h = bells[id]; g.sfx.bell([392, 330, 523, 440][P.BELLS.indexOf(id)]); g.tween(0.9, k => { h.rotation.z = Math.sin(k * 14) * 0.35 * (1 - k); }, k => k);
    if (s.solved.clock) return; if (!P.BELLS.every(b => s.solved[b])) return g.toast('A lovely note. But the clock needs all four bells.');
    if (order.includes(id)) return g.toast('That bell has already had its turn.');
    order.push(id); lamps[order.length - 1].material.emissiveIntensity = 2.4; if (order.length < 4) return;
    g.busy = true; await g.wait(0.9);
    if (!P.clockSolved(order)) { g.sfx.no(); order = []; lamps.forEach(l => { l.material.emissiveIntensity = 0; }); g.busy = false; return g.toast('The clock grumbles. Not that order. The cats in the hall each know a little about it.'); }
    await g.solve('clock'); R.views.stairs = { at: [0, 2.2, -6.2], dir: [0, 0.12, 1], fit: [3.6, 4.6] }; g.busy = false; await g.goView('stairs'); g.sfx.door(); stair.visible = true;
    await g.tween(1.8, k => { dr.rotation.y = -1.9 * k; pend.position.y = 3.7 + 2.2 * k; }); pend.visible = false; g.toast('A secret staircase! Tap it to climb up.');
  }
  // cushions where the woken cats gather
  const L = { library: ['inky', 0.95, ['Ah, {name}. My bell never rings first, and it never rings last.', 'I am a middle sort of cat.']], kitchen: ['biscuit', 0.85, ['Hello, breakfast hero! My bell rings straight after Inky’s.', 'Inky makes me hungry. Everybody makes me hungry.']], music: ['melody', 1.15, ['My bell and Luna’s ring one straight after the other, darling.', 'Now, which of us goes first? I have quite forgotten.']], moon: ['luna', 1.3, ['Hush… listen. My bell rings some time after Melody’s.', 'She sings, and then I shine.']] };
  const pos = { library: [-4.4, -4.1], kitchen: [-2.75, -5.0], music: [2.75, -5.0], moon: [4.4, -4.1] }, cats = {};
  for (const id of P.BELLS) {
    const [x, z] = pos[id], q = group(G, x, 0, z, Math.atan2(-x, 5 - z)); q.add(cushion(SIGN[id].color, 0.78)); const c = sittingCat(catLook(id)); c.position.y = 0.24; q.add(c); cats[id] = c;
    g.act(c, { label: SIGN[id].cat, async tap() { g.sfx.meow(L[id][1]); g.sfx.purr(); g.hearts(q.localToWorld(new THREE.Vector3(0, 2.2, 0)), 5); await g.say(SIGN[id].cat, L[id][2]); g.clue(L[id][0]); } });
    g.act(q.children[0], { label: `${SIGN[id].cat}’s cushion`, tap: () => { if (!s.solved[id]) g.toast(`A cushion with “${SIGN[id].cat}” stitched on it. Nobody is sitting here yet.`); } });
  }
  g.mouse(R, 'hall1', -6.05, 0, 4.6, 0.8); g.mouse(R, 'hall2', 2.55, 0.02, -6.0, -0.6);
  R.onEnter = () => {
    for (const id of P.BELLS) { const on = !!s.solved[id]; bells[id].children[0].visible = on; cats[id].visible = on; doors[id].bulb.material.emissiveIntensity = on ? 2.2 : 0; doors[id].halo.material.opacity = on ? 0.75 : 0; }
    order = []; lamps.forEach(l => { l.material.emissiveIntensity = s.solved.clock ? 2 : 0; });
    if (s.solved.clock) { stair.visible = true; pend.visible = false; dr.rotation.y = -1.9; }
  };
  R.cameFrom = id => { const p = { library: [-4.3, 1.0, -0.62], kitchen: [-4.6, 3.2, -0.62], music: [4.3, 1.0, 0.62], moon: [4.6, 3.6, 0.62], attic: [0, -2.2, PI], dream: [0.8, 4.8, 0.1], lane: [0, 5.2, 0] }[id]; if (p) { g.camera.position.set(p[0], 1.55, p[1]); g.look().yaw = p[2]; } };
  R.arrive = () => { const n = P.BELLS.filter(b => s.solved[b]).length; if (n === 4 && !s.solved.clock) g.toast('All four bells are hanging on the great clock. Now, what order?'); };
  R.update = (t, dt) => {
    for (const c of Object.values(cats)) if (c.visible) c.tick(t, dt, g.camera.position);
    const a = Math.sin(t * PI); pend.rotation.z = a * 0.16; eyes.forEach((e, i) => { e.position.x = (i ? 0.4 : -0.4) + a * 0.07; });
    const d = new Date(); hands[0].rotation.z = -(d.getHours() % 12 + d.getMinutes() / 60) * PI / 6; hands[1].rotation.z = -d.getMinutes() * PI / 30; lg.material.opacity = s.clues.includes('letter') ? 0 : 0.35 + Math.sin(t * 3) * 0.2;
  };
  return R;
}

async function finish(g, R, id, cat, view, name, lines) { // every room ends the same happy way
  g.busy = true; await g.solve(id); await g.wait(0.9); await g.goView(view); await cat.wake(); g.busy = false;
  await g.say(name, lines); g.toast(`${name} gives you a bell for the great clock, and will meet you in the hall.`); g.stepBack();
}

/* =============================== LIBRARY =============================== */
function library(g) {
  const s = g.state, G = shell({ w: 12, d: 11, h: 7, trim: '#4a2a22', panel: '#3c2420', ceil: '#1c2a26', paper: wallpaper('#1f5a4c', '#5fa37e', ['book', 'cat'], [1, 1]), floor: planks('#7a4a2c', '#55301f', [3, 3], 8), wainscot: 1.4 });
  const R = { group: G, start: { pos: [0, 1.55, 3.7] }, walk: [-3.9, 3.9, -1.9, 4.3], solid: [[3.1, -1.7, 1.2], [-3.1, -1.6, 1.4]], views: {},
    light: { bg: '#10211d', hemi: ['#ffe3bd', '#2c2a2e', 0.85], key: ['#ffcf96', 190, [1.5, 6.6, 1.2], [-0.3, 0.6, -3], 1.05], pts: [['#ff8b3d', 34, [-4.6, 1.5, 1.9]], ['#ffc27a', 20, [4.2, 3.8, -2.6]], ['#8fb0ff', 12, [0, 3.6, 4.8]]] } };
  G.add(rug(2.7, '#7b2a3a', '#e9b765', '#f6dfc0', 0, 0.9)); exitDoor(g, G, 'e', 2.6);
  const w1 = mat('#5a3323', { roughness: 0.55 });
  const add = (side, u, w, h, seed, gap) => { const q = wall(G, side, u, 0, 0.02), b = bookcase(w, h, 0.55, w1, seed, gap); q.add(b); return [q, b]; };
  add('n', -4.45, 2.8, 5.7, 1); add('n', 4.45, 2.8, 5.7, 2); add('w', 3.6, 3.2, 5.7, 3); add('w', -4.2, 2.2, 5.7, 4); add('e', -2.6, 5, 5.7, 5);
  const up = wall(G, 'n', 0, 3.75, 0.02); up.add(bookcase(6, 2.3, 0.5, w1, 7));
  // fireplace
  const F = wall(G, 'w', -1.2, 0, 0.02), stone = mat('#b9a596', { roughness: 0.9 }); F.add(box(0.5, 2, 0.8, stone, -1.15, 1, 0.4), box(0.5, 2, 0.8, stone, 1.15, 1, 0.4), box(3.2, 0.32, 1.05, stone, 0, 2.15, 0.5), box(1.9, 1.9, 0.1, mat('#1b0f12'), 0, 0.95, 0.1), box(3.2, 0.12, 1.5, stone, 0, 0.06, 0.75));
  for (const [x, r] of [[-0.25, 0.2], [0.25, -0.25], [0, 0.05]]) { const l = cyl(0.1, 0.1, 1.1, mat('#4a2a1c'), x * 0.4, 0.25 + Math.abs(x) * 0.3, 0.45); l.rotation.set(0, r, PI / 2); F.add(l); }
  const fire = [0, 1, 2, 3].map(i => { const q = glow(i % 2 ? '#ff7a2a' : '#ffc04d', 1.2, -0.4 + i * 0.27, 0.6, 0.5, 0.85); F.add(q); return q; });
  const pf = group(F, 0, 3.85, 0); pf.add(frame(portrait(['#8790a5', '#dfe4ee', '#ffc23d'], ['#6b3a2a', '#2a1512'], monocle), 1.5, 1.85)); F.add(ball(0.2, brass(), -1.2, 2.5, 0.5), lathe([[0, 0], [0.16, 0], [0.2, 0.2], [0.08, 0.34], [0.13, 0.44]], mat('#3f7f8f', { roughness: 0.2 }), 1.2, 2.31, 0.5));
  const win = wall(G, 's', 0, 3.7); win.add(windowFrame(nightSky(512, 512, { seed: 4, moon: [130, 120, 34] }), 3.2, 3.8, w1, [3, 4]), curtains(3.2, 4.6, '#7b2a3a'));
  const ac = armchair('#a03b48'); ac.position.set(-3.6, 0, 4.1); ac.rotation.y = 2.4; G.add(ac);
  // sideboard and china cats
  const S = group(G, 0, 0, -4.75); S.add(box(5.8, 0.12, 1.15, mat('#6b3a26', { roughness: 0.35 }), 0, 1.16, 0, 0.05), box(5.6, 1.1, 1.0, w1, 0, 0.56, 0)); for (let i = 0; i < 5; i++) S.add(box(0.95, 0.78, 0.05, mat('#6b3a26', { roughness: 0.45 }), -2.2 + i * 1.1, 0.58, 0.5), ball(0.05, brass(), -2.2 + i * 1.1, 0.58, 0.56));
  const X = i => -2.1 + i * 1.05, order = Array.isArray(s.china) && s.china.length === 5 ? s.china : [...P.CHINA]; s.china = order;
  const COL = { pink: '#f58fae', ginger: '#ee8a35', blue: '#3f7fd6', white: '#f6f1ea', black: '#2a2530' }, cats = {}; let sel = null;
  for (let i = 0; i < 5; i++) { const c = cyl(0.42, 0.46, 0.07, mat('#8f2f4c', { roughness: 0.9 }), X(i), 1.25, 0.02, 36); S.add(c); }
  order.forEach((k, i) => { const c = group(S, X(i), 1.28, 0.02); c.add(chinaCat(COL[k]), pad(0.95, 1.3, 0.9, 0, 0.55, 0)); cats[k] = c; g.act(c, { label: `${k[0].toUpperCase() + k.slice(1)} china cat`, near: 'cats', tap: () => pick(k) }); });
  R.views.cats = { at: [0, 1.75, -4.7], dir: [0, 0.12, 1], fit: [5.5, 1.9], onLeave: () => { if (sel) drop(); } };
  const drop = () => { const c = cats[sel]; sel = null; g.tween(0.25, k => { c.position.y = 1.5 - 0.22 * k; }); };
  async function pick(k) {
    if (s.solved.library) return g.sfx.china(); g.sfx.china();
    if (!sel) { sel = k; const c = cats[k]; g.tween(0.25, q => { c.position.y = 1.28 + 0.22 * q; }); return; }
    if (sel === k) return drop();
    const a = cats[sel], b = cats[k], i = order.indexOf(sel), j = order.indexOf(k); sel = null; [order[i], order[j]] = [order[j], order[i]]; g.save(); g.busy = true;
    await g.tween(0.6, q => { const h = Math.sin(q * PI) * 0.35; a.position.set(X(i) + (X(j) - X(i)) * q, 1.5 - 0.22 * q + h * 0.3, 0.02 + h * 1.6); b.position.set(X(j) + (X(i) - X(j)) * q, 1.28 + h * 0.6, 0.02); }); g.busy = false; g.sfx.china();
    if (P.librarySolved(order)) { for (const c of Object.values(cats)) g.hearts(c.localToWorld(new THREE.Vector3(0, 1.1, 0)), 1); finish(g, R, 'library', inky, 'inky', 'Inky', ['…and that is why a fish cannot ride a bicycle. Hm? Oh! I must have dozed off mid-sentence.', 'You put the china cats in order! Nobody has managed that since the Great Tail-Wag of last spring.', 'Take my bell, {name}. A clever kitten should have it.']); }
  }
  // book stand
  const B = group(G, 3.1, 0, -1.9, -0.75); B.add(lathe([[0.4, 0], [0.34, 0.08], [0.08, 0.18], [0.1, 0.7], [0.07, 1.05]], w1, 0, 0, 0)); const top = group(B, 0, 1.12, 0); top.rotation.x = 0.5; top.add(box(1.15, 0.06, 0.85, w1, 0, 0, 0));
  const pg = paint(256, 180, c => { c.fillStyle = '#fff3dc'; c.fillRect(0, 0, 256, 180); c.fillStyle = 'rgba(90,50,40,.25)'; c.fillRect(124, 0, 8, 180); ['#f58fae', '#ee8a35', '#c9bdb0', '#3f7fd6'].forEach((q, i) => { draw.cat(c, i % 2 ? 160 : 28, i < 2 ? 46 : 128, 15, q); c.fillStyle = 'rgba(70,40,50,.6)'; for (let l = 0; l < 3; l++) c.fillRect(i % 2 ? 184 : 52, (i < 2 ? 34 : 116) + l * 12, 60 - l * 12, 4); }); });
  top.add(mesh(new THREE.BoxGeometry(1.02, 0.05, 0.72), [mat('#efe0c4'), mat('#efe0c4'), new THREE.MeshStandardMaterial({ map: pg }), mat('#efe0c4'), mat('#efe0c4'), mat('#efe0c4')], 0, 0.06, 0)); B.add(pad(1.3, 1.6, 1.1, 0, 0.9, 0));
  g.act(B, { label: 'An open book', tap: () => g.goView('book') }); R.views.book = { at: [3.1, 1.2, -1.9], dir: [-0.6, 0.9, 0.75], fit: [1.7, 1.2], onView: reader(g, 'library') };
  const cu = cushion('#a67bff', 1.05); cu.position.set(-3.1, 0, -1.9); G.add(cu);
  const inky = g.roomCat(R, 'library', -3.1, 0.2, -1.9, 0.5, { pitch: 0.95, asleep: 'Inky is fast asleep, muttering about chapter twelve.', awake: ['See you in the hall, {name}. Mind the bookmarks.'] }); R.views.inky = { at: [-3.1, 1.1, -1.9], dir: [0.5, 0.15, 0.9], fit: [2.4, 2.6] };
  g.mouse(R, 'lib1', -4.9, 0, 3.0, 1.6); g.mouse(R, 'lib2', -5.5, 2.31, 1.45, 1.9);
  R.update = (t, dt) => { inky.tick(t, dt); fire.forEach((f, i) => { f.scale.setScalar(1.1 + Math.sin(t * (7 + i) + i * 2) * 0.22); f.position.y = 0.6 + Math.sin(t * (5 + i * 1.7)) * 0.07; }); };
  return R;
}

/* =============================== KITCHEN =============================== */
function kitchen(g) {
  const s = g.state, cream = mat('#f3ddb8', { roughness: 0.5 }), wood = mat('#b06a3a', { roughness: 0.5 }), copper = mat('#d9764a', { metalness: 0.8, roughness: 0.3 });
  const G = shell({ w: 12, d: 11, h: 7, trim: '#f0d9b4', panel: '#4e93a6', ceil: '#e9cda2', paper: wallpaper('#f2b85c', '#d98a35', ['fish', 'paw'], [1, 1]), floor: tiles('#f3dfc4', '#4e93a6', [6, 5.5]), wainscot: 1.9 });
  const R = { group: G, start: { pos: [0, 1.55, 3.8] }, walk: [-4, 4, -1.7, 4.4], solid: [[3.6, -1.4, 1.3]], views: {},
    light: { bg: '#3a2417', hemi: ['#fff0d2', '#7a5a50', 1.05], key: ['#ffe2b0', 230, [-1.5, 6.6, 1.8], [0.3, 0.8, -3], 1.05], pts: [['#ff9a4d', 22, [-4.9, 1.7, 0.2]], ['#ffd08a', 18, [4.2, 4, -2.8]], ['#a9c4ff', 10, [0, 4, 4.6]]] } };
  exitDoor(g, G, 'e', 2.4); G.add(rug(2.1, '#d9573f', '#ffe3b8', '#ffd07a', 0, 1.4));
  // back wall: shelves, plates, pans, window
  const N = wall(G, 'n', 0, 0, 0.02); const wn = group(N, 0, 4.7, 0); wn.add(windowFrame(nightSky(512, 340, { seed: 21, moon: [400, 90, 26] }), 3.6, 2.3, cream, [4, 2]));
  for (const k of [-1, 1]) { const x = k * 4; for (const y of [3.2, 4.4]) { N.add(box(2.9, 0.1, 0.6, wood, x, y, 0.3)); for (let i = 0; i < 4; i++) { if (y > 4) { const p = cyl(0.36, 0.28, 0.05, mat(['#e86f56', '#fff1dc', '#4e93a6', '#f2b85c'][(i + (k > 0 ? 1 : 0)) % 4], { roughness: 0.25 }), x - 1.02 + i * 0.68, y + 0.42, 0.14, 40); p.rotation.x = PI / 2 - 0.12; N.add(p); } else { const jar = group(N, x - 1.02 + i * 0.68, y + 0.05, 0.3); jar.add(cyl(0.21, 0.21, 0.5, mat(['#c94f45', '#6b9a4c', '#e9cda2', '#7a5a9a'][i], { roughness: 0.3 }), 0, 0.25, 0), cyl(0.18, 0.21, 0.1, cream, 0, 0.55, 0), ball(0.05, brass(), 0, 0.64, 0)); } } } }
  for (let i = 0; i < 5; i++) { const x = -1.6 + i * 0.8; if (i > 2) continue; const p = group(N, x, 2.95, 0.12); const r = 0.27 - Math.abs(i - 2) * 0.03; const c = cyl(r, r * 0.9, 0.14, copper, 0, -0.35, 0.05); c.rotation.x = PI / 2; p.add(c, box(0.06, 0.4, 0.04, copper, 0, 0.02, 0.03)); }
  // recipe card
  const card = paint(320, 256, c => { c.fillStyle = '#fff6e4'; c.fillRect(0, 0, 320, 256); c.strokeStyle = '#d9573f'; c.lineWidth = 10; c.strokeRect(8, 8, 304, 240); c.fillStyle = '#5a2b2b'; c.font = '700 34px Caprasimo, Georgia, serif'; c.textAlign = 'center'; c.fillText('Breakfast', 160, 58); for (let i = 0; i < 4; i++) { const x = 65 + i * 63; c.fillStyle = '#4e93a6'; c.beginPath(); c.moveTo(x - 24, 92); c.lineTo(x + 24, 92); c.lineTo(x + 17, 148); c.lineTo(x - 17, 148); c.fill(); c.fillStyle = '#fff'; c.fillRect(x - 18, 98, 36, 8); } draw.fish(c, 118, 200, 24, '#ee9145'); c.fillStyle = '#5a2b2b'; c.font = '700 40px Andika, sans-serif'; c.fillText('= 4', 200, 214); });
  const cd = group(N, 1.45, 2.72, 0.1); cd.add(mesh(new THREE.PlaneGeometry(1.0, 0.8), new THREE.MeshStandardMaterial({ map: card, roughness: 0.9 })), ball(0.045, mat('#d8374f'), 0, 0.34, 0.03)); cd.rotation.z = 0.03; g.act(cd, { label: 'A recipe card', tap: () => g.goView('card') });
  R.views.card = { at: [1.45, 2.72, -5.4], dir: [0, 0.05, 1], fit: [1.5, 1.2], onView: reader(g, 'kitchen') };
  // range on the west wall
  const O = wall(G, 'w', 0.1, 0, 0.02), iron = mat('#2f2a35', { roughness: 0.45, metalness: 0.4 }); O.add(box(3.4, 1.7, 1.3, iron, 0, 0.85, 0.65, 0.08), box(3.6, 0.12, 1.45, iron, 0, 1.76, 0.7)); const od = box(1.4, 0.9, 0.06, mat('#ff9a4d', { emissive: '#ff6a1f', emissiveIntensity: 1.1 }), -0.75, 0.85, 1.3); O.add(od, box(1.3, 0.9, 0.08, mat('#443d4c', { metalness: 0.4 }), 0.85, 0.85, 1.31)); for (let i = 0; i < 4; i++) O.add(box(0.05, 0.9, 0.1, iron, -1.2 + i * 0.3, 0.85, 1.32)); O.add(glow('#ff8a3d', 2.4, -0.75, 0.85, 1.5, 0.45));
  const pot = group(O, 0.7, 1.82, 0.7); pot.add(lathe([[0, 0], [0.42, 0.02], [0.5, 0.25], [0.42, 0.55], [0.44, 0.6], [0, 0.6]], copper, 0, 0, 0), ball(0.07, brass(), 0, 0.68, 0)); O.add(box(2.6, 1.6, 0.9, mat('#c98a5a', { roughness: 0.6 }), 0, 6.1, 0.45), box(3.2, 0.3, 1.2, copper, 0, 5.2, 0.6));
  const sw = wall(G, 's', 0, 3.6); sw.add(frame(portrait(['#ee9145', '#ffe9cf', '#7cc95a'], ['#4e93a6', '#1f4a5a'], c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(98, 52, 26, 0, 7); c.arc(128, 38, 30, 0, 7); c.arc(158, 52, 26, 0, 7); c.fill(); c.fillRect(88, 56, 80, 32); }), 1.8, 2.2));
  const cb = wall(G, 's', 0, 0, 0.02); cb.add(box(5, 1.5, 0.9, cream, 0, 0.75, 0.45), box(5.2, 0.1, 1.05, wood, 0, 1.54, 0.5)); for (let i = 0; i < 4; i++) cb.add(box(1.05, 1.1, 0.06, mat('#e4c596'), -1.8 + i * 1.2, 0.76, 0.91), ball(0.05, brass(), -1.4 + i * 1.2, 0.95, 0.97)); { const p = plant(0.6, '#d9573f', '#5aa05a', 9); p.position.set(-1.8, 1.6, 0.5); cb.add(p); }
  // the milk bench
  const B = group(G, 0, 0, -3.7); B.add(box(6, 0.14, 1.5, wood, 0, 0.98, 0, 0.05), box(5.6, 0.2, 1.2, cream, 0, 0.82, 0)); for (const x of [-2.7, 2.7]) for (const z of [-0.5, 0.5]) B.add(cyl(0.1, 0.07, 0.76, cream, x, 0.38, z)); const Y = 1.05;
  const milk = mat('#fffaf2', { roughness: 0.25, emissive: '#fff2dd', emissiveIntensity: 0.16 }), jugs = {}, unit = 0.21;
  const churn = group(B, -2.3, Y, 0); churn.add(lathe([[0, 0], [0.42, 0], [0.45, 0.1], [0.45, 0.85], [0.28, 1.1], [0.28, 1.25], [0.36, 1.32], [0, 1.4]], mat('#b9c7d2', { metalness: 0.75, roughness: 0.3 }), 0, 0, 0), ring(0.455, 0.02, brass(), 0, 0.3, 0).rotateX(PI / 2), pad(1, 1.7, 1, 0, 0.7, 0)); const tap = cyl(0.05, 0.05, 0.3, brass(), 0.42, 0.3, 0.2); tap.rotation.z = PI / 2; churn.add(tap); { const f = disc('kitchen', 0.2); f.position.set(0, 0.6, 0.46); churn.add(f); }
  const drain = group(B, 1.12, Y, 0); drain.add(lathe([[0, 0.05], [0.36, 0.05], [0.46, 0.2], [0.5, 0.21], [0.5, 0], [0, 0]], mat('#e9eef2', { roughness: 0.15 }), 0, 0, 0), cyl(0.09, 0.09, 0.02, mat('#33202e'), 0, 0.075, 0), pad(1.05, 0.9, 1, 0, 0.3, 0));
  const bowl = group(B, 2.3, Y, 0); bowl.add(lathe([[0, 0.03], [0.32, 0.04], [0.5, 0.3], [0.55, 0.42], [0.5, 0.41], [0.42, 0.22], [0.2, 0.1], [0, 0.09]], mat('#3d8de0', { roughness: 0.15, side: THREE.DoubleSide }), 0, 0, 0), pad(1.15, 1, 1.1, 0, 0.4, 0)); const bm = cyl(0.46, 0.4, 0.05, milk, 0, 0.32, 0, 40); bm.visible = !!s.solved.kitchen; bowl.add(bm); { const L = textSprite(0.3); L.position.set(0, 0.85, 0.2); L.write('Needs 4', '#2a5f9e', '#ffffff'); bowl.add(L); }
  let have = { big: 0, small: 0 }, sel = null;
  for (const [k, x] of [['big', -1.05], ['small', 0.08]]) {
    const n = P.JUG[k], h = n * unit + 0.16, j = group(B, x, Y, 0), body = group(j); j.home = x; j.body = body;
    body.add(cyl(0.36, 0.36, h, glass('#bfe4ff', 0.24), 0, h / 2 + 0.03, 0, 40), cyl(0.38, 0.38, 0.05, mat('#cfe9f5', { roughness: 0.1 }), 0, 0.025, 0), ring(0.36, 0.022, mat('#eaf7ff', { roughness: 0.1 }), 0, h + 0.03, 0).rotateX(PI / 2), tube([[0.35, h * 0.85, 0], [0.62, h * 0.8, 0], [0.62, h * 0.35, 0], [0.35, h * 0.25, 0]], 0.04, mat('#cfe9f5', { roughness: 0.1 }), 24));
    for (let i = 1; i <= n; i++) { const m = ring(0.367, i === n ? 0.012 : 0.007, mat('#d9573f'), 0, 0.05 + i * unit, 0, PI * 0.8); m.rotation.set(PI / 2, 0, PI * 0.1); m.castShadow = false; body.add(m); }
    j.milk = cyl(0.335, 0.335, 1, milk, 0, 0, 0, 40); body.add(j.milk); j.level = v => { j.milk.visible = v > 0.01; j.milk.scale.y = Math.max(0.001, v * unit); j.milk.position.y = 0.05 + v * unit / 2; }; j.level(0);
    j.label = textSprite(0.3); j.label.position.set(0, h + 0.36, 0); j.add(j.label); j.write = () => j.label.write(`${have[k]} of ${n}`); j.write(); j.add(pad(1.05, h + 0.75, 1, 0.03, h / 2 + 0.2, 0)); jugs[k] = j;
    g.act(j, { label: k === 'big' ? 'Big jug: 5 cups' : 'Small jug: 3 cups', near: 'bench', tap: () => { if (s.solved.kitchen) return; if (!sel) { sel = k; return lift(k, true); } if (sel === k) { sel = null; return lift(k, false); } go(k); } });
  }
  const lift = (k, up) => { const j = jugs[k], a = j.position.y; return g.tween(0.25, q => { j.position.y = a + ((up ? Y + 0.3 : Y) - a) * q; }); };
  R.views.bench = { at: [0, 1.75, -3.6], dir: [0, 0.32, 1], fit: [6.1, 2.5], onLeave: () => { if (sel) { lift(sel, false); sel = null; } } };
  for (const [o, to, label] of [[churn, 'churn', 'Milk churn'], [drain, 'sink', 'Drain'], [bowl, 'bowl', 'Biscuit’s bowl']]) g.act(o, { label, near: 'bench', tap: () => { if (s.solved.kitchen) return; if (!sel) return g.toast('Pick up a jug first. Tap the one you want.'); go(to); } });
  async function go(to) {
    const k = sel, j = jugs[k], n0 = { ...have }, amt = have[k];
    if (to !== 'churn' && !amt) return g.toast('That jug is empty.');
    if (to === 'bowl' && amt !== P.BOWL) { g.sfx.no(); return g.toast(amt < P.BOWL ? `Only ${amt}. Biscuit’s nose twitches, but no.` : 'Too much! Biscuit wants exactly 4 cups.'); }
    if (to === 'churn' && amt === P.JUG[k]) return g.toast('That jug is already full.'); if (jugs[to] && have[to] === P.JUG[to]) return g.toast('The other jug is already full.');
    g.busy = true; sel = null; have = to === 'bowl' ? { ...have, [k]: 0 } : P.pour(have, k, to);
    const tx = { churn: -1.55, sink: 0.62, bowl: 1.75, big: -0.38, small: -0.58 }[to], dir = to === 'churn' || to === 'big' ? 1 : -1, ang = to === 'churn' ? 0 : dir * 1.15, ty = to === 'churn' ? Y + 0.1 : jugs[to] ? Y + P.JUG[to] * unit + 0.55 : Y + 0.75, sx = j.position.x, sy = j.position.y;
    const px = to === 'big' ? jugs.big.home + 1.0 : to === 'small' ? jugs.small.home - 1.0 : tx; j.label.visible = false;
    await g.tween(0.45, q => { j.position.set(sx + (px - sx) * q, sy + (ty - sy) * q, 0.12 * q); }); g.sfx.pour();
    await g.tween(0.85, q => { j.body.rotation.z = ang * Math.min(1, q * 2.2); for (const b of ['big', 'small']) jugs[b].level(n0[b] + (have[b] - n0[b]) * q); });
    if (to === 'bowl') { bm.visible = true; bm.scale.y = 1; }
    await g.tween(0.5, q => { j.position.set(px + (j.home - px) * q, ty + (Y - ty) * q, 0.12 * (1 - q)); j.body.rotation.z = ang * (1 - q); }); j.label.visible = true; jugs.big.write(); jugs.small.write(); g.busy = false;
    if (to === 'bowl') finish(g, R, 'kitchen', biscuit, 'biscuit', 'Biscuit', ['*sniff* … *sniff sniff* … Four cups? EXACTLY four cups?!', 'I was dreaming that I had no breakfast. It was the scariest dream of my life.', 'You saved me, {name}! Here, have my bell. I would share the milk, but… I will not.']);
  }
  const cu = cushion('#3d8de0', 1.1); cu.position.set(3.7, 0, -1.5); G.add(cu);
  const biscuit = g.roomCat(R, 'kitchen', 3.7, 0.2, -1.5, -0.6, { pitch: 0.85, asleep: 'Biscuit is snoring. His tummy rumbles in time with the snores.', awake: ['Best. Breakfast. Ever.'] }); R.views.biscuit = { at: [3.7, 1.1, -1.5], dir: [-0.6, 0.15, 0.8], fit: [2.4, 2.6] };
  g.mouse(R, 'kit1', -3.3, 3.25, -4.98, 0.4); g.mouse(R, 'kit2', 1.9, 1.6, 4.75, 2.6);
  R.update = (t, dt) => biscuit.tick(t, dt); return R;
}

/* =============================== MUSIC ROOM =============================== */
let birdsC;
export function birdsCanvas() {
  if (birdsC) return birdsC;
  const tex = nightSky(1024, 640, { seed: 31, stops: ['#3a2a7a', '#a24f95', '#ff9f86'], stars: 60, starsTo: 0.35, moon: [905, 84, 34], extra(c, w) {
    const Y = i => 470 - (i - 1) * 76; c.strokeStyle = '#1d1030'; c.lineWidth = 4;
    for (const x of [22, 1002]) { c.fillStyle = '#1d1030'; c.fillRect(x - 9, 110, 18, 560); for (let i = 1; i <= 5; i++) c.fillRect(x - 26, Y(i) - 4, 52, 8); }
    for (let i = 1; i <= 5; i++) { c.beginPath(); c.moveTo(0, Y(i)); c.lineTo(w, Y(i)); c.stroke(); }
    P.TUNE.forEach((n, i) => { const x = 100 + i * 118, y = Y(n); c.fillStyle = ['#241238', '#3a1238'][i % 2]; c.beginPath(); c.ellipse(x, y - 25, 27, 22, -0.25, 0, 7); c.fill(); c.beginPath(); c.arc(x + 19, y - 47, 15, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 18, y - 24); c.lineTo(x - 52, y + 2); c.lineTo(x - 32, y + 6); c.lineTo(x - 4, y - 10); c.fill(); c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(x + 32, y - 52); c.lineTo(x + 47, y - 45); c.lineTo(x + 31, y - 41); c.fill(); c.fillStyle = '#ff7d6b'; c.beginPath(); c.ellipse(x + 9, y - 23, 13, 14, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 22, y - 50, 4, 0, 7); c.fill(); c.strokeStyle = '#ffb347'; c.lineWidth = 3; for (const k of [-5, 6]) { c.beginPath(); c.moveTo(x + k, y - 6); c.lineTo(x + k, y + 4); c.stroke(); } });
  } }); birdsC = tex.image; return birdsC;
}
function music(g) {
  const s = g.state, white = mat('#f7e6e2', { roughness: 0.45 }), G = shell({ w: 12, d: 11, h: 7, trim: '#f4dfdc', panel: '#c7648a', ceil: '#f0c9cf', paper: wallpaper('#e58fa8', '#f7c4cc', ['note', 'cat'], [1, 1]), floor: planks('#a0623c', '#7d4630', [3, 3], 14), wainscot: 1.6 });
  const R = { group: G, start: { pos: [0.6, 1.55, 3.6], yaw: 0.35 }, walk: [-4.2, 3.9, -1.9, 4.3], solid: [[3.9, 1.5, 2.3], [3.6, -2.2, 1.3]], views: {},
    light: { bg: '#3a1830', hemi: ['#ffe2e2', '#7d4a5a', 0.95], key: ['#ffe0c0', 210, [1.5, 6.6, 1.5], [0, 0.6, -2.6], 1.05], pts: [['#ff9aa0', 26, [-4.8, 3.3, 0.4]], ['#ffc890', 18, [4.4, 3.9, -2.4]], ['#c9a0ff', 9, [0, 4, 4.6]]] } };
  exitDoor(g, G, 's', 2.6); G.add(rug(2.5, '#7a2f6b', '#ffb0a0', '#ffe6d8', -0.4, 0.8));
  const V = wall(G, 'w', 0, 3.35); const tx = new THREE.CanvasTexture(birdsCanvas()); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const wf = windowFrame(tx, 5.2, 3.25, white, [1, 1]); V.add(wf, curtains(5.2, 4.3, '#8f3a78')); g.act(V, { label: 'The window', tap: () => g.goView('window') }); R.views.window = { at: [-5.95, 3.35, 0], dir: [1, 0.02, 0], fit: [5.5, 3.5], onView: () => { g.clue('music'); } };
  // the bell frame
  const F = group(G, 0, 0, -4.4), gold = brass(); for (const x of [-2.6, 2.6]) F.add(cyl(0.11, 0.15, 5.1, white, x, 2.55, 0), box(0.8, 0.2, 1.1, white, x, 0.1, 0), ball(0.2, gold, x, 5.25, 0)); const bar = cyl(0.09, 0.09, 5.3, white, 0, 4.95, 0); bar.rotation.z = PI / 2; const base = box(4.9, 0.5, 0.35, mat('#8f3a78'), 0, 0.75, 0.05); F.add(bar, base);
  const lamps = P.TUNE.map((_, i) => { const l = ball(0.1, new THREE.MeshStandardMaterial({ color: '#5a2a4c', emissive: '#ffd27a', emissiveIntensity: 0, roughness: 0.3 }), -2.0 + i * 0.571, 0.78, 0.26); F.add(l); return l; });
  const pl = paint(512, 96, c => { c.fillStyle = '#e0b04e'; c.fillRect(0, 0, 512, 96); c.fillStyle = '#4a1f33'; c.font = '700 31px Andika, sans-serif'; c.textAlign = 'center'; c.fillText('The birds wrote this tune.', 256, 42); c.fillText('High bird, high bell.', 256, 78); }); F.add(mesh(new THREE.PlaneGeometry(2.4, 0.45), new THREE.MeshStandardMaterial({ map: pl, metalness: 0.2, roughness: 0.5 }), 0, 1.3, 0.12));
  F.add(box(2.6, 0.55, 0.08, mat('#8f3a78'), 0, 1.3, 0.06)); 
  const HE = [3, 5, 1, 4, 2], cols = ['#e2574c', '#f0a23a', '#58b06a', '#3f8fd6', '#a05fd0']; let at = 0;
  HE.forEach((n, i) => {
    const x = -2.0 + i, y = 2.28 + (n - 1) * 0.52, b = group(F, x, 4.95, 0), len = 4.95 - y; b.add(cyl(0.018, 0.018, len, mat('#8f3a78'), 0, -len / 2, 0, 8)); const m = bell(cols[n - 1], 1.32 - n * 0.1); m.position.y = -len; b.add(m, pad(0.95, 1.05, 0.8, 0, -len - 0.25, 0.1));
    g.act(b, { label: 'A bell', near: 'bells', tap() { g.sfx.bell(NOTES[n - 1]); g.tween(1, k => { b.rotation.z = Math.sin(k * 14) * 0.12 * (1 - k); }, k => k); play(n); } });
  });
  R.views.bells = { at: [0, 2.75, -4.4], dir: [0, 0.02, 1], fit: [5.6, 5.0], onLeave: reset }; g.act(base, { label: 'Bells', tap: () => g.goView('bells') });
  function reset() { if (!s.solved.music) { at = 0; lamps.forEach(l => { l.material.emissiveIntensity = 0; }); } }
  async function play(n) {
    if (s.solved.music) return;
    if (n !== P.TUNE[at]) { const had = at; reset(); if (had) { g.sfx.no(); g.toast('The lamps go out. That is not what the birds sang. Start the tune again.'); } if (n === P.TUNE[0]) light(); return; }
    light();
    if (at === P.TUNE.length) { g.busy = true; await g.wait(0.8); P.TUNE.forEach((q, i) => setTimeout(() => g.sfx.bell(NOTES[q - 1]), i * 230)); await g.wait(2); finish(g, R, 'music', melody, 'melody', 'Melody', ['La la la… oh! Was that MY tune? Darling, that was purr-fect pitch.', 'Those birds sing outside my window every evening. I have been trying to join in for years.', 'Take my bell, {name}. A musician must share the stage.']); }
  }
  const light = () => { lamps[at].material.emissiveIntensity = 2.4; at++; };
  // grand piano
  const Pn = group(G, 4.0, 0, 1.4, -PI / 2), blk = mat('#2a1830', { roughness: 0.15 }); const sh = new THREE.Shape(); sh.moveTo(-1.4, 0.6); sh.lineTo(1.4, 0.6); sh.lineTo(1.4, -0.4); sh.bezierCurveTo(1.35, -1.4, 0.5, -1.0, 0.3, -1.9); sh.bezierCurveTo(0.1, -2.5, -1.4, -2.5, -1.4, -1.6); sh.closePath();
  const pb = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.45, bevelSize: 0.03, bevelThickness: 0.03 }), blk, 0, 1.05, 0); pb.rotation.x = -PI / 2; pb.scale.y = -1; pb.material = mat('#2a1830', { roughness: 0.15, side: THREE.DoubleSide }); pb.scale.set(1, 1, 1); Pn.add(pb);
  Pn.add(box(2.7, 0.1, 0.4, white, 0, 1.12, 0.75 - 1.5), box(2.8, 0.12, 0.55, blk, 0, 1.02, -0.78)); for (let i = 0; i < 18; i++) if (i % 7 !== 2 && i % 7 !== 6) Pn.add(box(0.07, 0.05, 0.22, blk, -1.25 + i * 0.148, 1.19, -0.68, 0.01));
  for (const [x, z] of [[-1.2, -0.4], [1.2, -0.4], [-0.5, 1.8]]) Pn.add(cyl(0.12, 0.07, 1.05, blk, x, 0.52, z)); Pn.add(lamp(0.8, 1.5, 0.1), box(1.0, 0.7, 0.04, mat('#fff1e4'), -0.2, 1.9, -0.25)); const bench = group(Pn, 0, 0, -1.7); bench.add(box(1.4, 0.16, 0.6, mat('#c7648a', { roughness: 0.9 }), 0, 0.6, 0, 0.07)); for (const x of [-0.55, 0.55]) bench.add(cyl(0.05, 0.05, 0.55, blk, x, 0.28, 0));
  g.act(Pn, { label: 'A grand piano', paw: true, tap: () => { const a = Math.floor(Math.random() * 3); g.sfx.bell(NOTES[a] / 2); g.sfx.bell(NOTES[a + 2] / 2); } });
  for (const x of [-4.2, 4.2]) { const f = wall(G, 'n', x, 4.1); f.add(frame(portrait(x < 0 ? ['#99a1b8', '#eceff6', '#ffb52e'] : ['#e8873a', '#ffe6c8', '#8fdc5a'], ['#8f3a78', '#3f1540'], x < 0 ? ruff : hat), 1.4, 1.75, gold)); }
  const gr = group(G, -4.7, 0, -4.4, 0.6); gr.add(box(1, 1.1, 1, mat('#8a4a34'), 0, 0.55, 0), cyl(0.4, 0.4, 0.04, mat('#22141f', { roughness: 0.25 }), 0, 1.14, 0, 40), tube([[0.4, 1.1, -0.4], [0.4, 1.7, -0.5], [0.1, 1.9, -0.3]], 0.05, gold, 20)); const horn = lathe([[0.05, 0], [0.12, 0.3], [0.3, 0.62], [0.62, 0.85]], mat('#d9a441', { metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide }), 0.1, 1.85, -0.3); horn.rotation.x = 0.95; gr.add(horn);
  const p1 = plant(1.1, '#fff1e4', '#4f9a6a', 12); p1.position.set(-5.2, 0, 4.7); G.add(p1);
  const cu = cushion('#ff7fae', 1.05); cu.position.set(3.7, 0, -2.4); G.add(cu);
  const melody = g.roomCat(R, 'music', 3.7, 0.2, -2.4, -0.6, { pitch: 1.15, asleep: 'Melody hums in her sleep, very slightly out of tune.', awake: ['Encore, {name}! Encore!'] }); R.views.melody = { at: [3.7, 1.1, -2.4], dir: [-0.6, 0.15, 0.8], fit: [2.4, 2.6] };
  g.mouse(R, 'mus1', -4.7, 1.1, -3.98, 0.4);
  if (s.solved.music) lamps.forEach(l => { l.material.emissiveIntensity = 2; });
  R.update = (t, dt) => melody.tick(t, dt); return R;
}

/* =============================== MOON ROOM =============================== */
function moon(g) {
  const s = g.state, stone = mat('#8fa6b5', { roughness: 0.8 }), G = shell({ w: 12, d: 12, h: 8, trim: '#2c6a78', panel: '#1f5565', ceil: '#0f2a3c', paper: wallpaper('#16495c', '#3b8a98', ['moon', 'fish'], [1, 1]), floor: tiles('#5d8794', '#3f6675', [6, 6]), wainscot: 1.1 });
  const R = { group: G, start: { pos: [0, 1.55, 4.2] }, walk: [-4.2, 4.2, 0.4, 4.8], solid: [[4, -0.6, 1.4]], views: {},
    light: { bg: '#0a1c2c', hemi: ['#b9dcff', '#1f4a55', 0.95], key: ['#cfe2ff', 230, [-3.5, 7.4, 1], [0, 0.6, -2.4], 1.05], pts: [['#7fe0f0', 16, [0, 3, -4.6]], ['#ffc78a', 20, [4.8, 3.2, 3.4]], ['#9fb4ff', 16, [-4.6, 3.6, 0.5]]] } };
  exitDoor(g, G, 'e', 2.9); const wm = mat('#2c6a78', { roughness: 0.4 });
  const w1 = wall(G, 'n', 0, 4.4); w1.add(windowFrame(nightSky(1024, 512, { seed: 8, stops: ['#0c1440', '#24407f', '#5f8fb8'], moon: [512, 170, 78], stars: 240 }), 8.4, 4.4, wm, [6, 3]));
  const w2 = wall(G, 'w', -1.2, 4.2); w2.add(windowFrame(nightSky(512, 512, { seed: 9, stops: ['#0c1440', '#24407f', '#5f8fb8'], stars: 160 }), 4.6, 4.2, wm, [4, 3])); const w3 = wall(G, 's', 0, 4.2); w3.add(windowFrame(nightSky(512, 400, { seed: 10, stops: ['#0c1440', '#24407f', '#5f8fb8'], stars: 160 }), 6, 4, wm, [5, 3]));
  let i = 0; for (const [x, z, q] of [[-5.1, -5.2, 1.5], [-3.6, -5.4, 1.1], [3.6, -5.4, 1.2], [5.1, -5.1, 1.6], [-5.3, -3.3, 1.2], [5.3, -3.0, 1.1], [-5.3, 4.9, 1.6], [-3.9, 5.4, 1.1], [3.3, 5.4, 1.2], [5.3, 5.3, 1.5], [-5.4, 3.3, 1]]) { const p = plant(q, ['#4b7fa0', '#c86f86', '#e0b04e'][i % 3], ['#3f9a78', '#2f7f6a', '#5bb07a'][i % 3], 30 + i++); p.position.set(x, 0, z); G.add(p); }
  // the moon garden
  const C = 0.68, half = C * 3, T = group(G, 0, 0, -2.3), Y = 0.86; T.add(box(half * 2 + 0.5, 0.2, half * 2 + 0.5, stone, 0, Y - 0.1, 0, 0.08), lathe([[1.7, 0], [1.5, 0.12], [1.1, 0.3], [1.2, 0.6], [1.6, 0.68]], stone, 0, 0, 0));
  T.add(flat(mesh(new THREE.PlaneGeometry(half * 2, half * 2), new THREE.MeshStandardMaterial({ map: tiles('#2f5f70', '#3f7888', [3, 3]), roughness: 0.35 }), 0, 0, 0), Y + 0.004));
  const at = (x, y) => [(x + 0.5) * C - half, (y + 0.5) * C - half], M = P.MOON, BY = Y + 0.32;
  let st = Array.isArray(s.mirrors) && s.mirrors.length === 8 ? s.mirrors : [...M.start]; if (s.solved.moon) st = [1, 1, 0, 1, 1, 0, 0, 0]; s.mirrors = st;
  const [ex, ez] = at(-1, M.row); const lens = group(T, ex + 0.1, BY, ez); const lb = cyl(0.17, 0.2, 0.42, brass(), 0, 0, 0); lb.rotation.z = PI / 2; lens.add(lb, ball(0.15, mat('#d8f3ff', { emissive: '#bfeaff', emissiveIntensity: 1.6 }), 0.16, 0, 0), cyl(0.05, 0.09, 0.34, brass(), 0, -0.24, 0), glow('#cfefff', 1.1, 0.2, 0, 0, 0.8)); for (const k of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(0.08, 0.2, 14), brass(), -0.02, 0.2, k * 0.11); lens.add(e); }
  const silver = mat('#e8f6ff', { metalness: 0.95, roughness: 0.08, envMapIntensity: 1.6 }), ANG = v => v ? -PI / 4 : PI / 4;
  M.mirrors.forEach(([x, y], k) => { const [px, pz] = at(x, y), m = group(T, px, Y, pz); const tn = group(m, 0, 0, 0, ANG(st[k])); tn.add(cyl(0.2, 0.24, 0.08, brass(), 0, 0.04, 0), box(0.62, 0.46, 0.05, brass(), 0, 0.34, 0, 0.02), box(0.55, 0.39, 0.066, silver, 0, 0.34, 0, 0.01)); m.add(pad(0.6, 0.6, 0.5, 0, 0.3, 0));
    g.act(m, { label: 'A mirror', near: 'garden', tap() { if (s.solved.moon) return; const a = ANG(st[k]), b = a + PI / 2; st[k] = st[k] ? 0 : 1; g.save(); g.sfx.clunk(); g.tween(0.3, q => { tn.rotation.y = a + (b - a) * q; }).then(() => { tn.rotation.y = ANG(st[k]); }); g.wait(0.16).then(() => beam(true)); } }); });
  M.pots.forEach(([x, y], k) => { const [px, pz] = at(x, y), p = plant(0.36, '#d9664f', '#58b56a', 60 + k); p.position.set(px, Y, pz); T.add(p); });
  const fish = M.fish.map(([x, y]) => { const [px, pz] = at(x, y), f = group(T, px, BY, pz), m = new THREE.MeshStandardMaterial({ color: '#7fd8e8', emissive: '#4fe0ff', emissiveIntensity: 0.05, roughness: 0.08, transparent: true, opacity: 0.8 }); f.add(ball(0.17, m, -0.03, 0, 0, 1.25, 0.8, 0.5)); const tl = mesh(new THREE.ConeGeometry(0.13, 0.2, 4), m, 0.25, 0, 0); tl.rotation.z = PI / 2; tl.scale.z = 0.4; f.add(tl, ball(0.022, mat('#0a1c2c'), -0.15, 0.03, 0.065)); const h = glow('#7ff0ff', 1.1, 0, 0, 0, 0); f.add(h); T.add(cyl(0.012, 0.012, 0.32, brass(), px, Y + 0.12, pz)); return { f, m, h }; });
  const [fx, fz] = at(...M.flower), fl = group(T, fx, Y, fz); fl.add(cyl(0.025, 0.035, 0.3, mat('#4fa36a'), 0, 0.15, 0)); const pet = [], ps = new THREE.Shape(); ps.moveTo(0, 0); ps.quadraticCurveTo(0.12, 0.16, 0, 0.36); ps.quadraticCurveTo(-0.12, 0.16, 0, 0); const pm = new THREE.MeshStandardMaterial({ color: '#f3e4ff', emissive: '#c9a8ff', emissiveIntensity: 0.15, side: THREE.DoubleSide }); for (let k = 0; k < 9; k++) { const o = group(fl, 0, 0.3, 0, k * PI * 2 / 9), q = mesh(new THREE.ShapeGeometry(ps, 8), pm, 0, 0, 0.02); o.add(q); pet.push(q); } const fg = glow('#e0c8ff', 2.2, 0, 0.45, 0, 0); fl.add(fg, ball(0.06, mat('#ffd76a', { emissive: '#ffb52e', emissiveIntensity: 0.6 }), 0, 0.34, 0)); const bloom = v => { pet.forEach(p => { p.rotation.x = 0.12 + v * 1.0; p.scale.setScalar(1 + v * 0.35); }); pm.emissiveIntensity = 0.15 + v * 0.8; fg.material.opacity = v * 0.8; }; bloom(s.solved.moon ? 1 : 0);
  const rays = group(T), rm = new THREE.MeshBasicMaterial({ color: '#d5f4ff', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }), rh = new THREE.MeshBasicMaterial({ color: '#5fc8ff', transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false }), rg = new THREE.CylinderGeometry(1, 1, 1, 10); let lit = 0;
  function beam(live) {
    rays.clear(); const r = P.trace(st), pts = r.path.map(p => at(p[0], p[1])); pts[0][0] += 0.3;
    for (let k = 1; k < pts.length; k++) { let [ax, az] = pts[k - 1], [bx, bz] = pts[k]; const endOut = k === pts.length - 1 && (r.path[k][0] < 0 || r.path[k][1] < 0 || r.path[k][0] >= P.N || r.path[k][1] >= P.N), stop = k === pts.length - 1 && !r.solved && !endOut; if (endOut || stop) { bx = ax + (bx - ax) * 0.62; bz = az + (bz - az) * 0.62; } const len = Math.hypot(bx - ax, bz - az); for (const [m, w] of [[rm, 0.022], [rh, 0.075]]) { const o = new THREE.Mesh(rg, m); o.raycast = () => {}; o.scale.set(w, len, w); o.position.set((ax + bx) / 2, BY, (az + bz) / 2); if (Math.abs(bx - ax) > 0.01) o.rotation.z = PI / 2; else o.rotation.x = PI / 2; rays.add(o); } }
    const [zx, zz] = pts[pts.length - 1]; if (!r.solved) rays.add(glow('#bfeaff', 0.5, zx, BY, zz, 0.3));
    fish.forEach((f, k) => { const on = r.fish.has(k); f.m.emissiveIntensity = on ? 1.5 : 0.05; f.h.material.opacity = on ? 0.8 : 0; }); if (live && r.fish.size > lit) g.sfx.find(); lit = r.fish.size;
    if (live && r.solved && !s.solved.moon) { g.busy = true; g.tween(1.4, bloom).then(() => finish(g, R, 'moon', luna, 'luna', 'Luna', ['Oh… the moonflower is open. I can smell it even in my dreams.', 'Moonbeams are shy, you know. You have to show them the way, one gentle turn at a time.', 'My bell is yours, {name}. Ring it softly.'])); }
    else if (live && !r.solved && r.path.at(-1)[0] === M.flower[0] && r.path.at(-1)[1] === M.flower[1]) g.toast('The flower stirs, but not every fish is glowing yet.');
  }
  beam(false); R.views.garden = { at: [0, Y + 0.1, -2.3], dir: [0, 1.35, 1], fit: [4.7, 4.1] }; g.act(T, { label: 'The moon garden', tap: () => g.focus?.name !== 'garden' && g.goView('garden') });
  { // plaque with the rule, on the front edge
    const t = paint(640, 96, c => { c.fillStyle = '#e0b04e'; c.fillRect(0, 0, 640, 96); c.fillStyle = '#173848'; c.font = '700 30px Andika, sans-serif'; c.textAlign = 'center'; c.fillText('Swim through three fish. Wake one flower.', 320, 60); }); const sg = group(T, 0, Y - 0.12, half + 0.36); sg.rotation.x = -0.35; sg.scale.setScalar(0.85); sg.add(box(2.8, 0.5, 0.05, brass(), 0, 0, -0.03), mesh(new THREE.PlaneGeometry(2.7, 0.41), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), 0, 0, 0.001)); g.act(sg, { label: 'A brass plaque', tap: () => g.goView('plaque') }); R.views.plaque = { at: [0, Y, -2.3 + half + 0.5], dir: [0, 0.9, 1], fit: [3, 1], onView: reader(g, 'moon', () => {}) };
  }
  const shaft = mesh(new THREE.CylinderGeometry(0.14, 0.75, 6.4, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#a9d8ff', transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0, 0, 0, false); shaft.raycast = () => {}; { const a = new THREE.Vector3(ex, BY, ez - 2.3), b = new THREE.Vector3(-5.6, 5.6, 0.8), d = a.clone().sub(b).normalize(); shaft.position.copy(a).add(b).multiplyScalar(0.5); shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); G.add(shaft); }
  const cu = cushion('#5fd8e8', 1.05); cu.position.set(4.0, 0, -0.7); G.add(cu);
  const luna = g.roomCat(R, 'moon', 4.0, 0.2, -0.7, -0.6, { pitch: 1.3, asleep: 'Luna sleeps without a sound. Even her whiskers are quiet.', awake: ['Goodnight, moonbeam. Hello, {name}.'] }); R.views.luna = { at: [4.0, 1.1, -0.7], dir: [-0.6, 0.15, 0.8], fit: [2.4, 2.6] };
  g.mouse(R, 'moon1', -4.65, 0, 4.3, 2.3);
  R.update = (t, dt) => { luna.tick(t, dt); fish.forEach((f, k) => { f.f.position.y = BY + Math.sin(t * 1.4 + k * 2) * 0.03; }); rh.opacity = 0.26 + Math.sin(t * 3) * 0.06; }; return R;
}

/* =============================== OBSERVATORY =============================== */
function attic(g) {
  const s = g.state, G = new THREE.Group(), RAD = 6.4, wood = mat('#5a3a6a', { roughness: 0.5 }), gold = brass();
  const R = { group: G, start: { pos: [0, 1.55, 4.0], pitch: 0.2 }, walk: [-4.6, 4.6, -4, 4.6, 4.4], solid: [[-3.4, -1.6, 1.6], [3.6, -1.8, 1.6]], views: {},
    light: { bg: '#0b0a26', hemi: ['#c3b8ff', '#4a2f55', 1.0], key: ['#ffdcb8', 170, [2, 7, 3], [-0.5, 0, -1.5], 1.1], pts: [['#ffb46b', 22, [-4.6, 2.6, 1]], ['#ffb46b', 14, [4.6, 2.6, 1.5]], ['#8f9dff', 16, [0, 4, -4]]] } };
  const fl = flat(mesh(new THREE.CircleGeometry(RAD, 72), new THREE.MeshStandardMaterial({ map: planks('#7a5470', '#5c3a58', [3, 3], 20), roughness: 0.5 }), 0, 0, 0, false), 0); fl.userData.floor = true; G.add(fl, rug(2.4, '#2f2560', '#e9b765', '#c9b8ff', 0, 0.8));
  const sky = mesh(new THREE.SphereGeometry(RAD + 0.4, 64, 32, 0, PI * 2, 0, PI / 2 + 0.2), new THREE.MeshBasicMaterial({ map: nightSky(2048, 1024, { seed: 77, hills: false, stops: ['#0b0a26', '#1a1650', '#4a3a8f', '#a45f9f'], stars: 1000, starsTo: 1 }), side: THREE.BackSide, toneMapped: false }), 0, 1.3, 0, false); G.add(sky);
  const low = mesh(new THREE.CylinderGeometry(RAD, RAD, 1.6, 72, 1, true), mat('#5a3a6a', { side: THREE.BackSide, roughness: 0.6 }), 0, 0.8, 0, false); G.add(low); const rim = ring(RAD - 0.05, 0.12, gold, 0, 1.62, 0); rim.rotation.x = PI / 2; G.add(rim);
  for (let i = 0; i < 24; i++) { const a = i * PI / 12, p = box(0.1, 1.5, 0.12, mat('#7a5090'), Math.sin(a) * (RAD - 0.05), 0.8, Math.cos(a) * (RAD - 0.05)); p.rotation.y = a; G.add(p); }
  for (let i = 0; i < 6; i++) { const r = ring(RAD, 0.045, gold, 0, 1.6, 0, PI); r.rotation.y = i * PI / 6 + PI / 12; r.castShadow = false; G.add(r); }
  // telescope
  const T = group(G, 3.7, 0, -1.9, -0.5); for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3, l = cyl(0.05, 0.07, 1.75, wood, Math.sin(a) * 0.42, 0.8, Math.cos(a) * 0.42); l.rotation.set(-Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5); T.add(l); } const tb = group(T, 0, 1.75, 0); tb.rotation.x = -PI / 2 + 0.75; tb.add(cyl(0.3, 0.26, 1.5, gold, 0, 0.7, 0), cyl(0.2, 0.2, 1.0, mat('#7a2f55', { roughness: 0.3 }), 0, -0.5, 0), cyl(0.33, 0.33, 0.12, gold, 0, 1.45, 0), cyl(0.1, 0.13, 0.25, gold, 0, -1.1, 0)); g.act(T, { label: 'The Professor’s telescope', tap: () => { g.toast('Through the telescope, the stars look like a cat. A very, very big cat.'); } });
  const dk = group(G, 0, 0, -5.0); dk.add(box(2.6, 0.12, 0.9, wood, 0, 0.95, 0), box(2.3, 0.85, 0.7, mat('#4a2c58'), 0, 0.45, 0)); const nt = paint(256, 160, c => { c.fillStyle = '#1d1748'; c.fillRect(0, 0, 256, 160); c.strokeStyle = '#ffd98a'; c.lineWidth = 2.5; for (const [a, b] of P.LINES) { c.beginPath(); c.moveTo(128 + P.STARS[a][0] * 34, 82 - P.STARS[a][1] * 34); c.lineTo(128 + P.STARS[b][0] * 34, 82 - P.STARS[b][1] * 34); c.stroke(); } }); const nm = flat(mesh(new THREE.PlaneGeometry(1.1, 0.68), new THREE.MeshStandardMaterial({ map: nt }), 0.2, 1.02, 0.05), 1.02); dk.add(nm, lamp(-0.95, 1.0, 0), ball(0.24, mat('#3f7fd6', { roughness: 0.3 }), 1.0, 1.3, 0), ring(0.3, 0.02, gold, 1.0, 1.3, 0)); g.act(dk, { label: 'A star chart', tap: () => g.goView('chart') }); R.views.chart = { at: [0.2, 1, -4.95], dir: [0, 1, 0.9], fit: [1.7, 1.1], onView: reader(g, 'stars', () => { if (!s.solved.stars) g.goView('sky'); }) };
  // constellation
  const K = group(G, 0, 3.75, -4.9), nodes = [], lines = []; K.rotation.x = 0.12; K.scale.setScalar(0.96);
  P.LINES.forEach(([a, b]) => { const A = new THREE.Vector3(...P.STARS[a], 0), B = new THREE.Vector3(...P.STARS[b], 0), L = A.distanceTo(B), m = new THREE.MeshBasicMaterial({ color: '#8f8ad0', transparent: true, opacity: 0.5, depthWrite: false }), o = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, L - 0.2, 8), m); o.scale.set(0.012, 1, 0.012); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); o.raycast = () => {}; K.add(o); lines.push(o); });
  P.STARS.forEach(([x, y], i) => { const n = group(K, x, y, 0.02), m = new THREE.MeshBasicMaterial({ color: '#fff3d0' }); n.core = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 1), m); n.halo = glow('#ffe0a0', 0.6, 0, 0, 0, 0.6); n.add(n.core, n.halo, pad(0.62, 0.62, 0.3)); nodes.push(n); g.act(n, { label: 'A star', near: 'sky', tap: () => touch(i) }); });
  R.views.sky = { at: [0, 3.85, -4.9], dir: [0, -0.16, 1], fit: [4.7, 4.5], onLeave: () => { if (!s.solved.stars) { path = []; show(); } } };
  const back = pad(5, 4.6, 0.1, 0, 0.1, -0.3); K.add(back); g.act(back, { label: '', wide: true, tap: () => { if (g.focus?.name !== 'sky') g.goView('sky'); } });
  let path = [];
  function show(all) { const st = path.length ? P.starMoves(path) : { used: new Set(), open: [] }; lines.forEach((l, i) => { const on = all || st.used.has(i); l.material.color.set(on ? '#ffd06a' : '#8f8ad0'); l.material.opacity = on ? 1 : 0.5; const w = on ? 0.03 : 0.012; l.scale.set(w, 1, w); }); nodes.forEach((n, i) => { const here = path.at(-1) === i; n.halo.scale.setScalar(all ? 1.1 : here ? 1.5 : 0.6); n.halo.material.color.set(here ? '#ff8f7a' : '#ffe0a0'); n.core.scale.setScalar(here ? 1.7 : 1); }); }
  async function touch(i) {
    if (s.solved.stars) return g.sfx.find();
    if (path.length > 1 && path.at(-2) === i && P.starMoves(path).used.has(P.lineBetween(path.at(-1), i))) { path.pop(); g.sfx.clunk(); return show(); }
    if (path.length === 1 && path[0] === i) { path = []; return show(); }
    if (path.length) { const l = P.lineBetween(path.at(-1), i); if (l < 0) return g.toast('No line goes straight to that star.'); if (P.starMoves(path).used.has(l)) return g.toast('You have already been along that line.'); }
    path.push(i); g.sfx.bell(NOTES[path.length % 5] * (path.length > 8 ? 2 : 1)); show(); const st = P.starMoves(path);
    if (st.solved) return ending(); if (st.stuck) { g.sfx.no(); g.toast('Stuck! Tap the star you came from to take steps back, or step back and begin again.'); }
  }
  // the great cat, painted in starlight
  const ghost = mesh(new THREE.PlaneGeometry(512 / 105, 512 / 105), new THREE.MeshBasicMaterial({ map: paint(512, 512, c => { c.translate(256, 256); c.scale(105, -105); c.fillStyle = '#ffb27a'; c.beginPath(); [0, 1, 2, 3, 4, 5, 6].forEach(i => c.lineTo(...P.STARS[i])); c.fill(); }), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0, -0.05, false); ghost.raycast = () => {}; K.add(ghost);
  // the Professor
  const ac = armchair('#8f3a58'); ac.position.set(-3.5, 0, -1.9); ac.rotation.y = 0.75; G.add(ac);
  const prof = g.roomCat(R, 'professor', -3.43, 1.0, -1.83, 0.75, { pitch: 0.75, asleep: 'Professor Tuppence is snoring into a very grand beard.', awake: ['The Lullaby Machine is switched off for good, {name}. Probably. I think. Let me check.'] }); R.views.prof = { at: [-3.4, 1.8, -1.8], dir: [0.75, 0.1, 0.9], fit: [3.0, 3.2] };
  const party = {}; [['library', -1.9, -3.3], ['kitchen', -0.65, -3.6], ['music', 0.75, -3.6], ['moon', 2.0, -3.3]].forEach(([id, x, z]) => { const c = sittingCat(catLook(id)); c.position.set(x, 0, z); c.rotation.y = -x * 0.15; c.visible = false; G.add(c); party[id] = c; g.act(c, { label: SIGN[id].cat, tap: () => { g.sfx.purr(); g.sfx.meow(1); g.hearts(c.localToWorld(new THREE.Vector3(0, 1.9, 0)), 5); } }); });
  const me = sittingCat({ ...COATS[s.coat], collar: '#ff7d6b' }); me.scale.setScalar(0.8); me.position.set(0.05, 0, -2.2); me.visible = false; G.add(me); g.act(me, { label: s.name, tap: () => { g.sfx.purr(); g.sfx.meow(1.4); g.hearts(me.localToWorld(new THREE.Vector3(0, 1.9, 0)), 6); } });
  R.views.party = { at: [0, 2.6, -3.4], dir: [0, 0.03, 1], fit: [5.4, 5.8], quiet: true };
  const down = group(G, 0, 0, 5.6, PI), dn = door('#7a4a8a', '#4a2c58'); dn.scale.setScalar(0.85); down.add(dn); g.act(dn, { label: 'Down to the hall', wide: true, tap: () => g.enter('hall', dn) });
  function gather() { for (const c of [...Object.values(party), me]) c.visible = true; }
  async function ending() {
    g.busy = true; await g.solve('stars'); show(true); await g.tween(2.4, k => { ghost.material.opacity = 0.55 * k; }); await g.goView('prof'); await prof.wake(); g.busy = false;
    await g.say('Professor Tuppence', ['Hrrmph? Wha… is it Tuesday? Who are you? Wait. I know those whiskers. You are {name}!', 'You sorted the china cats, measured the milk, played the birds’ own tune and steered a moonbeam.', 'And you drew the Great Cat in the sky. She has not been seen for a hundred years.', s.mice.length >= 9 ? 'And you found all nine of my toy mice! I hereby name you Chief Mouser and Head of Puzzles.' : 'My house is awake, and it is all because of the smallest kitten in it.']);
    gather(); g.busy = true; await g.goView('party'); g.sfx.win(); for (const c of [...Object.values(party), me]) g.hearts(c.localToWorld(new THREE.Vector3(0, 1.9, 0)), 4); await g.wait(2.6); g.busy = false;
    const n = s.mice.length; await g.openSheet('The house is awake!', [g.el('p', `Well done, {name}. You solved all six puzzles and woke all five cats.`), g.el('p', n >= 9 ? 'You found all nine toy mice, too. Nothing gets past you.' : `You found ${n} of the 9 toy mice. The rest are still hiding, if you would like to look for them.`), g.el('p', 'You can keep exploring, and every cat would like to be stroked. But the rest of the town is still asleep! Go out of the green front door in the hall to find street after street of big houses.')]);
    R.stand = null; g.stepBack();
  }
  g.mouse(R, 'attic1', 4.9, 0, 2.6, -1);
  const was = R.onEnter; R.onEnter = () => { was?.(); if (s.solved.stars) { prof.zz.visible = false; prof.up.visible = true; show(true); ghost.material.opacity = 0.55; gather(); } };
  R.arrive = () => { if (!s.solved.stars && !s.clues.includes('stars')) g.toast('The top of the house! The Professor is asleep, and there is a star chart on the desk.'); };
  R.update = (t, dt) => { prof.tick(t, dt); for (const c of [...Object.values(party), me]) if (c.visible) c.tick(t, dt, g.camera.position); nodes.forEach((n, i) => { n.halo.material.opacity = 0.55 + Math.sin(t * 2 + i) * 0.2; n.core.rotation.y = t + i; }); sky.rotation.y = t * 0.004; };
  return R;
}

export const ROOMS = { hall, library, kitchen, music, moon, attic };
