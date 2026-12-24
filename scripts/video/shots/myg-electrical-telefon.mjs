// MYG Electrical telefon kablolama listesi: aracin urettigi GERCEK HTML (WiringChecklistHtml.Build, PompaIstasyonu)
// telefon boyutunda (390x844, 3x) acilir, gercek dugmelere tiklanarak her durumun goruntusu alinir.
// Kullanim: node scripts/video/shots/myg-electrical-telefon.mjs
import puppeteer from "puppeteer-core";
import { existsSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DIR = join(HERE, "myg-electrical");
const html = join(DIR, "kablolama.html");
if (!existsSync(html)) throw new Error("once ekran araci calismali: " + html);
const chrome = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, "Google/Chrome/Application/chrome.exe"),
].find((p) => p && existsSync(p));
if (!chrome) throw new Error("Chrome bulunamadi");

const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--no-first-run", "--lang=tr-TR"] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);
  await page.goto(pathToFileURL(html).href, { waitUntil: "load" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "load" });
  const boxes = {};
  const box = async (sel, i) => {
    const r = await page.evaluate((s, n) => { const e = document.querySelectorAll(s)[n].getBoundingClientRect(); return { x: e.x, y: e.y, w: e.width, h: e.height }; }, sel, i);
    return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v * 3)]));
  };
  const shot = async (name) => { await new Promise((r) => setTimeout(r, 350)); await page.screenshot({ path: join(DIR, name) }); console.log("OK ", name); };

  for (let i = 0; i < 4; i++) boxes[`tap${i}`] = await box(".row .tap", i);
  boxes.flag3 = await box(".row .flag", 3);
  boxes.progress = await box("#progress", 0);
  boxes.bar = await box(".bar", 0);
  await shot("30-telefon-0.png");
  await page.tap(".row:nth-of-type(1) .tap"); await shot("31-telefon-1.png");
  await page.tap(".row:nth-of-type(2) .tap"); await shot("32-telefon-2.png");
  await page.tap(".row:nth-of-type(3) .tap"); await shot("33-telefon-3.png");
  await page.tap(".row:nth-of-type(4) .flag"); await shot("34-telefon-sorun.png");
  boxes.progressText = await page.$eval("#progress", (e) => e.textContent);
  writeFileSync(join(DIR, "telefon-kutular.json"), JSON.stringify(boxes, null, 2));
  console.log(boxes);
} finally {
  await browser.close();
}
