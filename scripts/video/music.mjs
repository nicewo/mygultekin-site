#!/usr/bin/env node
// Kodla muzik uretici (paketsiz). 48 kHz stereo 16-bit WAV + vurus zamanlari JSON.
//
// Kullanim:
//   node music.mjs --duration 45 --bpm 112 --key Am --style synthwave --seed 7 --drop 6 --end 43 --out muzik.wav
// Cikti: muzik.wav ve muzik.beats.json
// Tarzlar: synthwave, drum-bass, tech-house, hiphop, rock-elektronik
//
// Izgara drop anina kilitlenir: drop tam bir olcu basina denk gelir. Bitis vurusu `end`e en yakin vurusa oturur.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import {
  SR, rng, mtof, stereo, Biquad, SVF, osc, sat, reverb, pingPong, addInto, normalize, encodeWav, parseArgs,
} from "./lib/dsp.mjs";

const MINOR = [0, 2, 3, 5, 7, 8, 10];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function parseKey(key = "Am") {
  const m = /^([A-Ga-g])([#b]?)\s*(m|min|minor|maj|major)?$/i.exec(String(key).trim());
  if (!m) throw new Error(`Ton anlasilmadi: ${key} (or. Am, F#m, C, Ebmaj)`);
  let pc = PC[m[1].toUpperCase()] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  pc = (pc + 12) % 12;
  const q = (m[3] || "").toLowerCase();
  const minor = q === "" ? false : q.startsWith("m") && !q.startsWith("maj");
  return { pc, minor, scale: minor ? MINOR : MAJOR };
}

// ---- Tarzlar (16 adimlik olcu) ----
const STYLES = {
  synthwave: {
    bpm: 108, swing: 0,
    kick: [0, 4, 8, 12], clap: [4, 12], snare: [], hat: [2, 6, 10, 14], hatSoft: [1, 3, 5, 7, 9, 11, 13, 15], ohat: [],
    chordsMinor: [0, 5, 2, 6], chordsMajor: [0, 4, 5, 3],
    bass: { steps: [0, 2, 4, 6, 8, 10, 12, 14], len: 1.7, oct: [0, 0, 1, 0, 0, 0, 1, 0], osc: [["saw", 0, 0.7], ["square", -6, 0.35]], cut: 280, env: 1400, dec: 0.12, res: 0.35, vol: 0.42, drive: 1.6 },
    pad: { osc: [["saw", -11, 0.5, -0.7], ["saw", 9, 0.5, 0.7], ["saw", 0, 0.4, 0], ["square", 4, 0.2, -0.3]], a: 0.35, r: 1.2, cut: 1700, res: 0.15, vol: 0.13 },
    lead: { osc: [["saw", -6, 0.55, -0.3], ["saw", 6, 0.55, 0.3], ["square", 0, 0.25, 0]], a: 0.005, d: 0.25, s: 0.55, r: 0.18, cut: 1400, env: 3800, dec: 0.18, res: 0.3, vol: 0.2, drive: 1.4, delay: 0.75 },
    mel: [[0, 3], [3, 3], [6, 2], [8, 2], [10, 4], [16, 3], [19, 3], [22, 2], [24, 6]],
    stab: null, power: null, kickTone: 1, delayBeats: 0.75,
  },
  "drum-bass": {
    bpm: 172, swing: 0,
    kick: [0, 10], clap: [], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], hatSoft: [3, 7, 11, 15], ohat: [],
    chordsMinor: [0, 5, 3, 6], chordsMajor: [0, 5, 3, 4],
    bass: { steps: [0, 8], len: 7.5, oct: [0, 0], osc: [["saw", -14, 0.6], ["saw", 14, 0.6], ["square", 0, 0.3]], cut: 380, env: 500, dec: 0.4, res: 0.25, vol: 0.38, drive: 2.2, lfo: 0.55 },
    pad: { osc: [["saw", -9, 0.45, -0.8], ["saw", 9, 0.45, 0.8], ["tri", 0, 0.5, 0]], a: 0.6, r: 1.5, cut: 2200, res: 0.1, vol: 0.12 },
    lead: { osc: [["square", 0, 0.45, -0.2], ["tri", 12, 0.5, 0.2], ["sine", 0, 0.4, 0]], a: 0.004, d: 0.35, s: 0.35, r: 0.25, cut: 1800, env: 4200, dec: 0.15, res: 0.2, vol: 0.2, drive: 1.2, delay: 0.75 },
    mel: [[0, 4], [6, 2], [8, 6], [16, 4], [22, 2], [24, 3], [28, 4]],
    stab: null, power: null, kickTone: 1.1, delayBeats: 0.75,
  },
  "tech-house": {
    bpm: 124, swing: 0.06,
    kick: [0, 4, 8, 12], clap: [4, 12], snare: [], hat: [], hatSoft: [1, 3, 5, 7, 9, 11, 13, 15], ohat: [2, 6, 10, 14],
    chordsMinor: [0, 0, 5, 4], chordsMajor: [0, 0, 3, 4],
    bass: { steps: [2, 3, 6, 10, 11, 14], len: 0.9, oct: [0, 1, 0, 0, 1, 0], osc: [["saw", 0, 0.6], ["square", 0, 0.5]], cut: 220, env: 1600, dec: 0.07, res: 0.55, vol: 0.5, drive: 1.8 },
    pad: { osc: [["saw", -7, 0.4, -0.8], ["saw", 7, 0.4, 0.8]], a: 0.8, r: 1.5, cut: 1100, res: 0.1, vol: 0.08 },
    lead: { osc: [["square", 0, 0.5, -0.2], ["saw", 7, 0.35, 0.2]], a: 0.003, d: 0.15, s: 0.2, r: 0.12, cut: 900, env: 3600, dec: 0.09, res: 0.45, vol: 0.2, drive: 1.6, delay: 0.75 },
    mel: [[0, 1], [3, 1], [6, 2], [10, 1], [14, 2], [16, 1], [19, 1], [22, 2], [26, 1], [28, 3]],
    stab: { steps: [3, 10], len: 1.2, vol: 0.12 }, power: null, kickTone: 0.95, delayBeats: 0.75,
  },
  hiphop: {
    bpm: 90, swing: 0.2,
    kick: [0, 7, 10], clap: [], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], hatSoft: [15], ohat: [],
    chordsMinor: [0, 3, 5, 4], chordsMajor: [0, 5, 3, 4],
    bass: { steps: [0, 7, 10], len: [6, 3, 5.5], oct: [0, 0, 1], osc: [["sine", 0, 1], ["tri", 0, 0.25]], cut: 900, env: 300, dec: 0.2, res: 0.1, vol: 0.55, drive: 2.4, sub: true },
    pad: { osc: [["sine", 0, 0.7, -0.4], ["tri", 3, 0.45, 0.4], ["sine", 1200, 0.12, 0]], a: 0.01, r: 0.9, cut: 2600, res: 0.05, vol: 0.16, keys: true },
    lead: { osc: [["sine", 0, 0.7, -0.15], ["sine", 1902, 0.18, 0.15], ["tri", 0, 0.3, 0]], a: 0.003, d: 0.6, s: 0.1, r: 0.4, cut: 3000, env: 2000, dec: 0.2, res: 0.05, vol: 0.2, drive: 1, delay: 0.5 },
    mel: [[2, 2], [4, 2], [8, 4], [14, 2], [18, 2], [20, 2], [24, 6]],
    stab: null, power: null, kickTone: 0.85, delayBeats: 0.5,
  },
  "rock-elektronik": {
    bpm: 128, swing: 0,
    kick: [0, 7, 8], clap: [], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], hatSoft: [], ohat: [14],
    chordsMinor: [0, 6, 5, 6], chordsMajor: [0, 4, 5, 3],
    bass: { steps: [0, 2, 4, 6, 8, 10, 12, 14], len: 1.5, oct: [0, 0, 0, 0, 0, 0, 0, 0], osc: [["saw", 0, 0.7], ["square", 0, 0.4]], cut: 500, env: 900, dec: 0.08, res: 0.2, vol: 0.36, drive: 2.6 },
    pad: { osc: [["saw", -8, 0.4, -0.7], ["saw", 8, 0.4, 0.7]], a: 0.5, r: 1.2, cut: 1200, res: 0.1, vol: 0.07 },
    lead: { osc: [["square", -5, 0.5, -0.25], ["saw", 5, 0.5, 0.25]], a: 0.004, d: 0.3, s: 0.6, r: 0.15, cut: 1600, env: 3000, dec: 0.2, res: 0.25, vol: 0.18, drive: 2, delay: 0.75 },
    mel: [[0, 2], [2, 2], [4, 4], [10, 2], [12, 4], [16, 2], [18, 2], [20, 4], [26, 6]],
    stab: null, power: { steps: [0, 2, 3, 6, 8, 10, 11, 14], len: 1.2, accent: [0, 8], vol: 0.11 }, kickTone: 1, delayBeats: 0.75,
  },
};
export const STYLE_NAMES = Object.keys(STYLES);

