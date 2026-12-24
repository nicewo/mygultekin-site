// Film kurucu: films/<slug>/film.mjs icindeki build(f) bu nesneyi kullanir.
// Tum zamanlar filmin mutlak saniyesidir. Animasyonlar tek GSAP zaman cizelgesinde: window.__timelines["main"].
import { existsSync, copyFileSync, mkdirSync } from "node:fs";
import { join, isAbsolute, basename, extname } from "node:path";
import { createHash } from "node:crypto";
import { imageSize } from "./image.mjs";
import { COLORS } from "./theme.mjs";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const r2 = (v) => Math.round(v * 1000) / 1000;
const J = (o) => JSON.stringify(o);
// *metin* turuncu, _metin_ mavi vurgu
const markup = (s) => esc(s).replace(/\*([^*]+)\*/g, '<span class="hl">$1</span>').replace(/_([^_]+)_/g, '<span class="hb">$1</span>');
const plain = (s) => String(s).replace(/[*_]/g, "");

export const TRANSITIONS = ["fade", "slide", "push", "zoom", "wipe", "iris", "flash", "blur"];
export const SAFE = { top: 200, bottom: 420, right: 140, left: 0 };

const CURSOR_SVG = `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg"><path d="M4 2 L4 50 L17 38 L26 58 L35 54 L26 35 L44 35 Z" fill="#fff" stroke="#0D1116" stroke-width="3.5" stroke-linejoin="round"/></svg>`;

export class Film {
  constructor({ W = 1080, H = 1920, fps = 30, duration, beats = null, filmDir, repoRoot, projectDir }) {
    Object.assign(this, { W, H, fps, duration, beats, filmDir, repoRoot, projectDir });
    this.C = COLORS;
    this.scenes = []; this.overlay = []; this.lines = []; this.sfxCues = []; this.warnings = [];
    this.n = 0; this.assets = new Map(); this.lastTransition = null;
    this.cur = { x: W * 0.6, y: H * 0.55, shown: false, made: false };
  }

  // ---- yardimcilar ----
  uid(p = "e") { return `${p}${++this.n}`; }
  warn(m) { this.warnings.push(m); }
  // immediateRender:false -> baslangic durumu tween'in kendi zamanina kadar uygulanmaz (ilk durum CSS'ten ya da set'ten gelir).
  // Ayni ogeye ardisik tween'lerde from = onceki to olmali; boyle ileri/geri seek tutarli kalir.
  tw(id, from, to, at) { this.lines.push(`tl.fromTo(${J("#" + id)},${J(from)},${J(Object.assign({ immediateRender: false }, to))},${r2(Math.max(0, at))});`); }
  to(id, to, at) { this.lines.push(`tl.to(${J("#" + id)},${J(to)},${r2(at)});`); }
  set(id, vars, at) { this.lines.push(`tl.set(${J("#" + id)},${J(vars)},${r2(at)});`); }
  js(code) { this.lines.push(code); }
  sfx(name, t, vol = 0.8) { if (t >= 0 && t < this.duration) this.sfxCues.push({ name, t: r2(t), vol }); }

  // vurus yardimcilari: beat(n) = drop + n vurus; bar(n) = drop + n olcu; snap(t) en yakin vurus
  beat(n) { const b = this.beats; return b ? r2(b.drop + n * b.beat) : n * 0.5; }
  bar(n) { const b = this.beats; return b ? r2(b.drop + n * b.bar) : n * 2; }
  snap(t) { const b = this.beats; if (!b) return t; return r2(b.drop + Math.round((t - b.drop) / b.beat) * b.beat); }

