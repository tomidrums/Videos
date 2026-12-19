// Música + efectos para el promo de AtlanticPvP (29 s, 120 BPM), síntesis en JS puro.
// Genera public/atlantic/music.wav (estéreo, 44.1 kHz). Determinístico.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SR = 44100;
const DUR = {promo: 28.0, corto: 17.8, staff: 10.1, estadio: 14.4, paises: 10.2, apertura: 10.9, 'apertura-sfx': 10.9, futbox: 20.4, 'futbox-sfx': 20.4}[process.argv[2] || 'promo'];
const N = Math.ceil(DUR * SR);
const L = new Float32Array(N);
const R = new Float32Array(N);
const BEAT = 0.5; // 120 BPM

let seed = 777;
const rnd = () => {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return (seed / 0x7fffffff) * 2 - 1;
};
const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);

/** Suma una voz; fn(x, i) -> [l, r] o número (mono). */
const add = (t, len, fn) => {
  const s0 = Math.floor(t * SR);
  const n = Math.floor(len * SR);
  for (let i = 0; i < n && s0 + i < N; i++) {
    if (s0 + i < 0) continue;
    const v = fn(i / SR, i);
    if (typeof v === 'number') {
      L[s0 + i] += v;
      R[s0 + i] += v;
    } else {
      L[s0 + i] += v[0];
      R[s0 + i] += v[1];
    }
  }
};

