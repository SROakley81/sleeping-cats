// The cats. Every cat is built from the same body so they share one family look.
import { THREE, mat, mesh, ball, lathe, tube, ring, brass, paint, rng, group } from './kit.js';
import { HATS } from './props.js';

export const COATS = {
  ginger: { name: 'Ginger', fur: '#e8873a', dark: '#b4521c', belly: '#ffe6c8', eye: '#8fdc5a', pattern: 'tabby' },
  black: { name: 'Black', fur: '#20264c', dark: '#1a1622', belly: '#3b3547', eye: '#d6ee4c', pattern: 'plain' },
  white: { name: 'White', fur: '#f4ece6', dark: '#ddcfc8', belly: '#ffffff', eye: '#58b8f0', pattern: 'plain' },
  grey: { name: 'Grey', fur: '#8790a5', dark: '#5b637a', belly: '#dfe4ee', eye: '#ffc23d', pattern: 'tabby' },
  calico: { name: 'Calico', fur: '#f7ede2', dark: '#e2873e', belly: '#ffffff', eye: '#7ed070', pattern: 'patches' },
};
const CATS = {
  library: { fur: '#20264c', dark: '#191521', belly: '#3b3547', eye: '#9be84f', pattern: 'plain', collar: '#a67bff' },
  kitchen: { fur: '#ee9145', dark: '#bb5a20', belly: '#ffe9cf', eye: '#7cc95a', pattern: 'tabby', collar: '#3d8de0' },
  music: { fur: '#99a1b8', dark: '#6a728c', belly: '#eceff6', eye: '#ffb52e', pattern: 'tabby', collar: '#ff7fae' },
  moon: { fur: '#fbf3ec', dark: '#e6d6cc', belly: '#ffffff', eye: '#56bdf5', pattern: 'plain', collar: '#5fd8e8' },
  professor: { fur: '#a5714e', dark: '#5f3a2a', belly: '#fff3e2', eye: '#62c7a0', pattern: 'tabby', collar: '#e0504f', glasses: true, beard: true },
};
export const catLook = k => CATS[k];

function furTex(c, part) {
  return paint(512, 256, (g, w, h) => {
    const r = rng(9);
    g.fillStyle = c.fur; g.fillRect(0, 0, w, h);
    g.fillStyle = c.dark;
    if (c.pattern === 'tabby') {
      if (part === 'body') for (let i = 0; i < 6; i++) { // wedges that stop short of the chest (u = 0 and 1)
        const y = 30 + i * 36; g.beginPath(); g.moveTo(w * 0.16, y + 8); g.quadraticCurveTo(w * 0.32, y - 14, w * 0.5, y - 6); g.quadraticCurveTo(w * 0.68, y - 14, w * 0.84, y + 8); g.quadraticCurveTo(w * 0.66, y + 8, w * 0.5, y + 13); g.quadraticCurveTo(w * 0.34, y + 8, w * 0.16, y + 8); g.fill();
      } else if (part === 'head') {
        for (const x of [-34, 0, 34]) { g.beginPath(); g.ellipse(w * 0.25 + x, 62, 7.5, 34, x * 0.005, 0, 7); g.fill(); }
        for (const k of [-1, 1]) for (const y of [128, 152]) { g.beginPath(); g.ellipse(w * 0.25 + k * 112, y, 34, 6, k * 0.15, 0, 7); g.fill(); }
        g.fillRect(w * 0.55, 40, w * 0.4, 14); g.fillRect(w * 0.55, 78, w * 0.4, 12);
      } else for (let i = 0; i < 9; i++) g.fillRect(i * 58 + 10, 0, 25, h);
    } else if (c.pattern === 'patches') {
      const spots = part === 'head' ? [[w * 0.12, 62, 62, 60, '#e2873e'], [w * 0.42, 60, 52, 56, '#38303a'], [w * 0.7, 90, 60, 50, '#e2873e']]
        : part === 'body' ? [[w * 0.3, 90, 74, 60, '#38303a'], [w * 0.62, 170, 80, 60, '#e2873e'], [w * 0.75, 50, 50, 40, '#38303a']]
          : [[w * 0.3, 128, 80, 256, '#e2873e'], [w * 0.85, 128, 70, 256, '#38303a']];
      for (const [x, y, a, b, col] of spots) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, 0.3, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + a * 0.5, y + b * 0.4, a * 0.6, b * 0.6, 0, 0, 7); g.fill(); }
    }
    for (let i = 0; i < 3800; i++) { // brushed fur
      const x = r() * w, y = r() * h; g.strokeStyle = r() > 0.5 ? 'rgba(255,240,225,.09)' : 'rgba(30,10,25,.09)';
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 4 - 2, y + 6 + r() * 7); g.stroke();
    }
  });
}
// A soft bright edge makes the fur read as fluffy.
function furMat(o, rim = 0.35) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.95, ...o });
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>',
      `float rimF = pow(1.0 - saturate(dot(normalize(vViewPosition), normal)), 2.6);
       outgoingLight += (diffuseColor.rgb * 0.8 + 0.12) * rimF * ${rim.toFixed(2)};
       #include <opaque_fragment>`);
  };
  return m;
}
const mats = new Map();
function furSet(c) {
  const k = c.fur + c.pattern;
  if (!mats.has(k)) mats.set(k, { body: furMat({ map: furTex(c, 'body') }), head: furMat({ map: furTex(c, 'head') }), tail: furMat({ map: furTex(c, 'tail') }), fur: furMat({ color: c.fur }), belly: furMat({ color: c.belly }) });
  return mats.get(k);
}

