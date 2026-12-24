// Ortak ses islem parcalari (paketsiz). music.mjs ve sfx.mjs kullanir.
export const SR = 48000;

// mulberry32: tohumla tekrarlanabilir rastgele sayi
export function rng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
export const dbToGain = (db) => Math.pow(10, db / 20);

export function stereo(seconds) {
  const n = Math.max(1, Math.ceil(seconds * SR));
  return { L: new Float32Array(n), R: new Float32Array(n), length: n };
}

// RBJ biquad
export class Biquad {
  constructor(type = "lp", freq = 1000, q = 0.707, gainDb = 0) {
    this.type = type; this.x1 = this.x2 = this.y1 = this.y2 = 0;
    this.set(freq, q, gainDb);
  }
  set(freq, q = this.q, gainDb = 0) {
    this.q = q;
    const f = Math.min(Math.max(freq, 10), SR * 0.45);
    const w = (2 * Math.PI * f) / SR, cs = Math.cos(w), sn = Math.sin(w), al = sn / (2 * q);
    let b0, b1, b2, a0, a1, a2;
    const A = Math.pow(10, gainDb / 40);
    switch (this.type) {
      case "hp": b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; break;
      case "bp": b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; break;
      case "peak": b0 = 1 + al * A; b1 = -2 * cs; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cs; a2 = 1 - al / A; break;
      default: b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al;
    }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0;
  }
  p(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
    return y;
  }
}

// TPT durum degiskenli filtre (zarfla kesim frekansi degisen sentez sesleri icin)
export class SVF {
  constructor() { this.ic1 = this.ic2 = 0; }
  lp(x, fc, res) {
    const g = Math.tan((Math.PI * Math.min(Math.max(fc, 20), SR * 0.42)) / SR);
    const k = 2 - 2 * Math.min(res, 0.97);
    const a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2;
    const v3 = x - this.ic2, v1 = a1 * this.ic1 + a2 * v3, v2 = this.ic2 + a2 * this.ic1 + a3 * v3;
    this.ic1 = 2 * v1 - this.ic1; this.ic2 = 2 * v2 - this.ic2;
    return v2;
  }
}

function blep(t, dt) {
  if (t < dt) { t /= dt; return t + t - t * t - 1; }
  if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; }
  return 0;
}
export function osc(type, ph, dt) {
  switch (type) {
    case "sine": return Math.sin(2 * Math.PI * ph);
    case "tri": return 1 - 4 * Math.abs(ph - 0.5);
    case "saw": return 2 * ph - 1 - blep(ph, dt);
    case "square": {
      const p2 = (ph + 0.5) % 1;
      return (2 * ph - 1 - blep(ph, dt)) - (2 * p2 - 1 - blep(p2, dt));
    }
    default: return 0;
  }
}

export const sat = (x, drive = 1) => Math.tanh(x * drive) / Math.tanh(drive);

// Freeverb benzeri basit yanki (comb + allpass), stereo
export function reverb(bus, { room = 0.82, damp = 0.35, wet = 1 } = {}) {
  const combs = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116].map((d) => Math.round(d * SR / 44100));
  const aps = [556, 441, 341, 225].map((d) => Math.round(d * SR / 44100));
  const run = (inp, spread) => {
    const out = new Float32Array(inp.length);
    const cb = combs.map((d) => ({ b: new Float32Array(d + spread), i: 0, f: 0 }));
    const ab = aps.map((d) => ({ b: new Float32Array(d + spread), i: 0 }));
    for (let n = 0; n < inp.length; n++) {
      const x = inp[n] * 0.015;
      let s = 0;
      for (const c of cb) {
        const y = c.b[c.i];
        c.f = y * (1 - damp) + c.f * damp;
        c.b[c.i] = x + c.f * room;
        c.i = (c.i + 1) % c.b.length;
        s += y;
      }
      for (const a of ab) {
        const y = a.b[a.i];
        a.b[a.i] = s + y * 0.5;
        a.i = (a.i + 1) % a.b.length;
        s = y - s;
      }
      out[n] = s * wet;
    }
    return out;
  };
  return { L: run(bus.L, 0), R: run(bus.R, 23), length: bus.length };
}

// Ping-pong gecikme (geri beslemede alcak geciren)
export function pingPong(bus, { time = 0.3, fb = 0.35, mix = 0.35, lp = 4500 } = {}) {
  const d = Math.round(time * SR), n = bus.length;
  const bl = new Float32Array(d), br = new Float32Array(d);
  const fl = new Biquad("lp", lp), fr = new Biquad("lp", lp);
  let i = 0;
  for (let k = 0; k < n; k++) {
    const yl = bl[i], yr = br[i];
    const inM = (bus.L[k] + bus.R[k]) * 0.5;
    bl[i] = fl.p(inM + yr * fb);
    br[i] = fr.p(yl * fb);
    i = (i + 1) % d;
    bus.L[k] += yl * mix; bus.R[k] += yr * mix;
  }
  return bus;
}

export function addInto(dst, src, gain = 1, offset = 0) {
  const n = Math.min(src.length, dst.length - offset);
  for (let k = Math.max(0, -offset); k < n; k++) {
    dst.L[k + offset] += src.L[k] * gain;
    dst.R[k + offset] += src.R[k] * gain;
  }
}

export function peak(bus) {
  let p = 0;
  for (let k = 0; k < bus.length; k++) p = Math.max(p, Math.abs(bus.L[k]), Math.abs(bus.R[k]));
  return p;
}

export function normalize(bus, targetDb = -1) {
  const p = peak(bus) || 1, g = dbToGain(targetDb) / p;
  for (let k = 0; k < bus.length; k++) { bus.L[k] *= g; bus.R[k] *= g; }
  return bus;
}

export function encodeWav(bus) {
  const n = bus.length, buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  let o = 44;
  for (let k = 0; k < n; k++) {
    const l = Math.max(-1, Math.min(1, bus.L[k])), r = Math.max(-1, Math.min(1, bus.R[k]));
    buf.writeInt16LE(Math.round(l * 32767), o); buf.writeInt16LE(Math.round(r * 32767), o + 2); o += 4;
  }
  return buf;
}

export function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2), v = argv[i + 1];
      if (v === undefined || v.startsWith("--")) o[k] = true; else { o[k] = v; i++; }
    } else (o._ ||= []).push(a);
  }
  return o;
}
