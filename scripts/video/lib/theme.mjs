// Renkler, yazi tipleri ve ortak CSS. Yazi tipleri @fontsource paketlerinden (latin + latin-ext) kopyalanir.
import { readFileSync, copyFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const NM = join(HERE, "..", "node_modules");

export const COLORS = {
  bg: "#0D1116", bg2: "#151B23", panel: "#1A222C", line: "#2A3542",
  blue: "#2E9BFF", orange: "#FF8A1F", ink: "#F3F6FA", muted: "#9AA8B8", ok: "#35D07F", bad: "#FF4D4F",
};
export const FONT_HEAD = "'Barlow Condensed', 'Roboto', sans-serif";
export const FONT_BODY = "'Roboto', sans-serif";

const FONTS = [
  ["barlow-condensed", [500, 600, 700, 800]],
  ["roboto", [400, 500, 700]],
];

// fontsource CSS'ini okuyup dosyalari <proje>/fonts altina kopyalar, @font-face metnini dondurur
export function installFonts(projectDir) {
  const out = join(projectDir, "fonts");
  mkdirSync(out, { recursive: true });
  let css = "";
  for (const [pkg, weights] of FONTS) {
    for (const w of weights) {
      for (const subset of ["latin-ext", "latin"]) {
        const src = readFileSync(join(NM, "@fontsource", pkg, `${subset}-${w}.css`), "utf8");
        css += src.replace(/url\(\.\/files\/([^)]+?\.woff2)\)\s*format\('woff2'\)(,\s*url\([^)]+\)\s*format\('woff'\))?/g, (m, f) => {
          copyFileSync(join(NM, "@fontsource", pkg, "files", f), join(out, f));
          return `url(fonts/${f}) format('woff2')`;
        }).replace(/font-display:\s*swap;/g, "font-display: block;") + "\n";
      }
    }
  }
  return css;
}

export function baseCss(W, H) {
  const c = COLORS;
  return `
:root{--bg:${c.bg};--bg2:${c.bg2};--panel:${c.panel};--line:${c.line};--blue:${c.blue};--orange:${c.orange};--ink:${c.ink};--muted:${c.muted};--ok:${c.ok};--bad:${c.bad};
--head:${FONT_HEAD};--body:${FONT_BODY};}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:var(--bg);-webkit-font-smoothing:antialiased}
#root{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:var(--bg);font-family:var(--body);color:var(--ink)}
.scene{position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:hidden}
.scene-in{position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:hidden;background:var(--bg)}
.bg-grid{background:
  radial-gradient(1200px 900px at 75% 20%, rgba(46,155,255,.14), transparent 60%),
  radial-gradient(900px 700px at 10% 90%, rgba(255,138,31,.10), transparent 60%),
  linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px) 0 0/60px 60px,
  linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px) 0 0/60px 60px, var(--bg)}
.bg-plain{background:var(--bg)}
.bg-deep{background:radial-gradient(1000px 1400px at 50% 40%, #16202B, var(--bg) 70%)}
.abs{position:absolute}
.t{position:absolute;line-height:1.04;white-space:pre-line;opacity:0}
.t-head{z-index:5;font-family:var(--head);font-weight:800;letter-spacing:.005em;text-transform:none}
.t-body{font-family:var(--body);font-weight:500;line-height:1.25}
.t .hl{color:var(--orange)}
.t .hb{color:var(--blue)}
.cap{position:absolute;opacity:0;font-family:var(--body);font-weight:700;color:var(--ink);background:rgba(13,17,22,.88);
  border-left:8px solid var(--orange);padding:18px 26px;border-radius:6px;line-height:1.2}
.shot{position:absolute;overflow:hidden;background:#05070A}
.shot img{position:absolute;left:0;top:0;transform-origin:0 0;display:block;max-width:none}
.frame-phone{position:absolute;border-radius:64px;background:#05070A;border:3px solid #2C3846;
  box-shadow:0 0 0 14px #11171E, 0 0 0 16px #2C3846, 0 40px 120px rgba(0,0,0,.6)}
.frame-phone::after{content:"";position:absolute;left:50%;top:18px;width:150px;height:34px;margin-left:-75px;border-radius:20px;background:#000}
.frame-monitor{position:absolute;border-radius:14px;background:#05070A;border:3px solid #2C3846;
  box-shadow:0 0 0 18px #11171E, 0 0 0 20px #2C3846, 0 40px 120px rgba(0,0,0,.6)}
.frame-stand{position:absolute;background:linear-gradient(#1B232D,#11171E);border:2px solid #2C3846;border-top:none}
.cursor{position:absolute;left:0;top:0;width:64px;height:64px;opacity:0;z-index:50;filter:drop-shadow(0 6px 10px rgba(0,0,0,.55))}
.ring{position:absolute;left:0;top:0;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;
  border:7px solid var(--blue);opacity:0;z-index:49;box-shadow:0 0 30px rgba(46,155,255,.7)}
.hlbox{position:absolute;border:6px solid var(--orange);border-radius:12px;opacity:0;z-index:40;
  box-shadow:0 0 0 2000px rgba(5,7,10,.0), 0 0 36px rgba(255,138,31,.65), inset 0 0 24px rgba(255,138,31,.25)}
.hlbox.dim{box-shadow:0 0 0 2400px rgba(5,7,10,.55), 0 0 36px rgba(255,138,31,.65)}
.hltag{position:absolute;left:-6px;top:-62px;background:var(--orange);color:#0D1116;font-family:var(--head);font-weight:800;
  font-size:40px;padding:4px 16px;border-radius:8px 8px 8px 0;white-space:nowrap}
.typer{position:absolute;opacity:0;font-family:var(--body);font-weight:500;white-space:pre}
.typer .ch{display:none}
.typer .caret{display:inline-block;width:.08em;height:1em;margin-left:.04em;background:var(--blue);vertical-align:-.12em}
.counter{position:absolute;opacity:0;font-family:var(--head);font-weight:800;font-variant-numeric:tabular-nums}
.counter span{display:none;position:absolute;left:0;top:0;white-space:nowrap}
.flash{position:absolute;inset:0;z-index:90;opacity:0;pointer-events:none}
.wipebar{position:absolute;top:0;width:160px;height:100%;z-index:90;opacity:0;
  background:linear-gradient(90deg, transparent, var(--orange) 40%, #FFD3A6 50%, var(--orange) 60%, transparent)}
.closing-icon{position:absolute;opacity:0;border-radius:44px;box-shadow:0 0 90px rgba(46,155,255,.45)}
.closing-glow{position:absolute;border-radius:50%;opacity:0;background:radial-gradient(circle, rgba(46,155,255,.35), transparent 65%)}
.chip{display:inline-block;background:var(--panel);border:2px solid var(--line);border-radius:10px;padding:10px 20px}
`;
}
