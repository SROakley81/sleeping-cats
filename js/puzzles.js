// Pure puzzle rules: no 3D in here, so every puzzle can be checked by a script.

// Library: five china cats, left to right.
export const CHINA = ['pink', 'ginger', 'blue', 'white', 'black'];
export const libraryClues = [
  a => a.indexOf('pink') === 2,
  a => a.indexOf('ginger') === 0 || a.indexOf('ginger') === 4,
  a => Math.abs(a.indexOf('white') - a.indexOf('ginger')) === 1,
  a => Math.abs(a.indexOf('black') - a.indexOf('pink')) === 1,
  a => a.indexOf('blue') < a.indexOf('black'),
];
export const librarySolved = a => libraryClues.every(f => f(a));

// Kitchen: a 5-cup jug, a 3-cup jug, and a bowl that needs exactly 4.
export const JUG = { big: 5, small: 3 };
export const BOWL = 4;
export function pour(j, from, to) {
  const n = { ...j };
  if (to === 'sink') n[from] = 0;
  else if (to === 'churn') n[from] = JUG[from];
  else { const m = Math.min(n[from], JUG[to] - n[to]); n[from] -= m; n[to] += m; }
  return n;
}

// Music room: which wire each bird sits on. 1 is the lowest wire.
export const TUNE = [3, 3, 4, 5, 5, 4, 3, 2];

// Moon room: beam on a 6 x 6 board. Mirrors are '/' (0) or '\' (1).
export const N = 6;
export const MOON = {
  row: 3, flower: [5, 1],
  mirrors: [[1, 3], [1, 5], [5, 5], [5, 2], [1, 2], [1, 1], [0, 2], [0, 1]],
  start: [0, 0, 1, 0, 0, 1, 0, 1],
  pots: [[0, 4], [4, 0], [0, 5], [1, 0]],
  fish: [[2, 5], [4, 2], [5, 3]],
};
export function trace(states, L = MOON) {
  const at = (list, x, y) => list.findIndex(p => p[0] === x && p[1] === y);
  let x = -1, y = L.row, dx = 1, dy = 0, done = false;
  const n = L.n || N, path = [[x, y]], fish = new Set(), used = [];
  for (let i = 0; i < 80; i++) {
    x += dx; y += dy; path.push([x, y]);
    if (x < 0 || y < 0 || x >= n || y >= n) break;
    if (at(L.pots, x, y) >= 0) break;
    if (x === L.flower[0] && y === L.flower[1]) { done = true; break; }
    const f = at(L.fish, x, y); if (f >= 0) fish.add(f);
    const m = at(L.mirrors, x, y);
    if (m >= 0) { used.push(m); [dx, dy] = states[m] ? [dy, dx] : [-dy, -dx]; }
  }
  return { path, fish, used, solved: done && fish.size === L.fish.length };
}

// Hall clock: the four bells.
export const BELLS = ['library', 'kitchen', 'music', 'moon'];
export const clockClues = [
  o => o.indexOf('library') !== 0 && o.indexOf('library') !== 3,
  o => o.indexOf('kitchen') === o.indexOf('library') + 1,
  o => o.indexOf('moon') > o.indexOf('music'),
  o => Math.abs(o.indexOf('moon') - o.indexOf('music')) === 1,
];
export const clockSolved = o => o.length === 4 && clockClues.every(f => f(o));

// Observatory: trace every line of the cat once, without lifting your paw.
export const STARS = [
  [-1.9, 2.0], [-0.95, 1.15], [0.95, 1.15], [1.9, 2.0], [1.75, -0.35], [0, -1.7], [-1.75, -0.35],
  [0, -0.5], [-0.75, 0.3], [0.75, 0.3],
];
export const LINES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [1, 8], [8, 7], [7, 9], [9, 2], [6, 7], [7, 4], [6, 1], [2, 4]];
export const lineBetween = (a, b, lines = LINES) => lines.findIndex(l => (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a));
export function starMoves(path, stars = STARS, lines = LINES) {
  const used = new Set();
  for (let i = 1; i < path.length; i++) used.add(lineBetween(path[i - 1], path[i], lines));
  const here = path[path.length - 1];
  const open = stars.map((_, i) => i).filter(i => { const l = lineBetween(here, i, lines); return l >= 0 && !used.has(l); });
  return { used, open, solved: used.size === lines.length, stuck: open.length === 0 && used.size < lines.length };
}
