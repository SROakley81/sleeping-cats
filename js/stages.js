// The puzzle stages: each kind of endless puzzle as something you can walk up to and touch.
// A stage is built inside its own group, facing +z with the wall at z = -5.5, so a room can hold several.
import { THREE, paint, mat, brass, glass, mesh, box, cyl, ball, lathe, tube, ring, group, pad, glow, textSprite, draw, tiles, nightSky, windowFrame, plant } from './kit.js';
import { chinaCat } from './cats.js';
import { NOTES } from './audio.js';
import * as E from './endless.js';
import { MATH_PLAY, numberCoin } from './mathstages.js';
import { SCHOOL_PLAY } from './schoolstages.js';
import { trace, starMoves, lineBetween } from './puzzles.js';

const PI = Math.PI;
export function coin(shape, col, R) { // a round playing piece with a picture on it
  const o = new THREE.Group(), f = mesh(new THREE.CircleGeometry(R * 0.88, 32), coinFace(shape, col), 0, 0.094, 0, false); f.rotation.x = -PI / 2;
  o.add(mesh(new THREE.CylinderGeometry(R, R, 0.09, 32), mat(col, { roughness: 0.4 }), 0, 0.045, 0), f); return o;
}
const faces = new Map();
const coinFace = (shape, col) => { const k = shape + col; if (!faces.has(k)) faces.set(k, new THREE.MeshStandardMaterial({ map: paint(128, 128, q => { q.fillStyle = '#2f1838'; q.fillRect(0, 0, 128, 128); draw[shape](q, 64, shape === 'cat' ? 72 : 64, 36, col); }), roughness: 0.4 })); return faces.get(k); };
const CHINA = { pink: '#f58fae', ginger: '#ee8a35', blue: '#3f7fd6', white: '#f6f1ea', black: '#2a2530', green: '#4fae6a', purple: '#8f5fd0' };
const count = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/* Each puzzle fills the same stage in the room and gives back: views, text, a next-step hint and a solved check. */
const PLAY = {
  /* ---- china cats ---- */
  seats(c) {
    const { g, G, p, T } = c, k = p.names.length, gap = k > 5 ? 0.95 : 1.05, wood = mat(T.panel, { roughness: 0.45 }), order = c.board(p.start, b => b.length === k && p.names.every(n => b.includes(n)));
    const S = group(G, 0, 0, -3.7), W = k * gap + 0.7; S.add(box(W, 0.12, 1.15, mat(T.trim, { roughness: 0.4 }), 0, 1.16, 0, 0.05), box(W - 0.2, 1.1, 1, wood, 0, 0.56, 0));
    const X = i => (i - (k - 1) / 2) * gap, cats = {}; let sel = null; for (let i = 0; i < k; i++) S.add(cyl(0.4, 0.44, 0.07, mat(T.rug[0], { roughness: 0.9 }), X(i), 1.25, 0.02, 36), ball(0.05, brass(), X(i), 0.62, 0.52));
    order.forEach((n, i) => { const o = group(S, X(i), 1.28, 0.02); o.add(chinaCat(CHINA[n]), pad(gap * 0.92, 1.3, 0.9, 0, 0.55, 0)); cats[n] = o; g.act(o, { label: `${n[0].toUpperCase() + n.slice(1)} china cat`, near: c.near, tap: () => tap(n) }); });
    const lift = (n, up) => { const o = cats[n], a = o.position.y; return g.tween(0.22, q => { o.position.y = a + ((up ? 1.5 : 1.28) - a) * q; }); };
    async function tap(n) {
      g.sfx.china(); if (c.done()) return; if (!sel) { sel = n; return lift(n, true); } if (sel === n) { sel = null; return lift(n, false); }
      const a = cats[sel], b = cats[n], i = order.indexOf(sel), j = order.indexOf(n); [order[i], order[j]] = [n, sel]; sel = null; if (!p.ok(order)) c.save([...order]); g.busy = true;
      await g.tween(0.55, q => { const h = Math.sin(q * PI) * 0.35; a.position.set(X(i) + (X(j) - X(i)) * q, 1.5 - 0.22 * q, 0.02 + h * 1.6); b.position.set(X(j) + (X(i) - X(j)) * q, 1.28 + h * 0.6, 0.02); }); g.busy = false; g.sfx.china(); if (p.ok(order)) c.win();
    }
    return { view: { at: [0, 1.75, -3.65], dir: [0, 0.12, 1], fit: [W, 1.9], onLeave: () => { if (sel) { lift(sel, false); sel = null; } } }, name: 'Fussy China Cats', rule: 'Tap one china cat, then another, and they swap places. Everyone must be happy with their seat.', list: p.clues, tips: ['Read the dream scroll. Start with a rule that leaves only one or two seats for a cat.'],
      next() { const i = p.answer.findIndex((n, q) => order[q] !== n); return { at: [cats[p.answer[i]], S.localToWorld(new THREE.Vector3(X(i), 1.3, 0.3))], text: `The ${p.answer[i]} cat belongs in the seat that is number ${i + 1} from the left.` }; } };
  },
  /* ---- milk ---- */
  milk(c) {
    const { g, G, p, T } = c, m = p.sizes.length, have = c.board(p.sizes.map(() => 0), b => b.length === m && b.every((v, i) => v >= 0 && v <= p.sizes[i])), slots = m + 3, gap = 1.14, X = i => (i - (slots - 1) / 2) * gap, Y = 1.05, unit = 1.15 / p.sizes[0], W = slots * gap + 0.2;
    const B = group(G, 0, 0, -3.6), wood = mat(T.panel, { roughness: 0.5 }); B.add(box(W, 0.14, 1.5, wood, 0, 0.98, 0, 0.05)); for (const x of [-W / 2 + 0.3, W / 2 - 0.3]) for (const z of [-0.5, 0.5]) B.add(cyl(0.1, 0.07, 0.92, mat(T.trim), x, 0.46, z));
    const white = mat('#fffaf2', { roughness: 0.25, emissive: '#fff2dd', emissiveIntensity: 0.16 }), pale = mat('#cfe9f5', { roughness: 0.1 });
    const churn = group(B, X(0), Y, 0); churn.add(lathe([[0, 0], [0.42, 0], [0.45, 0.1], [0.45, 0.85], [0.28, 1.1], [0.28, 1.25], [0.36, 1.32], [0, 1.4]], mat('#b9c7d2', { metalness: 0.75, roughness: 0.3 }), 0, 0, 0), pad(1, 1.7, 1, 0, 0.7, 0));
    const drain = group(B, X(m + 1), Y, 0); drain.add(lathe([[0, 0.05], [0.36, 0.05], [0.46, 0.2], [0.5, 0.21], [0.5, 0], [0, 0]], mat('#e9eef2', { roughness: 0.15 }), 0, 0, 0), cyl(0.09, 0.09, 0.02, mat('#33202e'), 0, 0.075, 0), pad(1, 0.9, 1, 0, 0.3, 0));
    const bowl = group(B, X(m + 2), Y, 0); bowl.add(lathe([[0, 0.03], [0.32, 0.04], [0.5, 0.3], [0.55, 0.42], [0.5, 0.41], [0.42, 0.22], [0.2, 0.1], [0, 0.09]], mat(c.look.collar, { roughness: 0.15, side: THREE.DoubleSide }), 0, 0, 0), pad(1.1, 1, 1.1, 0, 0.4, 0)); const bm = cyl(0.46, 0.4, 0.05, white, 0, 0.32, 0, 40); bm.visible = c.done(); const bl = textSprite(0.3); bl.position.set(0, 0.85, 0.2); bl.write(`Needs ${p.need}`, '#2a5f9e', '#fff'); bowl.add(bm, bl);
    let sel = null; const jugs = p.sizes.map((n, i) => {
      const h = n * unit + 0.16, j = group(B, X(i + 1), Y, 0), body = group(j); j.body = body; j.h = h;
      body.add(cyl(0.34, 0.34, h, glass('#bfe4ff', 0.24), 0, h / 2 + 0.03, 0, 40), cyl(0.36, 0.36, 0.05, pale, 0, 0.025, 0), ring(0.34, 0.022, pale, 0, h + 0.03, 0).rotateX(PI / 2), tube([[0.33, h * 0.85, 0], [0.55, h * 0.8, 0], [0.55, h * 0.35, 0], [0.33, h * 0.25, 0]], 0.036, pale, 24));
      for (let q = 1; q <= n; q++) { const o = ring(0.347, q === n ? 0.012 : 0.007, mat('#d9573f'), 0, 0.05 + q * unit, 0, PI * 0.8); o.rotation.set(PI / 2, 0, PI * 0.1); o.castShadow = false; body.add(o); }
      const milk = cyl(0.315, 0.315, 1, white, 0, 0, 0, 40); body.add(milk); j.level = v => { milk.visible = v > 0.01; milk.scale.y = Math.max(0.001, v * unit); milk.position.y = 0.05 + v * unit / 2; }; j.level(have[i]);
      j.tag = textSprite(0.29); j.tag.position.set(0, h + 0.34, 0); j.write = () => j.tag.write(`${have[i]} of ${n}`); j.write(); j.add(j.tag, pad(1, h + 0.7, 1, 0.03, h / 2 + 0.2, 0));
      g.act(j, { label: `Jug: holds ${n}`, near: c.near, tap: () => { if (c.done()) return; if (sel === null) { sel = i; return lift(i, true); } if (sel === i) { sel = null; return lift(i, false); } go(i); } }); return j;
    });
    const lift = (i, up) => { const j = jugs[i], a = j.position.y; return g.tween(0.22, q => { j.position.y = a + ((up ? Y + 0.3 : Y) - a) * q; }); }, places = { churn, sink: drain, bowl };
    for (const [o, to, label] of [[churn, 'churn', 'Milk churn'], [drain, 'sink', 'Drain'], [bowl, 'bowl', 'The bowl']]) g.act(o, { label, near: c.near, tap: () => { if (c.done()) return; if (sel === null) return g.toast('Pick up a jug first. Tap the one you want.'); go(to); } });
    async function go(to) {
      const i = sel, j = jugs[i], was = [...have], amt = have[i];
      if (to !== 'churn' && !amt) return g.toast('That jug is empty.'); if (to === 'churn' && amt === p.sizes[i]) return g.toast('That jug is already full.'); if (typeof to === 'number' && have[to] === p.sizes[to]) return g.toast('That jug is already full.');
      if (to === 'bowl' && amt !== p.need) { g.sfx.no(); return g.toast(`That is ${amt}. The bowl needs exactly ${p.need}.`); }
      const now = to === 'bowl' ? have.map((v, q) => q === i ? 0 : v) : E.pourMilk(p.sizes, have, i, to); g.busy = true; sel = null; now.forEach((v, q) => { have[q] = v; }); if (to !== 'bowl') c.save([...have]);
      const t = typeof to === 'number' ? jugs[to] : places[to], side = to === 'churn' ? 1 : Math.sign(j.position.x - t.position.x) || 1, sx = j.position.x, sy = j.position.y, px = t.position.x + side * (to === 'churn' ? 0.75 : 0.62), py = to === 'churn' ? Y + 0.1 : Y + (t.h || 0.5) + 0.3, ang = to === 'churn' ? 0 : side * 1.15; j.tag.visible = false;
      await g.tween(0.4, q => { j.position.set(sx + (px - sx) * q, sy + (py - sy) * q, 0.15 * q); }); g.sfx.pour(); await g.tween(0.75, q => { j.body.rotation.z = ang * Math.min(1, q * 2.2); jugs.forEach((o, z) => o.level(was[z] + (now[z] - was[z]) * q)); }); if (to === 'bowl') bm.visible = true;
      await g.tween(0.45, q => { j.position.set(px + (X(i + 1) - px) * q, py + (Y - py) * q, 0.15 * (1 - q)); j.body.rotation.z = ang * (1 - q); }); j.tag.visible = true; jugs.forEach(o => o.write()); g.busy = false; if (to === 'bowl') c.win();
    }
    const say = b => b === 'sink' ? 'down the drain' : b === 'bowl' ? 'into the bowl' : `into the jug that holds ${p.sizes[b]}`;
    return { view: { at: [0, 1.75, -3.5], dir: [0, 0.32, 1], fit: [W, 2.6], onLeave: () => { if (sel !== null) { lift(sel, false); sel = null; } } }, name: 'Just Enough Milk', rule: `The bowl needs exactly ${count(p.need, 'cup')} of milk, poured from one jug. The jugs hold ${p.sizes.join(' and ')} cups. Tap a jug, then tap the churn to fill it, the drain to empty it, another jug, or the bowl.`, tips: ['Pour one jug into another until it is full. What is left behind in the first jug is often a useful new number.'],
      next() { const i = have.indexOf(p.need), s = i >= 0 ? [i, 'bowl'] : E.milkSteps(p.sizes, p.need, have)[0], o = typeof s[1] === 'number' ? jugs[s[1]] : places[s[1]]; return { at: [jugs[s[0]], o], text: s[1] === 'churn' ? `Fill the jug that holds ${p.sizes[s[0]]} at the churn.` : `Pour the jug that holds ${p.sizes[s[0]]} ${say(s[1])}.` }; } };
  },
  /* ---- lamps ---- */
  lights(c) {
    const { g, p } = c, { n } = p, b = c.table(n), on = c.board(p.start, q => q.length === n * n), need = new Set();
    // Work out which taps are still needed: the taps that made the puzzle, less any that were saved as done.
    const saved = c.extra('press', p.press); saved.forEach(i => need.add(i));
    const lamps = on.map((v, i) => {
      const [x, z] = b.at(i % n, Math.floor(i / n)), o = group(b.top, x, 0, z), m = new THREE.MeshStandardMaterial({ color: '#6f6a86', emissive: '#ffcf6a', emissiveIntensity: 0, roughness: 0.35 }), s = b.size * 0.36; o.add(cyl(s * 1.1, s * 1.2, 0.07, brass(), 0, 0.035, 0, 32));
      o.add(ball(s * 0.62, m, 0, 0.1, s * 0.25, 1, 0.45, 0.85)); for (const [a, q] of [[-0.72, -0.2], [-0.27, -0.62], [0.27, -0.62], [0.72, -0.2]]) o.add(ball(s * 0.24, m, a * s, 0.1, q * s, 1, 0.55, 1.15));
      const h = glow('#ffc65a', b.size * 1.6, 0, 0.2, 0, 0); o.add(h, pad(b.size * 0.96, 0.25, b.size * 0.96, 0, 0.12, 0)); o.set = v => { m.emissiveIntensity = v ? 1.5 : 0; m.color.set(v ? '#ffd98a' : '#6f6a86'); h.material.opacity = v ? 0.5 : 0; }; o.set(v);
      g.act(o, { label: 'A paw lamp', near: c.near, tap: () => tap(i) }); return o;
    });
    function tap(i) { if (c.done()) return; E.pressLamp(n, on, i).forEach((v, q) => { on[q] = v; lamps[q].set(v); }); need.has(i) ? need.delete(i) : need.add(i); c.save(on, { press: [...need] }); g.sfx.bell(NOTES[i % 5]); g.tween(0.25, q => { lamps[i].position.y = -0.05 * Math.sin(q * PI); }); if (on.every(Boolean)) c.win(); }
    return { view: b.view, name: 'Paw Lamps', rule: 'Light every lamp. Tapping a lamp switches it, and also switches the lamps right beside it: above, below, left and right.', tips: ['The order of your taps does not matter, and tapping the same lamp twice undoes it. So each lamp needs one tap or none.'], next: () => { const i = [...need][0]; return { at: [lamps[i]], text: 'Tap the glowing lamp.' }; } };
  },
  /* ---- tokens ---- */
  yarn(c) {
    const { g, p, T } = c, { n } = p, b = c.table(n, 1), cells = c.board(p.start, q => q.length === n * n && p.start.every((v, i) => v < 0 || q[i] === v)), kinds = [['fish', '#ff9a3d'], ['paw', '#ff6f9a'], ['moon', '#5fd8e8'], ['star', '#ffd23d'], ['cat', '#b08aff'], ['note', '#6fd06a']].slice(0, n);
    const R = b.size * 0.4, token = v => coin(kinds[v][0], kinds[v][1], R);
    for (let i = 1; i < n; i++) { const L = b.size * n; if (i % p.bw === 0) b.top.add(box(0.045, 0.05, L, brass(), i * b.size - L / 2, 0.012, 0, 0.01)); if (i % p.bh === 0) b.top.add(box(L, 0.05, 0.045, brass(), 0, 0.012, i * b.size - L / 2, 0.01)); }
    let sel = null; const fixed = i => p.start[i] >= 0, slots = cells.map((v, i) => { const [x, z] = b.at(i % n, Math.floor(i / n)), o = group(b.top, x, 0, z); if (fixed(i)) o.add(cyl(b.size * 0.46, b.size * 0.46, 0.02, mat(T.trim), 0, 0.012, 0, 36)); o.add(pad(b.size * 0.97, 0.15, b.size * 0.97, 0, 0.06, 0)); g.act(o, { label: 'A square', near: c.near, tap: () => put(i) }); return o; });
    const drawAt = i => { const o = slots[i]; if (o.token) { o.remove(o.token); o.token = null; } if (cells[i] >= 0) { o.token = token(cells[i]); o.add(o.token); } g.shadow(); }, warn = cells.map((_, i) => { const w = glow('#ff3b30', b.size * 1.7, 0, 0.16, 0, 0); slots[i].add(w); return w; }), check = () => { const bad = E.yarnClashes(p, cells); warn.forEach((w, i) => { w.material.opacity = bad.has(i) ? 0.75 : 0; }); return bad; };
    cells.forEach((_, i) => drawAt(i)); check(); const tz = b.half + 0.62, tray = kinds.map((_, v) => { const o = group(b.top, (v - (n - 1) / 2) * b.size, 0, tz); const t = token(v); o.add(t, pad(b.size * 0.97, 0.4, 0.8, 0, 0.1, 0)); o.t = t; g.act(o, { label: 'Pick this one', near: c.near, tap: () => choose(v) }); return o; });
    const choose = v => { if (c.done()) return; sel = v; g.sfx.china(); tray.forEach((o, i) => { o.t.position.y = i === v ? 0.2 : 0; o.t.scale.setScalar(i === v ? 1.15 : 1); }); g.shadow(); };
    function put(i) { if (c.done()) return; if (fixed(i)) return g.toast('That one is stuck down.'); if (sel === null) return g.toast('First pick a piece from the row at the front.'); cells[i] = cells[i] === sel ? -1 : sel; drawAt(i); g.sfx.clunk(); c.save(cells); const bad = check(); if (bad.size) return g.toast('Two the same! Look at the pieces that glow red.'); if (cells.every(v => v >= 0)) c.win(); }
    return { view: b.view, name: 'One of Each', rule: `Fill the board so that every row, every column and every brass box has one of each piece. Pick a piece from the front row, then tap a square. Tap again to take it back.`, tips: ['Look for a row, column or box with only one gap left. Then look for a square where all but one piece is already used nearby.'],
      next() { let i = cells.findIndex((v, q) => v >= 0 && v !== p.answer[q]); if (i >= 0) return { at: [slots[i]], text: 'This piece is not in the right place. Try something else here.' }; const open = cells.map((v, q) => q).filter(q => cells[q] < 0), free = q => kinds.filter((_, v) => { const t = [...cells]; t[q] = v; return !E.yarnClashes(p, t).size; }).length; i = open.sort((a, d) => free(a) - free(d))[0]; choose(p.answer[i]); return { at: [slots[i]], text: 'I picked up the right piece for you. Put it on the glowing square.' }; } };
  },
  /* ---- moonbeam ---- */
  mirrors(c) {
    const { g, p } = c, b = c.table(p.n), C = b.size, BY = 0.32, k0 = C / 0.68, st = c.board(p.start, q => q.length === p.mirrors.length), ANG = v => v ? -PI / 4 : PI / 4;
    const [ex, ez] = b.at(-1, p.row), lens = group(b.top, ex + 0.12, BY, ez), lb = cyl(0.17, 0.2, 0.42, brass(), 0, 0, 0); lb.rotation.z = PI / 2; lens.add(lb, ball(0.15, mat('#d8f3ff', { emissive: '#bfeaff', emissiveIntensity: 1.6 }), 0.16, 0, 0), cyl(0.05, 0.09, 0.34, brass(), 0, -0.2, 0), glow('#cfefff', 1.1, 0.2, 0, 0, 0.8));
    const silver = mat('#e8f6ff', { metalness: 0.95, roughness: 0.08, envMapIntensity: 1.6 }), mirrors = p.mirrors.map(([x, y], i) => {
      const [px, pz] = b.at(x, y), m = group(b.top, px, 0, pz), t = group(m, 0, 0, 0, ANG(st[i])); m.scale.setScalar(k0); t.add(cyl(0.2, 0.24, 0.08, brass(), 0, 0.04, 0), box(0.62, 0.46, 0.05, brass(), 0, 0.34, 0, 0.02), box(0.55, 0.39, 0.066, silver, 0, 0.34, 0, 0.01)); m.add(pad(0.6, 0.6, 0.5, 0, 0.3, 0));
      g.act(m, { label: 'A mirror', near: c.near, tap() { if (c.done()) return; const a = ANG(st[i]); st[i] = st[i] ? 0 : 1; if (!trace(st, p).solved) c.save([...st]); g.sfx.clunk(); g.tween(0.28, q => { t.rotation.y = a + PI / 2 * q; }).then(() => { t.rotation.y = ANG(st[i]); }); g.wait(0.15).then(() => beam(true)); } }); return m;
    });
    p.pots.forEach(([x, y], i) => { const [px, pz] = b.at(x, y), o = plant(0.27, '#d9664f', '#58b56a', 60 + i); o.position.set(px, 0, pz); b.top.add(o); });
    const fish = p.fish.map(([x, y]) => { const [px, pz] = b.at(x, y), f = group(b.top, px, BY, pz), m = new THREE.MeshStandardMaterial({ color: '#7fd8e8', emissive: '#4fe0ff', emissiveIntensity: 0.05, roughness: 0.08, transparent: true, opacity: 0.8 }), tl = mesh(new THREE.ConeGeometry(0.13, 0.2, 4), m, 0.25, 0, 0), h = glow('#7ff0ff', 1.1, 0, 0, 0, 0); tl.rotation.z = PI / 2; tl.scale.z = 0.4; f.add(ball(0.17, m, -0.03, 0, 0, 1.25, 0.8, 0.5), tl, h); return { m, h }; });
    const [fx, fz] = b.at(...p.flower), fl = group(b.top, fx, 0, fz), pm = new THREE.MeshStandardMaterial({ color: '#f3e4ff', emissive: '#c9a8ff', emissiveIntensity: 0.15, side: THREE.DoubleSide }), ps = new THREE.Shape(), fg = glow('#e0c8ff', 2.2, 0, 0.45, 0, 0), pet = []; ps.moveTo(0, 0); ps.quadraticCurveTo(0.12, 0.16, 0, 0.36); ps.quadraticCurveTo(-0.12, 0.16, 0, 0); fl.add(cyl(0.025, 0.035, 0.3, mat('#4fa36a'), 0, 0.15, 0), fg, ball(0.06, mat('#ffd76a'), 0, 0.34, 0)); for (let i = 0; i < 9; i++) { const o = group(fl, 0, 0.3, 0, i * PI * 2 / 9), q = mesh(new THREE.ShapeGeometry(ps, 8), pm, 0, 0, 0.02); o.add(q); pet.push(q); }
    const bloom = v => { pet.forEach(q => { q.rotation.x = 0.12 + v; q.scale.setScalar(1 + v * 0.35); }); pm.emissiveIntensity = 0.15 + v * 0.8; fg.material.opacity = v * 0.8; }; bloom(c.done() ? 1 : 0);
    const rays = group(b.top), rm = new THREE.MeshBasicMaterial({ color: '#d5f4ff', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }), rh = new THREE.MeshBasicMaterial({ color: '#5fc8ff', transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false }), rg = new THREE.CylinderGeometry(1, 1, 1, 10); let lit = 0;
    function beam(live) {
      rays.clear(); const r = trace(st, p), pts = r.path.map(q => b.at(...q)), end = r.path.at(-1), z = pts.length - 1; pts[0][0] += 0.3;
      for (let i = 1; i <= z; i++) { const [ax, az] = pts[i - 1]; let [bx, bz] = pts[i]; if (i === z && !(end[0] === p.flower[0] && end[1] === p.flower[1])) { bx = ax + (bx - ax) * 0.62; bz = az + (bz - az) * 0.62; } const len = Math.hypot(bx - ax, bz - az); for (const [m, w] of [[rm, 0.022], [rh, 0.075]]) { const o = new THREE.Mesh(rg, m); o.raycast = () => {}; o.scale.set(w, len, w); o.position.set((ax + bx) / 2, BY, (az + bz) / 2); if (Math.abs(bx - ax) > 0.01) o.rotation.z = PI / 2; else o.rotation.x = PI / 2; rays.add(o); } }
      fish.forEach((f, i) => { const on = r.fish.has(i); f.m.emissiveIntensity = on ? 1.5 : 0.05; f.h.material.opacity = on ? 0.8 : 0; }); if (live && r.fish.size > lit) g.sfx.find(); lit = r.fish.size;
      if (live && r.solved && !c.done()) { g.busy = true; g.tween(1.1, bloom).then(() => { g.busy = false; c.win(); }); } else if (live && !r.solved && end[0] === p.flower[0] && end[1] === p.flower[1]) g.toast('The flower stirs, but not every fish is glowing yet.');
    }
    beam(false); return { view: { ...b.view, fit: [b.half * 2 + 0.75, b.view.fit[1]] }, name: 'A Shy Moonbeam', rule: `Turn the mirrors so that the moonbeam swims through ${p.fish.length === 1 ? 'the crystal fish' : `all ${p.fish.length} crystal fish`} and then reaches the flower. It cannot pass through flower pots.`, tips: ['Work backwards from the flower: which mirror could send the beam there? You may not need every mirror.'], next: () => { const i = Math.max(0, p.need.findIndex((v, q) => st[q] !== v)); return { at: [mirrors[i]], text: 'Turn the glowing mirror.' }; } };
  },
  /* ---- stars ---- */
  stars(c) {
    const { g, G, p, T } = c, w = 5.3, h = 4.6, K = group(G, 0, 3.55, -5.3); K.add(windowFrame(nightSky(1024, 890, { seed: Math.floor(c.r() * 1e6), stops: ['#0b0a26', '#1a1650', '#4a3a8f'], stars: 220, hills: false, starsTo: 1 }), w, h, mat(T.trim, { roughness: 0.4 }), [1, 1]));
    const lines = p.lines.map(([a, b]) => { const A = new THREE.Vector3(...p.stars[a], 0.12), B = new THREE.Vector3(...p.stars[b], 0.12), L = A.distanceTo(B), o = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, L - 0.2, 8), new THREE.MeshBasicMaterial({ color: '#9f9ae0', transparent: true, opacity: 0.6, depthWrite: false })); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); o.raycast = () => {}; K.add(o); return o; });
    const nodes = p.stars.map(([x, y], i) => { const o = group(K, x, y, 0.14); o.core = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 1), new THREE.MeshBasicMaterial({ color: '#fff3d0' })); o.halo = glow('#ffe0a0', 0.6, 0, 0, 0, 0.6); o.add(o.core, o.halo, pad(0.6, 0.6, 0.2)); g.act(o, { label: 'A star', near: c.near, tap: () => tap(i) }); return o; });
    let path = c.done() ? [...p.walk] : []; const mv = () => starMoves(path, p.stars, p.lines);
    const show = () => { const used = path.length ? mv().used : new Set(); lines.forEach((l, i) => { const on = used.has(i); l.material.color.set(on ? '#ffd06a' : '#9f9ae0'); l.material.opacity = on ? 1 : 0.6; l.scale.set(on ? 0.03 : 0.014, 1, on ? 0.03 : 0.014); }); nodes.forEach((o, i) => { const here = path.at(-1) === i; o.halo.scale.setScalar(here ? 1.5 : 0.6); o.halo.material.color.set(here ? '#ff8f7a' : '#ffe0a0'); o.core.scale.setScalar(here ? 1.7 : 1); }); }; show();
    function tap(i) {
      if (c.done()) return g.sfx.find(); if (path.length > 1 && path.at(-2) === i) { path.pop(); g.sfx.clunk(); return show(); } if (path.length === 1 && path[0] === i) { path = []; return show(); }
      if (path.length) { const l = lineBetween(path.at(-1), i, p.lines); if (l < 0) return g.toast('No line goes straight to that star.'); if (mv().used.has(l)) return g.toast('You have already been along that line.'); }
      path.push(i); g.sfx.bell(NOTES[path.length % 5]); show(); const m = mv(); if (m.solved) c.win(); else if (m.stuck) { g.sfx.no(); g.toast('Stuck! Tap the star you came from to take steps back, or step back and begin again.'); }
    }
    const sky = pad(w, h, 0.05, 0, 0, 0.02); K.add(sky); g.act(sky, { label: 'A pattern of stars', wide: true, tap: () => g.focus?.name !== c.near && g.goView(c.near) });
    return { view: { at: [0, 3.55, -5.2], dir: [0, -0.1, 1], fit: [w - 0.1, h + 0.2], onLeave: () => { if (!c.done()) { path = []; show(); } } }, name: 'One Long Line', rule: 'Draw the whole star pattern in one go. Go along every line once, and only once. Tap the star you came from to take back a step.', tips: ['Count the lines at each star. If two stars have an odd number of lines, you must start at one of them and you will finish at the other.'],
      next() { if (!path.length) return { at: [nodes[p.walk[0]]], text: 'Start at the glowing star.' }; const m = mv(), here = path.at(-1), i = m.open.find(o => E.canFinish(p.lines, new Set([...m.used, lineBetween(here, o, p.lines)]), o)); if (i !== undefined && E.canFinish(p.lines, m.used, here)) return { at: [nodes[i]], text: 'Go to the glowing star next.' }; if (path.length === 1) return { at: [nodes[p.walk[0]]], text: 'You cannot finish from here. Tap your star again to let go, then start at the glowing one.' }; return { at: [nodes[path.at(-2)]], text: 'This way will not work. Tap the glowing star to take back a step.' }; } };
  },
  /* ---- milk pipes ---- */
  pipes(c) {
    const { g, p } = c, { n } = p, b = c.table(n), C = b.size, tilesNow = c.board(p.start, q => q.length === n * n && q.every((v, i) => [0, 1, 2, 3].some(k => E.turn(p.answer[i], k) === v))), dry = '#8b86a8', wet = '#fff6e6', parts = [], solved = () => E.flow(n, p.src, tilesNow).size === n * n;
    if (c.done()) p.answer.forEach((v, i) => { tilesNow[i] = v; });
    const pieces = tilesNow.map((mask, i) => {
      const [x, z] = b.at(i % n, Math.floor(i / n)), o = group(b.top, x, 0, z), t = group(o), m = new THREE.MeshStandardMaterial({ color: dry, emissive: '#ffe2b0', emissiveIntensity: 0, roughness: 0.3 }), w = C * 0.12, h = 0.14; parts.push(m);
      t.add(box(C * 0.94, 0.05, C * 0.94, mat('#57427c', { roughness: 0.6 }), 0, 0.025, 0, 0.02), ball(w * 1.35, m, 0, h, 0));
      E.DIRS.forEach(([dx, dz], k) => { if (!(mask >> k & 1)) return; const s = cyl(w, w, C * 0.5, m, dx * C * 0.25, h, dz * C * 0.25, 14); if (dx) s.rotation.z = PI / 2; else s.rotation.x = PI / 2; const cuff = cyl(w * 1.3, w * 1.3, C * 0.08, brass(), dx * C * 0.44, h, dz * C * 0.44, 14); cuff.rotation.copy(s.rotation); t.add(s, cuff); });
      const ends = [1, 2, 4, 8].includes(mask); if (i === p.src) o.add(cyl(C * 0.2, C * 0.24, 0.42, brass(), 0, 0.3, 0), glow('#fff0c8', C * 1.6, 0, 0.5, 0, 0.5)); else if (ends) t.add(cyl(C * 0.26, C * 0.18, 0.12, mat('#3d8de0', { roughness: 0.2 }), 0, 0.2, 0), cyl(C * 0.21, C * 0.21, 0.02, m, 0, 0.262, 0));
      o.add(pad(C * 0.97, 0.3, C * 0.97, 0, 0.15, 0)); o.t = t; g.act(o, { label: 'A pipe', near: c.near, tap: () => tap(i) }); return o;
    });
    const fill = () => { const f = E.flow(n, p.src, tilesNow); parts.forEach((m, i) => { m.color.set(f.has(i) ? wet : dry); m.emissiveIntensity = f.has(i) ? 0.45 : 0; }); return f.size; }; fill();
    const spin = pieces.map(() => 0);
    function tap(i) { if (c.done()) return; const was = fill(); tilesNow[i] = E.turn(tilesNow[i]); const a = spin[i]; spin[i] -= PI / 2; g.sfx.clunk(); g.tween(0.2, q => { pieces[i].t.rotation.y = a - PI / 2 * q; }).then(() => { pieces[i].t.rotation.y = spin[i]; }); c.save([...tilesNow]); if (fill() > was) g.sfx.pour(); if (solved()) c.win(); }
    return { view: b.view, name: 'Milk Pipes', rule: 'Turn the pipes so that milk flows from the brass tap in the middle to every single piece. Tap a piece to turn it.', tips: ['Start at the edges and corners. A pipe must never point off the board, so those pieces have fewer ways to sit.'],
      next() { const i = Math.max(0, tilesNow.findIndex((v, q) => v !== p.answer[q])); return { at: [pieces[i]], text: 'Turn the glowing piece. It may need more than one tap.' }; } };
  },
  /* ---- what comes next ---- */
  pattern(c) {
    const { g, G, p, T } = c, L = p.row.length, gap = p.numbers ? 0.78 : 0.72, W = L * gap + 0.5, cols = ['#ff9a3d', '#ff6f9a', '#5fd8e8', '#ffd23d', '#b08aff', '#6fd06a'], shapes = ['fish', 'paw', 'moon', 'star', 'cat', 'note'], make = v => { const o = group(null), t = p.numbers ? numberCoin(v[0], T.rug[0], 0.37) : coin(shapes[v[0]], cols[v[1]], 0.31); t.rotation.x = PI / 2 - 0.12; o.add(t); return o; };
    const S = group(G, 0, 0, -3.9), wood = mat(T.panel, { roughness: 0.45 }), X = i => (i - (L - 1) / 2) * gap, got = c.board(p.gaps.map(() => -1), b => b.length === p.gaps.length && b.every(v => v >= -1 && v < p.tray.length)); if (c.done()) p.gaps.forEach((at, i) => { got[i] = p.tray.findIndex(v => v.join() === p.row[at].join()); });
    S.add(box(W, 0.12, 1.5, mat(T.trim, { roughness: 0.4 }), 0, 1.02, 0.1, 0.05), box(W - 0.3, 0.95, 1.2, wood, 0, 0.5, 0.1), box(W, 1.0, 0.1, wood, 0, 2.2, -0.45), box(W + 0.1, 0.1, 0.3, brass(), 0, 1.68, -0.32), box(W + 0.1, 0.1, 0.2, brass(), 0, 2.74, -0.4)); for (const k of [-1, 1]) S.add(box(0.16, 1.8, 0.16, wood, k * (W / 2 - 0.1), 1.9, -0.45));
    p.row.forEach((v, i) => { if (!p.gaps.includes(i)) { const o = make(v); o.position.set(X(i), 2.2, -0.34); S.add(o); } });
    let sel = null; const holes = p.gaps.map((at, i) => { const o = group(S, X(at), 2.2, -0.36); o.add(ring(0.31, 0.03, brass(), 0, 0, 0.02), glow('#ffd98a', 0.8, 0, 0, 0.05, 0.35), pad(gap, 1, 0.4)); g.act(o, { label: 'A gap', near: c.near, tap: () => put(i) }); return o; });
    const drawAt = i => { const o = holes[i]; if (o.coin) o.remove(o.coin); o.coin = null; if (got[i] >= 0) { o.coin = make(p.tray[got[i]]); o.coin.position.z = 0.04; o.add(o.coin); } g.shadow(); }; got.forEach((_, i) => drawAt(i));
    const tg = Math.min(0.85, (W - 0.5) / p.tray.length), tray = p.tray.map((v, i) => { const o = group(S, (i - (p.tray.length - 1) / 2) * tg, 1.1, 0.42); const t = make(v); t.rotation.x = -0.75; t.position.y = 0.24; o.add(t, pad(tg, 0.7, 0.8, 0, 0.25, 0)); o.t = t; g.act(o, { label: 'Pick this one', near: c.near, tap: () => choose(i) }); return o; });
    const choose = i => { if (c.done()) return; sel = i; g.sfx.china(); tray.forEach((o, k) => { o.t.position.y = k === i ? 0.42 : 0.24; }); g.shadow(); const free = got.map((v, k) => k).filter(k => got[k] < 0); if (p.gaps.length === 1 && free.length) put(free[0]); };
    function put(i) { if (c.done()) return; if (sel === null) return g.toast('First pick a piece from the table.'); got[i] = got[i] === sel ? -1 : sel; drawAt(i); g.sfx.clunk(); c.save([...got]); if (got.some(v => v < 0)) return; if (got.every((v, k) => p.tray[v].join() === p.row[p.gaps[k]].join())) c.win(); else { g.sfx.no(); g.toast(p.numbers ? 'Not quite. Check how much the numbers change from one to the next.' : 'Not quite. Look at the shapes on their own, then at the colours on their own.'); if (p.gaps.length === 1) { got[0] = -1; g.wait(0.7).then(() => drawAt(0)); } } }
    return { view: { at: [0, 1.95, -3.8], dir: [0, 0.16, 1], fit: [W, 2.5] }, name: p.numbers ? 'The Number Train' : 'What Goes Here?', rule: `The row of ${p.numbers ? 'numbers' : 'pieces'} follows a rule. Pick the right ${p.numbers ? 'number' : 'piece'} from the table for ${p.gaps.length === 1 ? 'the gap' : `each of the ${p.gaps.length} gaps`}.`, tips: p.numbers ? ['Find two numbers that sit side by side. How do you get from one to the next? Then try the same step on the others.', 'If the numbers are not side by side, share the change equally between the steps.'] : ['There may be two rules at once. Say the shapes out loud from left to right. Then do the same for the colours.'],
      next() { const i = Math.max(0, got.findIndex((v, k) => v < 0 || p.tray[v].join() !== p.row[p.gaps[k]].join())), v = p.tray.findIndex(q => q.join() === p.row[p.gaps[i]].join()); return { at: [tray[v], holes[i]], text: p.numbers ? `The rule is: ${p.rule}. The glowing number goes in the glowing gap.` : 'The glowing piece goes in the glowing gap.' }; } };
  },
};

