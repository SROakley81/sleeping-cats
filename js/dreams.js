// The endless dreams: every room, cat and puzzle in here is made up on the spot from a number.
import { THREE, paint, mat, brass, mesh, box, cyl, ball, lathe, tube, ring, group, pad, glow, textSprite, draw, planks, tiles, wallpaper, nightSky, shell, wall, frame, windowFrame, curtains, cushion, lamp, plant, door } from './kit.js';
import { sittingCat, sleepingCat } from './cats.js';
import { rug, portrait, armchair, bookcase } from './rooms.js';
import { stage, nudge } from './stages.js';
import * as E from './endless.js';

const PI = Math.PI;
export const LOOKS = [
  ['#ee9145', '#bb5a20', '#ffe9cf', '#7cc95a', 'tabby'], ['#20264c', '#141833', '#3b4470', '#d6ee4c', 'plain'], ['#99a1b8', '#6a728c', '#eceff6', '#ffb52e', 'tabby'], ['#fbf3ec', '#e6d6cc', '#ffffff', '#56bdf5', 'plain'], ['#f7ede2', '#e2873e', '#ffffff', '#7ed070', 'patches'],
  ['#a5714e', '#5f3a2a', '#fff3e2', '#62c7a0', 'tabby'], ['#d9b98c', '#8a6040', '#fff6e6', '#58b8f0', 'tabby'], ['#c9a7e8', '#8f6ac0', '#f6ecff', '#ffd23d', 'tabby'], ['#8fd0c4', '#4f9a92', '#eafff8', '#ff9a5a', 'tabby'], ['#f5a9bd', '#cf6f8f', '#fff0f4', '#5aa0e8', 'tabby'], ['#6f8fd6', '#3f5ca8', '#e6eeff', '#ffd86b', 'plain'],
];
export const COLLARS = ['#ff7d6b', '#5fd8e8', '#a67bff', '#ffc23d', '#58c06a', '#ff7fae'];
export const FIRST = 'Pumpkin Pickles Noodle Waffles Mochi Olive Pepper Tofu Clementine Basil Marmite Juniper Button Dumpling Hazel Sprout Tango Willow Crumpet Domino Figaro Ziggy Poppy Nutmeg Bramble Truffle Custard Pebble Saffron Teapot Moss Bubbles Clover Gizmo Pudding Smudge Rolo Tilly Cosmo Peaches Bean Maple Sushi Whisper Velvet Radish Comet Dot'.split(' ');
export const TITLES = ['', '', '', '', 'Captain ', 'Lady ', 'Sir ', 'Little ', 'Old ', 'Princess ', 'Doctor ', 'Baron ', 'Auntie '];
export const THEMES = [ // name, wallpaper, wall print, panels, trim, ceiling, rug (3), floor (2), warm light, side light
  { name: 'Apricot', bg: '#f0a262', fg: '#ffd9a0', panel: '#c9603f', trim: '#ffe7c4', rug: ['#b8432f', '#ffe3b8', '#ffc46b'], floor: ['#a0623c', '#7d4630'], sky: ['#3a1f6a', '#c05a8a', '#ffb27a'], key: '#ffe2b0', side: '#ff9a6a' },
  { name: 'Mint', bg: '#6fc0a4', fg: '#d9f7e4', panel: '#2f7f72', trim: '#f0fbe8', rug: ['#1f6a66', '#ffe9b8', '#a8ecd0'], floor: ['#b07a4a', '#8a5836'], sky: ['#0c2a4a', '#2f7f8f', '#9fe0c0'], key: '#fff0d0', side: '#8fe8d0' },
  { name: 'Plum', bg: '#7a4a9a', fg: '#c79ae0', panel: '#51306e', trim: '#efd9ff', rug: ['#3f2470', '#ffc46b', '#e6c8ff'], floor: ['#7a5470', '#5c3a58'], sky: ['#120c3a', '#4a2f8f', '#c070c0'], key: '#ffdcc8', side: '#c79aff' },
  { name: 'Bluebell', bg: '#5f86d0', fg: '#b8d0ff', panel: '#33539a', trim: '#e8f0ff', rug: ['#274080', '#ffd98a', '#b8d8ff'], floor: ['#9a6a4a', '#734a34'], sky: ['#0a1440', '#2f50a0', '#8fb8f0'], key: '#fff0d8', side: '#9fbaff' },
  { name: 'Raspberry', bg: '#c9476f', fg: '#ff9ab0', panel: '#8a2850', trim: '#ffe0e6', rug: ['#6a1f4a', '#ffb98a', '#ffd9e2'], floor: ['#8f5330', '#6d3a26'], sky: ['#2a0f3f', '#8a2f70', '#ff8f8f'], key: '#ffd9b8', side: '#ff8fa8' },
  { name: 'Custard', bg: '#f0cc62', fg: '#fff0b0', panel: '#5a9a9a', trim: '#fff6dc', rug: ['#2f7480', '#ffe08a', '#fff2d0'], floor: ['#b87a48', '#935a34'], sky: ['#1a2a5a', '#5a80a8', '#ffe0a0'], key: '#fff0c8', side: '#ffd98a' },
  { name: 'Midnight', bg: '#1f3568', fg: '#5f86c8', panel: '#16264e', trim: '#8fb0e8', rug: ['#122048', '#ffd98a', '#8fb8ff'], floor: ['#5d7894', '#3f5675'], sky: ['#060a28', '#1a2a6a', '#5a5ab0'], key: '#dbe8ff', side: '#7fa0ff' },
  { name: 'Clover', bg: '#4f9a5a', fg: '#b0e09a', panel: '#2f6a40', trim: '#f2f6d8', rug: ['#8a3f3a', '#ffe0a0', '#d0f0b0'], floor: ['#8f6038', '#6d4426'], sky: ['#0f2a3a', '#2f6a5a', '#ffd08a'], key: '#fff0c8', side: '#b8f08a' },
  { name: 'Coral', bg: '#f28a78', fg: '#ffcabb', panel: '#3f8a94', trim: '#fff0e6', rug: ['#2a6a78', '#ffd0a8', '#fff0dc'], floor: ['#a86a48', '#844c34'], sky: ['#1a1a50', '#8a4a8a', '#ffa88a'], key: '#ffe6c8', side: '#ffa890' },
];
const PLACES = ['Attic', 'Parlour', 'Tea Room', 'Tower', 'Study', 'Ballroom', 'Den', 'Lookout', 'Pantry', 'Treehouse', 'Cloakroom', 'Gallery', 'Cabin', 'Playroom', 'Snug'];
const SLEEPY = ['Drowsy', 'Purring', 'Whispering', 'Floating', 'Velvet', 'Snoring', 'Yawning', 'Moonlit', 'Cosy', 'Tiptoe', 'Lazy', 'Humming', 'Secret'];
const THANKS = [
  ['Mrow? I was dreaming about a kitten who solves puzzles. And here you are!', 'Thank you, {name}. The next dream is through that door.'],
  ['Five more minutes… oh! It is morning in here already?', 'You are very clever, {name}. Go on, the door is open.'],
  ['I had the strangest dream. You were in it! So was a very large sardine.', 'Onwards, {name}! There is always another room.'],
  ['*stretch* … *enormous yawn* … That puzzle has kept me asleep for ages.', 'Paws up for {name}! See what is behind the next door.'],
  ['Who tidied up my puzzle? You? With those tiny paws?', 'Splendid work, {name}. Somebody else is snoring next door.'],
  ['Shhh. I am pretending to be asleep. Wait, no. You actually woke me up!', 'Well done, {name}. Mind your tail on the way out.'],
];
export function dream(g) {
  const s = g.state, D = s.dream; if (D.v !== E.LEVELS) { D.v = E.LEVELS; if (!D.done) { D.board = null; D.read = false; } }
  const seed = D.salt * 977 + D.n * 1009 + D.roll * 7, r = E.rng(seed), kind = D.roll ? E.pick(r, E.KINDS.filter(k => k !== E.kindOf(D.salt, D.n))) : E.kindOf(D.salt, D.n), p = E.MAKE[kind](r, E.difficulty(D.n));
  const deco = E.rng(D.salt * 31 + D.n * 131), pick = a => E.pick(deco, a), themes = E.shuffle(E.rng(D.salt + Math.floor((D.n - 1) / THEMES.length)), THEMES), T = themes[(D.n - 1) % THEMES.length], motif = E.shuffle(deco, ['cat', 'fish', 'paw', 'note', 'moon', 'star', 'book']);
  const [fur, dark, belly, eye, pattern] = pick(LOOKS), look = { fur, dark, belly, eye, pattern, collar: pick(COLLARS), glasses: deco() < 0.15, beard: deco() < 0.12 }, cat = pick(TITLES) + pick(FIRST), title = `The ${pick(SLEEPY)} ${T.name} ${pick(PLACES)}`;
  const G = shell({ w: 12, d: 11, h: 7, trim: T.trim, panel: T.panel, ceil: T.sky[0], paper: wallpaper(T.bg, T.fg, motif, [1, 1]), floor: deco() < 0.35 ? tiles(T.trim, T.panel, [6, 5.5]) : planks(...T.floor, [3, 3], D.n), wainscot: 1.2 + deco() * 0.7 });
  const R = { group: G, title, start: { pos: [0, 1.55, 3.9], pitch: 0.05 }, walk: [-4.2, 4.2, 0.2, 4.2], solid: [[-3.6, 0.2, 1.5], [3.6, 0, 1.2]], views: {},
    light: { bg: T.sky[0], hemi: ['#fff0e0', T.panel, 1.0], key: [T.key, 220, [1.5, 6.5, 1.8], [0, 0.7, -3], 1.05], pts: [[T.side, 22, [-4.6, 3.4, 0.6]], [T.key, 18, [4.4, 3.8, -2.4]], ['#c0b0ff', 10, [0, 4, 4.6]]] } };
  const wood = mat(T.panel, { roughness: 0.5 }), trim = mat(T.trim, { roughness: 0.45 });
  { // the ceiling is a night sky, because this is a dream
    const c = mesh(new THREE.PlaneGeometry(12, 11), new THREE.MeshBasicMaterial({ map: nightSky(1024, 1024, { seed: D.n, stops: T.sky, stars: 260, starsTo: 1, hills: false }), toneMapped: false }), 0, 6.72, 0, false); c.rotation.x = PI / 2; G.add(c);
  }
  G.add(rug(2.1 + deco() * 0.5, ...T.rug, 0, 1.7));

  const done = () => D.done, q = stage(g, { G, T, look, r: deco, near: 'puzzle', kind, p, done, load: () => D.board, store: b => { D.board = b; g.save(); }, win: () => win() });
  R.views.puzzle = q.view; R.kind = kind; R.next = q.next; R.rules = () => g.openSheet(q.name, q.page());
  R.badge = () => `Dream ${D.n}`; R.pages = () => [g.el('h3', `Dream ${D.n}: ${title}`), ...q.page()];
  R.help = () => done() ? { lines: ['You have solved this one. The glowing door leads to the next dream.'] } : { lines: [q.rule, ...q.tips], step: () => nudge(g, q), swap: R.swap };

  /* decoration, different every time */
  const art = () => frame(portrait([...[pick(LOOKS)].map(l => [l[0], l[2], l[3]])[0]], [T.panel, T.sky[0]]), 1.25, 1.55), view = (w, h) => windowFrame(nightSky(512, Math.round(512 * h / w), { seed: Math.floor(deco() * 1e6), stops: T.sky, moon: deco() < 0.7 ? [110 + deco() * 290, 90 + deco() * 90, 24 + deco() * 30] : null }), w, h, trim, [3, 3]);
  if (kind !== 'stars') { const N = wall(G, 'n', 0, 0, 0.02), way = pick(['window', 'books', 'art']); if (way === 'window') { const o = group(N, 0, 4.4); o.add(view(4.6, 3.2), curtains(4.6, 4, T.rug[0])); } else if (way === 'books') { const o = group(N, 0, 3.35); o.add(bookcase(7, 2.8, 0.5, wood, D.n)); } else for (const x of [-2.6, 0, 2.6]) { const o = group(N, x, 4.2 + (x ? 0 : 0.35)); o.add(art()); } }
  for (const x of [-4.6, 4.6]) { const k = pick(['plant', 'books', 'yarn', 'plant']); if (k === 'books') { const o = wall(G, 'n', x, 0, 0.02); o.add(bookcase(2.2, 5.2, 0.55, wood, D.n + x)); } else if (k === 'plant') { const o = plant(1.2 + deco() * 0.5, T.rug[0], pick(['#3f9a78', '#4f9a5a', '#7a9a3f']), D.n + 5); o.position.set(x, 0, -4.4); G.add(o); } else ballOfYarn(x, -4.3, 0.8); }
  function ballOfYarn(x, z, R0) { const col = pick(COLLARS), y = group(G, x, R0, z); y.add(ball(R0, mat(col, { roughness: 1 }), 0, 0, 0)); for (let i = 0; i < 9; i++) { const o = ring(R0 * 1.0, 0.03, mat(T.trim, { roughness: 1 }), 0, 0, 0); o.rotation.set(deco() * 3, deco() * 3, 0); y.add(o); } G.add(tube([[x, 0.05, z + R0 * 0.8], [x * 0.85, 0.05, z + R0 + 0.7], [x * 0.95, 0.05, z + R0 + 1.3]], 0.04, mat(col, { roughness: 1 }), 20)); }
  { const S = wall(G, 's', 0, 3.8); if (deco() < 0.6) S.add(view(4, 3.4), curtains(4, 4.2, T.rug[0])); else for (const x of [-2, 2]) { const o = group(S, x, 0.2); o.add(art()); } const a = armchair(T.rug[0]); a.position.set(pick([-2.5, 2.5]), 0, 4.75); a.rotation.y = a.position.x < 0 ? 2.8 : -2.8; G.add(a); }
  for (const side of ['w', 'e']) { const o = wall(G, side, side === 'w' ? 3.2 : -3.2, 3.9); o.add(deco() < 0.5 ? view(2.2, 2.6) : art()); }
  const hang = []; { const what = pick(['lantern', 'fish', 'moon', 'yarn']); for (let i = 0; i < 7; i++) { const x = -4.6 + i * 1.53 + deco() * 0.4, z = -1.5 + deco() * 4.2, y = 5.3 + deco() * 0.8, o = group(G, x, y, z), col = pick([...COLLARS, T.rug[1]]), lit = mat(col, { emissive: col, emissiveIntensity: 0.55, roughness: 0.6 }); o.add(cyl(0.01, 0.01, 6.8 - y, trim, 0, (6.8 - y) / 2, 0, 6)); if (what === 'lantern') o.add(ball(0.32, lit, 0, 0, 0, 1, 0.9, 1), cyl(0.12, 0.12, 0.06, brass(), 0, 0.29, 0), glow(col, 1.5, 0, 0, 0, 0.4)); else if (what === 'moon') o.add(ring(0.24, 0.08, lit, 0, 0, 0, PI * 1.25), glow(col, 1.2, 0, 0, 0, 0.35)); else if (what === 'yarn') o.add(ball(0.26, mat(col, { roughness: 1 }), 0, 0, 0)); else { const tl = mesh(new THREE.ConeGeometry(0.2, 0.32, 4), lit, 0.42, 0, 0); tl.rotation.z = PI / 2; tl.scale.z = 0.35; o.add(ball(0.28, lit, 0, 0, 0, 1.3, 0.75, 0.4), tl); } o.traverse(m => { m.castShadow = false; }); hang.push(o); } }

  /* the scroll with the rules */
  const B = group(G, 3.6, 0, -0.1, -0.75); B.add(lathe([[0.4, 0], [0.34, 0.08], [0.08, 0.18], [0.1, 0.7], [0.07, 1.05]], wood, 0, 0, 0)); const top = group(B, 0, 1.12, 0); top.rotation.x = 0.5; const pg = paint(256, 180, x => { x.fillStyle = '#fff3dc'; x.fillRect(0, 0, 256, 180); draw[motif[0]](x, 60, 60, 26, T.rug[0]); x.fillStyle = 'rgba(70,40,50,.55)'; for (let i = 0; i < 7; i++) x.fillRect(i < 3 ? 108 : 28, 36 + i * 19, (i < 3 ? 110 : 196) - (i % 3) * 22, 5); }), sheet = mesh(new THREE.PlaneGeometry(1.02, 0.72), new THREE.MeshStandardMaterial({ map: pg }), 0, 0.045, 0, false); sheet.rotation.x = -PI / 2; const rolls = [-0.36, 0.36].map(z => { const o = cyl(0.06, 0.06, 1.1, trim, 0, 0.07, z); o.rotation.z = PI / 2; return o; }); top.add(box(1.15, 0.06, 0.85, wood, 0, 0, 0), sheet, ...rolls); B.add(pad(1.3, 1.6, 1.1, 0, 0.9, 0), glow(T.rug[1], 1.6, 0, 1.3, 0, 0.3));
  g.act(B, { label: 'The dream scroll', tap: () => g.goView('scroll') }); R.views.scroll = { at: [3.6, 1.2, -0.1], dir: [-0.6, 0.9, 0.75], fit: [1.7, 1.2], async onView() { await g.openSheet(q.name, q.page()); D.read = true; g.save(); if (done()) g.stepBack(); else g.goView('puzzle'); } };

  /* the sleeping cat */
  const cu = cushion(look.collar, 1.05), slot = group(G, -3.6, 0.2, 0.2, 0.5), zz = sleepingCat(look), up = sittingCat(look); cu.position.set(-3.6, 0, 0.2); G.add(cu); slot.add(zz, up); zz.visible = !done(); up.visible = done(); const pitch = 0.8 + deco() * 0.6; R.views.cat = { at: [-3.6, 1.1, 0.2], dir: [0.55, 0.15, 0.85], fit: [2.4, 2.6] };
  g.act(zz, { label: `${cat} (fast asleep)`, tap() { g.sfx.purr(); g.toast(`${cat} is fast asleep. Solve the puzzle to wake this cat up.`); } });
  g.act(up, { label: cat, tap() { g.sfx.purr(); g.sfx.meow(pitch); g.hearts(slot.localToWorld(new THREE.Vector3(0, 1.9, 0)), 6); } });

  /* doors: on to the next dream, or back to the hall */
  const back = wall(G, 'e', 2.7), bd = door('#7c3f52', T.trim); back.add(bd); g.act(bd, { label: 'Back to the hall', wide: true, tap: () => g.enter('hall', bd) });
  const on = wall(G, 'w', -2.7), nd = door('#6a4fc0', T.trim), halo = glow('#c9b0ff', 6, 0, 2, 0.6, done() ? 0.6 : 0); on.add(nd, halo); const num = textSprite(0.42); num.position.set(0, 4.35, 0.4); num.material.depthTest = true; num.write(`Dream ${D.n + 1}`, '#4a3a9a', '#fff'); on.add(num); R.views.next = { at: [-5.9, 2.1, 2.7], dir: [1, 0.05, 0.1], fit: [3.4, 4.4] };
  g.act(nd, { label: () => done() ? 'The next dream' : 'A sleepy door', wide: true, tap() { if (!done()) return g.toast(`This door will open when ${cat} wakes up.`); Object.assign(D, { n: D.n + 1, roll: 0, board: null, done: false, read: false }); g.save(); g.enter('dream', nd); } });

  async function win() {
    D.done = true; D.cats.push(cat); if (D.cats.length > 2000) D.cats.shift(); g.busy = true; g.save(); g.sfx.win(); await g.wait(0.8); await g.goView('cat');
    zz.visible = false; up.visible = true; g.sfx.meow(pitch); g.hearts(slot.localToWorld(new THREE.Vector3(0, 1.4, 0)), 5); await g.tween(0.7, k => { up.position.y = Math.sin(k * PI) * 0.5; g.shadow(); }); g.busy = false;
    const [a, b] = THANKS[(D.n * 7 + D.salt) % THANKS.length]; await g.say(cat, D.cats.length % 10 === 0 ? [a, `That makes ${D.cats.length} dream cats awake. ${D.cats.length} grateful tails! The next door is open, {name}.`] : [a, b]); halo.material.opacity = 0.6; await g.goView('next');
  }
  R.swap = () => { Object.assign(D, { roll: D.roll + 1, board: null, read: false }); g.save(); g.enter('dream'); };
  R.arrive = () => { g.toast(`${title}. ${done() ? 'The glowing door leads to the next dream.' : `${cat} is asleep here. Tap the puzzle to begin.`}`); };
  q.view.onView = () => { if (!D.read && !done()) { D.read = true; g.save(); R.rules(); } };
  R.update = (t, dt) => { if (up.visible) up.tick(t, dt, g.camera.position); if (zz.visible) zz.tick(t); const clear = g.focus?.name === 'puzzle'; hang.forEach((o, i) => { o.visible = !clear; o.rotation.z = Math.sin(t * 0.8 + i) * 0.06; o.rotation.y = Math.sin(t * 0.4 + i * 2) * 0.5; }); };
  return R;
}