export function pawMesh(c) {
  const F = furSet(c), g = new THREE.Group(), pink = mat('#f59aa5');
  const arm = mesh(new THREE.CapsuleGeometry(0.13, 0.9, 6, 18), F.fur, 0, -0.55, 0); g.add(arm);
  g.add(ball(0.19, F.belly, 0, 0.02, 0, 1, 1, 0.8), ball(0.085, pink, 0, -0.03, -0.12, 1.1, 0.8, 0.6));
  for (const x of [-0.13, -0.045, 0.045, 0.13]) g.add(ball(0.06, F.belly, x, 0.15 - Math.abs(x) * 0.35, 0), ball(0.034, pink, x, 0.155 - Math.abs(x) * 0.35, -0.045));
  return g;
}

function head(c, F, asleep) {
  const g = new THREE.Group(), pink = mat('#f08f9c', { roughness: 0.6 });
  g.add(ball(0.4, F.head, 0, 0, 0, 1.14, 0.95, 0.98));
  for (const k of [-1, 1]) {
    g.add(ball(0.2, F.fur, k * 0.2, -0.11, 0.17), ball(0.125, F.belly, k * 0.08, -0.13, 0.35, 1, 0.82, 0.8));
    const ear = group(g, k * 0.265, 0.33, -0.02); ear.rotation.set(-0.08, k * 0.35, -k * 0.27);
    const cone = mesh(new THREE.ConeGeometry(0.17, 0.36, 24), F.fur, 0, 0.09, 0); cone.scale.z = 0.5;
    const inn = mesh(new THREE.ConeGeometry(0.115, 0.25, 24), pink, 0, 0.07, 0.05); inn.scale.z = 0.4;
    ear.add(cone, inn); (g.ears ??= []).push(ear);
    for (let i = 0; i < 3; i++) g.add(tube([[k * 0.13, -0.13 - i * 0.03, 0.42], [k * 0.38, -0.08 - i * 0.055, 0.42], [k * 0.64, -0.08 - i * 0.1, 0.32]], 0.0045, mat('#fff6ee', { transparent: true, opacity: 0.85 }), 8));
    const lid = ring(0.075, 0.014, mat('#2a1626'), k * 0.17, 0.05, 0.352, Math.PI); lid.rotation.set(0, k * 0.4, Math.PI); g.add(lid); (g.lids ??= []).push(lid);
  }
  g.add(ball(0.08, F.belly, 0, -0.215, 0.3), ball(0.042, pink, 0, -0.055, 0.435, 1.25, 0.8, 0.7));
  const mouth = mat('#3a1d2c');
  for (const k of [-1, 1]) { const m = ring(0.045, 0.008, mouth, k * 0.045, -0.12, 0.448, Math.PI); m.rotation.z = Math.PI; g.add(m); }
  g.eyes = group(g);
  for (const k of [-1, 1]) {
    const e = group(g.eyes, k * 0.17, 0.035, 0.3, k * 0.3);
    e.add(ball(0.112, mat('#241320'), 0, 0, -0.012, 1.06, 1.06, 0.8), ball(0.105, mat(c.eye, { emissive: c.eye, emissiveIntensity: 0.28, roughness: 0.15 }), 0, 0, 0, 1, 1, 0.85));
    e.add(ball(0.058, mat('#120a14', { roughness: 0.1 }), 0, 0, 0.055, 0.72, 1.25, 0.8));
    const s = ball(0.022, new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0.035, 0.045, 0.092); s.castShadow = false; e.add(s);
  }
  if (c.glasses) { for (const k of [-1, 1]) g.add(ring(0.145, 0.014, brass(), k * 0.175, 0.03, 0.43)); g.add(tube([[-0.04, 0.05, 0.44], [0, 0.07, 0.46], [0.04, 0.05, 0.44]], 0.012, brass(), 8)); }
  if (c.beard) for (const [x, y, s] of [[0, -0.33, 0.13], [-0.1, -0.28, 0.1], [0.1, -0.28, 0.1], [0, -0.43, 0.08]]) g.add(ball(s, F.belly, x, y, 0.25));
  if (c.hat && HATS[c.hat]) { const o = HATS[c.hat](); o.position.set(0, 0.36, -0.02); g.add(o); }
  const open = !asleep; g.eyes.visible = open; g.lids.forEach(l => { l.visible = !open; });
  g.open = v => { g.eyes.visible = v; g.lids.forEach(l => { l.visible = !v; }); };
  return g;
}
function collar(c, g, y, z, r) {
  const m = ring(r, 0.045, mat(c.collar || '#ff6b6b', { roughness: 0.5 }), 0, y, z); m.rotation.x = Math.PI / 2; g.add(m);
  g.add(ball(0.075, brass(), 0, y - 0.07, z + r + 0.02));
}

