// Film icin alinan 3 ekrani site sayfasina webp olarak koyar: node scripts/video/shots/myg-visionqc-arac/webp.mjs
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..", "..", "..");
const ff = createRequire(join(repo, "scripts", "video", "package.json"))("ffmpeg-static");
const out = join(repo, "assets", "images", "apps", "myg-visionqc");
mkdirSync(out, { recursive: true });
for (const [src, dst] of [["03-nok", "operator-nok"], ["05-recete", "recete"], ["06-vardiya-ozeti", "vardiya-ozeti"]]) {
  const r = spawnSync(ff, ["-loglevel", "error", "-y", "-i", join(repo, "scripts", "video", "shots", "myg-visionqc", `${src}.png`),
    "-vf", "scale=1600:-2", "-quality", "82", join(out, `${dst}.webp`)], { stdio: "inherit" });
  if (r.status !== 0) process.exit(1);
  console.log(`OK assets/images/apps/myg-visionqc/${dst}.webp`);
}