// ---------- instrumentos ----------
const kick = (t, v = 1) => {
  let ph = 0;
  add(t, 0.5, (x) => {
    const f = 42 + 130 * Math.exp(-x * 30);
    ph += (2 * Math.PI * f) / SR;
    const click = x < 0.003 ? rnd() * 0.5 : 0;
    return v * (Math.tanh(1.6 * Math.sin(ph)) * Math.exp(-x * 6.5) + click);
  });
};
const snare = (t, v = 1) => {
  let lp = 0;
  add(t, 0.35, (x) => {
    const n = rnd();
    lp += 0.4 * (n - lp);
    const noise = (n - lp * 0.5) * Math.exp(-x * 13);
    const body = Math.sin(2 * Math.PI * 185 * x) * Math.exp(-x * 25) * 0.8;
    return v * 0.6 * (noise + body);
  });
};
const clap = (t, v = 1) => {
  for (const d of [0, 0.011, 0.022]) {
    let prev = 0;
    add(t + d, 0.25, (x) => {
      const n = rnd();
      const hp = n - prev;
      prev = n;
      return v * 0.3 * hp * Math.exp(-x * (d === 0.022 ? 14 : 60));
    });
  }
};
const hat = (t, v = 1, open = false) => {
  let prev = 0;
  const pan = 0.25;
  add(t, open ? 0.25 : 0.06, (x) => {
    const n = rnd();
    const hp = n - prev;
    prev = n;
    const s = v * 0.22 * hp * Math.exp(-x * (open ? 14 : 70));
    return [s * (1 - pan), s * (1 + pan)];
  });
};
/** Saw con lowpass de un polo. */
const saw = (t, len, m, v, cutoff = 1200, detune = 0.12, attack = 0.01, release = 0.15) => {
  const fs = [midi(m - detune), midi(m + detune)];
  const ph = [0, 0.3];
  let lpL = 0;
  let lpR = 0;
  const a = 1 - Math.exp((-2 * Math.PI * cutoff) / SR);
  add(t, len + release, (x) => {
    ph[0] = (ph[0] + fs[0] / SR) % 1;
    ph[1] = (ph[1] + fs[1] / SR) % 1;
    const env = Math.min(1, x / attack) * (x > len ? Math.max(0, 1 - (x - len) / release) : 1);
    lpL += a * (ph[0] * 2 - 1 - lpL);
    lpR += a * (ph[1] * 2 - 1 - lpR);
    return [v * env * lpL, v * env * lpR];
  });
};
const sub = (t, len, m, v) => {
  const f = midi(m);
  add(t, len, (x) => {
    const env = Math.min(1, x / 0.01) * Math.min(1, (len - x) / 0.03);
    return v * env * Math.tanh(1.3 * Math.sin(2 * Math.PI * f * x));
  });
};
const pluck = (t, m, v) => {
  const f = midi(m);
  add(t, 0.35, (x) => {
    const s = Math.sin(2 * Math.PI * f * x) + 0.35 * Math.sin(4 * Math.PI * f * x) + 0.15 * Math.sin(6 * Math.PI * f * x);
    const e = v * s * Math.exp(-x * 11);
    return [e * 0.8, e * 1.2];
  });
};
/** "BRAAM" de tráiler: saws graves detuneados + sub, con el filtro abriéndose. */
const braam = (t, m, v = 1, len = 1.6) => {
  for (const [o, dv] of [
    [0, 1],
    [12, 0.5],
    [7, 0.35],
  ]) {
    const fs = [midi(m + o - 0.15), midi(m + o + 0.15)];
    const ph = [0, 0.5];
    let l1 = 0;
    let l2 = 0;
    add(t, len, (x) => {
      ph[0] = (ph[0] + fs[0] / SR) % 1;
      ph[1] = (ph[1] + fs[1] / SR) % 1;
      const cut = 200 + 2200 * Math.exp(-x * 2.5);
      const a = 1 - Math.exp((-2 * Math.PI * cut) / SR);
      l1 += a * (ph[0] * 2 - 1 - l1);
      l2 += a * (ph[1] * 2 - 1 - l2);
      const env = Math.min(1, x / 0.02) * Math.exp(-x * 1.4);
      return [v * dv * 0.45 * env * Math.tanh(2 * l1), v * dv * 0.45 * env * Math.tanh(2 * l2)];
    });
  }
  sub(t, len * 0.8, m - 12, v * 0.5);
};
/** Golpe de impacto grave con cola. */
const boom = (t, v = 1) => {
  let ph = 0;
  add(t, 2.2, (x) => {
    const f = 30 + 70 * Math.exp(-x * 9);
    ph += (2 * Math.PI * f) / SR;
    const n = rnd() * Math.exp(-x * 20) * 0.6;
    return v * (Math.sin(ph) * Math.exp(-x * 2.2) + n);
  });
};
/** Ruido que sube (riser) o barrido (whoosh). */
const noiseSweep = (t, len, v, rising = true) => {
  let lp = 0;
  let lp2 = 0;
  add(t, len, (x) => {
    const p = x / len;
    const k = rising ? p : 1 - p;
    const cut = 300 + 7000 * k * k;
    const a = 1 - Math.exp((-2 * Math.PI * cut) / SR);
    const n = rnd();
    lp += a * (n - lp);
    lp2 += a * (n * 0.7 - lp2);
    const env = rising ? Math.pow(p, 1.8) : Math.sin(Math.PI * p);
    return [v * env * lp, v * env * lp2];
  });
};
const whoosh = (t, v = 0.7) => noiseSweep(t, 0.45, v, true);
const rise = (t, len, v = 0.6) => {
  noiseSweep(t, len, v, true);
  // tono que sube
  let ph = 0;
  add(t, len, (x) => {
    const p = x / len;
    ph += (2 * Math.PI * (200 + 1400 * p * p)) / SR;
    return 0.12 * v * p * p * Math.sin(ph);
  });
};
const pop = (t, v = 0.5, f0 = 900) => {
  let ph = 0;
  add(t, 0.12, (x) => {
    ph += (2 * Math.PI * (f0 + 1200 * Math.exp(-x * 60))) / SR;
    return v * Math.sin(ph) * Math.exp(-x * 40);
  });
};
const tick = (t, v = 0.35) => {
  let prev = 0;
  add(t, 0.03, (x) => {
    const n = rnd();
    const hp = n - prev;
    prev = n;
    return v * hp * Math.exp(-x * 220) + v * 0.6 * Math.sin(2 * Math.PI * 2400 * x) * Math.exp(-x * 300);
  });
};
/** Olas: ruido grave filtrado con envolvente lenta. */
const waves = (t, len, v) => {
  let lp = 0;
  let lp2 = 0;
  add(t, len, (x) => {
    const e = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.35 * x - 1.5);
    const a = 1 - Math.exp((-2 * Math.PI * (300 + 900 * e)) / SR);
    lp += a * (rnd() - lp);
    lp2 += a * (rnd() - lp2);
    const fade = Math.min(1, x / 0.5) * Math.min(1, (len - x) / 0.5);
    return [v * fade * e * lp, v * fade * e * lp2];
  });
};

