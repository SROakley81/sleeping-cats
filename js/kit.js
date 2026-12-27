// Shared building blocks: materials, painted textures, furniture parts, room shells.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE };

export function rng(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function paint(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}

const cache = new Map();
export function mat(color, o = {}) {
  const key = Object.values(o).some(v => v && typeof v === 'object') ? null : color + JSON.stringify(o);
  if (key && cache.has(key)) return cache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
  if (key) cache.set(key, m);
  return m;
}
export const brass = () => mat('#d9a441', { metalness: 0.85, roughness: 0.32 });
export const glass = (c = '#cfe9ff', op = 0.22) => mat(c, { transparent: true, opacity: op, roughness: 0.08, metalness: 0.1, depthWrite: false });

export function mesh(geo, m, x = 0, y = 0, z = 0, shadow = true) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = shadow && !m.transparent; o.receiveShadow = true;
  return o;
}
export const box = (w, h, d, m, x, y, z, r = 0.04) =>
  mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z);
export const cyl = (rt, rb, h, m, x, y, z, seg = 28) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z);
export const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => {
  const o = mesh(new THREE.SphereGeometry(r, 28, 20), m, x, y, z); o.scale.set(sx, sy, sz); return o;
};
export const lathe = (pts, m, x, y, z, seg = 36) => {
  const c = new THREE.SplineCurve(pts.map(p => new THREE.Vector2(p[0], p[1])));
  return mesh(new THREE.LatheGeometry(c.getPoints(pts.length * 6).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)), seg), m, x, y, z);
};
export const tube = (pts, r, m, seg = 40) =>
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 10), m);
export const ring = (r, t, m, x, y, z, arc = Math.PI * 2) => mesh(new THREE.TorusGeometry(r, t, 12, 48, arc), m, x, y, z);
export function group(parent, x = 0, y = 0, z = 0, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent?.add(g); return g;
}
// Joins still things that share a material into one mesh, so a phone has far less to draw.
// Anything with its own tap action, or marked userData.live because it moves, is left alone.
export function fuse(root) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), sets = new Map();
  (function walk(o) { for (const c of [...o.children]) { if (c.userData.live || c.userData.act || c.userData.floor || !c.visible) continue; if (c.isMesh && !c.isInstancedMesh && !c.children.length && !Array.isArray(c.material) && !c.material.transparent && c.material.visible) { const k = c.material.uuid + c.castShadow; if (!sets.has(k)) sets.set(k, []); sets.get(k).push(c); } else walk(c); } })(root);
  for (const list of sets.values()) {
    if (list.length < 2) continue;
    const geos = list.map(c => { const q = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); const m = inv.clone().multiply(c.matrixWorld); q.applyMatrix4(m); return q; }), one = mergeGeometries(geos); if (!one) continue;
    const o = new THREE.Mesh(one, list[0].material); o.castShadow = list[0].castShadow; o.receiveShadow = true; root.add(o); for (const c of list) { c.removeFromParent(); c.geometry.dispose(); } geos.forEach(q => q.dispose());
  }
  return root;
}
// An invisible, generous tap target.
const ghost = new THREE.MeshBasicMaterial({ visible: false });
export function pad(w, h, d, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), ghost); o.position.set(x, y, z); return o;
}

let glowTex;
export function glow(color, size, x, y, z, opacity = 0.8) {
  glowTex ??= paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(size); s.position.set(x, y, z); s.raycast = () => {};
  return s;
}

export function textSprite(size = 0.5) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }));
  s.scale.set(size * 2, size, 1); s.renderOrder = 5; s.raycast = () => {};
  s.write = (txt, bg = '#3a1838', fg = '#ffe9e2') => {
    const g = c.getContext('2d'); g.clearRect(0, 0, 256, 128);
    g.font = '700 58px Andika, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = Math.min(250, g.measureText(txt).width + 56);
    g.fillStyle = bg; g.beginPath(); g.roundRect(128 - w / 2, 18, w, 92, 46); g.fill();
    g.fillStyle = fg; g.fillText(txt, 128, 68, 220); t.needsUpdate = true;
  };
  return s;
}

