// The STEM and English puzzles as things to touch. Same shape as the stages in stages.js.
import { THREE, mat, brass, mesh, box, cyl, ball, group, pad, glow, draw } from './kit.js';
import { NOTES } from './audio.js';
import { board, lines, words } from './mathstages.js';
import { drive, programs } from './subjects.js';

const PI = Math.PI, INK = '#3a1838', PAPER = '#fff3dc', RED = '#b8432f';
const Z = -5.3, order = n => [...Array(n).keys()];
/* A paper card on the wall that can be tapped. Call .write(text, colour) to change it. */
function card(c, w, h, x, y, size, label, tap, parent = c.G) {
  const W = 1024, H = Math.round(1024 * h / w), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const o = group(parent, x, y, Z); o.add(box(w, h, 0.1, mat(c.T.panel, { roughness: 0.6 }), 0, 0, 0, 0.06), mesh(new THREE.PlaneGeometry(w * 0.975, h - w * 0.025), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), 0, 0, 0.056, false), pad(w, h, 0.2));
  o.write = (text, back = PAPER, ink = INK) => { const k = cv.getContext('2d'); k.fillStyle = back; k.fillRect(0, 0, W, H); k.fillStyle = ink; k.textAlign = 'center'; k.textBaseline = 'middle'; let s = size * W / w; k.font = `700 ${s}px Andika, sans-serif`; const long = k.measureText(text).width; if (long > W * 0.93) { s *= W * 0.93 / long; k.font = `700 ${s}px Andika, sans-serif`; } k.fillText(text, W / 2, H / 2 + s * 0.05); t.needsUpdate = true; };
  if (tap) c.g.act(o, { label, near: c.near, tap }); return o;
}
const count = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

