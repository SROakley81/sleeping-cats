// The school puzzles: STEM and English for grades 5 and 6, laid over the puzzles a house already has.
// To take a subject out for good, set it to false here. The puzzles underneath come straight back,
// and solved rooms stay solved. Players can also switch each subject on or off in the notebook.
import { QUESTIONS, BASKETS, ORDERS, DICTIONARY, WORDS } from './questions.js';
export const SUBJECTS = { stem: true, english: true };
export const SCHOOL_KINDS = ['ask', 'baskets', 'order', 'letters', 'robot'];

const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (r, a) => a[Math.floor(r() * a.length)], between = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const shuffle = (r, a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const mixed = (r, a) => { let b; do b = shuffle(r, a); while (a.length > 1 && b.filter((v, i) => v === a[i]).length > 1); return b; };
export const settings = state => ({ stem: SUBJECTS.stem && state.school?.stem !== false, english: SUBJECTS.english && state.school?.english !== false });
const allowed = on => q => q[0] === 's' ? on.stem : on.english;
// Deals from a long list without repeats until the list has run out, then shuffles it again.
function dealt(list, seed, at, many = 1) { return Array.from({ length: many }, (_, i) => { const k = at * many + i, round = Math.floor(k / list.length); return shuffle(rng(seed + round * 97), list)[k % list.length]; }); }

/* Which puzzle of a room is a school puzzle? At most one: always in a room with three, and in half of the others. */
export function spot(room, isMath) { const r = rng(room.seed + 4242); if (room.kinds.length < 3 && r() < 0.5) return -1; const free = room.kinds.map((k, i) => i).filter(i => !isMath(room.kinds[i])); return free.length ? pick(r, free) : -1; }
/* `at` counts the rooms of the whole town, so questions do not come back until all of them have been used. */
export function school(on, salt, at, roll, d) {
  if (!on.stem && !on.english) return null; const ok = allowed(on), kinds = on.stem ? SCHOOL_KINDS : SCHOOL_KINDS.filter(k => k !== 'robot');
  const kind = dealt(kinds, salt * 41 + 7, at + roll)[0], r = rng(salt * 59 + at * 7331 + roll * 17), turn = at + roll * 501; return { kind, p: SCHOOL[kind](r, d, ok, salt * 3 + 11, turn, on) };
}

/* ---- grade 6 math questions, made up on the spot ---- */
function sum(r) {
  const make = (q, a, wrong, why) => { const w = [...new Set(wrong.map(String))].filter(x => x !== String(a)); return w.length < 3 ? null : ['s', q, String(a), w.slice(0, 3), why]; }; let out;
  while (!out) out = pick(r, [
    () => { const p = pick(r, [10, 20, 25, 50, 75]), n = between(r, 2, 12) * 20, a = n * p / 100; return make(`What is ${p}% of ${n}?`, a, [a + 5, n - a === a ? a * 2 : n - a, a + 10, a / 5, a * 10], `${p}% means ${p} out of every 100.`); },
    () => { const lo = -between(r, 2, 15), up = between(r, 3, 20); return make(`It is ${lo} °C in the snow fort. It warms up by ${up} degrees. What is the temperature now?`, `${lo + up} °C`, [`${lo - up} °C`, `${up - lo} °C`, `${lo + up + 1} °C`, `${lo + up - 2} °C`], 'Count up from the negative number, through zero.'); },
    () => { const a = between(r, 2, 5), b = between(r, 2, 6), k = between(r, 2, 6); return a === b ? null : make(`For every ${a} cats there are ${b} fish. How many fish are there for ${a * k} cats?`, b * k, [b + a * k - a, a * k, b * k + b, b * (k - 1), b * k + 1], `There are ${k} groups, so multiply ${b} by ${k}.`); },
    () => { const b = between(r, 3, 14), h = between(r, 2, 10) * 2, a = b * h / 2; return make(`A triangle has a base of ${b} cm and a height of ${h} cm. What is its area?`, `${a} cm²`, [`${b * h} cm²`, `${b + h} cm²`, `${a + b} cm²`, `${a + h} cm²`], 'A triangle is half of a rectangle: base times height, divided by 2.'); },
    () => { const l = between(r, 2, 9), w = between(r, 2, 8), h = between(r, 2, 7), v = l * w * h; return make(`A box for a cat bed is ${l} m long, ${w} m wide and ${h} m tall. What is its volume?`, `${v} m³`, [`${l + w + h} m³`, `${l * w} m³`, `${v + l} m³`, `${v * 2} m³`], 'Volume is length times width times height.'); },
    () => { const a = between(r, 2, 9), b = between(r, 2, 6), c = between(r, 2, 9), v = a + b * c; return make(`What is ${a} + ${b} × ${c}?`, v, [(a + b) * c, a * b + c, v + b, v - 1, a + b + c], 'Multiply first, and then add.'); },
    () => { const b = between(r, 2, 6), e = b < 4 ? between(r, 3, 4) : 2, v = b ** e; return make(`What is ${b}${{ 2: '²', 3: '³', 4: '⁴' }[e]}?`, v, [b * e, v + b, v - b, b + e, v * b], `It means ${Array(e).fill(b).join(' × ')}.`); },
    () => { const n = pick(r, [2, 3, 4]), D = pick(r, [5, 7, 9]), k = between(r, 2, 4); return make(`Which fraction is equal to ${n}/${D}?`, `${n * k}/${D * k}`, [`${n + k}/${D + k}`, `${n * k}/${D}`, `${n}/${D * k}`, `${n * k + 1}/${D * k}`], `Multiply the top and the bottom by the same number, ${k}.`); },
    () => { const x = between(r, 3, 12), a = between(r, 2, 6), b = between(r, 3, 20); return make(`${a} bowls of the same size and ${b} loose fish make ${a * x + b} fish. How many fish are in each bowl?`, x, [x + 1, a * x, x + b, x - 1, x + 2], `Take away the ${b} loose fish, and then divide by ${a}.`); },
    () => { const m = between(r, 5, 15), a = between(r, 1, 4), b = between(r, 1, 4), q = shuffle(r, [m - a, m + a, m - b, m + b]); return make(`Four kittens caught ${q.slice(0, 3).join(', ')} and ${q[3]} mice. What is the mean, or average?`, m, [m + 1, m * 4, m - 1, m + 3], 'Add them all up, and then divide by how many there are.'); },
  ])();
  return out;
}

const SCHOOL = {
  ask(r, d, ok, seed, at, on) {
    const list = QUESTIONS.filter(ok), want = d < 0.55 ? 3 : 4, qs = dealt(list, seed, at, 4).slice(0, want); if (on.stem) qs[between(r, 0, want - 1)] = sum(r);
    return { questions: [...new Set(qs)].map(q => { const opts = shuffle(r, [q[2], ...q[3]]); return { q: q[1], opts, right: opts.indexOf(q[2]), why: q[4] }; }) };
  },
  baskets(r, d, ok, seed, at) {
    const [, title, sets] = dealt(BASKETS.filter(ok), seed + 1, at)[0], want = d < 0.6 ? 6 : 8, each = Math.ceil(want / sets.length), items = sets.flatMap(([, ...things], b) => shuffle(r, things).slice(0, each).map(t => ({ t, b })));
    // A thing that belongs in two baskets would not be fair, so each one is only used once.
    return { title, names: sets.map(s => s[0]), items: shuffle(r, items) };
  },
  order(r, d, ok, seed, at, on) {
    const list = [...ORDERS, ...DICTIONARY.map(w => ['w', 'Dictionary order', 'first', 'last', w.split(' ')])].filter(ok), [, title, top, bottom, all] = dealt(list, seed + 2, at)[0], items = title === 'Dictionary order' ? shuffle(r, all).slice(0, d < 0.6 ? 5 : 6).sort() : all;
    return { title, top, bottom, items, start: mixed(r, [...items.keys()]) };
  },
  letters(r, d, ok, seed, at) {
    const list = WORDS.filter(ok), fair = list.filter(w => d < 0.5 ? w[1].length <= 8 : w[1].length >= 6), [, word, means] = dealt(fair, seed + 3, at)[0], extra = d < 0.5 ? 0 : d < 0.75 ? 1 : 2, spare = shuffle(r, [...'aeiourstnlc'].filter(c => !word.includes(c))).slice(0, extra); let tiles; do tiles = shuffle(r, [...word, ...spare]); while (tiles.join('').startsWith(word.slice(0, 3)));
    return { word, means, tiles };
  },
  robot: (r, d) => robot(r, d),
};

/* ---- the robot mouse: write a short program that repeats ---- */
export const HEAD = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // up, right, down, left
export function drive(p, prog) { // every step the mouse takes: [x, y, direction, which command]
  let [x, y] = p.from, h = p.head; const path = [[x, y, h, -1]];
  for (let k = 0; k < p.repeat; k++) for (let i = 0; i < prog.length; i++) {
    if (prog[i] === 'L') h = (h + 3) % 4; else if (prog[i] === 'R') h = (h + 1) % 4; else { x += HEAD[h][0]; y += HEAD[h][1]; if (x < 0 || y < 0 || x >= p.n || y >= p.n || p.walls.some(w => w[0] === x && w[1] === y)) { path.push([x, y, h, i]); return { path, ok: false, bump: true }; } }
    path.push([x, y, h, i]); if (x === p.goal[0] && y === p.goal[1]) return { path, ok: true };
  }
  return { path, ok: false };
}
export function programs(p) { // every program that fits and works, shortest first
  const out = []; let level = [[]]; for (let k = 1; k <= p.slots; k++) { level = level.flatMap(q => ['F', 'L', 'R'].map(c => [...q, c])); for (const q of level) if (drive(p, q).ok) out.push(q); } return out;
}
function robot(r, d) {
  for (;;) {
    const n = 5, slots = d < 0.5 ? 3 : d < 0.8 ? 4 : 5, repeat = between(r, 2, d < 0.5 ? 3 : 4), prog = Array.from({ length: slots }, () => pick(r, ['F', 'F', 'L', 'R'])), p = { n, slots, repeat, from: [between(r, 0, n - 1), between(r, 0, n - 1)], head: between(r, 0, 3), goal: [-1, -1], walls: [] }, run = drive(p, prog);
    if (run.bump) continue; const end = run.path.at(-1); if (Math.abs(end[0] - p.from[0]) + Math.abs(end[1] - p.from[1]) < 3) continue; p.goal = [end[0], end[1]];
    const used = new Set(run.path.map(q => q[0] + ',' + q[1])), free = []; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (!used.has(x + ',' + y)) free.push([x, y]); p.walls = shuffle(r, free).slice(0, d < 0.5 ? 4 : 6);
    const ways = programs(p); if (!ways.length || ways.length > 3 || ways[0].length < 3 || !ways[0].some(c => c !== 'F')) continue; return { ...p, answer: ways[0] };
  }
}
export const MAKE_SCHOOL = SCHOOL;