  asset(src) {
    if (this.assets.has(src)) return this.assets.get(src);
    let p = src;
    if (!isAbsolute(p) || !existsSync(p)) {
      const rel = src.replace(/^\/+/, "");
      p = [join(this.filmDir, rel), join(this.repoRoot, rel)].find((x) => existsSync(x));
      if (!p) throw new Error(`Gorsel bulunamadi: ${src}`);
    }
    const h = createHash("md5").update(p).digest("hex").slice(0, 6);
    const name = `${basename(p, extname(p)).replace(/[^\w-]+/g, "_")}-${h}${extname(p).toLowerCase()}`;
    mkdirSync(join(this.projectDir, "img"), { recursive: true });
    copyFileSync(p, join(this.projectDir, "img", name));
    const out = { rel: `img/${name}`, abs: p, ...imageSize(p) };
    this.assets.set(src, out);
    return out;
  }

  checkSafe(what, x, y, w, h) {
    const W = this.W, H = this.H;
    if (y < SAFE.top - 1 || y + h > H - SAFE.bottom + 1 || x + w > W - SAFE.right + 1 || x < -1)
      this.warn(`${what}: guvenli alan disinda (x=${Math.round(x)} y=${Math.round(y)} w=${Math.round(w)} h=${Math.round(h)})`);
  }

  // ---- sahne ----
  scene({ start, end, bg = "grid", id } = {}) {
    const sc = { id: id || this.uid("sc"), start: r2(start), end: r2(end), bg, html: [] };
    sc.inId = sc.id + "-in";
    this.scenes.push(sc);
    return sc;
  }
  html(sc, html) { sc.html.push(html); }
  el(sc, { x = 0, y = 0, w, h, html = "", cls = "", style = "", id } = {}) {
    id = id || this.uid("el");
    const sz = (w != null ? `width:${w}px;` : "") + (h != null ? `height:${h}px;` : "");
    sc.html.push(`<div id="${id}" class="abs ${cls}" style="left:${x}px;top:${y}px;${sz}${style}">${html}</div>`);
    return id;
  }