export const SCHOOL_PLAY = {
  /* ---- the wise cat asks. A wrong answer sends the question to the back of the line. ---- */
  ask(c) {
    const { g, G, T, p } = c, n = p.questions.length, line = c.board(order(n), b => b.length > 0 && b.length <= n && new Set(b).size === b.length && b.every(v => v >= 0 && v < n)); if (c.done()) line.length = 0;
    const B = board(G, T, 4.75, 2.3, 5.0), say = p.questions[0].opts.map((_, i) => card(c, 4.7, 0.68, 0, 3.32 - i * 0.78, 0.235, `Answer ${i + 1}`, () => answer(i)));
    const show = () => { const q = p.questions[line[0]]; B.redraw((k, w, h) => { words(k, 48); if (!q) { k.textAlign = 'center'; draw.cat(k, w / 2, h / 2 - 50, 60, '#d9764a'); k.fillStyle = INK; return k.fillText('Every answer was right!', w / 2, h / 2 + 90); } draw.cat(k, 74, 62, 34, '#d9764a'); k.fillStyle = RED; k.font = '700 44px Andika, sans-serif'; k.fillText(`Question ${n - line.length + 1} of ${n}`, 130, 76); words(k, 54); lines(k, q.q, 40, 162, w - 66, 63); }); say.forEach((o, i) => o.write(q ? q.opts[i] : '')); }; show();
    async function answer(i) {
      if (c.done() || !line.length) return; const now = line[0], q = p.questions[now], ok = i === q.right; line.shift(); if (!ok) line.push(now); if (line.length) c.save(line);
      g.busy = true; say[i].write(q.opts[i], ok ? '#a8e0a0' : '#f4b0a0'); if (ok) g.sfx.find(); else g.sfx.no(); g.toast(ok ? `Yes! ${q.why}` : n > 1 && line.length > 1 ? 'Not that one. The wise cat will ask you again later.' : 'Not that one. Think it over and try again.'); await g.wait(ok ? 1.1 : 0.9); g.busy = false; show(); if (!line.length) c.win();
    }
    return { view: { at: [0, 3.45, -5.2], dir: [0, 0, 1], fit: [5, 6.4] }, name: 'The Wise Cat Asks', rule: `Answer ${count(n, 'question')} from the wise cat. Read all four answers before you tap one. If you miss one, the wise cat asks it again later.`, tips: ['Cross out the answers that you know are wrong. Then choose between the ones that are left.', 'Look for a clue inside the question. Sometimes part of a word tells you what it means.'],
      next() { const q = p.questions[line[0] ?? 0]; return { at: [say[q.right]], text: q.why }; } };
  },
  /* ---- sorting baskets. Nothing is checked until everything is in a basket. ---- */
  baskets(c) {
    const { g, G, T, p } = c, n = p.items.length, m = p.names.length, put = c.board(p.items.map(() => -1), b => b.length === n && b.every(v => v >= -1 && v < m)); if (c.done()) p.items.forEach((q, i) => { put[i] = q.b; });
    board(G, T, 4.7, 0.72, 5.75).redraw((k, w, h) => { words(k, 58); k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(p.title, w / 2, h / 2 + 4, w - 40); });
    const now = card(c, 3.7, 0.95, 0, 4.7, 0.34), w = 4.8 / m, X = i => (i - (m - 1) / 2) * w;
    const bins = p.names.map((name, i) => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * 2.25 / (w - 0.12)); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const col = ['#d9764a', '#3f8fa8', '#8a5fc0'][i], o = group(G, X(i), 2.75, Z); o.add(box(w - 0.08, 2.6, 0.12, mat(col, { roughness: 0.8 }), 0, 0, 0, 0.08), mesh(new THREE.PlaneGeometry(w - 0.2, 2.42), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), 0, 0, 0.066, false), pad(w - 0.02, 2.7, 0.3));
      o.show = () => { const k = cv.getContext('2d'), W = cv.width, H = cv.height; k.fillStyle = PAPER; k.fillRect(0, 0, W, H); k.fillStyle = col; k.fillRect(0, 0, W, 104); k.textAlign = 'center'; k.textBaseline = 'middle'; const fit = (s, y, size, ink) => { k.fillStyle = ink; k.font = `700 ${size}px Andika, sans-serif`; const q = k.measureText(s).width; if (q > W - 24) k.font = `700 ${size * (W - 24) / q}px Andika, sans-serif`; k.fillText(s, W / 2, y); }; fit(name, 54, 62, '#fff8ec'); put.map((v, q) => q).filter(q => put[q] === i).forEach((q, j) => fit(p.items[q].t, 158 + j * (m > 2 ? 78 : 66), m > 2 ? 60 : 46, INK)); t.needsUpdate = true; }; g.act(o, { label: name, near: c.near, tap: () => drop(i) }); return o; });
    const at = () => put.indexOf(-1), show = () => { bins.forEach(o => o.show()); const i = at(); now.visible = i >= 0; if (i >= 0) now.write(p.items[i].t); }; show();
    async function drop(i) {
      const k = at(); if (c.done() || k < 0) return; g.busy = true; g.sfx.clunk(); const y = now.position.y; await g.tween(0.28, q => { now.position.set(X(i) * q, y - 1.4 * q, Z + 0.2); now.scale.setScalar(1 - q * 0.6); }); now.position.set(0, y, Z); now.scale.setScalar(1); put[k] = i; g.busy = false; if (at() >= 0) { c.save(put); return show(); }
      const wrong = p.items.map((_, q) => q).filter(q => put[q] !== p.items[q].b); if (!wrong.length) { show(); return c.win(); } show(); g.busy = true; await g.wait(0.7); g.busy = false; for (const q of wrong) put[q] = -1; c.save(put); g.sfx.no(); show(); g.toast(`${count(wrong.length, 'thing')} fell out of the wrong basket. Try ${wrong.length === 1 ? 'it' : 'them'} again.`);
    }
    return { view: { at: [0, 3.75, -5.2], dir: [0, 0, 1], fit: [5, 5.4] }, name: 'Sorting Baskets', rule: `Put each card in the basket where it belongs: ${p.names.join(', ')}. Tap a basket to drop the card in. Cards in the wrong basket fall out at the end.`, tips: ['Say the name of each basket out loud together with the card. Which one makes sense?', 'Start by thinking of one clear example for each basket.'],
      next() { const i = Math.max(0, at()); return { at: [bins[p.items[i].b]], text: `“${p.items[i].t}” belongs in the ${p.names[p.items[i].b]} basket.` }; } };
  },
  /* ---- put them in order ---- */
  order(c) {
    const { g, G, T, p } = c, n = p.items.length, now = c.board(p.start, b => b.length === n && new Set(b).size === n && b.every(v => v >= 0 && v < n)); if (c.done()) now.forEach((_, i) => { now[i] = i; });
    board(G, T, 4.7, 0.72, 5.75).redraw((k, w, h) => { words(k, 56); k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(p.title, w / 2, h / 2 + 4, w - 40); });
    const gap = 4.1 / n, h = gap - 0.1, Y = i => 4.72 - i * gap; let sel = null;
    for (const [s, y] of [[p.top, 5.18], [p.bottom, Y(n - 1) - gap / 2 - 0.12]]) { const o = card(c, 1.5, 0.27, 0, y, 0.19); o.write(s, T.rug[0], '#fff8ec'); }
    const rows = p.items.map((t, i) => { const o = card(c, 4.7, h, 0, 0, 0.235, t, () => tap(i)); o.write(t); return o; }), place = () => now.forEach((v, i) => rows[v].position.set(0, Y(i) - 0.02, Z)); place();
    async function tap(i) {
      if (c.done()) return; g.sfx.china(); if (sel === null) { sel = i; rows[i].position.z = Z + 0.22; return rows[i].write(p.items[i], '#ffd98a'); } const a = sel; sel = null; rows[a].write(p.items[a]); if (a === i) { rows[i].position.z = Z; return; }
      const x = now.indexOf(a), y = now.indexOf(i); [now[x], now[y]] = [i, a]; const ok = now.every((v, q) => v === q); if (!ok) c.save(now); g.busy = true; await g.tween(0.4, q => { rows[a].position.y = Y(x) + (Y(y) - Y(x)) * q - 0.02; rows[i].position.y = Y(y) + (Y(x) - Y(y)) * q - 0.02; rows[a].position.z = Z + 0.22 * Math.sin((1 + q) * PI / 2); }); place(); g.busy = false; if (ok) c.win();
    }
    return { view: { at: [0, 3.2, -5.2], dir: [0, 0, 1], fit: [5, 6.1], onLeave: () => { if (sel !== null) { rows[sel].write(p.items[sel]); sel = null; place(); } } }, name: 'In the Right Order', rule: `${p.title}. Put the cards in order, with the ${p.top} at the top and the ${p.bottom} at the bottom. Tap one card, then another, and they swap places.`, tips: ['Find the card that must be at the very top, and the one that must be at the very bottom. Then work on the middle.', p.title === 'Dictionary order' ? 'If the first letters are the same, look at the second letters, and then the third.' : 'Look at two cards at a time. Which of those two comes first?'],
      next() { const i = Math.max(0, now.findIndex((v, q) => v !== q)); return { at: [rows[i], rows[now[i]]], text: `Swap the two glowing cards. “${p.items[i]}” belongs in place ${i + 1}.` }; } };
  },
  /* ---- letter tiles ---- */
  letters(c) {
    const { g, G, T, p } = c, n = p.word.length, m = p.tiles.length, got = c.board([], b => b.length < n && new Set(b).size === b.length && b.every(v => v >= 0 && v < m)); if (c.done()) for (const ch of p.word) got.push(p.tiles.findIndex((t, i) => t === ch && !got.includes(i)));
    board(G, T, 4.7, 1.35, 5.3).redraw((k, w, h) => { words(k, 42); k.fillStyle = RED; k.fillText(`A word with ${n} letters`, 40, 70); words(k, 54); lines(k, p.means, 40, 146, w - 70, 64); });
    const s = Math.min(0.6, 4.7 / n), X = i => (i - (n - 1) / 2) * s; for (const i of order(n)) G.add(box(s * 0.9, 0.08, 0.3, brass(), X(i), 3.72, Z + 0.05)); G.add(box(4.8, 2.0, 0.1, mat(T.panel, { roughness: 0.7 }), 0, 2.35, Z - 0.05));
    const per = Math.ceil(m / 2), gap = Math.min(0.92, 4.7 / per), home = i => { const row = Math.floor(i / per), k = row ? m - per : per; return [(i % per - (k - 1) / 2) * gap, 2.8 - row * 0.92, Z + 0.06, 1]; }, slot = i => [X(i), 4.06, Z + 0.1, s * 0.92 / 0.74];
    const tiles = p.tiles.map((ch, i) => { const o = card(c, 0.74, 0.74, 0, 0, 0.56, `Letter ${ch}`, () => tap(i)); o.write(ch); return o; }), seat = () => tiles.forEach((o, i) => { const k = got.indexOf(i), [x, y, z, q] = k < 0 ? home(i) : slot(k); o.position.set(x, y, z); o.scale.setScalar(q); }); seat();
    async function tap(i) {
      if (c.done()) return; const k = got.indexOf(i); g.sfx.china(); if (k >= 0) { got.splice(k, 1); c.save(got); return seat(); } if (got.length >= n) return; got.push(i); seat(); if (got.length < n) return c.save(got);
      const w = got.map(q => p.tiles[q]).join(''); if (w === p.word) return c.win(); const right = [...w].filter((x, q) => x === p.word[q]).length; g.busy = true; await g.wait(0.5); g.busy = false; g.sfx.no(); g.toast(`Not quite. ${right === 1 ? '1 letter is' : `${right} letters are`} in the right place. Tap a letter to take it out.`);
    }
    return { view: { at: [0, 3.7, -5.2], dir: [0, 0, 1], fit: [5, 5.0] }, name: 'Letter Tiles', rule: `Spell the word that fits the clue. Tap the letters in order. Tap a letter in the word to take it out again.${m > n ? ' Not every letter is needed.' : ''}`, list: [p.means], tips: [`The word starts with “${p.word[0]}”.`, `The word starts with “${p.word.slice(0, 2)}” and ends with “${p.word.at(-1)}”.`],
      next() { const bad = got.findIndex((v, k) => p.tiles[v] !== p.word[k]); if (bad >= 0) return { at: [tiles[got[bad]]], text: 'This letter is not in the right place. Take it out.' }; const i = p.tiles.findIndex((t, q) => t === p.word[got.length] && !got.includes(q)); return { at: [tiles[i]], text: `The next letter is “${p.word[got.length]}”.` }; } };
  },
  /* ---- the robot mouse ---- */
  robot(c) {
    const { g, G, T, p } = c, prog = c.board([], b => b.length <= p.slots && b.every(v => 'FLR'.includes(v))); if (c.done()) prog.splice(0, 9, ...p.answer);
    const size = 3.6, C = size / p.n, M = group(G, 0, 2.95, Z), at = (x, y) => [(x + 0.5) * C - size / 2, (y + 0.5) * C - size / 2]; M.add(box(size + 0.25, size + 0.25, 0.1, mat(T.panel), 0, 0, 0)); for (let x = 0; x < p.n; x++) for (let y = 0; y < p.n; y++) M.add(box(C * 0.94, C * 0.94, 0.06, mat((x + y) % 2 ? '#e8dcf4' : '#d2c2e8', { roughness: 0.8 }), ...at(x, y), 0.05, 0.02));
    for (const [x, y] of p.walls) { const [a, b] = at(x, y), o = group(M, a, b, 0.2); o.add(box(C * 0.76, C * 0.76, 0.3, mat('#b07a4a', { roughness: 0.9 }), 0, 0, 0), box(C * 0.76, 0.06, 0.32, mat('#7a4f30'), 0, 0, 0), box(0.06, C * 0.76, 0.32, mat('#7a4f30'), 0, 0, 0)); }
    { const [a, b] = at(...p.goal), o = group(M, a, b, 0.16), w = mesh(new THREE.CylinderGeometry(C * 0.36, C * 0.36, 0.2, 24, 1, false, 0, PI * 1.7), mat('#ffcf3d', { roughness: 0.6 }), 0, 0, 0); w.rotation.x = PI / 2; o.add(w, glow('#ffe08a', C * 2, 0, 0, 0.1, 0.4)); for (const [x, y] of [[-0.12, 0.05], [0.05, 0.14], [0.02, -0.14]]) o.add(ball(0.045, mat('#d9a020'), x, y, 0.1)); }
    const bot = group(M), grey = mat('#8f9cbc', { metalness: 0.4, roughness: 0.35 }); { const b = ball(C * 0.3, grey, 0, 0, 0.18, 0.8, 1.15, 0.6), pink = mat('#f59aa5'); bot.add(b, ball(0.055, pink, 0, C * 0.36, 0.2)); for (const k of [-1, 1]) bot.add(ball(C * 0.13, pink, k * C * 0.2, C * 0.12, 0.3, 1, 1, 0.4), ball(0.03, mat('#20142a'), k * 0.08, C * 0.25, 0.32)); const t = cyl(0.022, 0.012, C * 0.5, pink, 0, -C * 0.5, 0.14); bot.add(t); }
    const stand = ([x, y, h]) => { const [a, b] = at(Math.max(-0.25, Math.min(p.n - 0.75, x)), Math.max(-0.25, Math.min(p.n - 0.75, y))); bot.position.set(a, b, 0.06); bot.rotation.z = -h * PI / 2; }; stand(c.done() ? drive(p, p.answer).path.at(-1) : [...p.from, p.head]);
    const mark = (k, s, x, y, z, ink = INK) => { k.strokeStyle = ink; k.fillStyle = ink; k.lineWidth = z * 0.17; k.lineCap = 'round'; k.beginPath(); if (s === 'F') { k.moveTo(x, y + z * 0.5); k.lineTo(x, y - z * 0.3); k.stroke(); k.beginPath(); k.moveTo(x, y - z * 0.62); k.lineTo(x + z * 0.36, y - z * 0.12); k.lineTo(x - z * 0.36, y - z * 0.12); k.fill(); return; } const q = s === 'L' ? -1 : 1; k.moveTo(x - q * z * 0.3, y + z * 0.5); k.lineTo(x - q * z * 0.3, y); k.quadraticCurveTo(x - q * z * 0.3, y - z * 0.25, x, y - z * 0.25); k.stroke(); k.beginPath(); k.moveTo(x + q * z * 0.5, y - z * 0.25); k.lineTo(x + q * z * 0.02, y - z * 0.6); k.lineTo(x + q * z * 0.02, y + z * 0.1); k.fill(); };
    const strip = board(G, T, 4.7, 1.15, 5.62), show = (hot = -1) => strip.redraw((k, w, h) => { words(k, 48); k.fillText(`The program runs ${p.repeat} times`, 36, 58); const b = 128, x0 = 36; for (let i = 0; i < p.slots; i++) { const x = x0 + i * (b + 22); k.fillStyle = i === hot ? '#ffd23d' : prog[i] ? '#ffd9a0' : '#e8d8c4'; k.beginPath(); k.roundRect(x, 88, b, b, 18); k.fill(); if (prog[i]) mark(k, prog[i], x + b / 2, 88 + b / 2, 72); } }); show();
    const btn = (i, name, back, paint, tap) => { const o = card(c, 0.86, 0.8, (i - 2) * 0.95, 0.52, 0.3, name, tap), k = o.children[1].material.map.image.getContext('2d'); o.write('', back); paint(k, 512, 476); return o; };
    const add = s => { if (c.done()) return; if (prog.length >= p.slots) return g.toast(`The program only holds ${p.slots} steps. Rub one out first.`); prog.push(s); g.sfx.bell(NOTES['FLR'.indexOf(s)]); c.save(prog); show(); };
    const B = { L: btn(0, 'Turn left', PAPER, (k, x, y) => mark(k, 'L', x, y, 560), () => add('L')), F: btn(1, 'Go forward', PAPER, (k, x, y) => mark(k, 'F', x, y, 560), () => add('F')), R: btn(2, 'Turn right', PAPER, (k, x, y) => mark(k, 'R', x, y, 560), () => add('R')), rub: btn(3, 'Rub out the last step', '#f4c0b0', (k, x, y) => { k.strokeStyle = INK; k.lineWidth = 90; k.lineCap = 'round'; for (const q of [-1, 1]) { k.beginPath(); k.moveTo(x - 200, y - q * 200); k.lineTo(x + 200, y + q * 200); k.stroke(); } }, () => { if (c.done() || !prog.length) return; prog.pop(); g.sfx.clunk(); c.save(prog); show(); }), go: btn(4, 'Run the program', '#a8e0a0', (k, x, y) => { k.fillStyle = INK; k.beginPath(); k.moveTo(x - 190, y - 250); k.lineTo(x + 270, y); k.lineTo(x - 190, y + 250); k.fill(); }, run) };
    async function run() {
      if (c.done()) return; if (!prog.length) return g.toast('Add some steps to the program first.'); g.busy = true; const { path, ok, bump } = drive(p, prog), quick = Math.min(0.32, 5 / path.length);
      for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i]; show(b[3]); let turn = b[2] - a[2]; if (turn === 3) turn = -1; if (turn === -3) turn = 1; const end = bump && i === path.length - 1 ? 0.3 : 1; await g.tween(quick, q => stand([a[0] + (b[0] - a[0]) * q * end, a[1] + (b[1] - a[1]) * q * end, a[2] + turn * q])); if (i % 2) g.sfx.step(); }
      show(); if (ok) { g.busy = false; return c.win(); } g.sfx.no(); g.toast(bump ? 'Bonk! The mouse bumped into something. Change the program and try again.' : 'The program ended before the mouse reached the cheese.'); await g.wait(0.7); stand([...p.from, p.head]); g.busy = false;
    }
    const target = () => programs(p).find(q => prog.every((v, i) => q[i] === v)) || null;
    return { view: { at: [0, 3.15, -5.2], dir: [0, 0, 1], fit: [5, 6.5] }, name: 'The Robot Mouse', rule: `Write a program that takes the robot mouse to the cheese. It holds ${p.slots} steps, and the mouse does the whole program ${p.repeat} times in a row. A turn only turns the mouse on the spot. Tap the green arrow to run it.`, tips: ['Because the program repeats, look for a pattern in the path that happens again and again, like stairs.', 'Left and right are from the mouse’s point of view. Turn your head, or your phone, to face the same way as the mouse.'],
      next() { const t = target(); if (!t) return { at: [B.rub], text: 'This program cannot reach the cheese. Rub out the last step.' }; if (t.length === prog.length) return { at: [B.go], text: 'The program is ready. Run it!' }; const s = t[prog.length]; return { at: [B[s]], text: `The next step is: ${{ F: 'go forward', L: 'turn left', R: 'turn right' }[s]}.` }; } };
  },
};