// ---- Sentez sesi ----
function synth(bus, t0, dur, midi, o, gain = 1) {
  const a = o.a ?? 0.005, d = o.d ?? 0.2, s = o.s ?? 1, r = o.r ?? 0.1;
  const start = Math.round(t0 * SR), len = Math.round((dur + r) * SR), offN = Math.round(dur * SR);
  const f0 = mtof(midi);
  const oscs = o.osc.map(([type, det, g, pan = 0]) => ({
    type, g, ph: ((det * 0.0137) % 1 + 1) % 1, // sabit baslangic fazi (tekrarlanabilir)
    f: f0 * Math.pow(2, det / 1200), pl: Math.cos(((pan + 1) * Math.PI) / 4), pr: Math.sin(((pan + 1) * Math.PI) / 4),
  }));
  const fl = new SVF(), fr = new SVF();
  let relLevel = 0;
  for (let k = 0; k < len; k++) {
    const n = start + k;
    if (n < 0) continue;
    if (n >= bus.length) break;
    const t = k / SR;
    let env;
    if (k < offN) {
      env = t < a ? t / a : s + (1 - s) * Math.exp(-(t - a) / Math.max(d, 1e-4));
      relLevel = env;
    } else env = relLevel * Math.exp(-((k - offN) / SR) / (r / 4));
    let l = 0, rr = 0;
    const lfo = o.lfo ? 1 + 0.004 * Math.sin(2 * Math.PI * 5.2 * t) : 1;
    for (const v of oscs) {
      const dt = (v.f * lfo) / SR;
      const x = osc(v.type, v.ph, dt) * v.g;
      v.ph += dt; if (v.ph >= 1) v.ph -= 1;
      l += x * v.pl; rr += x * v.pr;
    }
    let cut = (o.cut ?? 2000) + (o.env ?? 0) * Math.exp(-t / (o.dec ?? 0.2));
    if (o.lfo) cut *= 1 + o.lfo * 0.5 * Math.sin(2 * Math.PI * 0.7 * (t0 + t));
    if (o.cutAt) cut *= o.cutAt(t0 + t);
    l = fl.lp(l, cut, o.res ?? 0.1); rr = fr.lp(rr, cut, o.res ?? 0.1);
    if (o.drive && o.drive > 1) { l = sat(l, o.drive); rr = sat(rr, o.drive); }
    const g = env * (o.vol ?? 0.2) * gain;
    bus.L[n] += l * g; bus.R[n] += rr * g;
  }
}