// ---------- arreglo ----------
// Modo: promo (por defecto), corto o staff. Los tiempos siguen la voz de cada video.
const MODE = process.argv[2] || 'promo';
// Progresión: Dm – Bb – F – C (un acorde por compás de 2 s)
const prog = [
  {root: 38, chord: [62, 65, 69]},
  {root: 34, chord: [62, 65, 70]},
  {root: 41, chord: [60, 65, 69]},
  {root: 36, chord: [60, 64, 67]},
];
const arpOrder = [0, 1, 2, 1, 0, 2, 1, 2];
const groove = (from, to, {snares = true, arp = true} = {}) => {
  for (let bar = 0; from + bar * 2 < to - 0.01; bar++) {
    const t0 = from + bar * 2;
    const c = prog[bar % 4];
    const len = Math.min(2, to - t0);
    for (const m of c.chord) saw(t0, len - 0.05, m - 12, 0.05, 1400, 0.1, 0.25, 0.3);
    for (let b = 0; b < 4 && t0 + b * BEAT < to - 0.01; b++) {
      const tb = t0 + b * BEAT;
      kick(tb, 0.95);
      sub(tb + 0.02, 0.45, c.root, 0.32);
      sub(tb + 0.27, 0.2, c.root, 0.22);
      if (snares && (b === 1 || b === 3)) {
        snare(tb, 0.75);
        clap(tb, 0.5);
      }
      hat(tb + 0.25, 0.8, b === 3);
      hat(tb, 0.45);
    }
    if (arp) for (let k = 0; k < 16 && t0 + k * 0.125 < to - 0.01; k++) pluck(t0 + k * 0.125, c.chord[arpOrder[k % 8]] + (k >= 8 ? 12 : 0), 0.08);
  }
};


if (MODE === 'promo') {
// Gancho (0–3.6 s): olas, BRAAMs, riser y la ola que barre la pantalla
waves(0, 3.8, 0.45);
braam(0.0, 38, 0.9, 1.6);
braam(1.84, 41, 0.8, 1.2);
rise(2.6, 1.0, 0.7);
noiseSweep(3.1, 0.6, 0.9, false);

// Logo (3.6 s)
boom(3.6, 1.1);
braam(3.6, 38, 0.9, 2.0);
clap(3.6, 0.8);
groove(3.6, 7.9, {arp: false});

// Suspenso (7.9–10.5 s): pad oscuro, tic-tac y riser
for (const m of [50, 53, 57]) saw(7.9, 2.5, m, 0.05, 600, 0.12, 0.4, 0.2);
sub(7.9, 2.5, 26, 0.25);
for (let i = 0; i < 10; i++) tick(7.95 + i * 0.25, 0.22);
rise(9.2, 1.3, 0.9);

// Revelación BoxPvP Fútbol (10.5 s)
boom(10.5, 1.2);
braam(10.5, 38, 1.0, 2.0);
clap(10.5, 0.9);
groove(10.5, 24.85);
// transiciones
for (const t of [12.9, 14.9, 22.3]) {
  whoosh(t - 0.4, 0.6);
  for (let i = 0; i < 3; i++) snare(t - 0.19 + i * 0.0625, 0.25 + i * 0.12);
}
// STAFF (16.8 s)
boom(16.8, 0.9);
noiseSweep(16.4, 0.5, 0.7, true);
// cartas de roles: mods, helpers, builders
for (const t of [18.79, 19.1, 19.73]) pop(t, 0.35, 700);
pop(20.53, 0.3, 1100);
// tipeo de la IP
for (let i = 0; i < 16; i++) tick(23.5 + i * 0.06, 0.25);
pop(23.65, 0.4, 1300);
// Final: impacto y cola
boom(24.93, 1.1);
braam(24.93, 38, 0.8, 2.6);
for (const m of [62, 65, 69, 74]) saw(24.93, 2.0, m - 12, 0.05, 900, 0.1, 0.05, 0.9);

}