Object.assign(PLAY, MATH_PLAY, SCHOOL_PLAY, { train: PLAY.pattern });
export const ON_WALL = new Set(['stars', 'scales', 'safe', 'sums', 'treasure', ...Object.keys(SCHOOL_PLAY)]); // these need the wall behind them

/* Build one puzzle. o: { G, T, look, r, near, kind, p, tz, done(), load(), store(board), win() } */
export function stage(g, o) {
  const { G, T } = o, saved = o.load(), c = {
    g, G, p: o.p, T, r: o.r, look: o.look, near: o.near, done: o.done, win: o.win,
    board(start, ok) { const b = saved?.cells; return Array.isArray(b) && ok(b) ? [...b] : [...start]; },
    extra(k, start) { return saved?.[k] || start; },
    save(cells, more) { o.store({ cells: [...cells], ...more }); },
    table(n, tray) { // a low stone board seen from above
      const size = 4 / n * (n < 4 ? 0.86 : 1), half = size * n / 2, Y = 0.82, z = o.tz ?? -2.75, S = group(G, 0, 0, z), extra = tray ? 1.0 : 0, trim = mat(T.trim, { roughness: 0.45 }); S.add(box(half * 2 + 0.4, 0.2, half * 2 + 0.4 + extra, trim, 0, Y - 0.1, extra / 2, 0.08), lathe([[1.6, 0], [1.4, 0.12], [1.0, 0.3], [1.1, 0.55], [1.5, 0.64]], trim, 0, 0, 0));
      const f = mesh(new THREE.PlaneGeometry(half * 2, half * 2), new THREE.MeshStandardMaterial({ map: tiles('#33264f', '#463765', [n / 2, n / 2]), roughness: 0.5 }), 0, Y + 0.004, 0, false); f.rotation.x = -PI / 2; S.add(f); const top = group(S, 0, Y, 0); g.act(S, { label: 'A strange table', tap: () => g.focus?.name !== o.near && g.goView(o.near) });
      return { size, half, top, at: (x, y) => [(x + 0.5) * size - half, (y + 0.5) * size - half], view: { at: [0, Y, z + extra / 2], dir: [0, 1.5, 1], fit: [half * 2 + 0.55, half * 1.9 + extra] } };
    },
  };
  const q = PLAY[o.kind](c); G.updateWorldMatrix(true, false);
  const at = G.localToWorld(new THREE.Vector3(...q.view.at)), dir = new THREE.Vector3(...q.view.dir).transformDirection(G.matrixWorld);
  return { ...q, kind: o.kind, near: o.near, done: o.done, view: { ...q.view, at: at.toArray(), dir: dir.toArray() },
    page() { const out = [g.el('p', q.rule)]; if (q.list) { const u = g.el('ul'); u.append(...q.list.map(t => g.el('li', t))); out.push(u); } return out; } };
}
export async function nudge(g, st) { // light up one correct step
  if (g.focus?.name !== st.near) await g.goView(st.near); const h = st.next(); g.toast(h.text);
  for (const o of h.at) { const v = o.isVector3 ? o.clone() : o.getWorldPosition(new THREE.Vector3()); if (!o.isVector3) v.y += ['pattern', 'train'].includes(st.kind) || (ON_WALL.has(st.kind) && st.kind !== 'scales') ? 0.05 : 0.25; const m = glow('#7dffb0', 1, v.x, v.y, v.z, 1); m.material.depthTest = false; m.renderOrder = 6; g.scene.add(m); g.tween(4.5, k => { m.scale.setScalar(1.1 + Math.sin(k * 40) * 0.3); m.material.opacity = 0.9 * Math.min(1, (1 - k) * 4); }, k => k).then(() => { g.scene.remove(m); m.material.dispose(); }); }
}
