// Grade 5 math puzzles for the houses of the town. Each maker takes a random source and a difficulty
// from 0 to 1, and only returns puzzles with one right answer. No 3D in here, so a script can test them.
const pick = (r, a) => a[Math.floor(r() * a.length)];
const shuffle = (r, a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const between = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const mix = (d, lo, hi) => Math.round(lo + (hi - lo) * d);
export const MATH_KINDS = ['scales', 'safe', 'sums', 'treasure', 'train'];

/* Numbers are kept as whole counts of a small unit, so 2.35 is 235 hundredths and 1 3/8 is 11 eighths. */
export function label(v, unit) {
  if (unit.den) { const w = Math.floor(v / unit.den), n = v % unit.den; return n ? `${w ? w + ' ' : ''}${n}/${unit.den}` : `${w}`; }
  return unit.places ? (v / 10 ** unit.places).toFixed(unit.places) : `${v}`;
}

/* ---- scales: pick the weights that balance the load ---- */
function scales(r, d) {
  const mode = pick(r, ['whole', 'decimal', 'fraction']);
  for (;;) {
    const unit = mode === 'fraction' ? { den: pick(r, d < 0.5 ? [4, 6, 8] : [8, 10, 12]) } : { places: mode === 'whole' ? 0 : d < 0.7 ? 2 : 3 };
    let load, total;
    if (mode === 'whole') { const a = d < 0.5 ? between(r, 14, 48) : between(r, 13, 36), b = d < 0.5 ? between(r, 4, 9) : between(r, 11, 24), c = between(r, 12, 95); load = [`${b} boxes, ${a} grams each`, `1 box of ${c} grams`]; total = a * b + c; }
    else if (mode === 'decimal') { const s = 10 ** unit.places, a = between(r, 1.2 * s, 4.9 * s), b = between(r, 0.6 * s, 3.9 * s), c = between(r, 0.3 * s, 2.5 * s); total = a + b + (d > 0.55 ? c : 0); load = [`${label(a, unit)} kg of fish`, `${label(b, unit)} kg of cream`]; if (d > 0.55) load.push(`${label(c, unit)} kg of yarn`); }
    else { const D = unit.den, a = between(r, D + 1, D * 3), b = between(r, 2, D * 2), c = between(r, 1, D * 2); if (!(a % D) || !(b % D) || !(c % D)) continue; total = a + b + (d > 0.55 ? c : 0); load = [`${label(a, unit)} kg of fish`, `${label(b, unit)} kg of cream`]; if (d > 0.55) load.push(`${label(c, unit)} kg of yarn`); }
    const k = d < 0.55 ? 2 : 3, n = d < 0.55 ? 5 : 6, low = Math.max(1, Math.floor(total * 0.12)), parts = []; let left = total;
    for (let i = 1; i < k; i++) { const v = between(r, low, Math.max(low, Math.floor(left / (k - i + 1) * 1.4))); parts.push(v); left -= v; } parts.push(left);
    const near = mode === 'fraction' ? 2 : mode === 'whole' ? 10 : 10 ** (unit.places - 1), all = [...parts]; if (left < low || new Set(parts).size < k) continue;
    let tries = 0; while (all.length < n && ++tries < 60) { const v = r() < 0.6 ? pick(r, parts) + near * pick(r, [-1, 1]) : between(r, low, Math.floor(total * 0.7)); if (v > 0 && !all.includes(v)) all.push(v); } if (all.length < n) continue;
    if (d < 0.6 && mode === 'fraction' && all.some(v => v > unit.den * 5)) continue;
    const weights = shuffle(r, all), ways = []; for (let b = 1; b < 1 << n; b++) if (weights.reduce((s, v, i) => s + (b >> i & 1 ? v : 0), 0) === total) ways.push(b);
    if (ways.length !== 1) continue;
    return { mode, unit, load, total, weights, answer: weights.map((_, i) => ways[0] >> i & 1), start: weights.map(() => 0) };
  }
}

/* ---- safe: pictures stand for numbers ---- */
export const PICTURES = ['fish', 'paw', 'star', 'moon'];
export function work(tokens, values) { // works out a row such as [{p:0}, '×', 3, '+', {p:1}]
  const s = tokens.map(t => typeof t === 'object' ? values[t.p] : t).join('').replaceAll('×', '*').replaceAll('−', '-').replaceAll('÷', '/');
  if (!/^[\d+\-*/() ]+$/.test(s)) return NaN; let i = 0; const eat = c => s[i] === c && ++i;
  const unit = () => { if (eat('(')) { const v = sum(); eat(')'); return v; } let n = ''; while (/\d/.test(s[i] || '')) n += s[i++]; return +n; };
  const times = () => { let v = unit(); for (;;) if (eat('*')) v *= unit(); else if (eat('/')) v /= unit(); else return v; };
  const sum = () => { let v = times(); for (;;) if (eat('+')) v += times(); else if (eat('-')) v -= times(); else return v; };
  return sum();
}
function safe(r, d) {
  for (;;) {
    const V = [between(r, 3, mix(d, 9, 14)), between(r, 3, mix(d, 12, 22)), between(r, 2, mix(d, 12, 25))], many = d < 0.35 ? 2 : 3; if (new Set(V).size < 3) continue;
    const [A, B, C] = [{ p: 0 }, { p: 1 }, { p: 2 }], k = between(r, 3, 9), m = between(r, 4, 30);
    const one = d < 0.4 ? pick(r, [[A, '×', k], [A, '+', A, '+', A]]) : pick(r, [[A, '×', k, '+', m], [A, '×', k, '−', Math.min(m, V[0] * k - 1)], ['(', A, '+', m, ')', '×', 2]]);
    const two = d < 0.4 ? [A, '+', B] : pick(r, [[B, '×', 2, '+', A], ['(', B, '+', A, ')', '×', between(r, 2, 5)], [B, '×', between(r, 3, 6), '−', A]]);
    const three = d < 0.7 ? [C, '+', B] : pick(r, [[C, '×', 3, '−', B], ['(', C, '+', A, ')', '×', 4], [C, '×', 2, '+', B]]);
    const ask = many === 2 ? pick(r, [[A, '×', B], ['(', A, '+', B, ')', '×', between(r, 3, 6)]]) : pick(r, [[A, '×', B, '+', C], ['(', A, '+', C, ')', '×', B], [A, '×', C, '−', B], [B, '×', C, '+', A, '×', 10]]);
    let rows = [one, two, three].slice(0, many).map(t => ({ t, v: work(t, V) })); const answer = work(ask, V);
    if (rows.some(q => !Number.isInteger(q.v) || q.v < 1) || !Number.isInteger(answer) || answer < 20 || answer > 999) continue;
    if (d > 0.5) rows = shuffle(r, rows); return { rows, ask, answer, values: V.slice(0, many), pictures: shuffle(r, PICTURES).slice(0, 3), start: [0, 0, 0] };
  }
}

/* ---- sums: light up every number that obeys all of the rules ---- */
const digits = n => String(n).split('').reduce((s, c) => s + +c, 0);
function sums(r, d) {
  const cols = 4, rows = d < 0.4 ? 3 : 4, want = d < 0.35 ? 2 : d < 0.75 ? 3 : 4, top = mix(d, 90, 200);
  for (;;) {
    const k = pick(r, d < 0.5 ? [3, 4, 6, 9] : [3, 4, 6, 7, 8, 9]), a = between(r, 3, 9), b = between(r, mix(d, 4, 11), mix(d, 9, 19)), q = pick(r, [3, 4, 5, 6, 8]), lowV = between(r, 6, mix(d, 12, 30)), not = pick(r, [2, 4, 5, 10].filter(v => v % k && k % v)), N = pick(r, [96, 120, 144, 180, 240, 360]), s = between(r, 6, 11);
    const all = shuffle(r, [[`You can divide it by ${k} with nothing left over.`, n => n % k === 0], [`It is less than ${a} × ${b}.`, n => n < a * b], [`It is more than ${lowV * q} ÷ ${q}.`, n => n > lowV], [`You cannot divide it evenly by ${not}.`, n => n % not !== 0], [`Its digits add up to more than ${s}.`, n => digits(n) > s], [`Its digits add up to an even number.`, n => digits(n) % 2 === 0], ...(d > 0.45 ? [[`It is a factor of ${N}.`, n => N % n === 0]] : [])]);
    const rules = all.slice(0, want); if (!rules.some(c => /divide it by|factor/.test(c[0])) || (rules.some(c => /factor/.test(c[0])) && top > 120 && d < 0.5)) continue;
    const pool = shuffle(r, Array.from({ length: top - 5 }, (_, i) => i + 6)), good = pool.filter(n => rules.every(c => c[1](n))), g = between(r, 3, rows === 3 ? 5 : 6); if (good.length < g) continue;
    // Most of the wrong numbers break just one rule, so that every rule has to be checked.
    const close = pool.filter(n => rules.filter(c => !c[1](n)).length === 1), grid = good.slice(0, g); for (const c of rules) grid.push(...close.filter(n => !c[1](n) && !grid.includes(n)).slice(0, 2)); if (grid.length < g + want * 2 || grid.length > cols * rows) continue;
    grid.push(...pool.filter(n => !grid.includes(n) && !rules.every(c => c[1](n))).slice(0, cols * rows - grid.length)); const numbers = shuffle(r, grid);
    return { cols, rows, numbers, rules: rules.map(c => c[0]), answer: numbers.map(n => rules.every(c => c[1](n)) ? 1 : 0), start: numbers.map(() => 0) };
  }
}

/* ---- treasure: dig on a map with coordinates ---- */
export const MAP = 8; // the map runs from 0 to 7 both ways
function treasure(r, d) {
  const inside = p => p.every(v => v >= 0 && v < MAP), at = p => `(${p[0]}, ${p[1]})`, spot = () => [between(r, 0, MAP - 1), between(r, 0, MAP - 1)], home = spot(), n = d < 0.45 ? 3 : 4, stops = []; let last = home, order = shuffle(r, d < 0.45 ? ['move', 'sum', 'corner', 'half'] : ['move', 'sum', 'corner', 'half', 'area', 'line']);
  while (stops.length < n) {
    const kind = order[stops.length]; let to, text;
    if (kind === 'move') { const a = between(r, -5, 5), b = between(r, -5, 5); if (!a || !b) continue; to = [last[0] + a, last[1] + b]; text = `Start from the ${stops.length ? 'last hole' : 'red flag'}. Go ${Math.abs(a)} to the ${a > 0 ? 'right' : 'left'} and ${Math.abs(b)} ${b > 0 ? 'up' : 'down'}.`; }
    if (kind === 'sum') { to = spot(); const [x, y] = to; if (x === y || !x || !y) continue; text = d > 0.4 && Math.max(x, y) % Math.min(x, y) === 0 && Math.min(x, y) > 1 ? `The two numbers add up to ${x + y}. The ${x > y ? 'first' : 'second'} is ${Math.max(x, y) / Math.min(x, y)} times the ${x > y ? 'second' : 'first'}.` : `The two numbers add up to ${x + y}. The ${x > y ? 'first' : 'second'} is ${Math.abs(x - y)} more than the ${x > y ? 'second' : 'first'}.`; }
    if (kind === 'corner') { const a = spot(), b = spot(); if (Math.abs(a[0] - b[0]) < 2 || Math.abs(a[1] - b[1]) < 2) continue; to = a; text = `Three corners of a rectangle are ${shuffle(r, [b, [a[0], b[1]], [b[0], a[1]]]).map(at).join(', ')}. Dig at the missing corner.`; }
    if (kind === 'half') { const a = spot(), b = spot(); if ((a[0] + b[0]) % 2 || (a[1] + b[1]) % 2 || Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 4) continue; to = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; text = `Dig exactly halfway between ${at(a)} and ${at(b)}.`; }
    if (kind === 'area') { const a = [between(r, 0, 4), between(r, 0, 4)], w = between(r, 2, 6), h = between(r, 2, 6); to = [a[0] + w, a[1] + h]; if (w === h) continue; text = `A rectangle has its bottom left corner at ${at(a)}. It is ${w} wide and its area is ${w * h}. Dig at its top right corner.`; }
    if (kind === 'line') { const a = [between(r, 0, 2), between(r, 0, 7)], s = [between(r, 1, 2), between(r, -2, 2)]; if (!s[1]) continue; const run = [0, 1, 2].map(i => [a[0] + s[0] * i, a[1] + s[1] * i]); to = [a[0] + s[0] * 3, a[1] + s[1] * 3]; if (!run.every(inside)) continue; text = `Paw prints go ${run.map(at).join(', ')}. Dig where the next one will be.`; }
    if (!to || !inside(to) || String(to) === String(last) || stops.some(s => String(s.to) === String(to)) || String(to) === String(home)) continue; stops.push({ to, text, kind }); last = to;
  }
  return { home, stops, start: [0] };
}

/* ---- train: number wagons that follow a rule ---- */
function train(r, d) {
  const mode = pick(r, d < 0.4 ? ['add', 'take', 'decimal', 'fraction'] : ['add', 'take', 'decimal', 'fraction', 'grow', 'times']), len = 7, holes = d < 0.35 ? 2 : 3;
  for (;;) {
    let unit = { places: 0 }, a, seq, rule; const run = (s, f) => { const q = [s]; while (q.length < len) q.push(f(q.at(-1), q.length)); return q; };
    if (mode === 'add') { const s = between(r, mix(d, 6, 17), mix(d, 15, 48)); a = between(r, 5, 90); seq = run(a, v => v + s); rule = `add ${s} each time`; }
    if (mode === 'take') { const s = between(r, mix(d, 6, 15), mix(d, 14, 38)); a = s * 6 + between(r, 5, 90); seq = run(a, v => v - s); rule = `take away ${s} each time`; }
    if (mode === 'decimal') { unit = { places: d < 0.5 ? 1 : 2 }; const m = 10 ** unit.places, s = between(r, 0.2 * m, 1.6 * m); if (!(s % 10)) continue; a = between(r, 0.3 * m, 4 * m); seq = run(a, v => v + s); rule = `add ${label(s, unit)} each time`; }
    if (mode === 'fraction') { unit = { den: pick(r, [4, 5, 6, 8, 10]) }; const s = between(r, 2, unit.den + (d > 0.6 ? 3 : -1)); if (s === unit.den) continue; a = between(r, 1, unit.den); seq = run(a, v => v + s); rule = `add ${label(s, unit)} each time`; }
    if (mode === 'grow') { const s = between(r, 2, 6), t = between(r, 2, mix(d, 3, 7)); a = between(r, 1, 30); seq = run(a, (v, i) => v + s + t * (i - 1)); rule = `the jump starts at ${s} and gets ${t} bigger each time`; }
    if (mode === 'times') { const s = pick(r, [2, 2, 3]); a = between(r, 2, s === 3 ? 4 : 12); seq = run(a, v => v * s); if (seq.at(-1) > 999) continue; rule = `multiply by ${s} each time`; }
    const show = mode === 'grow' ? 4 : 2, gaps = shuffle(r, [...Array(len).keys()].slice(mode === 'grow' ? show : 1)).slice(0, holes).sort((x, y) => x - y); if (mode !== 'grow' && !seq.some((_, i) => i && !gaps.includes(i) && !gaps.includes(i - 1))) continue;
    const j = Math.abs(seq[1] - seq[0]), tray = new Set(gaps.map(i => seq[i])), want = holes + 3; let tries = 0;
    while (tray.size < want && ++tries < 80) { const v = seq[pick(r, gaps)] + pick(r, unit.den ? [1, -1, 2] : unit.places ? [1, -1, 10, -10] : [1, -1, 2, 10, -10, Math.ceil(j / 2)]); if (v > 0 && !seq.includes(v)) tray.add(v); } if (tray.size < want) continue;
    const box = v => [label(v, unit)]; return { numbers: true, row: seq.map(box), gaps, tray: shuffle(r, [...tray]).map(box), rule };
  }
}
export const MATHS = { scales, safe, sums, treasure, train };