/* ---- little drawings used on wallpaper, doors, bells and pictures ---- */
export const draw = {
  cat(c, x, y, s, color) { // head
    c.fillStyle = color; c.beginPath(); c.ellipse(x, y, s, s * 0.84, 0, 0, 7); c.fill();
    for (const k of [-1, 1]) {
      c.beginPath(); c.moveTo(x + k * s * 0.98, y - s * 0.1); c.lineTo(x + k * s * 0.9, y - s * 1.35);
      c.lineTo(x + k * s * 0.18, y - s * 0.72); c.fill();
    }
  },
  fish(c, x, y, s, color) {
    c.fillStyle = color; c.beginPath(); c.ellipse(x - s * 0.15, y, s * 0.8, s * 0.45, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(x + s * 0.45, y); c.lineTo(x + s * 1.05, y - s * 0.5); c.lineTo(x + s * 1.05, y + s * 0.5); c.fill();
  },
  paw(c, x, y, s, color) {
    c.fillStyle = color; c.beginPath(); c.ellipse(x, y + s * 0.3, s * 0.55, s * 0.45, 0, 0, 7); c.fill();
    for (const [a, b] of [[-0.72, -0.12], [-0.27, -0.52], [0.27, -0.52], [0.72, -0.12]]) {
      c.beginPath(); c.ellipse(x + a * s, y + b * s, s * 0.2, s * 0.27, a * 0.4, 0, 7); c.fill();
    }
  },
  book(c, x, y, s, color) {
    c.fillStyle = color;
    for (const k of [-1, 1]) {
      c.beginPath(); c.moveTo(x + k * s * 0.06, y - s * 0.5); c.quadraticCurveTo(x + k * s * 0.5, y - s * 0.8, x + k * s, y - s * 0.55);
      c.lineTo(x + k * s, y + s * 0.5); c.quadraticCurveTo(x + k * s * 0.5, y + s * 0.25, x + k * s * 0.06, y + s * 0.6); c.fill();
    }
  },
  note(c, x, y, s, color) {
    c.fillStyle = color; c.strokeStyle = color; c.lineWidth = s * 0.16;
    for (const k of [-0.5, 0.5]) { c.beginPath(); c.ellipse(x + k * s - s * 0.12, y + s * 0.6, s * 0.28, s * 0.2, -0.3, 0, 7); c.fill(); c.beginPath(); c.moveTo(x + k * s + s * 0.08, y + s * 0.6); c.lineTo(x + k * s + s * 0.08, y - s * 0.7); c.stroke(); }
    c.lineWidth = s * 0.3; c.beginPath(); c.moveTo(x - s * 0.5, y - s * 0.65); c.lineTo(x + s * 0.66, y - s * 0.65); c.stroke();
  },
  moon(c, x, y, s, color) {
    c.fillStyle = color; c.beginPath(); c.arc(x, y, s * 0.85, 0.75, 5.0); c.quadraticCurveTo(x - s * 0.55, y + s * 0.2, x + s * 0.62, y + s * 0.58); c.fill();
  },
  star(c, x, y, s, color) {
    c.fillStyle = color; c.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.42 : s, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    c.fill();
  },
};
export const SIGN = {
  library: { icon: 'book', color: '#a67bff', cat: 'Inky' },
  kitchen: { icon: 'fish', color: '#ff9a3d', cat: 'Biscuit' },
  music: { icon: 'note', color: '#ff7fae', cat: 'Melody' },
  moon: { icon: 'moon', color: '#5fd8e8', cat: 'Luna' },
};
export const disc = (key, r) => {
  const s = SIGN[key];
  const t = paint(256, 256, c => { c.fillStyle = '#331433'; c.fillRect(0, 0, 256, 256); draw[s.icon](c, 128, 128, 74, s.color); });
  const g = new THREE.Group();
  const face = mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.55, roughness: 0.6 }), 0, 0, 0.012, false);
  g.add(face, ring(r, r * 0.09, brass(), 0, 0, 0.01));
  return g;
};