export function sittingCat(c) {
  const g = new THREE.Group(), F = furSet(c);
  const body = lathe([[0, 0], [0.42, 0.01], [0.55, 0.18], [0.53, 0.42], [0.43, 0.7], [0.33, 0.95], [0.25, 1.15], [0, 1.22]], F.body, 0, 0, 0); g.add(body);
  g.add(ball(0.3, F.belly, 0, 0.72, 0.21, 0.92, 1.25, 0.72));
  for (const k of [-1, 1]) {
    g.add(ball(0.3, F.fur, k * 0.36, 0.25, 0.1, 0.8, 0.9, 1.15), ball(0.13, F.belly, k * 0.43, 0.08, 0.42, 0.95, 0.65, 1.35));
    g.add(mesh(new THREE.CapsuleGeometry(0.105, 0.5, 6, 16), F.fur, k * 0.15, 0.4, 0.47), ball(0.13, F.belly, k * 0.15, 0.08, 0.58, 0.95, 0.65, 1.3));
  }
  collar(c, g, 1.08, 0.04, 0.275);
  const tail = group(g, 0, 0.14, -0.42); g.tail = tail;
  tail.add(tube([[0, 0, 0], [0.4, 0, -0.18], [0.72, 0.1, 0], [0.82, 0.42, 0.1], [0.7, 0.75, 0.05], [0.82, 1.0, 0]], 0.085, F.tail, 44), ball(0.086, F.fur, 0.82, 1.0, 0));
  const h = head(c, F, false); h.position.set(0, 1.4, 0.1); g.add(h); g.head = h;
  const seed = Math.random() * 9; let blink = 2 + seed / 3;
  const v = new THREE.Vector3();
  g.tick = (t, dt, cam) => {
    tail.rotation.y = Math.sin(t * 1.1 + seed) * 0.22; body.scale.set(1 + Math.sin(t * 2 + seed) * 0.008, 1, 0.9 + Math.sin(t * 2 + seed) * 0.012);
    blink -= dt; h.eyes.scale.y = blink < 0.13 ? Math.max(0.06, Math.abs(blink - 0.065) / 0.065) : 1; if (blink < 0) blink = 2 + Math.random() * 4;
    h.ears[0].rotation.z = 0.27 + Math.max(0, Math.sin(t * 0.7 + seed) - 0.96) * 5;
    if (cam) {
      g.worldToLocal(v.copy(cam)); v.sub(h.position);
      const ty = Math.max(-0.8, Math.min(0.8, Math.atan2(v.x, v.z))), tx = Math.max(-0.4, Math.min(0.35, -Math.atan2(v.y, Math.hypot(v.x, v.z)) * 0.8));
      h.rotation.y += (ty - h.rotation.y) * Math.min(1, dt * 3); h.rotation.x += (tx - h.rotation.x) * Math.min(1, dt * 3); h.rotation.z = Math.sin(t * 0.6 + seed) * 0.05;
    }
  };
  return g;
}

