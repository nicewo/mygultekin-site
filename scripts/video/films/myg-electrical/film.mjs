// MYG Electrical dikey tanitim filmi (46 sn, synthwave 112 BPM). Senaryo: senaryo.md
// Uygulama goruntuleri gercek: scripts/video/shots/myg-electrical/ (myg-electrical-arac + myg-electrical-telefon.mjs)
// ve assets/images/apps/myg-electrical/. Masaustu goruntulerinde sag "Ozellikler" paneli hic gosterilmez (x < 2550).
const SH = "/scripts/video/shots/myg-electrical/";
const IMG = "/assets/images/apps/myg-electrical/";
const ICON = "/assets/images/myg-electrical-icon.webp";

// ---- saha cizimi: karmakarisik pano (uygulama ekrani degil) ----
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function messyPanel(id, { w = 860, h = 1100, seed = 7, highlight = true } = {}) {
  const R = rng(seed);
  const cols = ["#A0682F", "#5A5F66", "#8A8F96", "#2E6BD8", "#D8343A", "#E8E8E8", "#7A3E9D", "#C9A227"];
  let s = `<svg id="${id}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" style="position:absolute;left:0;top:0;overflow:visible">`;
  s += `<rect x="10" y="10" width="${w - 20}" height="${h - 20}" rx="18" fill="#2A323C" stroke="#4A5562" stroke-width="10"/>`;
  s += `<rect x="40" y="40" width="${w - 80}" height="${h - 80}" rx="6" fill="#1A2029"/>`;
  const rails = [170, 420, 670];
  const pins = [];
  for (const ry of rails) {
    s += `<rect x="60" y="${ry - 14}" width="${w - 120}" height="28" fill="#9AA3AD"/>`;
    let x = 80;
    while (x < w - 140) {
      const dw = 40 + Math.floor(R() * 3) * 30, dh = 110;
      s += `<rect x="${x}" y="${ry - dh / 2}" width="${dw}" height="${dh}" rx="6" fill="#${R() > 0.5 ? "C9CED6" : "46505E"}" stroke="#66717F" stroke-width="3"/>`;
      pins.push({ x: x + dw / 2, y: ry - dh / 2 }, { x: x + dw / 2, y: ry + dh / 2 });
      x += dw + 14;
    }
  }
  // klemens sirasi
  const ty = h - 150;
  for (let i = 0; i < 26; i++) { const x = 70 + i * 28; s += `<rect x="${x}" y="${ty}" width="22" height="70" fill="#8C96A0" stroke="#55606B" stroke-width="2"/>`; pins.push({ x: x + 11, y: ty }); }
  // birbirine dolasan kablolar
  let paths = "";
  for (let i = 0; i < 34; i++) {
    const a = pins[Math.floor(R() * pins.length)], b = pins[Math.floor(R() * pins.length)];
    const c1x = 60 + R() * (w - 120), c1y = 60 + R() * (h - 200), c2x = 60 + R() * (w - 120), c2y = 60 + R() * (h - 200);
    paths += `<path class="mw" pathLength="1" d="M${a.x},${a.y} C${c1x},${c1y} ${c2x},${c2y} ${b.x},${b.y}" stroke="${cols[i % cols.length]}" stroke-width="${6 + Math.round(R() * 3)}" fill="none" stroke-linecap="round"/>`;
  }
  s += `<g id="${id}-w">${paths}</g>`;
  if (highlight) {
    s += `<path id="${id}-hl" d="M150,${rails[0] + 55} C820,260 40,760 ${w - 220},${ty}" stroke="#FF8A1F" stroke-width="13" fill="none" stroke-linecap="round" style="filter:drop-shadow(0 0 14px #FF8A1F)"/>`;
    s += `<g id="${id}-q" style="transform-origin:${w - 220}px ${ty - 90}px"><circle cx="${w - 220}" cy="${ty - 90}" r="58" fill="#FF8A1F"/><text x="${w - 220}" y="${ty - 66}" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="78" fill="#0D1116">?</text></g>`;
  }
  return s + "</svg>";
}