if (MODE === 'corto') {
  // 0 s: "¿Fútbol... en Minecraft?" arranca con todo
  boom(0, 1.0);
  braam(0, 38, 0.9, 1.6);
  clap(0, 0.8);
  groove(0, 2.0, {snares: false, arp: false});
  rise(1.2, 0.85, 0.7);
  // 2.0 s: ¡BoxPvP Fútbol!
  boom(2.0, 1.2);
  braam(2.0, 38, 1.0, 2.0);
  clap(2.0, 0.9);
  groove(2.0, 16.0);
  for (const t of [3.33, 6.33, 10.4, 12.1]) {
    whoosh(t - 0.4, 0.6);
    for (let i = 0; i < 3; i++) snare(t - 0.19 + i * 0.0625, 0.25 + i * 0.12);
  }
  noiseSweep(5.9, 0.6, 0.9, false); // ola antes del logo
  boom(6.33, 0.9);
  for (let i = 0; i < 16; i++) tick(13.05 + i * 0.06, 0.25);
  pop(13.2, 0.4, 1300);
  boom(15.13, 1.1);
  braam(15.13, 38, 0.8, 2.4);
  for (const m of [62, 65, 69, 74]) saw(15.13, 2.0, m - 12, 0.05, 900, 0.1, 0.05, 0.9);
}

if (MODE === 'staff') {
  boom(0, 1.0);
  braam(0, 38, 0.9, 1.6);
  clap(0, 0.8);
  groove(0, 7.53);
  for (const t of [3.91, 4.2, 4.76]) pop(t, 0.35, 700);
  pop(5.51, 0.3, 1100);
  boom(7.6, 1.1);
  braam(7.6, 38, 0.8, 2.2);
  for (const m of [62, 65, 69, 74]) saw(7.6, 1.8, m - 12, 0.05, 900, 0.1, 0.05, 0.9);
}

if (MODE === 'estadio') {
  boom(0, 1.0);
  braam(0, 38, 0.8, 1.8);
  clap(0, 0.7);
  groove(0, 12.1);
  for (const t of [2.5, 4.15, 5.5]) {
    whoosh(t - 0.4, 0.55);
    clap(t, 0.6);
  }
  // esquinas: oro, hierro, obsidiana, diamante
  for (const t of [6.8, 7.23, 7.8, 8.4]) {
    boom(t, 0.45);
    clap(t, 0.7);
  }
  rise(8.5, 0.67, 0.6);
  boom(9.17, 0.9);
  boom(12.1, 1.1);
  braam(12.1, 38, 0.8, 2.2);
  for (const m of [62, 65, 69, 74]) saw(12.1, 1.9, m - 12, 0.05, 900, 0.1, 0.05, 0.6);
}

if (MODE === 'paises') {
  boom(0, 1.0);
  braam(0, 38, 0.8, 1.8);
  clap(0, 0.7);
  groove(0, 5.33);
  // Argentina, España, Italia, Brasil
  for (const t of [2.33, 3.2, 3.93, 4.63]) {
    boom(t, 0.5);
    clap(t, 0.8);
  }
  boom(5.33, 1.1);
  braam(5.33, 38, 0.8, 2.2);
  groove(5.33, 9.6, {arp: false});
  for (const m of [62, 65, 69, 74]) saw(9.6, 0.6, m - 12, 0.05, 900, 0.1, 0.05, 0.5);
}

