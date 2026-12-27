// All sound is made on the fly, so there are no audio files to load.
let ac, out, bed, on = true, timer;
export const sound = {
  get on() { return on; },
  set(v) { on = v; if (out) out.gain.setTargetAtTime(v ? 0.8 : 0, ac.currentTime, 0.05); },
  start() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        out = ac.createGain(); out.gain.value = on ? 0.8 : 0; out.connect(ac.destination);
        bed = ac.createGain(); bed.gain.value = 0.5;
        const d = ac.createDelay(1), f = ac.createGain(); d.delayTime.value = 0.42; f.gain.value = 0.38; bed.connect(out); bed.connect(d); d.connect(f); f.connect(d); f.connect(out);
        lullaby();
      }
      if (ac.state !== 'running') ac.resume();
    } catch { ac = null; }
  },
};
addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); });

function tone(f, t = 0, len = 0.5, { type = 'sine', v = 0.2, to, a = 0.006, dest } = {}) {
  if (!ac) return; const T = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, T); if (to) o.frequency.exponentialRampToValueAtTime(to, T + len);
  g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(v, T + a); g.gain.exponentialRampToValueAtTime(0.0001, T + len);
  o.connect(g).connect(dest || out); o.start(T); o.stop(T + len + 0.05);
}
let nb;
function noise(t, len, freq, q, v, to) {
  if (!ac) return;
  if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const T = ac.currentTime + t, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = nb; s.loop = true; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, T); if (to) f.frequency.linearRampToValueAtTime(to, T + len); f.Q.value = q;
  g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(v, T + 0.04); g.gain.linearRampToValueAtTime(0.0001, T + len);
  s.connect(f).connect(g).connect(out); s.start(T); s.stop(T + len);
}
function lullaby() { // slow music-box wandering over four soft chords
  const chords = [[220, 261.6, 329.6, 493.9], [174.6, 220, 261.6, 329.6], [130.8, 196, 246.9, 329.6], [196, 246.9, 293.7, 440]]; let bar = 0;
  const play = () => {
    if (on && ac?.state === 'running') {
      const c = chords[bar++ % 4]; tone(c[0] / 2, 0, 5.4, { type: 'triangle', v: 0.05, a: 1.2, dest: bed }); tone(c[1] / 2, 0, 5.4, { v: 0.04, a: 1.4, dest: bed });
      for (let i = 0; i < 6; i++) if (Math.random() < 0.62) tone(c[Math.floor(Math.random() * 4)] * (Math.random() < 0.6 ? 2 : 4), i * 0.86 + 0.1, 1.7, { v: 0.035, dest: bed });
    }
    timer = setTimeout(play, 5200);
  };
  clearTimeout(timer); play();
}
export const NOTES = [261.6, 293.7, 329.6, 349.2, 392];
export const sfx = {
  tap: () => { tone(520, 0, 0.09, { type: 'triangle', v: 0.12, to: 380 }); },
  step: () => { noise(0, 0.09, 260, 1.4, 0.1); noise(0.21, 0.09, 300, 1.4, 0.08); },
  paper: () => { noise(0, 0.22, 2600, 0.8, 0.12, 4200); },
  clunk: () => { tone(170, 0, 0.16, { type: 'triangle', v: 0.28, to: 90 }); noise(0, 0.08, 700, 1, 0.14); },
  china: () => { tone(1500, 0, 0.22, { v: 0.08 }); tone(2240, 0.01, 0.16, { v: 0.05 }); },
  no: () => { tone(233, 0, 0.2, { type: 'triangle', v: 0.18 }); tone(196, 0.16, 0.34, { type: 'triangle', v: 0.18 }); },
  door: () => { tone(120, 0, 0.7, { type: 'sawtooth', v: 0.035, to: 190 }); noise(0.55, 0.12, 300, 1, 0.2); },
  pour: () => { noise(0, 0.9, 900, 3, 0.16, 1900); },
  bell: (f) => { tone(f * 2, 0, 1.6, { v: 0.2 }); tone(f * 4.1, 0, 0.8, { v: 0.07 }); tone(f * 6.3, 0, 0.35, { v: 0.04 }); },
  find: () => { [880, 1174.7, 1568].forEach((f, i) => tone(f, i * 0.08, 0.5, { v: 0.12 })); },
  win: () => { [392, 523.3, 659.3, 784, 1046.5].forEach((f, i) => { tone(f, i * 0.12, 1.1, { type: 'triangle', v: 0.17 }); tone(f * 2, i * 0.12, 0.6, { v: 0.06 }); }); },
  meow: (p = 1) => { // two reeds through a moving throat
    if (!ac) return; const T = ac.currentTime + 0.02, f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.Q.value = 2.2;
    f.frequency.setValueAtTime(900 * p, T); f.frequency.linearRampToValueAtTime(2000 * p, T + 0.16); f.frequency.linearRampToValueAtTime(800 * p, T + 0.56);
    g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(0.4, T + 0.08); g.gain.setValueAtTime(0.34, T + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, T + 0.62);
    for (const d of [1, 1.006]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(480 * p * d, T); o.frequency.linearRampToValueAtTime(700 * p * d, T + 0.18); o.frequency.linearRampToValueAtTime(430 * p * d, T + 0.6); o.connect(f); o.start(T); o.stop(T + 0.66); }
    f.connect(g).connect(out);
  },
  purr: () => { for (let i = 0; i < 34; i++) { const b = Math.floor(i / 17); noise(i * 0.045 + b * 0.12, 0.034, b ? 150 : 190, 1.2, 0.4 * Math.sin(((i % 17) + 1) / 18 * Math.PI)); } },
};