/* ---- surfaces ---- */
export const planks = (a, b, rep, seed = 3) => paint(512, 512, (c, w, h) => {
  const r = rng(seed), A = new THREE.Color(a), B = new THREE.Color(b);
  for (let i = 0; i < 6; i++) {
    const y = i * h / 6; let x = -r() * 200;
    while (x < w) {
      const L = 190 + r() * 190, col = A.clone().lerp(B, r());
      c.fillStyle = '#' + col.getHexString(); c.fillRect(x, y, L, h / 6);
      for (let k = 0; k < 16; k++) { c.strokeStyle = `rgba(20,5,10,${0.04 + r() * 0.08})`; c.lineWidth = 0.6 + r() * 1.6; const yy = y + r() * h / 6; c.beginPath(); c.moveTo(x, yy); c.bezierCurveTo(x + L * 0.3, yy + r() * 8 - 4, x + L * 0.6, yy + r() * 8 - 4, x + L, yy); c.stroke(); }
      c.fillStyle = 'rgba(15,4,10,.55)'; c.fillRect(x + L - 2, y, 2.5, h / 6); x += L;
    }
    c.fillStyle = 'rgba(15,4,10,.55)'; c.fillRect(0, y, w, 2.5);
  }
}, rep);
export const tiles = (a, b, rep) => paint(256, 256, (c) => {
  const r = rng(5);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * 128, j * 128, 128, 128);
    for (let k = 0; k < 26; k++) { c.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '40,20,40'},.05)`; c.beginPath(); c.ellipse(i * 128 + r() * 128, j * 128 + r() * 128, 5 + r() * 26, 3 + r() * 10, r() * 3, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(30,12,30,.5)'; c.lineWidth = 3; c.strokeRect(i * 128, j * 128, 128, 128);
  }
}, rep);
export const wallpaper = (bg, fg, motif, rep) => paint(256, 256, (c) => {
  c.fillStyle = bg; c.fillRect(0, 0, 256, 256);
  c.globalAlpha = 0.45; c.fillStyle = fg;
  for (const x of [0, 128]) { c.fillRect(x + 1, 0, 3, 256); c.fillRect(x + 8, 0, 1.5, 256); }
  c.globalAlpha = 0.75;
  draw[motif[0]](c, 68, 66, 24, fg); draw[motif[1]](c, 196, 194, 24, fg);
  c.globalAlpha = 0.4;
  for (const [x, y] of [[68, 194], [196, 66]]) for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + Math.cos(k * 1.571) * 11, y + Math.sin(k * 1.571) * 11, 8, 4, k * 1.571, 0, 7); c.fill(); }
}, rep);
export const rugTex = (a, b, d) => paint(512, 512, (c) => {
  c.fillStyle = a; c.fillRect(0, 0, 512, 512); c.translate(256, 256);
  for (const [r, col, w] of [[244, b, 14], [222, d, 5], [150, b, 6], [98, d, 4]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
  for (let i = 0; i < 16; i++) { c.save(); c.rotate(i * Math.PI / 8); draw[i % 2 ? 'fish' : 'paw'](c, 0, -186, 24, i % 2 ? d : b); c.restore(); }
  for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); draw.star(c, 0, -124, 9, d); c.restore(); }
  draw.cat(c, 0, 12, 58, b); c.strokeStyle = a; c.lineWidth = 5; c.lineCap = 'round';
  for (const k of [-1, 1]) { c.beginPath(); c.arc(k * 24, 8, 11, 0.2, 2.94); c.stroke(); }
  c.fillStyle = a; c.beginPath(); c.ellipse(0, 26, 6, 4, 0, 0, 7); c.fill();
});
export function nightSky(w, h, opt = {}) {
  return paint(w, h, (c) => {
    const r = rng(opt.seed || 11), g = c.createLinearGradient(0, 0, 0, h);
    (opt.stops || ['#141040', '#3b2a78', '#b0608f']).forEach((s, i, a) => g.addColorStop(i / (a.length - 1), s));
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < (opt.stars || 130); i++) { c.fillStyle = `rgba(255,250,235,${0.25 + r() * 0.75})`; c.beginPath(); c.arc(r() * w, r() * h * (opt.starsTo || 0.75), 0.5 + r() * r() * 2.4, 0, 7); c.fill(); }
    if (opt.moon) {
      const [mx, my, mr] = opt.moon, a = c.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 3.4);
      a.addColorStop(0, 'rgba(255,240,205,.55)'); a.addColorStop(1, 'rgba(255,240,205,0)'); c.fillStyle = a; c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff3d2'; c.beginPath(); c.arc(mx, my, mr, 0, 7); c.fill();
      c.fillStyle = 'rgba(214,180,150,.35)'; for (const [x, y, s] of [[-0.3, -0.2, 0.2], [0.3, 0.3, 0.26], [0.2, -0.45, 0.12], [-0.4, 0.4, 0.13]]) { c.beginPath(); c.arc(mx + x * mr, my + y * mr, s * mr, 0, 7); c.fill(); }
    }
    if (opt.hills !== false) for (const [y, col, s] of [[0.78, '#3a2360', 1], [0.87, '#21133f', 2.2]]) {
      c.fillStyle = col; c.beginPath(); c.moveTo(0, h);
      for (let x = 0; x <= w; x += 6) c.lineTo(x, h * y + Math.sin(x / w * 6 * s + s) * h * 0.045 + Math.sin(x / w * 17 + s) * h * 0.012);
      c.lineTo(w, h); c.fill();
    }
    opt.extra?.(c, w, h);
  });
}

/* ---- room shell. Walls face inwards; side is n, s, e or w ---- */
export function shell(o) {
  const { w, d, h } = o, g = new THREE.Group();
  g.userData.size = o;
  const floor = mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: o.floor, roughness: 0.5, metalness: 0.02 }), 0, 0, 0, false);
  floor.rotation.x = -Math.PI / 2; floor.userData.floor = true; g.add(floor);
  const ceil = mesh(new THREE.PlaneGeometry(w, d), mat(o.ceil || '#2a1730', { roughness: 1 }), 0, h, 0, false);
  ceil.rotation.x = Math.PI / 2; g.add(ceil);
  const trim = mat(o.trim, { roughness: 0.55 }), panel = mat(o.panel || o.trim, { roughness: 0.62 });
  for (const s of ['n', 's', 'e', 'w']) {
    const L = s === 'n' || s === 's' ? w : d, W = wall(g, s);
    const tex = o.paper.clone(); tex.repeat.set(L / 1.9, h / 1.9); tex.needsUpdate = true;
    W.add(mesh(new THREE.PlaneGeometry(L, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 }), 0, h / 2, 0, false));
    const wh = o.wainscot ?? 1.5;
    W.add(mesh(new THREE.PlaneGeometry(L, wh), panel, 0, wh / 2, 0.02, false));
    W.add(box(L, 0.14, 0.12, trim, 0, wh, 0.06), box(L, 0.32, 0.1, trim, 0, 0.16, 0.05), box(L, 0.3, 0.24, trim, 0, h - 0.15, 0.12, 0.08));
    const n = Math.round(L / 1.25), step = L / n, im = new THREE.InstancedMesh(new RoundedBoxGeometry(step - 0.3, wh - 0.62, 0.05, 1, 0.02), trim, n), m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) im.setMatrixAt(i, m4.makeTranslation(-L / 2 + step * (i + 0.5), wh / 2 + 0.1, 0.03));
    im.receiveShadow = true; W.add(im);
  }
  return g;
}
export function wall(g, side, u = 0, y = 0, out = 0) {
  const { w, d } = g.userData.size;
  const p = { n: [u, -d / 2 + out, 0], s: [-u, d / 2 - out, Math.PI], w: [-w / 2 + out, -u, Math.PI / 2], e: [w / 2 - out, u, -Math.PI / 2] }[side];
  return group(g, p[0], y, p[1], p[2]);
}

export function frame(tex, w, h, m = brass()) {
  const g = new THREE.Group(), t = 0.13;
  g.add(mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), 0, 0, 0.05, false));
  g.add(box(w + t * 2, t, 0.14, m, 0, h / 2 + t / 2, 0.06), box(w + t * 2, t, 0.14, m, 0, -h / 2 - t / 2, 0.06), box(t, h, 0.14, m, w / 2 + t / 2, 0, 0.06), box(t, h, 0.14, m, -w / 2 - t / 2, 0, 0.06));
  return g;
}
export function windowFrame(tex, w, h, m, bars = [3, 2]) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0, 0.03, false));
  for (let i = 1; i < bars[0]; i++) g.add(box(0.06, h, 0.08, m, -w / 2 + w * i / bars[0], 0, 0.06));
  for (let i = 1; i < bars[1]; i++) g.add(box(w, 0.06, 0.08, m, 0, -h / 2 + h * i / bars[1], 0.06));
  g.add(box(w + 0.4, 0.2, 0.2, m, 0, h / 2 + 0.1, 0.1), box(w + 0.6, 0.18, 0.5, m, 0, -h / 2 - 0.09, 0.2), box(0.2, h, 0.2, m, w / 2 + 0.1, 0, 0.1), box(0.2, h, 0.2, m, -w / 2 - 0.1, 0, 0.1));
  return g;
}
export function curtains(w, h, color) {
  const g = new THREE.Group(), m = mat(color, { roughness: 0.95, side: THREE.DoubleSide });
  for (const k of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(1.1, h, 40, 10), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), v = (p.getY(i) + h / 2) / h, pinch = 1 - 0.5 * Math.exp(-(((v - 0.35) / 0.2) ** 2));
      p.setX(i, k * 0.55 + (x - k * 0.55 * -1) * pinch - k * 0.55); p.setZ(i, Math.sin((x + 0.55) * 26) * 0.07);
    }
    geo.computeVertexNormals();
    g.add(mesh(geo, m, k * (w / 2 + 0.3), 0, 0.32));
  }
  const rod = cyl(0.05, 0.05, w + 2.6, brass(), 0, h / 2 + 0.06, 0.36); rod.rotation.z = Math.PI / 2; g.add(rod);
  for (const k of [-1, 1]) g.add(ball(0.12, brass(), k * (w / 2 + 1.3), h / 2 + 0.06, 0.36));
  return g;
}
export function cushion(color, r = 0.8) {
  const g = new THREE.Group();
  g.add(ball(r, mat(color, { roughness: 0.95 }), 0, 0.13, 0, 1, 0.2, 1));
  const cord = ring(r * 0.97, 0.035, brass(), 0, 0.13, 0); cord.rotation.x = Math.PI / 2; g.add(cord);
  return g;
}
export function lamp(x, y, z, color = '#ffc98a') {
  const g = group(null, x, y, z);
  g.add(cyl(0.05, 0.05, 0.5, brass(), 0, 0.25, 0), cyl(0.2, 0.24, 0.07, brass(), 0, 0.03, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.2, 0.4, 0.45, 28, 1, true), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9, side: THREE.DoubleSide }), 0, 0.68, 0, false), glow(color, 2.2, 0, 0.66, 0, 0.5));
  return g;
}
export function plant(s = 1, pot = '#c8584f', leaf = '#3f8f5c', seed = 1) {
  const g = new THREE.Group(), r = rng(seed);
  g.add(lathe([[0, 0], [0.3, 0.02], [0.36, 0.3], [0.46, 0.55], [0.42, 0.6], [0, 0.55]], mat(pot), 0, 0, 0));
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.24, 0.45, 0, 1.15); sh.quadraticCurveTo(-0.24, 0.45, 0, 0);
  const geo = new THREE.ShapeGeometry(sh, 12), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, (p.getY(i) ** 2) * 0.5 - Math.abs(p.getX(i)) * 0.5);
  geo.computeVertexNormals();
  const m = mat(leaf, { side: THREE.DoubleSide, roughness: 0.6 });
  for (let i = 0; i < 17; i++) { const l = mesh(geo, m, 0, 0.5, 0); l.rotation.set(0.1 + r() * 0.85, i * 2.4, 0, 'YXZ'); l.scale.setScalar(0.8 + r() * 0.8); g.add(l); }
  g.scale.setScalar(s); return g;
}
export function bell(color, s = 1) {
  const g = new THREE.Group(), m = mat(color, { metalness: 0.6, roughness: 0.28 });
  g.add(lathe([[0.02, 0], [0.12, -0.02], [0.19, -0.14], [0.22, -0.32], [0.33, -0.46], [0.3, -0.48], [0, -0.4]], m, 0, 0, 0));
  g.add(ring(0.07, 0.022, brass(), 0, 0.06, 0), ball(0.07, brass(), 0, -0.5, 0));
  for (const k of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(0.075, 0.16, 12), m, k * 0.11, 0.03, 0); e.rotation.z = -k * 0.3; g.add(e); }
  g.scale.setScalar(s); return g;
}
const catDoor = (w, h, e) => {
  const s = new THREE.Shape(), a = w / 2;
  s.moveTo(-a, 0); s.lineTo(-a, h * 0.8); s.lineTo(-a * 0.92, h + e); s.quadraticCurveTo(-a * 0.6, h * 0.99, -a * 0.42, h * 0.955);
  s.quadraticCurveTo(0, h * 0.99, a * 0.42, h * 0.955); s.quadraticCurveTo(a * 0.6, h * 0.99, a * 0.92, h + e); s.lineTo(a, h * 0.8); s.lineTo(a, 0); s.closePath(); return s;
};
export function door(color, frameColor) {
  const g = new THREE.Group(), W = 2.1, H = 3.5;
  const f = catDoor(W + 0.5, H + 0.3, 0.42); f.holes.push(catDoor(W, H, 0.3));
  g.add(mesh(new THREE.ExtrudeGeometry(f, { depth: 0.2, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), mat(frameColor, { roughness: 0.5 }), 0, 0, 0.02));
  g.add(mesh(new THREE.ShapeGeometry(catDoor(W, H, 0.3)), new THREE.MeshBasicMaterial({ color: '#ffd9a0' }), 0, 0, 0.03, false));
  const leaf = group(g, -W / 2, 0, 0.06); g.leaf = leaf;
  leaf.add(mesh(new THREE.ExtrudeGeometry(catDoor(W, H, 0.3), { depth: 0.08, bevelEnabled: false }), mat(color, { roughness: 0.55 }), W / 2, 0, 0));
  for (const [y, h] of [[0.95, 1.2], [2.45, 1.1]]) for (const x of [-0.45, 0.45]) leaf.add(box(0.68, h, 0.06, mat(frameColor, { roughness: 0.5 }), W / 2 + x, y, 0.09));
  leaf.add(ball(0.09, brass(), W - 0.2, 1.7, 0.2));
  return g;
}