if (MODE === 'apertura' || MODE === 'apertura-sfx') {
  // Con "apertura-sfx" solo van los golpes y efectos (para sumar un sonido de TikTok encima).
  const musical = MODE === 'apertura';
  boom(0, 1.0);
  if (musical) {
    braam(0, 38, 0.9, 1.6);
    for (const m of [50, 53, 57]) saw(0, 1.5, m, 0.05, 600, 0.12, 0.3, 0.2);
    sub(0, 1.5, 26, 0.25);
    for (let i = 0; i < 6; i++) tick(0.1 + i * 0.25, 0.22);
  }
  boom(0.87, 0.8); // "poco..."
  if (musical) braam(0.87, 37, 0.8, 0.8);
  rise(0.95, 0.6, 0.7);
  boom(1.55, 1.2); // logo
  clap(1.55, 0.8);
  if (musical) {
    braam(1.55, 38, 1.0, 1.6);
    groove(1.55, 7.93);
  }
  whoosh(2.7, 0.6);
  boom(3.1, 0.9); // SE BUSCA STAFF
  for (const t of [4.41, 4.7, 5.26]) pop(t, 0.35, 700);
  pop(6.01, 0.3, 1100);
  boom(7.93, 1.1); // ¿Te sumás?
  if (musical) {
    braam(7.93, 38, 0.8, 2.2);
    for (const m of [62, 65, 69, 74]) saw(7.93, 2.0, m - 12, 0.05, 900, 0.1, 0.05, 0.8);
  }
}

// ---------- master: reverb simple, glue, limitador ----------
if (MODE === 'futbox' || MODE === 'futbox-sfx') {
  // Video de gameplay: cortes en 2.05, 3.65, 5.45, 8.75, 12.1, 13.5 (IP), 16.4 (kit oculto) y 18.2 (pregunta).
  const musical = MODE === 'futbox';
  const cuts = [2.05, 3.65, 5.45, 8.75, 12.1, 16.4, 18.2];
  boom(0, 0.9);
  if (musical) {
    braam(0, 38, 0.8, 1.8);
    groove(0, 13.5);
    groove(13.5, 19.8, {arp: false});
    for (const m of [62, 65, 69, 74]) saw(19.8, 0.6, m - 12, 0.05, 900, 0.1, 0.05, 0.5);
  }
  for (const t of cuts) {
    whoosh(t - 0.22, musical ? 0.35 : 0.5);
    clap(t, musical ? 0.5 : 0.7);
  }
  boom(13.5, 1.1);
  if (musical) braam(13.5, 38, 0.7, 2.0);
}

const reverb = (buf, mix) => {
  const out = new Float32Array(buf.length);
  const combs = [1557, 1617, 1491, 1422].map((d) => ({d, b: new Float32Array(d), i: 0, lp: 0}));
  for (let n = 0; n < buf.length; n++) {
    let s = 0;
    for (const c of combs) {
      const y = c.b[c.i];
      c.lp = y * 0.6 + c.lp * 0.4;
      c.b[c.i] = buf[n] + c.lp * 0.78;
      c.i = (c.i + 1) % c.d;
      s += y;
    }
    out[n] = buf[n] + (s / combs.length) * mix;
  }
  return out;
};
const Lr = reverb(L, 0.25);
const Rr = reverb(R, 0.25);
let peak = 0;
for (let i = 0; i < N; i++) {
  Lr[i] = Math.tanh(Lr[i] * 0.9);
  Rr[i] = Math.tanh(Rr[i] * 0.9);
  peak = Math.max(peak, Math.abs(Lr[i]), Math.abs(Rr[i]));
}
const g = 0.89 / peak;
const fadeOut = (i) => Math.min(1, (N - i) / (SR * 0.8));
const data = Buffer.alloc(44 + N * 4);
data.write('RIFF', 0);
data.writeUInt32LE(36 + N * 4, 4);
data.write('WAVEfmt ', 8);
data.writeUInt32LE(16, 16);
data.writeUInt16LE(1, 20);
data.writeUInt16LE(2, 22);
data.writeUInt32LE(SR, 24);
data.writeUInt32LE(SR * 4, 28);
data.writeUInt16LE(4, 32);
data.writeUInt16LE(16, 34);
data.write('data', 36);
data.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  const f = g * fadeOut(i);
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, Lr[i] * f)) * 32767), 44 + i * 4);
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, Rr[i] * f)) * 32767), 46 + i * 4);
}

const outName = MODE === 'promo' ? 'music.wav' : MODE.endsWith('-sfx') ? `sfx-${MODE.replace('-sfx', '')}.wav` : `music-${MODE}.wav`;
fs.writeFileSync(path.join(root, 'public/atlantic', outName), data);
console.log(`public/atlantic/${outName} listo`);