export default {
  title: "MYG Electrical: Bu kablo nereye gidiyor?",
  duration: 46,
  poster: 0.5,
  music: { style: "synthwave", bpm: 112, key: "Em", seed: 81, drop: 10.71, end: 45.6 },
  css: `
.mw{stroke-dasharray:1;stroke-dashoffset:.3}
.bigchip{position:absolute;opacity:0;font-family:var(--head);font-weight:800;font-size:96px;color:var(--ink);background:var(--panel);
  border:3px solid var(--line);border-radius:18px;padding:10px 34px;white-space:nowrap}
.strike{position:absolute;height:12px;background:var(--bad);border-radius:6px;transform-origin:0 50%;transform:scaleX(0);box-shadow:0 0 18px rgba(255,77,79,.7)}
.phonebez{position:absolute;border-radius:58px;background:#05070A;border:3px solid #2C3846;
  box-shadow:0 0 0 12px #11171E,0 0 0 14px #2C3846,0 40px 120px rgba(0,0,0,.6)}
.tapring{position:absolute;left:0;top:0;width:130px;height:130px;margin:-65px 0 0 -65px;border-radius:50%;border:8px solid var(--orange);opacity:0;z-index:49;box-shadow:0 0 30px rgba(255,138,31,.7)}
.ghost{position:absolute;opacity:.16;filter:blur(2px)}
`,

  build(f) {
    const D = f.beats.drop;
    const tapRing = (p, at) => {
      const id = f.uid("tap");
      f.overlay.push(`<div id="${id}" class="tapring" style="left:${p.x}px;top:${p.y}px"></div>`);
      f.tw(id, { opacity: 1, scale: 0.3 }, { opacity: 0, scale: 1.4, duration: 0.5, ease: "power2.out" }, at);
      f.sfx("click", at - 0.01, 0.9);
    };

    // ================= 1) KANCA 0 - 3.2: karmakarisik pano =================
    const T1 = f.bar(-3.5);
    const A = f.scene({ start: 0, end: T1 + 0.5, bg: "deep" });
    const pan = f.el(A, { x: 60, y: 470, w: 860, h: 1100, html: messyPanel("mp", {}), style: "transform-origin:50% 60%" });
    f.tw(pan, { scale: 1 }, { scale: 1.08, duration: T1 + 0.5, ease: "none" }, 0);
    f.lines.push(`tl.fromTo(".mw",{strokeDashoffset:.3},{strokeDashoffset:0,duration:.9,ease:"power2.out",stagger:.01,immediateRender:false},0);`);
    f.js(`tl.fromTo("#mp-hl",{opacity:.35},{opacity:1,duration:${f.beats.beat / 2},repeat:9,yoyo:true,ease:"sine.inOut",immediateRender:false},0);`);
    f.tw("mp-q", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2.5)" }, 0.35);
    f.sfx("pop", 0.35, 0.6);
    // ilk kare kapak gibi okunsun: baslik 0. karede tam gorunur
    const hook = f.title(A, "Bu kablo\n*nereye* gidiyor?", { y: 205, size: 118, anim: "none", at: 0, dur: 2.05 });
    f.set(hook, { opacity: 1 }, 0);
    f.title(A, "En iyisi sonda:\n_teknisyenin telefonu_", { y: 205, size: 92, anim: "up", at: 2.0, dur: T1 + 0.4 - 2.0 });

    // ================= 2) DERT 3.2 - 6.4: hep elle =================
    const T2 = f.bar(-2);
    const B = f.scene({ start: T1, end: T2 + 0.5, bg: "grid" });
    f.transition("push", A, B, T1, 0.45);
    f.el(B, { x: 60, y: 330, w: 860, h: 1100, cls: "ghost", html: messyPanel("mp2", { highlight: false, seed: 7 }) });
    const chips = ["Elle çizim", "Elle liste", "Elle kontrol"];
    chips.forEach((c, i) => {
      const at = T1 + 0.25 + i * f.beats.beat * 1.5, y = 420 + i * 230;
      const id = f.uid("chip");
      f.html(B, `<div id="${id}" class="bigchip" style="left:${90 + i * 40}px;top:${y}px">${c}</div>`);
      f.tw(id, { opacity: 0, x: -80 }, { opacity: 1, x: 0, duration: 0.35, ease: "back.out(1.6)" }, at);
      f.sfx("pop", at, 0.5);
      const st = f.el(B, { x: 80 + i * 40, y: y + 64, w: 520, h: 12, cls: "strike" });
      f.tw(st, { scaleX: 0 }, { scaleX: 1, duration: 0.25, ease: "power3.out" }, T2 - 0.75 + i * 0.12);
    });
    f.sfx("impact", T2 - 0.75, 0.45);
    f.caption(B, "Bir *yanlış* kablo = sahada arıza", { y: 1150, at: T1 + 1.9, dur: T2 + 0.4 - (T1 + 1.9) });

    // ================= 3) COZUM ONCESI 6.4 - drop: cihazi hizala =================
    const C = f.scene({ start: T2, end: D + 0.3, bg: "plain" });
    f.transition("wipe", B, C, T2, 0.45);
    const BOX = { x: 60, y: 330, w: 860, h: 1100 };
    const POWER = { x: 760, y: 370, w: 720, h: 1010 };
    const s3 = f.shot(C, Object.assign({ src: SH + "21-kaymis.png", frame: "monitor", start: { x: 0, y: 0, w: 2550, h: 2000 }, at: T2 }, BOX));
    s3.zoom(POWER, T2 + 1.05, 0.8);
    f.title(C, "Cihazı _hizaya_ çek…", { y: 205, size: 96, anim: "left", at: T2 + 1.2, dur: D - T2 - 1.0 });
    const m1Off = s3.pt(1212, 1236), m1On = s3.pt(1040, 1236);
    f.cursorShow({ x: m1Off.x + 60, y: m1Off.y + 90 }, T2 + 2.0);
    f.cursorTo(m1Off, T2 + 2.2, 0.45);
    f.click(m1Off, T2 + 2.85, { move: 0 });
    f.cursorTo(m1On, D - 1.15, 0.9);
    f.highlight(s3.rect({ x: 1120, y: 1150, w: 190, h: 200 }), T2 + 2.9, 1.25, { label: "-M1" });

    // ================= 4) DROP: kablolar kendiliginden =================
    const S4end = f.bar(2);
    const E = f.scene({ start: D, end: S4end + 0.4, bg: "plain" });
    f.transition("flash", C, E, D - 0.16, 0.4);
    const s4 = f.shot(E, Object.assign({ src: SH + "20-kablolu.png", frame: "monitor", start: POWER, in: false }, BOX));
    f.cursorHide(D + 0.5);
    f.title(E, "Kablo *kendiliğinden*", { y: 205, size: 100, anim: "pop", at: D + 0.05, dur: f.bar(1) - D - 0.1 });
    f.highlight(s4.rect({ x: 955, y: 890, w: 170, h: 280 }, D + 0.7), D + 0.7, 1.5, { label: "3 kablo" });
    s4.zoom({ x: 790, y: 650, w: 540, h: 690 }, f.bar(1) - 0.2, 0.8);
    f.title(E, "Pinler hizada: _bağlı_", { y: 205, size: 96, anim: "up", at: f.bar(1), dur: S4end + 0.3 - f.bar(1) });

    // ================= 5) DRC: hata kirmizi =================
    const T5 = S4end - 0.3, S5end = f.bar(4.5);
    const G = f.scene({ start: T5, end: S5end + 0.4, bg: "plain" });
    f.transition("slide", E, G, T5, 0.5);
    const s5 = f.shot(G, Object.assign({ src: SH + "23-drc-kamara.png", frame: "monitor", start: { x: 0, y: 0, w: 2550, h: 2000 }, in: false }, BOX));
    f.title(G, "Kontrol hatayı _yakalar_", { y: 205, size: 100, anim: "left", at: T5 + 0.4, dur: 2.6 });
    s5.zoom({ x: 1200, y: 330, w: 760, h: 760 }, T5 + 1.3, 0.8);
    f.highlight(s5.rect({ x: 1355, y: 722, w: 425, h: 312 }, T5 + 2.2), T5 + 2.2, 1.7, { label: "HATA", color: f.C.bad });
    s5.zoom({ x: 585, y: 1560, w: 1000, h: 260 }, T5 + 3.6, 0.8);
    f.title(G, "*I7.3* iki girişe verilmiş", { y: 205, size: 100, anim: "up", at: T5 + 3.7, dur: S5end + 0.3 - (T5 + 3.7) });

    // ================= 6) MALZEME LISTESI =================
    const T6 = S5end - 0.25, S6end = f.bar(6.5);
    const H = f.scene({ start: T6, end: S6end + 0.4, bg: "grid" });
    f.transition("zoom", G, H, T6, 0.5);
    const s6 = f.shot(H, { src: SH + "24-malzeme.png", x: 110, y: 330, w: 820, h: 1160, radius: 10, at: T6 + 0.1 });
    s6.zoom({ x: 290, y: 250, w: 1000, h: 1150 }, T6 + 1.3, 0.8);
    f.title(H, "Malzeme listesi _hazır_", { y: 205, size: 100, anim: "pop", at: T6 + 0.3, dur: 2.0 });
    f.title(H, "Excel ve PDF *rapor sayfası*", { y: 205, size: 92, anim: "up", at: T6 + 2.4, dur: S6end + 0.3 - (T6 + 2.4) });

    // ================= 7) KABLO NO + PDF =================
    const T7 = S6end - 0.25, T7b = f.bar(7.75);
    const K = f.scene({ start: T7, end: T7b + 0.5, bg: "deep" });
    f.transition("iris", H, K, T7, 0.5);
    const s7 = f.shot(K, { src: IMG + "eplan-gorunum.webp", x: 70, y: 330, w: 860, h: 870, radius: 10, at: T7 + 0.1 });
    s7.zoom({ x: 120, y: 20, w: 720, h: 700 }, T7 + 1.0, 0.9);
    f.title(K, "Kablo no _otomatik_", { y: 205, size: 100, anim: "left", at: T7 + 0.25, dur: T7b + 0.4 - (T7 + 0.25) });

    const S8 = f.bar(9);
    const L = f.scene({ start: T7b, end: S8 + 0.3, bg: "deep" });
    f.transition("fade", K, L, T7b, 0.4);
    const s7b = f.shot(L, { src: IMG + "pdf-sema.webp", x: 70, y: 380, w: 860, h: 900, radius: 10, in: false });
    s7b.zoom({ x: 780, y: 80, w: 560, h: 560 }, T7b + 0.9, 0.8);
    f.title(L, "Antetli, vektörel *PDF*", { y: 205, size: 100, anim: "pop", at: T7b + 0.15, dur: S8 + 0.2 - (T7b + 0.15) });

    // ================= 8) EN GUCLU AN: teknisyenin telefonu =================
    const T8 = S8 - 0.2, END8 = f.bar(14.5);
    const P = f.scene({ start: T8, end: END8 + 0.4, bg: "grid" });
    f.transition("blur", L, P, T8, 0.45);
    const PB = { x: 158, y: 335, w: 624, h: 1150 };
    const bez = f.el(P, { x: PB.x - 14, y: PB.y - 14, w: PB.w + 28, h: PB.h + 28, cls: "phonebez" });
    f.tw(bez, { opacity: 0, y: 120 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, T8 + 0.1);
    const VIEW = { x: 0, y: 0, w: 1170, h: 2157 };
    const phones = ["30-telefon-0", "31-telefon-1", "32-telefon-2", "33-telefon-3", "34-telefon-sorun"].map((n, i) => {
      const s = f.shot(P, Object.assign({ src: SH + n + ".png", radius: 44, start: VIEW, in: false }, PB));
      if (i === 0) f.tw(s.id, { opacity: 0, y: 120 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, T8 + 0.1);
      else f.set(s.id, { opacity: 0 }, 0);
      return s;
    });
    const show = (i, at) => f.tw(phones[i].id, { opacity: 0 }, { opacity: 1, duration: 0.1 }, at);
    f.title(P, "Teknisyen _işaretler_", { y: 205, size: 92, anim: "up", at: T8 + 0.3, dur: 4.9 });
    const taps = [{ x: 300, y: 900 }, { x: 300, y: 1480 }, { x: 300, y: 2050 }];
    taps.forEach((t, i) => { const at = f.snap(T8 + 1.5 + i * 1.07); tapRing(phones[0].pt(t.x, t.y), at); show(i + 1, at + 0.05); });
    f.highlight(phones[3].rect({ x: 36, y: 175, w: 1098, h: 115 }), f.snap(T8 + 4.0), 1.4, { label: "3 / 36", color: f.C.ok });
    const tSorun = f.snap(T8 + 5.4);
    f.title(P, "Sorun? _Tek dokunuş_", { y: 205, size: 92, anim: "up", at: tSorun - 0.15, dur: 2.6 });
    show(4, tSorun);
    tapRing(phones[4].pt(220, 1270), tSorun + 0.1);
    f.title(P, "İnternetsiz, *tek dosya*", { y: 205, size: 92, anim: "up", at: tSorun + 2.6, dur: END8 + 0.3 - (tSorun + 2.6) });

    // ================= 9) KAPANIS =================
    const Z = f.scene({ start: END8, end: 46, bg: "grid" });
    f.transition("wipe", P, Z, END8, 0.45);
    f.el(Z, { x: 60, y: 330, w: 860, h: 1100, cls: "ghost", html: messyPanel("mp3", { highlight: false, seed: 7 }) });
    f.title(Z, "Nereye gittiği *listede*.", { y: 230, size: 96, anim: "pop", at: END8 + 0.3 });
    f.closing(Z, { icon: ICON, name: "MYG Electrical", at: END8 + 0.7, y: 470 });
  },
};
