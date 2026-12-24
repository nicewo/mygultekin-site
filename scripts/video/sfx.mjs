#!/usr/bin/env node
// Kodla ses efektleri (paketsiz): whoosh, click, pop, impact, confirm. 48 kHz stereo WAV.
// Kullanim: node sfx.mjs <klasor>   -> <klasor>/whoosh.wav, click.wav, pop.wav, impact.wav, confirm.wav
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { SR, rng, stereo, Biquad, sat, reverb, addInto, normalize, encodeWav } from "./lib/dsp.mjs";

const N = rng(4242);
const nz = () => N() * 2 - 1;

function whoosh() {
  const d = 0.55, b = stereo(d + 0.3), bl = new Biquad("bp", 300, 1.1), br = new Biquad("bp", 300, 1.1);
  const n = Math.round(d * SR);
  for (let k = 0; k < n; k++) {
    const p = k / n;
    if (k % 32 === 0) { const f = 250 + 5200 * Math.sin(Math.PI * p) ** 2; bl.set(f, 1.1); br.set(f * 1.1, 1.1); }
    const env = Math.sin(Math.PI * Math.pow(p, 0.7)) ** 2;
    const pan = p * 2 - 1; // soldan saga gecer
    b.L[k] = bl.p(nz()) * env * (1 - pan * 0.5);
    b.R[k] = br.p(nz()) * env * (1 + pan * 0.5);
  }
  return finish(b, 0.12, -3);
}

function click() {
  const b = stereo(0.12), hp = new Biquad("hp", 2000), bp = new Biquad("bp", 3800, 3);
  for (let k = 0; k < b.length; k++) {
    const t = k / SR;
    const tick = bp.p(hp.p(nz())) * Math.exp(-t / 0.0035) * 2.2;
    const body = Math.sin(2 * Math.PI * 1700 * t) * Math.exp(-t / 0.008) * 0.45;
    const second = t > 0.018 ? Math.sin(2 * Math.PI * 1100 * (t - 0.018)) * Math.exp(-(t - 0.018) / 0.006) * 0.25 : 0;
    const x = sat(tick + body + second, 1.2);
    b.L[k] = x; b.R[k] = x;
  }
  return finish(b, 0.05, -4);
}

function pop() {
  const b = stereo(0.25);
  let ph = 0;
  for (let k = 0; k < b.length; k++) {
    const t = k / SR;
    ph += (380 + 900 * (1 - Math.exp(-t / 0.02))) / SR;
    const x = Math.sin(2 * Math.PI * ph) * Math.exp(-t / 0.05) * Math.min(1, t / 0.002);
    b.L[k] = x; b.R[k] = x;
  }
  return finish(b, 0.1, -4);
}

function impact() {
  const b = stereo(1.6), lp = new Biquad("lp", 1800), hp = new Biquad("hp", 2500);
  let ph = 0;
  for (let k = 0; k < b.length; k++) {
    const t = k / SR;
    ph += (38 + 70 * Math.exp(-t / 0.06)) / SR;
    const boom = Math.sin(2 * Math.PI * ph) * Math.exp(-t / 0.45);
    const crack = lp.p(nz()) * Math.exp(-t / 0.05) * 0.8 + hp.p(nz()) * Math.exp(-t / 0.15) * 0.25;
    const x = sat(boom * 1.2 + crack, 1.8);
    b.L[k] = x; b.R[k] = x;
  }
  return finish(b, 0.25, -2);
}

function confirm() {
  // iki notali yukselen onay sesi (E6 -> B6), yumusak zil
  const b = stereo(0.9);
  const notes = [[0, 1318.5], [0.09, 1975.5]];
  for (const [t0, f] of notes) {
    const s = Math.round(t0 * SR);
    for (let k = 0; s + k < b.length; k++) {
      const t = k / SR;
      const env = Math.min(1, t / 0.003) * Math.exp(-t / 0.22);
      const x = (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 2.01 * t) * Math.exp(-t / 0.05)) * env * 0.5;
      b.L[s + k] += x; b.R[s + k] += x;
    }
  }
  return finish(b, 0.2, -4);
}

function finish(bus, wet, db) {
  const v = reverb(bus, { room: 0.7, damp: 0.5 });
  addInto(bus, v, wet * 4);
  const fade = Math.round(0.02 * SR);
  for (let k = 0; k < fade; k++) { const g = k / fade; bus.L[bus.length - 1 - k] *= g; bus.R[bus.length - 1 - k] *= g; }
  return normalize(bus, db);
}

export const SFX = { whoosh, click, pop, impact, confirm };
export const SFX_NAMES = Object.keys(SFX);

export function writeSfx(dir) {
  mkdirSync(dir, { recursive: true });
  const out = {};
  for (const [name, fn] of Object.entries(SFX)) {
    const b = fn();
    const p = join(dir, `${name}.wav`);
    writeFileSync(p, encodeWav(b));
    out[name] = { path: p, seconds: b.length / SR };
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const dir = process.argv[2];
  if (!dir) { console.log("node sfx.mjs <klasor>"); process.exit(1); }
  const r = writeSfx(dir);
  for (const [k, v] of Object.entries(r)) console.log(`yazildi: ${v.path} (${v.seconds.toFixed(2)} sn)`);
}