// ---- Davul ----
function kick(bus, t0, vol, tone = 1, noiseR) {
  const start = Math.round(t0 * SR), len = Math.round(0.5 * SR);
  let ph = 0;
  const hp = new Biquad("hp", 1500);
  for (let k = 0; k < len && start + k < bus.length; k++) {
    if (start + k < 0) continue;
    const t = k / SR;
    const f = 44 * tone + 120 * tone * Math.exp(-t / 0.032);
    ph += f / SR;
    const body = Math.sin(2 * Math.PI * ph) * Math.exp(-t / (0.3 * tone));
    const click = hp.p(noiseR() * 2 - 1) * Math.exp(-t / 0.004) * 0.5;
    const x = sat(body * 1.1 + click, 1.5) * vol;
    bus.L[start + k] += x; bus.R[start + k] += x;
  }
}
function clap(bus, t0, vol, noiseR) {
  const start = Math.round(t0 * SR), len = Math.round(0.4 * SR);
  const bl = new Biquad("bp", 1150, 0.9), br = new Biquad("bp", 1250, 0.9);
  for (let k = 0; k < len && start + k < bus.length; k++) {
    if (start + k < 0) continue;
    const t = k / SR;
    let env = Math.exp(-t / 0.11) * 0.7;
    for (const o of [0, 0.011, 0.023]) if (t >= o) env += Math.exp(-(t - o) / 0.006) * 0.8;
    bus.L[start + k] += bl.p(noiseR() * 2 - 1) * env * vol * 2.2;
    bus.R[start + k] += br.p(noiseR() * 2 - 1) * env * vol * 2.2;
  }
}
function snare(bus, t0, vol, noiseR) {
  const start = Math.round(t0 * SR), len = Math.round(0.35 * SR);
  const hp = new Biquad("hp", 1400), pk = new Biquad("peak", 4000, 1, 4);
  let ph = 0;
  for (let k = 0; k < len && start + k < bus.length; k++) {
    if (start + k < 0) continue;
    const t = k / SR;
    ph += (185 + 60 * Math.exp(-t / 0.01)) / SR;
    const tone = Math.sin(2 * Math.PI * ph) * Math.exp(-t / 0.07) * 0.6;
    const nz = pk.p(hp.p(noiseR() * 2 - 1)) * Math.exp(-t / 0.13) * 0.8;
    const x = sat(tone + nz, 1.3) * vol;
    bus.L[start + k] += x; bus.R[start + k] += x;
  }
}
function hat(bus, t0, vol, open, noiseR, pan = 0) {
  const start = Math.round(t0 * SR), dec = open ? 0.22 : 0.035, len = Math.round(dec * 6 * SR);
  const hp = new Biquad("hp", 7200, 0.8), pk = new Biquad("peak", 10000, 1.2, 5);
  const pl = Math.cos(((pan + 1) * Math.PI) / 4), pr = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let k = 0; k < len && start + k < bus.length; k++) {
    if (start + k < 0) continue;
    const t = k / SR;
    const x = pk.p(hp.p(noiseR() * 2 - 1)) * Math.exp(-t / dec) * vol;
    bus.L[start + k] += x * pl; bus.R[start + k] += x * pr;
  }
}
function crash(bus, t0, vol, noiseR) {
  const start = Math.round(t0 * SR), len = Math.round(2.4 * SR);
  const hl = new Biquad("hp", 3800), hr = new Biquad("hp", 4200);
  for (let k = 0; k < len && start + k < bus.length; k++) {
    if (start + k < 0) continue;
    const t = k / SR, env = Math.exp(-t / 0.7) * Math.min(1, t / 0.002);
    bus.L[start + k] += hl.p(noiseR() * 2 - 1) * env * vol;
    bus.R[start + k] += hr.p(noiseR() * 2 - 1) * env * vol;
  }
}
function riser(bus, t0, t1, vol, noiseR) {
  const start = Math.round(t0 * SR), len = Math.round((t1 - t0) * SR);
  const bl = new Biquad("bp", 400, 1.4), br = new Biquad("bp", 400, 1.4);
  let ph = 0;
  for (let k = 0; k < len && start + k < bus.length; k++) {
    if (start + k < 0) continue;
    const p = k / len;
    if (k % 32 === 0) { const f = 300 * Math.pow(25, p); bl.set(f, 1.4); br.set(f * 1.08, 1.4); }
    ph += (110 * Math.pow(4, p)) / SR;
    const g = p * p * vol * Math.min(1, (len - k) / (0.012 * SR));
    const tone = Math.sin(2 * Math.PI * ph) * 0.25;
    bus.L[start + k] += (bl.p(noiseR() * 2 - 1) * 1.6 + tone) * g;
    bus.R[start + k] += (br.p(noiseR() * 2 - 1) * 1.6 + tone) * g;
  }
}
function impact(bus, t0, vol, noiseR) {
  const start = Math.round(t0 * SR), len = Math.round(1.6 * SR);
  const lp = new Biquad("lp", 900);
  let ph = 0;
  for (let k = 0; k < len && start + k < bus.length; k++) {
    if (start + k < 0) continue;
    const t = k / SR;
    ph += (34 + 50 * Math.exp(-t / 0.08)) / SR;
    const boom = Math.sin(2 * Math.PI * ph) * Math.exp(-t / 0.55);
    const nz = lp.p(noiseR() * 2 - 1) * Math.exp(-t / 0.18) * 0.6;
    const x = sat(boom + nz, 1.4) * vol;
    bus.L[start + k] += x; bus.R[start + k] += x;
  }
}

