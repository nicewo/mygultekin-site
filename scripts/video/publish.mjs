#!/usr/bin/env node
// Filmi siteye baglar: assets/data/apps.json kaydina `video` alanini yazar, sonra scripts/build-app-pages.py calistirir.
// apps.json'da olmayan, elle yazilmis sayfalar (build-app-pages.py EXTRA_PAGES, or. myg-visionqc) icin
// video bolumunu ve VideoObject'i dogrudan apps/<slug>/index.html icine yerlestirir.
//
// Kullanim: node scripts/video/publish.mjs <slug> [--title "..."] [--dry]
//   --dry  dosyalari degistirmez; sonucu scripts/video/out/publish-dry/ altina yazar, build calistirmaz
import { existsSync, readFileSync, writeFileSync as realWrite, mkdirSync } from "node:fs";
import { basename } from "node:path";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { VIDEO_DIR, probe } from "./lib/media.mjs";
import { parseArgs } from "./lib/dsp.mjs";

const args = parseArgs(process.argv.slice(2));
const DRY = join(VIDEO_DIR, "out", "publish-dry");
const writeFileSync = (p, data) => {
  if (!args.dry) return realWrite(p, data);
  mkdirSync(DRY, { recursive: true });
  realWrite(join(DRY, basename(p)), data);
  console.log("(dry) " + join("scripts/video/out/publish-dry", basename(p)));
};
const slug = args._?.[0];
if (!slug) { console.error("Kullanim: node scripts/video/publish.mjs <slug> [--title \"...\"]"); process.exit(1); }
if (slug.startsWith("_")) { console.error("Deneme filmleri (\"_\" ile baslayan) yayinlanmaz."); process.exit(1); }

const REPO = join(VIDEO_DIR, "..", "..");
const BUILD = join(REPO, "scripts", "build-app-pages.py");
const mp4 = join(REPO, "assets", "videos", `${slug}.mp4`), webp = join(REPO, "assets", "videos", `${slug}.webp`);
if (!existsSync(mp4)) { console.error(`Video yok: assets/videos/${slug}.mp4 (once render.mjs calistir)`); process.exit(1); }

const filmFile = join(VIDEO_DIR, "films", slug, "film.mjs");
const film = existsSync(filmFile) ? (await import(pathToFileURL(filmFile).href)).default : {};
const d = new Date();
const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const py = (code, ...argv) => {
  for (const exe of ["python", "python3"]) {
    const r = spawnSync(exe, ["-c", code, ...argv], { cwd: REPO, encoding: "utf8", env: { ...process.env, PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1" } });
    if (r.error && r.error.code === "ENOENT") continue;
    if (r.status !== 0) throw new Error(`python hatasi:\n${r.stderr}`);
    return r.stdout;
  }
  throw new Error("python bulunamadi");
};
const LOAD = "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('bap',sys.argv[1]);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\n";

const dbPath = join(REPO, "assets", "data", "apps.json");
const db = JSON.parse(readFileSync(dbPath, "utf8"));
const app = db.apps.find((a) => a.slug === slug);
const extraPage = join(REPO, "apps", slug, "index.html");
const isExtra = !app && readFileSync(BUILD, "utf8").includes(`"/apps/${slug}"`) && existsSync(extraPage);
if (!app && !isExtra) { console.error(`apps.json'da ve EXTRA_PAGES'te "${slug}" yok.`); process.exit(1); }

// video ve kapak uzun sure onbellekte kalir: icerik degisince adres de degissin
const ver = (p) => createHash("sha1").update(readFileSync(p)).digest("hex").slice(0, 8);
const seconds = Math.round(probe(mp4).duration);
const name = app ? app.name : (/<title>([^<|–-]+)/.exec(readFileSync(extraPage, "utf8"))?.[1] || slug).trim();
const video = {
  src: `/assets/videos/${slug}.mp4?v=${ver(mp4)}`,
  poster: existsSync(webp) ? `/assets/videos/${slug}.webp?v=${ver(webp)}` : undefined,
  title: args.title || film.title || `${name} tanıtım videosu`,
  seconds,
  uploadDate: today,
};
if (!video.poster) delete video.poster;

if (app) {
  app.video = video;
  writeFileSync(dbPath, JSON.stringify(db, null, 2) + "\n");
  console.log(`apps.json: ${slug}.video yazildi (${seconds} sn, ${today})`);
} else {
  // elle yazilmis sayfa: video bolumu hero'dan hemen sonra, isaretler arasinda (tekrar calistirmada yerine yazilir)
  let html = readFileSync(extraPage, "utf8");
  const desc = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] || "";
  const url = `https://myusufgultekin.web.app/apps/${slug}`;
  const hero = /<meta property="og:image" content="https:\/\/myusufgultekin\.web\.app([^"]*)"/.exec(html)?.[1] || video.poster || "";
  const appLike = { name, description: desc.replace(/&quot;/g, '"').replace(/&amp;/g, "&") };
  const out = JSON.parse(py(LOAD + "a=json.loads(sys.argv[2]);v=json.loads(sys.argv[3])\nprint(json.dumps({'section':m.video_section(a,v),'vo':m.video_object(a,v,sys.argv[4],sys.argv[5])},ensure_ascii=False))",
    BUILD, JSON.stringify(appLike), JSON.stringify(video), url, hero));
  const block = `<!-- video:start -->\n${out.section.trimEnd()}\n<!-- video:end -->\n`;
  if (html.includes("<!-- video:start -->")) html = html.replace(/<!-- video:start -->[\s\S]*?<!-- video:end -->\n?/, block);
  else {
    const h = html.indexOf('<section class="app-hero"');
    const end = h >= 0 ? html.indexOf("</section>", h) : -1;
    if (end < 0) throw new Error("app-hero bolumu bulunamadi");
    const cut = end + "</section>".length + (html[end + 10] === "\n" ? 1 : 0);
    html = html.slice(0, cut) + block + html.slice(cut);
  }
  // JSON-LD @graph'a VideoObject (varsa yenile)
  html = html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (m, a, json, c) => {
    try {
      const ld = JSON.parse(json);
      if (!Array.isArray(ld["@graph"])) return m;
      ld["@graph"] = ld["@graph"].filter((n) => n["@id"] !== out.vo["@id"]);
      ld["@graph"].push(out.vo);
      return a + JSON.stringify(ld).replace(/<\//g, "<\\/") + c;
    } catch { return m; }
  });
  writeFileSync(extraPage, html);
  console.log(`apps/${slug}/index.html: video bolumu ve VideoObject yazildi (${seconds} sn, ${today})`);
}

if (args.dry) { console.log("(dry) build-app-pages.py calistirilmadi."); process.exit(0); }
const r = spawnSync("python", [BUILD], { cwd: REPO, stdio: "inherit", env: { ...process.env, PYTHONIOENCODING: "utf-8" } });
if (r.status !== 0) { console.error("build-app-pages.py hata verdi"); process.exit(1); }
console.log("Tamam.");