export function sleepingCat(c) {
  const g = new THREE.Group(), F = furSet(c), b = group(g);
  const body = ball(0.62, F.body, -0.08, 0.36, -0.05, 1.18, 0.62, 0.86); body.rotation.y = Math.PI; b.add(body);
  b.add(ball(0.36, F.fur, -0.5, 0.3, 0.16, 1, 0.86, 1), ball(0.3, F.fur, 0.36, 0.3, 0.16, 1, 0.85, 1));
  const h = head(c, F, true); h.position.set(0.42, 0.42, 0.42); h.rotation.set(0.22, 0.12, -0.16); g.add(h);
  g.add(ball(0.12, F.belly, 0.12, 0.09, 0.66, 1.4, 0.7, 1), ball(0.12, F.belly, 0.62, 0.08, 0.72, 1, 0.7, 1.3));
  g.add(tube([[-0.72, 0.16, -0.12], [-0.86, 0.13, 0.25], [-0.55, 0.12, 0.62], [-0.1, 0.11, 0.78], [0.05, 0.11, 0.8]], 0.088, F.tail, 40), ball(0.09, F.fur, 0.05, 0.11, 0.8));
  const cl = ring(0.24, 0.04, mat(c.collar || '#ff6b6b'), 0.33, 0.37, 0.2); cl.rotation.set(0.25, 0.5, 0); g.add(cl);
  const z = [0, 1, 2].map(i => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex(), transparent: true, depthWrite: false })); s.raycast = () => {}; s.userData.i = i; g.add(s); return s;
  });
  g.tick = t => {
    b.scale.y = 1 + Math.sin(t * 1.5) * 0.03; h.position.y = 0.42 + Math.sin(t * 1.5) * 0.012;
    for (const s of z) { const p = (t * 0.28 + s.userData.i / 3) % 1; s.position.set(0.6 + p * 0.35 + Math.sin(p * 7) * 0.08, 0.95 + p * 1.0, 0.45); s.scale.setScalar(0.14 + p * 0.22); s.material.opacity = Math.sin(p * Math.PI) * 0.9; }
  };
  return g;
}
let zt; const zTex = () => zt ??= paint(64, 64, c => { c.font = '700 54px Caprasimo, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffe0ea'; c.fillText('z', 32, 30); });

export function chinaCat(color) {
  const g = new THREE.Group(), m = mat(color, { roughness: 0.12, metalness: 0.05, envMapIntensity: 1.2 }), d = mat('#33202e', { roughness: 0.2 }), gold = brass();
  g.add(lathe([[0, 0], [0.3, 0.01], [0.33, 0.14], [0.27, 0.4], [0.17, 0.62], [0, 0.68]], m, 0, 0, 0), ball(0.23, m, 0, 0.78, 0.03, 1.12, 0.94, 1));
  const dark = color === '#2a2530';
  for (const k of [-1, 1]) {
    const e = mesh(new THREE.ConeGeometry(0.095, 0.2, 20), m, k * 0.155, 0.99, 0.02); e.rotation.z = -k * 0.25; g.add(e, ball(0.07, m, k * 0.11, 0.05, 0.28, 1, 0.7, 1.2));
    const l = ring(0.045, 0.011, dark ? gold : d, k * 0.1, 0.82, 0.246, Math.PI); l.rotation.set(-0.1, k * 0.42, Math.PI); g.add(l);
  }
  g.add(ball(0.022, dark ? gold : d, 0, 0.75, 0.26), tube([[0.15, 0.08, -0.24], [0.4, 0.1, -0.1], [0.42, 0.14, 0.14], [0.3, 0.2, 0.26]], 0.045, m, 20));
  const c = ring(0.175, 0.026, gold, 0, 0.6, 0); c.rotation.x = Math.PI / 2; g.add(c);
  return g;
}
