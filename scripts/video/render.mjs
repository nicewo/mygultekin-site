#!/usr/bin/env node
// Film uretim hatti: films/<slug>/film.mjs -> muzik + efekt + kontrol + uretim + ses duzeyi
//   -> assets/videos/<slug>.mp4, assets/videos/<slug>.webp (kapak 1080x1920), out/<slug>-kareler.png (12 kare)
// "_" ile baslayan slug (or. _deneme) deneme sayilir: tum ciktilar out/ altinda kalir, assets/videos'a yazilmaz.
//
// Kullanim: node scripts/video/render.mjs <slug> [--draft] [--warn-ok] [--keep]
//   --draft   hizli taslak kalite;  --warn-ok  kurgu uyarilarinda hata koduyla cikma;  --keep  ara dosyalari silme
import { existsSync, mkdirSync, rmSync, writeFileSync, copyFileSync, renameSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { VIDEO_DIR, ffmpeg, hyperframes, probe, loudness, loudnormMeasure } from "./lib/media.mjs";
import { Film } from "./lib/film.mjs";
import { installFonts, baseCss } from "./lib/theme.mjs";
import { writeMusic } from "./music.mjs";
import { writeSfx } from "./sfx.mjs";
import { parseArgs } from "./lib/dsp.mjs";

const RULES = { W: 1080, H: 1920, fps: 30, minSec: 40, maxSec: 50, maxBytes: 14 * 1024 * 1024, lufs: -14, lufsTol: 1, maxTP: -1.0 };

const args = parseArgs(process.argv.slice(2));
const slug = args._?.[0];
if (!slug) { console.error("Kullanim: node scripts/video/render.mjs <slug> [--draft] [--warn-ok] [--keep]"); process.exit(1); }
const REPO = join(VIDEO_DIR, "..", "..");
const filmDir = join(VIDEO_DIR, "films", slug);
const filmFile = join(filmDir, "film.mjs");
if (!existsSync(filmFile)) { console.error(`Film yok: ${relative(REPO, filmFile)}`); process.exit(1); }
const isTest = slug.startsWith("_");
const outRoot = join(VIDEO_DIR, "out");
const work = join(outRoot, slug);
const proj = join(work, "hf");
const finalDir = isTest ? outRoot : join(REPO, "assets", "videos");
const mp4 = join(finalDir, `${slug}.mp4`), webp = join(finalDir, `${slug}.webp`), sheet = join(outRoot, `${slug}-kareler.png`);
const step = (m) => console.log(`\n== ${m}`);

const film = (await import(pathToFileURL(filmFile).href)).default;
const D = Number(film.duration);
if (!(D > 0)) throw new Error("film.duration (saniye) gerekli");

rmSync(proj, { recursive: true, force: true });
mkdirSync(proj, { recursive: true });
mkdirSync(finalDir, { recursive: true });

// 1) muzik + efektler
step("Muzik ve efektler");
let beats = null, musicRel = null;
if (film.music) {
  const m = writeMusic(join(proj, "audio", "music.wav"), Object.assign({ duration: D }, film.music));
  beats = m.meta; musicRel = "audio/music.wav";
  copyFileSync(m.json, join(work, "beats.json"));
  console.log(`muzik: ${beats.style}, ${beats.bpm} BPM, ton ${beats.key}, drop ${beats.drop}s, bitis ${beats.end}s, ${beats.beats.length} vurus -> ${relative(REPO, join(work, "beats.json"))}`);
}
const sfx = writeSfx(join(proj, "sfx"));
const sfxFiles = Object.fromEntries(Object.entries(sfx).map(([k, v]) => [k, { rel: `sfx/${k}.wav`, seconds: v.seconds }]));

// 2) kompozisyon
step("Kompozisyon");
const f = new Film({ duration: D, beats, filmDir, repoRoot: REPO, projectDir: proj });
await film.build(f);
const css = installFonts(proj) + baseCss(f.W, f.H) + (film.css || "");
copyFileSync(join(VIDEO_DIR, "node_modules", "gsap", "dist", "gsap.min.js"), join(proj, "gsap.min.js"));
writeFileSync(join(proj, "index.html"), f.compose({ css, music: musicRel, sfxFiles }));
console.log(`sahne: ${f.scenes.length}, efekt: ${f.sfxCues.length}, animasyon satiri: ${f.lines.length}`);
if (f.warnings.length) { console.log(`UYARI (${f.warnings.length}):`); for (const w of f.warnings) console.log("  - " + w); }

// kontrol: hyperframes lint (hata varsa durur; yapisal uyarilar tek dosya duzenimiz icin beklenir)
step("Kontrol (hyperframes lint)");
try {
  const lint = hyperframes(["lint", proj], { quiet: true });
  console.log(((lint.stdout || "") + (lint.stderr || "")).match(/\d+ error\(s\), \d+ warning\(s\)/)?.[0] || "lint tamam");
} catch (e) { console.error(String(e.message)); process.exit(1); }

// 3) uretim (hyperframes, Chrome + ffmpeg-static)
step("Uretim (hyperframes render)");
const raw = join(work, "raw.mp4");
rmSync(raw, { force: true });
hyperframes(["render", proj, "-o", raw, "--fps", String(RULES.fps), "-q", args.draft ? "draft" : "high", "--quiet"]);
if (!existsSync(raw)) throw new Error("hyperframes cikti uretmedi");

// 4) ses duzeyi (iki gecisli loudnorm) + H.264 yuv420p faststart, boyut siniri
step("Ses duzeyi ve kodlama");
const meas = loudnormMeasure(raw, RULES.lufs, -1.5, 11);
const ln = `loudnorm=I=${RULES.lufs}:TP=-1.5:LRA=11:measured_I=${meas.input_i}:measured_TP=${meas.input_tp}:measured_LRA=${meas.input_lra}:measured_thresh=${meas.input_thresh}:offset=${meas.target_offset}:linear=true,aresample=48000`;
const audioKbps = 160;
const vMax = Math.min(8000, Math.floor((RULES.maxBytes * 0.93 * 8) / D / 1000 - audioKbps));
const tmp = mp4 + ".tmp.mp4";
ffmpeg(["-i", raw, "-map", "0:v:0", "-map", "0:a:0", "-c:v", "libx264", "-preset", args.draft ? "veryfast" : "slow", "-crf", "20",
  "-maxrate", `${vMax}k`, "-bufsize", `${vMax * 2}k`, "-pix_fmt", "yuv420p", "-r", String(RULES.fps), "-profile:v", "high",
  "-af", ln, "-c:a", "aac", "-b:a", `${audioKbps}k`, "-ar", "48000", "-ac", "2", "-movflags", "+faststart", tmp]);
rmSync(mp4, { force: true });
renameSync(tmp, mp4);

// 5) kapak + 12 karelik kontrol gorseli
step("Kapak ve kontrol karesi");
const posterT = Math.min(Math.max(Number(film.poster ?? 1.0), 0), D - 0.1);
ffmpeg(["-ss", String(posterT), "-i", mp4, "-frames:v", "1", "-vf", `scale=${RULES.W}:${RULES.H}`, "-c:v", "libwebp", "-quality", "82", webp]);
ffmpeg(["-i", mp4, "-vf", `fps=12/${D},scale=270:480,tile=6x2:padding=6:margin=6:color=0x0D1116`, "-frames:v", "1", "-update", "1", sheet]);

// 6) olcum ve kurallar
step("Olcum");
const p = probe(mp4), L = loudness(mp4), pw = probe(webp);
const mb = p.size / 1024 / 1024;
const rows = [
  ["Sure", `${p.duration.toFixed(2)} sn`, film.short ? Math.abs(p.duration - D) < 0.2 : p.duration >= RULES.minSec && p.duration <= RULES.maxSec + 0.05, film.short ? `${D} sn (deneme)` : `${RULES.minSec}-${RULES.maxSec} sn`],
  ["Cozunurluk", `${p.video?.w}x${p.video?.h}`, p.video?.w === RULES.W && p.video?.h === RULES.H, `${RULES.W}x${RULES.H}`],
  ["Kare hizi", `${p.video?.fps?.toFixed(2)} fps`, Math.abs((p.video?.fps || 0) - RULES.fps) < 0.01, `${RULES.fps}`],
  ["Video", `${p.video?.codec} ${p.video?.pix}`, p.video?.codec === "h264" && p.video?.pix === "yuv420p", "h264 yuv420p"],
  ["Ses", `${p.audio?.codec} ${p.audio?.channels}ch ${p.audio?.rate} Hz`, p.audio?.codec === "aac" && p.audio?.channels === 2, "aac stereo"],
  ["Boyut", `${mb.toFixed(2)} MB`, p.size <= RULES.maxBytes, "<= 14 MB"],
  ["Ses duzeyi", `${L.I.toFixed(1)} LUFS`, Math.abs(L.I - RULES.lufs) <= RULES.lufsTol, `${RULES.lufs} +-${RULES.lufsTol}`],
  ["Tepe", `${L.TP.toFixed(1)} dBTP`, L.TP <= RULES.maxTP, `<= ${RULES.maxTP}`],
  ["Kapak", `${pw.video?.w}x${pw.video?.h}`, pw.video?.w === RULES.W && pw.video?.h === RULES.H, `${RULES.W}x${RULES.H}`],
];
for (const [k, v, ok, want] of rows) console.log(`${ok ? "OK  " : "HATA"} ${k.padEnd(11)} ${String(v).padEnd(24)} (kural: ${want})`);
console.log(`\nvideo:   ${relative(REPO, mp4)}\nkapak:   ${relative(REPO, webp)}\nkareler: ${relative(REPO, sheet)}`);
if (!args.keep) rmSync(raw, { force: true });

const failed = rows.filter((r) => !r[2]).length;
if (failed) { console.error(`\n${failed} kural saglanmadi.`); process.exit(1); }
if (f.warnings.length && !args["warn-ok"]) { console.error(`\n${f.warnings.length} kurgu uyarisi var (yukarida). Duzelt ya da --warn-ok ile gec.`); process.exit(2); }
console.log("\nTamam.");
