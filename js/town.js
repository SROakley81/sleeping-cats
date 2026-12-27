// The town, worked out from numbers: which house stands where, its rooms, its cats and its puzzles.
// House 1 is the Professor's (the story). Every house after that is made up here. No 3D in this file.
import { rng, pick, shuffle, MAKE, HOUSE_KINDS } from './endless.js';
import { MATHS, MATH_KINDS } from './maths.js';
import { school, spot } from './subjects.js';
import { HOUSE_THEMES, themeOf } from './themes.js';

export const PER_STREET = 4;
export const streetOf = n => Math.floor((n - 1) / PER_STREET) + 1;
export const housesOn = s => Array.from({ length: PER_STREET }, (_, i) => (s - 1) * PER_STREET + i + 1);
export const STYLES = ['cottage', 'mansion', 'castle', 'lighthouse', 'treehouse', 'windmill', 'teapot', 'mushroom'];
const KIND_OF_HOUSE = { cottage: ['Cottage', 'Nook', 'Corner'], mansion: ['Manor', 'Hall', 'Grange'], castle: ['Castle', 'Keep', 'Towers'], lighthouse: ['Lighthouse', 'Beacon', 'Lookout'], treehouse: ['Treehouse', 'Hollow', 'Branches'], windmill: ['Mill', 'Windmill', 'Sails'], teapot: ['Teapot', 'Kettle', 'Tea House'], mushroom: ['Toadstool', 'Mushroom', 'Burrow'] };
const FAMILY = 'Whiskerton Fluffington Pawsworth Mittenby Tabbyton Purrkins Snugglesby Velvetpaw Tailwright Biscuitine Catterby Sardini Yarnley Clawford Moggins Bristlewick Mouseley Puddlefoot Kipperley Dozington Napwell Creamley Tunaford Fishwick Scratchley Pouncer Marrowby Softstep Longtail Ribbonby'.split(' ');
const STREETS = ['Whisker Lane', 'Tabby Terrace', 'Purrington Road', 'Mitten Street', 'Sardine Street', 'Catnip Crescent', 'Velvet Avenue', 'Yarn Hill', 'Biscuit Row', 'Moonbeam Mews', 'Pounce Place', 'Marmalade Street', 'Cushion Close', 'Teacup Lane', 'Feather Way', 'Kipper Quay', 'Snooze Street', 'Button Bridge', 'Paddy Paw Path', 'Clover Court'];
export const SEASONS = ['dusk', 'autumn', 'snow', 'blossom', 'night', 'summer'];
export function street(salt, s) {
  const b = Math.floor((s - 1) / STREETS.length), order = shuffle(rng(salt * 13 + b), STREETS); if (b === 0) order.unshift(order.splice(order.indexOf('Whisker Lane'), 1)[0]);
  return { n: s, name: order[(s - 1) % STREETS.length] + (b ? ` ${b + 1}` : ''), season: SEASONS[(s - 1) % SEASONS.length], houses: housesOn(s) };
}
// Shuffles a list in blocks, and never puts the same one next to itself where two blocks meet.
function deal(list, seed, i) { const b = Math.floor(i / list.length), of = k => shuffle(rng(seed + k * 101), list), order = of(b); if (b && order[0] === of(b - 1).at(-1)) [order[0], order[1]] = [order[1], order[0]]; return order[i % list.length]; }
export function outside(salt, n) { // everything that can be seen from the street
  if (n === 1) return { n, style: 'professor', name: 'The Professor’s House', hue: 0 };
  const r = rng(salt * 7 + n * 613), style = deal(STYLES, salt * 17, n - 2), theme = deal(HOUSE_THEMES, salt * 23 + 5, n - 2), family = pick(r, FAMILY), floors = n < 4 ? 2 : r() < 0.5 ? 3 : 2;
  return { n, style, theme: theme.id, family, floors, name: `The ${theme.word} ${pick(r, KIND_OF_HOUSE[style])}` };
}
// Floors have a landing with up to four doors off it. The last door on a side can also lead through to its neighbour.
export function plan(salt, n) {
  const o = outside(salt, n), r = rng(salt * 11 + n * 1231), rooms = [], th = themeOf(o.theme), types = shuffle(r, th.rooms).map((q, i) => ({ name: q.name, props: [th.props[i % 3], q.prop, th.props[(i + 1) % 3]], floor: /bath|stove|washer/.test(q.prop) ? 'tiles' : 'planks', motif: [th.icons[i % 3], th.icons[(i + 1) % 3]] }));
  for (let f = 0; f < o.floors; f++) {
    const here = f === 0 ? 3 : f === o.floors - 1 && o.floors === 3 ? 2 : 3 + (r() < 0.5 ? 1 : 0), first = rooms.length;
    for (let i = 0; i < here; i++) rooms.push({ id: rooms.length, floor: f, slot: i, type: types[rooms.length % types.length], kinds: [], next: i + 1 < here ? first + i + 1 : null, prev: i > 0 ? first + i - 1 : null });
  }
  let bag = [], last = null, sums = [];
  for (const m of rooms) {
    const many = r() < 0.55 || n > 5 ? 3 : 2;
    while (m.kinds.length < many) { if (!bag.length) bag = shuffle(r, HOUSE_KINDS); const i = bag.findIndex(k => !m.kinds.includes(k) && k !== last); if (i < 0) { bag = [...bag, ...shuffle(r, HOUSE_KINDS)]; last = null; continue; } last = bag.splice(i, 1)[0]; m.kinds.push(last); }
    // One of the puzzles is a math puzzle: always in a room with three, and in about half of the others.
    if (many === 3 || r() < 0.5) { if (!sums.length) sums = shuffle(r, MATH_KINDS); m.kinds[Math.floor(r() * many)] = sums.pop(); }
    m.seed = Math.floor(r() * 1e9);
  }
  return { ...o, salt, rooms, seed: Math.floor(r() * 1e9) };
}
// The first house already asks for some thought. Later houses, higher floors and the last puzzle in a room ask for more.
export const hardness = (n, floor, i) => Math.max(0.3, Math.min(1, 0.38 + (n - 2) * 0.09 + floor * 0.06 + (i - 1) * 0.08));
// `on` says which school subjects are switched on. With both off, every house is exactly as it was before.
export function puzzle(p, room, i, roll = 0, on = null) {
  if (on && spot(p.rooms[room], k => !!MATHS[k]) === i) { const s = school(on, p.salt, (p.n - 2) * 9 + room, roll, hardness(p.n, p.rooms[room].floor, i)); if (s) return { ...s, school: true }; }
  let kind = p.rooms[room].kinds[i]; const r = rng(p.rooms[room].seed + i * 977 + roll * 131);
  if (roll) kind = pick(r, (MATHS[kind] ? MATH_KINDS : HOUSE_KINDS).filter(k => !p.rooms[room].kinds.includes(k)));
  return { kind, p: (MATHS[kind] || MAKE[kind])(r, hardness(p.n, p.rooms[room].floor, i)) };
}
export function shelf(p) { // the family puzzle in the hall: each cat who wakes remembers at most one of its rules
  const r = rng(p.seed); let s; do s = MAKE.seats(r, Math.min(1, 0.5 + (p.n - 2) * 0.05)); while (s.clues.length > p.rooms.length || s.clues.length < 4);
  const who = shuffle(r, p.rooms.map(m => m.id)).slice(0, s.clues.length); return { ...s, who };
}
