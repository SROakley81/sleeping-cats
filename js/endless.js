// Endless puzzles. Each maker takes a random source and a difficulty from 0 to 1, and only
// returns puzzles it has checked can be solved. No 3D in here, so a script can test thousands.
import { trace } from './puzzles.js';

export function rng(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = (r, a) => a[Math.floor(r() * a.length)];
export function shuffle(r, a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
const between = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const mix = (d, lo, hi) => Math.round(lo + (hi - lo) * d);

export const KINDS = ['seats', 'lights', 'milk', 'yarn', 'mirrors', 'stars'];
// Every run of six dreams has one puzzle of each kind, and never the same kind twice in a row.
export function kindOf(salt, n) {
  const bag = i => shuffle(rng(salt * 31 + i * 7919), KINDS), b = Math.floor((n - 1) / 6), now = bag(b);
  if (b > 0) { const last = bag(b - 1)[5]; if (now[0] === last) [now[0], now[1]] = [now[1], now[0]]; }
  return now[(n - 1) % 6];
}
// Starts a little way up, reaches the hardest level at about dream 21, and eases off slightly every fifth time.
// When this changes, raise LEVELS so that half-finished boards from the old settings are dealt again.
export const LEVELS = 3;
export const difficulty = n => Math.max(0.35, Math.min(1, 0.35 + (n - 1) / 30) - (n % 5 === 0 ? 0.15 : 0));

/* ---- seats: a row of china cats with fussy rules ---- */
export const SEAT_COLOURS = ['pink', 'ginger', 'blue', 'white', 'black', 'green', 'purple'];
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
function seats(r, d) {
  const k = d < 0.2 ? 4 : d < 0.65 ? 5 : 6, names = shuffle(r, SEAT_COLOURS).slice(0, k), answer = shuffle(r, names), last = k - 1, all = [];
  const add = (text, f, weight = 1) => { if (f(answer)) all.push({ text, f, w: r() * weight }); };
  for (const x of names) {
    const X = `The ${x} cat`;
    add(`${X} sits at one of the ends.`, a => a.indexOf(x) === 0 || a.indexOf(x) === last);
    add(`${X} does not sit at an end.`, a => a.indexOf(x) > 0 && a.indexOf(x) < last);
    add(`${X} sits at the far left.`, a => a[0] === x, 1 - d * 0.8); add(`${X} sits at the far right.`, a => a[last] === x, 1 - d * 0.8);
    if (k % 2) add(`${X} sits exactly in the middle.`, a => a[last / 2] === x, 1 - d * 0.5);
    for (const y of names) if (x !== y) {
      const g = a => a.indexOf(y) - a.indexOf(x);
      add(`${X} sits just to the left of the ${y} cat, right beside it.`, a => g(a) === 1, 0.9); add(`${X} sits somewhere to the left of the ${y} cat.`, a => g(a) > 0);
      if (x < y) {
        add(`${X} and the ${y} cat sit side by side.`, a => Math.abs(g(a)) === 1); add(`${X} will not sit beside the ${y} cat.`, a => Math.abs(g(a)) !== 1);
        add(`Exactly one cat sits between the ${x} cat and the ${y} cat.`, a => Math.abs(g(a)) === 2);
      }
    }
  }
  all.sort((a, b) => b.w - a.w);
  let left = perms(names), clues = [];
  for (const c of all) { const next = left.filter(c.f); if (next.length < left.length) { clues.push(c); left = next; } if (left.length === 1) break; }
  for (const c of [...clues]) { const rest = clues.filter(q => q !== c); if (perms(names).filter(a => rest.every(q => q.f(a))).length === 1) clues = rest; }
  const ok = a => clues.every(c => c.f(a)); let start; do start = shuffle(r, names); while (ok(start));
  return { names, answer, clues: shuffle(r, clues.map(c => c.text)), ok, start };
}

/* ---- milk: jugs, a churn and one exact amount ---- */
export function pourMilk(sizes, have, from, to) { // to: a jug number, 'churn' or 'sink'
  const n = [...have];
  if (to === 'churn') n[from] = sizes[from]; else if (to === 'sink') n[from] = 0;
  else { const m = Math.min(n[from], sizes[to] - n[to]); n[from] -= m; n[to] += m; }
  return n;
}
export function milkSteps(sizes, need, have) { // shortest way from here to a jug that holds `need`
  const q = [have], from = new Map([[have.join(), null]]);
  for (let i = 0; i < q.length; i++) {
    const h = q[i];
    if (h.includes(need)) { const out = []; let k = h.join(); while (from.get(k)) { const f = from.get(k); out.unshift(f.move); k = f.k; } return out; }
    for (let a = 0; a < sizes.length; a++) for (const b of ['churn', 'sink', ...sizes.keys()]) { if (a === b) continue; const n = pourMilk(sizes, h, a, b), k = n.join(); if (!from.has(k)) { from.set(k, { k: h.join(), move: [a, b] }); q.push(n); } }
  }
  return null;
}
function milk(r, d) {
  const lo = mix(d, 2, 6), hi = mix(d, 4, 10), three = d > 0.45 && r() < 0.5;
  for (;;) {
    const big = between(r, mix(d, 4, 7), mix(d, 6, 11)), sizes = [big, between(r, 2, big - 1)]; if (three) sizes.push(between(r, 2, big - 1));
    if (new Set(sizes).size < sizes.length) continue; sizes.sort((a, b) => b - a);
    const need = between(r, 1, big - 1); if (sizes.includes(need)) continue;
    const way = milkSteps(sizes, need, sizes.map(() => 0)); if (way && way.length >= (three ? Math.min(lo, 4) : lo) && way.length <= hi) return { sizes, need, steps: way.length };
  }
}

/* ---- lights: tap a lamp and its neighbours change too ---- */
export function pressLamp(n, on, i) {
  const x = i % n, y = Math.floor(i / n), out = [...on];
  for (const [a, b] of [[x, y], [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) if (a >= 0 && b >= 0 && a < n && b < n) out[b * n + a] = out[b * n + a] ? 0 : 1;
  return out;
}
function lights(r, d) {
  const n = d < 0.35 ? 3 : d < 0.8 ? 4 : 5, k = mix(d, 2, n === 5 ? 8 : 7);
  for (;;) { const press = shuffle(r, [...Array(n * n).keys()]).slice(0, Math.min(k, n * n - 2)); let on = Array(n * n).fill(1); for (const i of press) on = pressLamp(n, on, i); if (on.filter(v => !v).length >= 3) return { n, start: on, press }; }
}

/* ---- yarn: every row, column and box holds one of each ---- */
export function yarnClashes(p, cells) {
  const bad = new Set(), { n, bw, bh } = p, box = i => Math.floor((i % n) / bw) + Math.floor(Math.floor(i / n) / bh) * n;
  for (let i = 0; i < n * n; i++) for (let j = i + 1; j < n * n; j++) if (cells[i] >= 0 && cells[i] === cells[j] && (i % n === j % n || Math.floor(i / n) === Math.floor(j / n) || box(i) === box(j))) { bad.add(i); bad.add(j); }
  return bad;
}
function yarn(r, d) {
  const n = d < 0.55 ? 4 : 6, bw = n === 4 ? 2 : 3, bh = 2, p = { n, bw, bh };
  const can = (c, i, v) => { const x = i % n, y = Math.floor(i / n); for (let k = 0; k < n; k++) if (c[y * n + k] === v || c[k * n + x] === v) return false; const X = x - x % bw, Y = y - y % bh; for (let b = 0; b < bh; b++) for (let a = 0; a < bw; a++) if (c[(Y + b) * n + X + a] === v) return false; return true; };
  const count = (c, max) => { // solve the tightest cell first
    let at = -1, opts = null; for (let i = 0; i < n * n; i++) if (c[i] < 0) { const o = []; for (let v = 0; v < n; v++) if (can(c, i, v)) o.push(v); if (!opts || o.length < opts.length) { at = i; opts = o; if (o.length < 2) break; } }
    if (at < 0) return 1; let t = 0; for (const v of opts) { c[at] = v; t += count(c, max - t); c[at] = -1; if (t >= max) break; } return t;
  };
  const full = Array(n * n).fill(-1), fill = i => { if (i === n * n) return true; for (const v of shuffle(r, [...Array(n).keys()])) if (can(full, i, v)) { full[i] = v; if (fill(i + 1)) return true; full[i] = -1; } return false; }; fill(0);
  const start = [...full], keep = n === 4 ? mix(d / 0.55, 9, 5) : mix((d - 0.55) / 0.45, 20, 13); let left = n * n;
  for (const i of shuffle(r, [...start.keys()])) { if (left <= keep) break; const v = start[i]; start[i] = -1; if (count([...start], 2) !== 1) start[i] = v; else left--; }
  return { ...p, answer: full, start };
}

/* ---- mirrors: one path for the moonbeam ---- */
function mirrors(r, d) {
  const n = d < 0.3 ? 5 : 6, turns = mix(d, 2, 6), decoys = mix(d, 1, 3), pots = mix(d, 2, 5), nf = d < 0.2 ? 1 : d < 0.5 ? 2 : 3;
  for (;;) {
    let x = 0, y = between(r, 0, n - 1), dx = 1, dy = 0, ok = true; const row = y, seen = new Set(), ms = [], st = [], plain = [];
    const free = () => x >= 0 && y >= 0 && x < n && y < n && !seen.has(x + ',' + y), step = () => { seen.add(x + ',' + y); };
    for (let t = 0; ok && t <= turns; t++) {
      for (let k = between(r, t ? 0 : 1, 3) + (t === turns ? 1 : 0); ok && k > 0; k--) { if ((ok = free())) { step(); plain.push([x, y]); x += dx; y += dy; } }
      if (!ok || t === turns) break;
      if ((ok = free())) { step(); ms.push([x, y]); const s = r() < 0.5 ? 1 : 0; st.push(s); [dx, dy] = s ? [dy, dx] : [-dy, -dx]; x += dx; y += dy; }
    }
    if (!ok || plain.length < nf + 1) continue;
    const flower = plain.pop(), fish = shuffle(r, plain).slice(0, nf), rest = []; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (!seen.has(a + ',' + b)) rest.push([a, b]);
    const spare = shuffle(r, rest), L = { n, row, flower, fish, mirrors: [...ms, ...spare.slice(0, decoys)], pots: spare.slice(decoys, decoys + pots) }, m = L.mirrors.length, ways = new Set();
    for (let b = 0; b < 1 << m && ways.size < 2; b++) { const t = trace(L.mirrors.map((_, i) => b >> i & 1), L); if (t.solved) ways.add(JSON.stringify(t.path)); }
    if (ways.size !== 1) continue;
    let start, tries = 0; do start = L.mirrors.map((_, i) => i < st.length && r() < 0.65 ? 1 - st[i] : r() < 0.5 ? 1 : 0); while (trace(start, L).solved && ++tries < 50);
    if (trace(start, L).solved) continue; return { ...L, start, need: st };
  }
}

/* ---- stars: draw it in one go ---- */
export function canFinish(lines, used, here) { // can the lines that are left be drawn in one go from here?
  const left = lines.filter((_, i) => !used.has(i)); if (!left.length) return true;
  const deg = {}, near = {}; for (const [a, b] of left) { deg[a] = (deg[a] || 0) + 1; deg[b] = (deg[b] || 0) + 1; (near[a] ??= []).push(b); (near[b] ??= []).push(a); }
  if (!deg[here]) return false; const odd = Object.keys(deg).filter(k => deg[k] % 2).map(Number); if (odd.length > 2 || (odd.length && !odd.includes(here))) return false;
  const seen = new Set([here]), q = [here]; while (q.length) for (const b of near[q.pop()]) if (!seen.has(b)) { seen.add(b); q.push(b); } return Object.keys(deg).every(k => seen.has(+k));
}
function stars(r, d) {
  const want = mix(d, 7, 17), nodes = mix(d, 6, 11);
  for (;;) {
    const spots = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) spots.push([(i - 1.5) * 1.15 + (r() - 0.5) * 0.5, (j - 1.5) * 1.1 + (r() - 0.5) * 0.45]);
    const P = shuffle(r, spots).slice(0, nodes), pairs = [], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], cross = (a, b) => a[0] * b[1] - a[1] * b[0];
    for (let a = 0; a < nodes; a++) for (let b = a + 1; b < nodes; b++) { const v = sub(P[b], P[a]), L = Math.hypot(...v); if (L > 2.7) continue; if (P.some((p, i) => { if (i === a || i === b) return false; const w = sub(p, P[a]), t = (w[0] * v[0] + w[1] * v[1]) / L / L; return t > 0 && t < 1 && Math.abs(cross(v, w)) / L < 0.33; })) continue; pairs.push([a, b, L * (0.6 + r())]); }
    pairs.sort((a, b) => a[2] - b[2]); const kept = [];
    const hits = (p, q) => { if (p[0] === q[0] || p[0] === q[1] || p[1] === q[0] || p[1] === q[1]) return false; const [A, B, C, D] = [P[p[0]], P[p[1]], P[q[0]], P[q[1]]], s = (a, b, c) => Math.sign(cross(sub(b, a), sub(c, a))); return s(A, B, C) !== s(A, B, D) && s(C, D, A) !== s(C, D, B); };
    for (const e of pairs) if (!kept.some(k => hits(e, k))) kept.push(e);
    let here = Math.floor(r() * nodes); const used = [], walk = [here];
    while (used.length < want) { const o = kept.filter(e => !used.includes(e) && (e[0] === here || e[1] === here)); if (!o.length) break; const e = pick(r, o); used.push(e); here = e[0] === here ? e[1] : e[0]; walk.push(here); }
    if (used.length < want - 1) continue; const ids = [...new Set(walk)], at = i => ids.indexOf(i); if (ids.length < 5) continue;
    const lines = used.map(e => [at(e[0]), at(e[1])]), pts = ids.map(i => P[i]), cx = (Math.min(...pts.map(p => p[0])) + Math.max(...pts.map(p => p[0]))) / 2, cy = (Math.min(...pts.map(p => p[1])) + Math.max(...pts.map(p => p[1]))) / 2;
    return { stars: pts.map(p => [p[0] - cx, p[1] - cy]), lines, walk: walk.map(at) };
  }
}

/* ---- pipes: turn every piece until the milk reaches them all ---- */
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // bits 1, 2, 4, 8: up, right, down, left
export const turn = (m, k = 1) => { for (let i = 0; i < k; i++) m = ((m << 1) & 15) | (m >> 3); return m; };
export function flow(n, src, tiles) { // which pieces has the milk reached?
  const seen = new Set([src]), q = [src];
  while (q.length) { const i = q.pop(), x = i % n, y = Math.floor(i / n); DIRS.forEach(([dx, dy], d) => { const a = x + dx, b = y + dy, j = b * n + a; if (a < 0 || b < 0 || a >= n || b >= n || seen.has(j) || !(tiles[i] >> d & 1) || !(tiles[j] >> (d + 2) % 4 & 1)) return; seen.add(j); q.push(j); }); }
  return seen;
}
function pipes(r, d) {
  const n = d < 0.3 ? 3 : d < 0.75 ? 4 : 5, answer = Array(n * n).fill(0), src = Math.floor(n / 2) * n + Math.floor(n / 2), inside = [src], used = new Set(inside);
  while (used.size < n * n) { // grow a branching pipe that never makes a loop
    const at = r() < 0.6 ? inside.length - 1 : Math.floor(r() * inside.length), i = inside[at], x = i % n, y = Math.floor(i / n);
    const go = shuffle(r, [0, 1, 2, 3]).find(k => { const a = x + DIRS[k][0], b = y + DIRS[k][1]; return a >= 0 && b >= 0 && a < n && b < n && !used.has(b * n + a); });
    if (go === undefined) { inside.splice(at, 1); continue; }
    const j = (y + DIRS[go][1]) * n + x + DIRS[go][0]; answer[i] |= 1 << go; answer[j] |= 1 << (go + 2) % 4; used.add(j); inside.push(j);
  }
  let start; do start = answer.map(m => turn(m, Math.floor(r() * 4))); while (flow(n, src, start).size > n * n * 0.6);
  return { n, src, answer, start };
}

/* ---- pattern: a row that follows a rule, with gaps to fill ---- */
function fits(row, gaps, i, key) { // every simple repeat that agrees with what can be seen must give the same answer
  const out = new Set();
  for (let p = 2; p <= 4; p++) { const at = Array(p).fill(null); let ok = true; row.forEach((v, j) => { if (gaps.includes(j)) return; if (at[j % p] === null) at[j % p] = v[key]; else if (at[j % p] !== v[key]) ok = false; }); if (ok) out.add(at[i % p]); }
  return out;
}
function pattern(r, d) {
  const len = d < 0.4 ? 8 : 9, holes = d < 0.25 ? 1 : d < 0.7 ? 2 : 3;
  for (;;) {
    const p = between(r, 2, d < 0.3 ? 3 : 4), q = d < 0.2 ? p : between(r, 2, 4), word = (k, m) => { let w; do w = Array.from({ length: k }, () => Math.floor(r() * m)); while (new Set(w).size < 2 || (k === 4 && w[0] === w[2] && w[1] === w[3])); return w; }, S = word(p, 3), C = word(q, 3), names = shuffle(r, [0, 1, 2, 3, 4, 5]).slice(0, 3), cols = shuffle(r, [0, 1, 2, 3, 4, 5]).slice(0, 3);
    const row = Array.from({ length: len }, (_, i) => [names[S[i % p]], cols[C[i % q]]]), gaps = shuffle(r, [...row.keys()].slice(2)).slice(0, holes).sort((a, b) => a - b);
    if (gaps.some(i => [0, 1].some(k => { const f = fits(row, gaps, i, k); return f.size !== 1 || !f.has(row[i][k]); }))) continue;
    const key = v => v.join(), tray = new Map(gaps.map(i => [key(row[i]), row[i]])); for (const v of shuffle(r, names.flatMap(a => cols.map(b => [a, b])))) if (tray.size < holes + 3) tray.set(key(v), v);
    return { row, gaps, tray: shuffle(r, [...tray.values()]) };
  }
}

export const HOUSE_KINDS = [...KINDS, 'pipes', 'pattern'];
export const MAKE = { seats, milk, lights, yarn, mirrors, stars, pipes, pattern };