// ---- Ana uretici ----
export function generateMusic(opts) {
  const style = STYLES[opts.style || "synthwave"];
  if (!style) throw new Error(`Bilinmeyen tarz: ${opts.style}. Secenekler: ${STYLE_NAMES.join(", ")}`);
  const duration = Number(opts.duration ?? 45);
  const bpm = Number(opts.bpm ?? style.bpm);
  const key = parseKey(opts.key ?? "Am");
  const R = rng(Number(opts.seed ?? 1));
  const noiseR = rng(Number(opts.seed ?? 1) * 7919 + 13);
  const B = 60 / bpm, step = B / 4, bar = B * 4;
  const drop = Math.max(0, Math.min(Number(opts.drop ?? 0), duration - bar));
  const origin = drop;
  let endT = Number(opts.end ?? duration - 2.5);
  endT = origin + Math.round((endT - origin) / B) * B;
  if (endT > duration - 0.6) endT -= B;
  if (endT <= drop) throw new Error("Bitis zamani drop'tan sonra olmali");

  const dry = stereo(duration), send = stereo(duration), leadBus = stereo(duration), drums = stereo(duration);
  const chords = key.minor ? style.chordsMinor : style.chordsMajor;
  const deg = (i) => { const o = Math.floor(i / 7); return key.scale[((i % 7) + 7) % 7] + 12 * o; };
  let leadBase = 60 + key.pc; if (leadBase > 66) leadBase -= 12;
  const bassBase = leadBase - 24, padBase = leadBase - 12;
  const triad = (d) => [deg(d), deg(d + 2), deg(d + 4)];

  // Melodi motifi: 2 olcu, akor seslerine yakin rastgele yuruyus; A A' A A''
  const motif = [];
  let cur = 7 + (R() < 0.5 ? 2 : 4);
  style.mel.forEach(([st], i) => {
    const barI = Math.floor(st / 16), ch = chords[barI % chords.length];
    const tones = [ch, ch + 2, ch + 4, ch + 7, ch + 9].map((x) => x);
    let best = cur + Math.round((R() - 0.5) * 4);
    if (R() < 0.7) best = tones.reduce((p, c) => (Math.abs(c - cur) < Math.abs(p - cur) && c !== cur ? c : p), tones[0]);
    best = Math.max(4, Math.min(13, best));
    motif.push(best); cur = best;
  });
  const motifB = motif.slice(); motifB[motifB.length - 1] = 7; if (motifB.length > 2) motifB[motifB.length - 2] = 8 + Math.floor(R() * 3);

  // Kick zamanlari (sidechain icin)
  const kicks = [];
  const swingOf = (s) => (s % 2 === 1 ? style.swing * step : 0);
  const sMin = Math.ceil((0 - origin) / step), sMax = Math.floor((endT - origin) / step) - 1;
  const riserBars = drop >= bar * 2 ? 2 : drop >= bar ? 1 : 0;
  const riserStart = drop - riserBars * bar;

  let padStarted = false;
  for (let s = sMin; s <= sMax; s++) {
    const t = origin + s * step + swingOf(((s % 16) + 16) % 16);
    if (t < 0) continue;
    const st = ((s % 16) + 16) % 16;
    const barIdx = Math.floor(s / 16);
    const body = t >= drop;
    const ch = chords[((barIdx % chords.length) + chords.length) % chords.length];
    const barInBody = barIdx;
    const fillBar = body && barInBody % 8 === 7;
    const fillZone = fillBar && st >= 8;
    const pan = ((st * 37) % 7) / 7 - 0.5;

    if (body) {
      if (style.kick.includes(st) && !(fillZone && st >= 12)) { kick(drums, t, 0.9, style.kickTone, noiseR); kicks.push(t); }
      if (style.clap.includes(st)) { clap(drums, t, 0.42, noiseR); clap(send, t, 0.2, noiseR); }
      if (style.snare.includes(st)) { snare(drums, t, 0.5, noiseR); snare(send, t, 0.15, noiseR); }
      if (fillZone && st >= 12) { snare(drums, t, 0.25 + (st - 12) * 0.07, noiseR); }
      if (style.hat.includes(st)) hat(drums, t, 0.3, false, noiseR, pan * 0.6);
      if (style.hatSoft.includes(st)) hat(drums, t, 0.13, false, noiseR, -pan * 0.6);
      if (style.ohat.includes(st)) hat(drums, t, 0.18, true, noiseR, 0.2);
      // bas
      const bi = style.bass.steps.indexOf(st);
      if (bi >= 0) {
        const len = Array.isArray(style.bass.len) ? style.bass.len[bi] : style.bass.len;
        const note = bassBase + deg(ch) - (deg(ch) > 7 ? 12 : 0) + 12 * (style.bass.oct[bi] || 0);
        synth(dry, t, len * step, note, style.bass);
      }
      // power akor (rock)
      if (style.power && style.power.steps.includes(st)) {
        const acc = style.power.accent.includes(st) ? 1 : 0.65;
        const root = padBase + deg(ch) - (deg(ch) > 7 ? 12 : 0);
        for (const iv of [0, 7, 12]) synth(dry, t, style.power.len * step * (acc === 1 ? 1.6 : 1), root + iv,
          { osc: [["saw", -7, 0.6, -0.6], ["saw", 7, 0.6, 0.6]], a: 0.002, d: 0.12, s: 0.6, r: 0.06, cut: 2200, env: 1500, dec: 0.06, res: 0.15, vol: style.power.vol * acc, drive: 4 });
      }
      // stab (tech-house)
      if (style.stab && style.stab.steps.includes(st)) {
        for (const n of triad(ch)) {
          const o = { osc: [["saw", -8, 0.5, -0.5], ["saw", 8, 0.5, 0.5]], a: 0.002, d: 0.1, s: 0.0, r: 0.15, cut: 700, env: 3000, dec: 0.06, res: 0.35, vol: style.stab.vol };
          synth(dry, t, style.stab.len * step, padBase + n, o); synth(send, t, style.stab.len * step, padBase + n, o, 0.5);
        }
      }
      // melodi
      const mStep = (((barIdx % 4) + 4) % 4) * 16 + st; // 4 olcu (64 adim)
      const half = Math.floor(mStep / 32), local = mStep % 32;
      const mi = style.mel.findIndex(([ms]) => ms === local);
      if (mi >= 0) {
        const line = half === 0 ? motif : motifB;
        const note = leadBase + deg(line[mi]) - 12;
        const lo = Object.assign({}, style.lead);
        synth(leadBus, t, style.mel[mi][1] * step * 0.9, note, lo, 1.35);
      }
    } else {
      // giris: yumusak hat + (yarisindan sonra) filtreli bas nabzi
      if (t < riserStart || riserBars === 0) {
        if (style.hat.concat(style.ohat).includes(st)) hat(drums, t, 0.07, false, noiseR, pan * 0.5);
        if (t > drop / 2 && (st === 0 || st === 8)) synth(dry, t, 6 * step, bassBase + deg(ch), Object.assign({}, style.bass, { cut: 160, env: 300, vol: style.bass.vol * 0.5 }));
      } else {
        // gerilim: hat 16'lik, son olcude snare rulosu
        hat(drums, t, 0.05 + 0.08 * ((t - riserStart) / (drop - riserStart)), false, noiseR, pan * 0.5);
        const lastBar = t >= drop - bar;
        if (lastBar && (st % 2 === 0 || st >= 8)) snare(drums, t, 0.12 + 0.3 * ((t - (drop - bar)) / bar), noiseR);
      }
    }
    // pad: her olcu basinda akor (drop oncesi filtre acilir)
    const firstPad = !padStarted && !style.pad.keys;
    if (st === 0 || firstPad) {
      padStarted = true;
      const barEnd = origin + (barIdx + 1) * bar;
      const padOpts = Object.assign({}, style.pad, {
        cutAt: body ? null : (tt) => 0.25 + 0.75 * Math.min(1, tt / Math.max(drop, 0.01)),
      });
      const notes = triad(ch);
      const padLen = style.pad.keys ? bar * 0.9 : barEnd - t;
      if (style.pad.keys) {
        // hiphop: elektrik piyano benzeri vuruslu akor
        for (const off of [0, 6 * step, 10 * step]) for (const n of notes) {
          synth(dry, t + off, 3 * step, padBase + n, Object.assign({}, padOpts, { d: 0.35, s: 0.3 }));
          synth(send, t + off, 3 * step, padBase + n, Object.assign({}, padOpts, { d: 0.35, s: 0.3 }), 0.4);
        }
      } else {
        for (const n of notes) {
          synth(dry, t, padLen, padBase + n, padOpts, body ? 1 : 1.2);
          synth(send, t, padLen, padBase + n, padOpts, 0.7);
        }
      }
    }
  }

  // Yukselme + drop darbesi
  if (riserBars > 0) riser(dry, riserStart, drop, 0.22, noiseR);
  if (drop > 0) { impact(dry, drop, 0.55, noiseR); impact(send, drop, 0.35, noiseR); crash(drums, drop, 0.16, noiseR); crash(send, drop, 0.08, noiseR); }

  // Temiz final: son vurusta tonik akor + bas + kick + zil, sonra yanki kuyrugu
  kick(drums, endT, 0.95, style.kickTone, noiseR);
  impact(dry, endT, 0.45, noiseR); impact(send, endT, 0.3, noiseR);
  crash(drums, endT, 0.15, noiseR); crash(send, endT, 0.1, noiseR);
  const fin = Object.assign({}, style.pad, { a: 0.005, d: 0.8, s: 0.35, r: 1.4, cutAt: null });
  for (const n of triad(0)) { synth(dry, endT, 1.2, padBase + n, fin, 1.6); synth(send, endT, 1.2, padBase + n, fin, 1.2); }
  synth(dry, endT, 1.0, bassBase + deg(0), Object.assign({}, style.bass, { d: 0.6, s: 0.4, r: 0.6 }));
  synth(leadBus, endT, 0.9, leadBase + deg(7) - 12, Object.assign({}, style.lead, { r: 0.6 }));

  // Istege bagli orkestral vuruslar (opts.hits: saniye listesi, en yakin 16'lik adima oturur).
  // Verilmezse hicbir sey uretilmez ve rastgele sayi tuketilmez: eski filmlerin sesi degismez.
  const hitBus = stereo(duration);
  if (Array.isArray(opts.hits) && opts.hits.length) {
    const brass = { osc: [["saw", -12, 0.5, -0.7], ["saw", 12, 0.5, 0.7], ["saw", 0, 0.45, 0], ["square", 1200, 0.12, 0]], a: 0.004, d: 0.2, s: 0.12, r: 0.45, cut: 700, env: 5200, dec: 0.1, res: 0.2, vol: 0.12, drive: 1.5 };
    for (const h of opts.hits) {
      const t = origin + Math.round((Number(h) - origin) / step) * step;
      if (!(t >= 0 && t < duration - 0.5)) continue;
      const bi = Math.floor((t - origin + 1e-6) / bar), ch = chords[((bi % chords.length) + chords.length) % chords.length];
      const root = padBase + deg(ch) - (deg(ch) > 7 ? 12 : 0);
      for (const n of [root - 12, root, padBase + deg(ch + 2), padBase + deg(ch + 4), root + 12]) {
        synth(hitBus, t, 0.35, n, brass); synth(send, t, 0.35, n, brass, 0.8);
      }
      impact(hitBus, t, 0.32, noiseR); // timpani benzeri alt darbe
    }
  }

  // Sidechain: kick'te bas/pad kisilir
  if (kicks.length) {
    let ki = 0;
    for (let n = 0; n < dry.length; n++) {
      const t = n / SR;
      while (ki + 1 < kicks.length && kicks[ki + 1] <= t) ki++;
      const dtk = t - kicks[ki];
      if (dtk >= 0 && dtk < 0.22 && t < endT) {
        const g = 1 - 0.6 * Math.pow(1 - dtk / 0.22, 2);
        dry.L[n] *= g; dry.R[n] *= g;
      }
    }
  }

  // Efektler: lead'e ping-pong gecikme, gonderim yolu + lead'e yanki
  pingPong(leadBus, { time: B * style.delayBeats, fb: 0.38, mix: 0.32, lp: 3800 });
  addInto(send, leadBus, 0.5);
  const verb = reverb(send, { room: 0.84, damp: 0.4 });
  const mix = stereo(duration);
  addInto(mix, dry, 1); addInto(mix, drums, 1); addInto(mix, leadBus, style.lead.vol ? 1 : 0); addInto(mix, verb, 1.4); addInto(mix, hitBus, 1);

  // Master: dusuk kesim, hafif doygunluk, tepe -1 dBFS; sonda temiz sonumleme
  const hl = new Biquad("hp", 28), hr = new Biquad("hp", 28);
  normalize(mix, 0);
  const fadeN = Math.round(0.3 * SR);
  for (let n = 0; n < mix.length; n++) {
    let l = sat(hl.p(mix.L[n]) * 1.25, 1.6), r = sat(hr.p(mix.R[n]) * 1.25, 1.6);
    const toEnd = mix.length - n;
    if (toEnd < fadeN) { const g = toEnd / fadeN; l *= g; r *= g; }
    mix.L[n] = l; mix.R[n] = r;
  }
  normalize(mix, -1.5);

  const beats = [], bars = [];
  for (let k = Math.ceil((0 - origin) / B); origin + k * B <= endT + 1e-6; k++) {
    const t = +(origin + k * B).toFixed(4);
    if (t < 0) continue;
    beats.push(t);
    if (((k % 4) + 4) % 4 === 0) bars.push(t);
  }
  const meta = {
    style: opts.style || "synthwave", bpm, key: opts.key ?? "Am", seed: Number(opts.seed ?? 1), sampleRate: SR, duration,
    beat: +B.toFixed(5), bar: +bar.toFixed(5), drop: +drop.toFixed(4), end: +endT.toFixed(4), beats, bars,
  };
  return { audio: mix, meta };
}

export function writeMusic(outPath, opts) {
  const { audio, meta } = generateMusic(opts);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, encodeWav(audio));
  const jsonPath = outPath.replace(/\.wav$/i, "") + ".beats.json";
  writeFileSync(jsonPath, JSON.stringify(meta, null, 1));
  return { wav: outPath, json: jsonPath, meta };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const a = parseArgs(process.argv.slice(2));
  if (a.help || !a.out) {
    console.log("node music.mjs --out muzik.wav [--duration 45] [--bpm 112] [--key Am] [--style synthwave] [--seed 1] [--drop 6] [--end 43]");
    console.log("Tarzlar: " + STYLE_NAMES.join(", "));
    process.exit(a.help ? 0 : 1);
  }
  const r = writeMusic(a.out, a);
  console.log(`yazildi: ${r.wav} (${r.meta.style}, ${r.meta.bpm} BPM, drop ${r.meta.drop}s, bitis ${r.meta.end}s, ${r.meta.beats.length} vurus)`);
}