  // ---- yazi ----
  // anim: up | pop | fade | left | none ; out: true ise dur sonunda kaybolur
  text(sc, str, o = {}) {
    const { x = 70, y = 300, size = 110, font = "head", color, align = "left", anim = "up", weight, style = "", check = true } = o;
    const w = o.w ?? this.W - x - SAFE.right;
    const at = r2(o.at ?? sc.start), dur = o.dur ?? null;
    const id = o.id || this.uid("t");
    const words = plain(str).split(/\s+/).filter(Boolean).length;
    if (check && words > 7) this.warn(`Yazi 7 kelimeden uzun (${words}): "${plain(str)}"`);
    if (check && dur != null && dur < 1.2) this.warn(`Yazi 1,2 sn'den kisa duruyor (${dur}): "${plain(str)}"`);
    const lines = String(str).split("\n");
    const cw = font === "head" ? 0.44 : 0.52;
    const estLines = lines.reduce((n, l) => n + Math.max(1, Math.ceil((plain(l).length * size * cw) / w)), 0);
    const lh = font === "head" ? 1.04 : 1.25;
    if (check) this.checkSafe(`Yazi "${plain(str).slice(0, 30)}"`, x, y, w, estLines * size * lh);
    const st = `left:${x}px;top:${y}px;width:${w}px;font-size:${size}px;text-align:${align};` +
      (color ? `color:${color};` : "") + (weight ? `font-weight:${weight};` : "") + style;
    sc.html.push(`<div id="${id}" class="t t-${font}" style="${st}">${markup(str)}</div>`);
    const ins = {
      up: [{ opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }],
      pop: [{ opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.2)" }],
      fade: [{ opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power1.out" }],
      left: [{ opacity: 0, x: -90 }, { opacity: 1, x: 0, duration: 0.4, ease: "power3.out" }],
      none: [{ opacity: 0 }, { opacity: 1, duration: 0.01 }],
    }[anim];
    this.tw(id, ins[0], ins[1], at);
    if (dur != null) {
      const endState = Object.assign({}, ins[1]); delete endState.duration; delete endState.ease;
      this.tw(id, endState, { opacity: 0, y: -30, duration: 0.22, ease: "power2.in" }, at + dur - 0.22);
    }
    return id;
  }
  title(sc, str, o = {}) {
    // Iki satirli ust baslik biraz kucultulur: harf kuyruklari alttaki goruntuye degmesin
    const size = o.size ?? 128, two = String(str).includes("\n") && o.y >= 190 && o.y <= 280;
    return this.text(sc, str, Object.assign({}, o, { size: two ? Math.round(size * 0.92) : size }));
  }
  caption(sc, str, o = {}) {
    const { x = 60, y = this.H - SAFE.bottom - 150, size = 48 } = o;
    const at = r2(o.at ?? sc.start), dur = o.dur ?? null, id = this.uid("cap");
    const words = plain(str).split(/\s+/).filter(Boolean).length;
    if (words > 7) this.warn(`Altyazi 7 kelimeden uzun: "${plain(str)}"`);
    if (dur != null && dur < 1.2) this.warn(`Altyazi 1,2 sn'den kisa: "${plain(str)}"`);
    this.checkSafe(`Altyazi "${plain(str).slice(0, 30)}"`, x, y, this.W - x - SAFE.right, size * 1.2 + 36);
    sc.html.push(`<div id="${id}" class="cap" style="left:${x}px;top:${y}px;max-width:${this.W - x - SAFE.right}px;font-size:${size}px">${markup(str)}</div>`);
    this.tw(id, { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.3, ease: "power3.out" }, at);
    if (dur != null) this.tw(id, { opacity: 1, x: 0 }, { opacity: 0, x: 0, duration: 0.2 }, at + dur - 0.2);
    return id;
  }

  // ---- ekran goruntusu + yakinlasma ----
  // box: tuvaldeki yer; frame: null | 'phone' | 'monitor'. zoom(rect) kaynak piksel dikdortgeni alir.
  shot(sc, o) {
    const a = this.asset(o.src);
    const box = { x: o.x ?? 60, y: o.y ?? 260, w: o.w ?? this.W - 120, h: o.h ?? 1200 };
    const id = this.uid("shot"), img = id + "-img";
    const radius = o.frame === "phone" ? 50 : o.frame === "monitor" ? 10 : o.radius ?? 18;
    if (o.frame === "phone") this.el(sc, { x: box.x - 4, y: box.y - 4, w: box.w + 8, h: box.h + 8, cls: "frame-phone" });
    if (o.frame === "monitor") {
      this.el(sc, { x: box.x - 4, y: box.y - 4, w: box.w + 8, h: box.h + 8, cls: "frame-monitor" });
      this.el(sc, { x: box.x + box.w / 2 - 90, y: box.y + box.h + 22, w: 180, h: 70, cls: "frame-stand" });
      this.el(sc, { x: box.x + box.w / 2 - 190, y: box.y + box.h + 90, w: 380, h: 16, cls: "frame-stand", style: "border-radius:8px;border-top:2px solid #2C3846" });
    }
    sc.html.push(`<div id="${id}" class="shot" style="left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px;border-radius:${radius}px">` +
      `<img id="${img}" src="${a.rel}" width="${a.w}" height="${a.h}" style="width:${a.w}px;height:${a.h}px" alt=""></div>`);
    const f = this;
    const fitS = o.fit === "cover" ? Math.max(box.w / a.w, box.h / a.h) : Math.min(box.w / a.w, box.h / a.h);
    const stateFor = (rect, label) => {
      let s = rect ? Math.min(box.w / rect.w, box.h / rect.h) : fitS;
      if (s > 1.6 + 1e-6) { f.warn(`${label}: ${basename(o.src)} ${s.toFixed(2)}x buyuyordu, 1.6x ile sinirlandi (daha yuksek olcekli goruntu al)`); s = 1.6; }
      const cx = rect ? rect.x + rect.w / 2 : a.w / 2, cy = rect ? rect.y + rect.h / 2 : a.h / 2;
      let x = box.w / 2 - cx * s, y = box.h / 2 - cy * s;
      if (a.w * s >= box.w) x = Math.min(0, Math.max(box.w - a.w * s, x)); else x = (box.w - a.w * s) / 2;
      if (a.h * s >= box.h) y = Math.min(0, Math.max(box.h - a.h * s, y)); else y = (box.h - a.h * s) / 2;
      return { x: r2(x), y: r2(y), scale: r2(s) };
    };
    const keys = [{ t: -1, end: -1, st: stateFor(o.start || null, "Ilk gorunum") }];
    this.set(img, keys[0].st, 0);
    const shot = {
      id, img, box, src: a,
      state(t = Infinity) { let k = keys[0]; for (const q of keys) if (q.t <= t) k = q; return k.st; },
      zoom(rect, at, dur = 0.8, ease = "power3.inOut") {
        const prev = keys[keys.length - 1].st, st = stateFor(rect, "Yakinlasma");
        f.tw(img, prev, Object.assign({}, st, { duration: dur, ease }), at);
        keys.push({ t: r2(at), end: r2(at + dur), st });
        return shot;
      },
      full(at, dur = 0.7) { return shot.zoom(null, at, dur); },
      // kaynak pikselden tuval noktasina (t aninda gecerli yakinlasmaya gore)
      pt(px, py, t = Infinity) { const s = shot.state(t); return { x: r2(box.x + s.x + px * s.scale), y: r2(box.y + s.y + py * s.scale) }; },
      rect(r, t = Infinity) { const p = shot.pt(r.x, r.y, t), s = shot.state(t).scale; return { x: p.x, y: p.y, w: r2(r.w * s), h: r2(r.h * s) }; },
    };
    if (o.in !== false) this.tw(id, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.35, ease: "power2.out" }, o.at ?? sc.start);
    return shot;
  }

  // ---- imlec + tiklama ----
  ensureCursor() {
    if (this.cur.made) return;
    this.cur.made = true;
    this.overlay.push(`<div id="cursor" class="cursor">${CURSOR_SVG}</div>`);
    this.set("cursor", { x: this.cur.x, y: this.cur.y, opacity: 0, scale: 1 }, 0);
  }
  cursorShow(p, at) {
    this.ensureCursor();
    this.tw("cursor", { x: p.x, y: p.y, opacity: 0, scale: 1 }, { x: p.x, y: p.y, opacity: 1, scale: 1, duration: 0.2 }, at);
    Object.assign(this.cur, { x: p.x, y: p.y, shown: true });
  }
  cursorTo(p, at, dur = 0.6) {
    this.ensureCursor();
    if (!this.cur.shown) this.cursorShow(this.cur, at - 0.2);
    this.tw("cursor", { x: this.cur.x, y: this.cur.y, opacity: 1, scale: 1 }, { x: p.x, y: p.y, opacity: 1, scale: 1, duration: dur, ease: "power2.inOut" }, at);
    Object.assign(this.cur, { x: p.x, y: p.y });
  }
  cursorHide(at) {
    if (!this.cur.made) return;
    this.tw("cursor", { x: this.cur.x, y: this.cur.y, opacity: 1, scale: 1 }, { x: this.cur.x, y: this.cur.y, opacity: 0, scale: 1, duration: 0.2 }, at);
    this.cur.shown = false;
  }
  // p noktasina (move>0 ise imleci getirerek) tiklama: basma + halka + tik sesi
  click(p, at, { move = 0.6, sound = true, color } = {}) {
    if (move > 0) this.cursorTo(p, at - move, move);
    else if (!this.cur.shown) this.cursorShow(p, at - 0.2);
    Object.assign(this.cur, { x: p.x, y: p.y });
    this.tw("cursor", { x: p.x, y: p.y, opacity: 1, scale: 1 }, { x: p.x, y: p.y, opacity: 1, scale: 0.82, duration: 0.08 }, at);
    this.tw("cursor", { x: p.x, y: p.y, opacity: 1, scale: 0.82 }, { x: p.x, y: p.y, opacity: 1, scale: 1, duration: 0.14 }, at + 0.08);
    const id = this.uid("ring");
    this.overlay.push(`<div id="${id}" class="ring" style="left:${p.x}px;top:${p.y}px;${color ? `border-color:${color};` : ""}"></div>`);
    this.tw(id, { opacity: 0.95, scale: 0.2 }, { opacity: 0, scale: 1.5, duration: 0.5, ease: "power2.out" }, at);
    if (sound) this.sfx("click", at - 0.01, 0.9);
    return id;
  }

  // ---- vurgu cercevesi (tuval dikdortgeni) ----
  highlight(r, at, dur = 1.5, { label, dim = false, color } = {}) {
    const id = this.uid("hl"), pad = 10;
    const x = r.x - pad, y = r.y - pad, w = r.w + 2 * pad, h = r.h + 2 * pad;
    this.overlay.push(`<div id="${id}" class="hlbox${dim ? " dim" : ""}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${color ? `border-color:${color};` : ""}">` +
      (label ? `<div class="hltag"${color ? ` style="background:${color}"` : ""}>${esc(label)}</div>` : "") + `</div>`);
    if (label) this.checkSafe(`Vurgu etiketi "${label}"`, x, y - 62, Math.min(w, label.length * 22 + 40), 62);
    this.tw(id, { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 0.28, ease: "back.out(2)" }, at);
    this.tw(id, { opacity: 1, scale: 1 }, { opacity: 0, scale: 1, duration: 0.25 }, at + dur - 0.25);
    this.sfx("pop", at, 0.55);
    return id;
  }

  // ---- yazi yazma ----
  type(sc, str, o = {}) {
    const { x = 80, y = 800, size = 64, color = COLORS.ink, cps = 16, caret = true, font = "body", style = "" } = o;
    const at = r2(o.at ?? sc.start), id = this.uid("ty");
    const chars = Array.from(String(str));
    const spans = chars.map((c, i) => `<span id="${id}-c${i}" class="ch">${esc(c)}</span>`).join("");
    sc.html.push(`<div id="${id}" class="typer" style="left:${x}px;top:${y}px;font-size:${size}px;color:${color};${font === "head" ? "font-family:var(--head);font-weight:700;" : ""}${style}">` +
      `${spans}${caret ? `<span id="${id}-caret" class="caret"></span>` : ""}</div>`);
    this.set(id, { opacity: 1 }, at);
    chars.forEach((c, i) => this.set(`${id}-c${i}`, { display: "inline" }, at + 0.15 + i / cps));
    const end = r2(at + 0.15 + chars.length / cps);
    if (caret) {
      const until = Math.min(o.caretUntil ?? end + 1.2, sc.end - 0.1);
      const blinks = Math.max(1, Math.floor((until - at) / 0.45) - 1);
      this.lines.push(`tl.fromTo(${J("#" + id + "-caret")},{opacity:1},{opacity:0,duration:0.45,ease:"steps(1)",repeat:${blinks},yoyo:true,immediateRender:false},${at});`);
    }
    // her 3 karakterde bir hafif tus sesi
    for (let i = 0; i < chars.length; i += 3) this.sfx("click", at + 0.15 + i / cps, 0.25);
    return end;
  }

  // ---- sayac ----
  counter(sc, o) {
    const { from = 0, to, x = 80, y = 700, size = 160, color = COLORS.ink, prefix = "", suffix = "", decimals = 0, align = "left", w = 800 } = o;
    const at = r2(o.at ?? sc.start), dur = o.dur ?? 1.2, id = this.uid("cnt");
    const steps = Math.max(2, Math.round(dur * this.fps));
    const fmt = (v) => prefix + v.toLocaleString("tr-TR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    let spans = "";
    for (let i = 0; i <= steps; i++) {
      const p = i / steps, e = 1 - Math.pow(1 - p, 3);
      spans += `<span id="${id}-${i}" style="width:${w}px;text-align:${align}">${esc(fmt(from + (to - from) * e))}</span>`;
    }
    this.checkSafe("Sayac", x, y, w, size * 1.1);
    sc.html.push(`<div id="${id}" class="counter" style="left:${x}px;top:${y}px;width:${w}px;height:${size * 1.1}px;font-size:${size}px;color:${color}">${spans}</div>`);
    this.set(id, { opacity: 1 }, at);
    for (let i = 0; i <= steps; i++) {
      this.set(`${id}-${i}`, { display: "block" }, at + (i * dur) / steps);
      if (i > 0) this.set(`${id}-${i - 1}`, { display: "none" }, at + (i * dur) / steps);
    }
    return id;
  }

  // ---- gecisler ----
  // kind: fade | slide | push | zoom | wipe | iris | flash | blur. A'nin sonu ve B'nin basi otomatik ayarlanir.
  transition(kind, A, B, at, dur = 0.5, { sound = true } = {}) {
    if (!TRANSITIONS.includes(kind)) throw new Error(`Bilinmeyen gecis: ${kind}. Secenekler: ${TRANSITIONS.join(", ")}`);
    if (this.lastTransition === kind) this.warn(`Ayni gecis arka arkaya: ${kind} (${at}s)`);
    this.lastTransition = kind;
    at = r2(at);
    if (kind === "flash") {
      // flas tepe aninda kesme: B tepe aninda baslar, A tepe aninda biter
      const peak = r2(at + dur * 0.4);
      A.end = peak; B.start = peak;
    } else { A.end = Math.max(A.end, r2(at + dur)); B.start = Math.min(B.start, at); }
    const a = A.inId, b = B.inId, W = this.W, H = this.H;
    const e = "power3.inOut";
    switch (kind) {
      case "fade":
        this.tw(b, { opacity: 0 }, { opacity: 1, duration: dur, ease: "none" }, at); break;
      case "slide":
        this.tw(a, { x: 0 }, { x: -W, duration: dur, ease: e }, at);
        this.tw(b, { x: W }, { x: 0, duration: dur, ease: e }, at); break;
      case "push":
        this.tw(a, { y: 0, opacity: 1 }, { y: -H * 0.35, opacity: 0.2, duration: dur, ease: e }, at);
        this.tw(b, { y: H }, { y: 0, duration: dur, ease: e }, at); break;
      case "zoom":
        this.tw(a, { scale: 1, opacity: 1 }, { scale: 1.5, opacity: 0, duration: dur, ease: "power2.in" }, at);
        this.tw(b, { scale: 0.75, opacity: 0 }, { scale: 1, opacity: 1, duration: dur, ease: "power2.out" }, at); break;
      case "wipe": {
        this.tw(b, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: dur, ease: e }, at);
        const bar = this.uid("wb");
        this.overlay.push(`<div id="${bar}" class="wipebar" style="left:-80px"></div>`);
        this.tw(bar, { x: W, opacity: 1 }, { x: -80, opacity: 1, duration: dur, ease: e }, at);
        this.set(bar, { opacity: 0 }, at + dur); break;
      }
      case "iris":
        this.tw(b, { clipPath: "circle(0% at 50% 45%)" }, { clipPath: "circle(120% at 50% 45%)", duration: dur, ease: "power2.in" }, at); break;
      case "flash": {
        const fl = this.uid("fl");
        this.overlay.push(`<div id="${fl}" class="flash" style="background:radial-gradient(circle at 50% 45%, #fff, ${COLORS.blue} 70%)"></div>`);
        this.tw(fl, { opacity: 0 }, { opacity: 1, duration: dur * 0.4, ease: "power2.in" }, at);
        this.tw(fl, { opacity: 1 }, { opacity: 0, duration: dur * 0.6, ease: "power2.out" }, at + dur * 0.4); break;
      }
      case "blur":
        this.tw(a, { filter: "blur(0px)", opacity: 1 }, { filter: "blur(24px)", opacity: 0, duration: dur, ease: "power1.in" }, at);
        this.tw(b, { filter: "blur(24px)", opacity: 0 }, { filter: "blur(0px)", opacity: 1, duration: dur, ease: "power1.out" }, at); break;
    }
    if (sound) this.sfx(kind === "flash" ? "impact" : "whoosh", kind === "flash" ? at + dur * 0.35 : at - 0.08, kind === "flash" ? 0.7 : 0.6);
    return at + dur;
  }

  // ---- kapanis: simge + ad + adres ----
  closing(sc, { icon, name, url = "myusufgultekin.web.app", at, y = 560 } = {}) {
    at = r2(at ?? sc.start);
    const W = this.W, x0 = 70, tw = W - x0 - SAFE.right, cx = x0 + tw / 2; // guvenli alanin ortasi
    const iconSize = 300;
    const gid = this.el(sc, { x: cx - 400, y: y - 250, w: 800, h: 800, cls: "closing-glow" });
    this.tw(gid, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.8, ease: "power2.out" }, at);
    if (icon) {
      const a = this.asset(icon), id = this.uid("ico");
      sc.html.push(`<img id="${id}" class="closing-icon" src="${a.rel}" alt="" style="left:${cx - iconSize / 2}px;top:${y}px;width:${iconSize}px;height:${iconSize}px">`);
      this.tw(id, { opacity: 0, scale: 0.4, rotation: -8 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.5, ease: "back.out(1.8)" }, at);
      this.sfx("pop", at, 0.7);
    }
    this.text(sc, name, { x: x0, w: tw, y: y + iconSize + 60, size: 120, align: "center", anim: "up", at: at + 0.25 });
    this.text(sc, url, { x: x0, w: tw, y: y + iconSize + 210, size: 52, font: "body", align: "center", color: COLORS.blue, anim: "fade", at: at + 0.55 });
    this.sfx("confirm", at + 0.55, 0.6);
    return { cx };
  }

  // ---- HTML ----
  compose({ css, music, sfxFiles }) {
    const W = this.W, H = this.H, D = this.duration;
    let scenesHtml = "", z = 1, lane = 0;
    const sorted = [...this.scenes].sort((p, q) => p.start - q.start);
    for (const sc of sorted) {
      if (sc.end > D) sc.end = D;
      if (sc.start < 0) sc.start = 0;
      scenesHtml += `<div id="${sc.id}" class="clip scene" data-start="${sc.start}" data-duration="${r2(sc.end - sc.start)}" data-track-index="${lane}" style="z-index:${z++}">` +
        `<div id="${sc.inId}" class="scene-in bg-${sc.bg}">${sc.html.join("")}</div></div>\n`;
      lane = lane ? 0 : 1;
    }
    // sesler: muzik kendi seridinde, efektler cakismayan seritlere
    let audio = "";
    if (music) audio += `<audio id="music" src="${music}" data-start="0" data-duration="${D}" data-volume="1" data-track-index="10"></audio>\n`;
    const laneEnd = [];
    this.sfxCues.sort((p, q) => p.t - q.t).forEach((c, i) => {
      const f = sfxFiles[c.name];
      if (!f) throw new Error(`Bilinmeyen efekt: ${c.name}`);
      const len = r2(Math.min(f.seconds, D - c.t));
      let l = laneEnd.findIndex((e) => e <= c.t);
      if (l < 0) { l = laneEnd.length; laneEnd.push(0); }
      laneEnd[l] = c.t + len;
      audio += `<audio id="sfx${i}" src="${f.rel}" data-start="${c.t}" data-duration="${len}" data-volume="${c.vol}" data-track-index="${11 + l}"></audio>\n`;
    });
    return `<!doctype html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=${W}, height=${H}">
<script src="gsap.min.js"></script>
<style>
${css}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${D}" data-width="${W}" data-height="${H}" data-fps="${this.fps}">
${scenesHtml}<div id="overlay" class="clip" data-start="0" data-duration="${D}" data-track-index="5" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;z-index:1000;pointer-events:none">
${this.overlay.join("\n")}
</div>
${audio}</div>
<script>
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });
${this.lines.join("\n")}
window.__timelines["main"] = tl;
tl.seek(0);
</script>
</body>
</html>
`;
  }
}
