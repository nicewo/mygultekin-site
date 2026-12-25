// MYG Electrical dikey tanitim filmi (49 sn, synthwave 112 BPM). Senaryo: senaryo.md
// Uygulama goruntuleri gercek: scripts/video/shots/myg-electrical/ (myg-electrical-arac + myg-electrical-telefon.mjs)
// ve assets/images/apps/myg-electrical/. Masaustu goruntulerinde sag "Ozellikler" paneli hic gosterilmez (x < 2550).
const SH = "/scripts/video/shots/myg-electrical/";
const IMG = "/assets/images/apps/myg-electrical/";
const ICON = "/assets/images/myg-electrical-icon.webp";

import { messyPanel } from "./pano.mjs"; // saha cizimi: karmakarisik pano (uygulama ekrani degil)

export default {
  title: "MYG Electrical: Bu kablo nereye gidiyor?",
  duration: 49.3,
  poster: 0.5,
  music: { style: "synthwave", bpm: 112, key: "Em", seed: 81, drop: 10.71, end: 48.9 },
  css: `
.aipage{position:absolute;border-radius:6px;overflow:hidden;background:#fff;box-shadow:0 14px 40px rgba(0,0,0,.55)}
.aipage img{display:block;width:100%;height:100%}
.bub{position:absolute;opacity:0;font-family:var(--body);font-weight:500;font-size:44px;line-height:1.28;padding:26px 34px;border-radius:30px;color:#EAF0F6}
.bub.me{background:#1D5FA8;border-bottom-right-radius:6px}
.bub.ai{background:#26303B;border:2px solid #3A4856;border-bottom-left-radius:6px}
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
    // turuncu kablonun icinden isik gecer: klemensten cikar, karmasada kaybolur
    f.js(`tl.fromTo("#mp-hl",{attr:{"stroke-dashoffset":.09}},{attr:{"stroke-dashoffset":-1},duration:1.35,repeat:2,ease:"power1.inOut",immediateRender:false},0);`);
    f.js(`tl.fromTo("#mp-glow",{opacity:.35},{opacity:1,duration:${f.beats.beat / 2},repeat:9,yoyo:true,ease:"sine.inOut",immediateRender:false},0);`);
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

    // ================= 4b) YAPAY ZEKA ILE PROJE =================
    // Pencere, JSON ve 11 sayfa gercek (shots/myg-electrical-arac, arguman "ai"); sohbet balonlari sade cizim.
    const AI0 = S4end - 0.3, AI1 = f.bar(2.65), AI2 = f.bar(3.75), AI3 = f.bar(4.35), AI4 = f.bar(5.5);
    const WIN = { x: 60, y: 400, w: 860, h: 968, radius: 14 };
    const N1 = f.scene({ start: AI0, end: AI1 + 0.4, bg: "grid" });
    f.transition("push", E, N1, AI0, 0.45);
    const a1 = f.shot(N1, Object.assign({ src: SH + "40-ai-komut.png", in: false }, WIN));
    f.title(N1, "Ya da makineyi *anlat*", { y: 205, size: 100, anim: "pop", at: AI0 + 0.25, dur: AI1 + 0.3 - (AI0 + 0.25) });
    a1.zoom({ x: 0, y: 540, w: 800, h: 900 }, AI0 + 0.45, 0.6);
    f.click(a1.pt(178, 1283), AI0 + 1.35, { move: 0.4 });
    f.cursorHide(AI1 - 0.05);

    const N2 = f.scene({ start: AI1, end: AI2 + 0.4, bg: "deep" });
    f.transition("slide", N1, N2, AI1, 0.4);
    f.title(N2, "Yapay zekâ _sorar_", { y: 205, size: 100, anim: "up", at: AI1 + 0.2, dur: AI2 + 0.3 - (AI1 + 0.2) });
    [["me", 250, 400, 670, "Sırlama hattı: 3 bant, zincir, pompa, karıştırıcı"], ["ai", 60, 610, 640, "Hangi PLC? Kaç acil stop var?"],
      ["me", 250, 820, 670, "Delta AS228, 2 acil stop"], ["ai", 60, 980, 640, "Tarif hazır: JSON"]].forEach(([who, x, y, w, t], i) => {
      const id = f.uid("bub"), at = AI1 + 0.2 + i * f.beats.beat * 0.85;
      f.html(N2, `<div id="${id}" class="bub ${who}" style="left:${x}px;top:${y}px;width:${w}px">${t}</div>`);
      f.tw(id, { opacity: 0, y: 40, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: "back.out(1.5)" }, at);
      f.sfx("pop", at, 0.45);
    });
    f.caption(N2, "İstediğin yapay zekâyla", { y: 1190, at: AI1 + 0.6, dur: AI2 + 0.3 - (AI1 + 0.6) });

    const N3 = f.scene({ start: AI2, end: AI3 + 0.3, bg: "grid" });
    f.transition("wipe", N2, N3, AI2, 0.35);
    const a3 = f.shot(N3, Object.assign({ src: SH + "41-ai-json.png", start: { x: 0, y: 540, w: 800, h: 900 }, in: false }, WIN));
    f.title(N3, "Cevabı _yapıştır_", { y: 205, size: 100, anim: "left", at: AI2 + 0.1, dur: AI3 + 0.2 - (AI2 + 0.1) });
    f.click(a3.pt(166, 1283), AI3 - 0.2, { move: 0.45 });
    f.cursorHide(AI3 + 0.1);

    const N4 = f.scene({ start: AI3, end: AI4 + 0.2, bg: "deep" });
    f.transition("flash", N3, N4, AI3, 0.3);
    f.sfx("impact", AI3 + 0.05, 0.5);
    f.title(N4, "*11 sayfa* çizildi", { y: 205, size: 104, anim: "pop", at: AI3 + 0.1, dur: 1.0 });
    for (let i = 0; i < 11; i++) {
      const id = f.uid("pg"), pw = 276, ph = 195, x = 60 + (i % 3) * (pw + 16), y = 400 + Math.floor(i / 3) * (ph + 22);
      f.html(N4, `<div id="${id}" class="aipage" style="left:${x}px;top:${y}px;width:${pw}px;height:${ph}px"><img src="${f.asset(SH + `42-ai-sayfa-${String(i + 1).padStart(2, "0")}.png`).rel}" alt=""></div>`);
      f.tw(id, { opacity: 0, scale: 0.5, y: 60 }, { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: "back.out(1.6)" }, AI3 + 0.1 + i * 0.055);
    }
    const a4 = f.shot(N4, { src: SH + "42-ai-sayfa-07.png", x: 60, y: 400, w: 860, h: 900, radius: 10, start: { x: 300, y: 270, w: 560, h: 586 }, in: false });
    f.set(a4.id, { opacity: 0 }, 0);
    f.tw(a4.id, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: "power3.out" }, AI3 + 1.0);
    f.title(N4, "PLC adresleri _hazır_", { y: 205, size: 100, anim: "up", at: AI3 + 1.05, dur: AI4 + 0.15 - (AI3 + 1.05) });

    // ================= 5) DRC: hata kirmizi =================
    const T5 = AI4 - 0.2, S5end = f.bar(7.5);
    const G = f.scene({ start: T5, end: S5end + 0.4, bg: "plain" });
    f.transition("slide", N4, G, T5, 0.45);
    const s5 = f.shot(G, Object.assign({ src: SH + "23-drc-kamara.png", frame: "monitor", start: { x: 0, y: 0, w: 2550, h: 2000 }, in: false }, BOX));
    f.title(G, "Kontrol hatayı _yakalar_", { y: 205, size: 100, anim: "left", at: T5 + 0.35, dur: 2.35 });
    s5.zoom({ x: 1200, y: 330, w: 760, h: 760 }, T5 + 1.0, 0.7);
    f.highlight(s5.rect({ x: 1355, y: 722, w: 425, h: 312 }, T5 + 1.75), T5 + 1.75, 1.0, { label: "HATA", color: f.C.bad });
    s5.zoom({ x: 585, y: 1560, w: 1000, h: 260 }, T5 + 2.75, 0.6);
    f.title(G, "*I7.3* iki girişe verilmiş", { y: 215, size: 84, anim: "up", at: T5 + 2.8, dur: S5end + 0.3 - (T5 + 2.8) });

    // ================= 6) MALZEME LISTESI =================
    const T6 = S5end - 0.25, S6end = f.bar(9);
    const H = f.scene({ start: T6, end: S6end + 0.4, bg: "grid" });
    f.transition("zoom", G, H, T6, 0.5);
    const s6 = f.shot(H, { src: SH + "24-malzeme.png", x: 110, y: 330, w: 820, h: 1160, radius: 10, at: T6 + 0.1 });
    s6.zoom({ x: 290, y: 250, w: 1000, h: 1150 }, T6 + 1.0, 0.7);
    f.title(H, "Malzeme listesi _hazır_", { y: 205, size: 100, anim: "pop", at: T6 + 0.25, dur: 1.5 });
    f.title(H, "Excel ve PDF *rapor sayfası*", { y: 215, size: 80, anim: "up", at: T6 + 1.85, dur: S6end + 0.3 - (T6 + 1.85) });

    // ================= 7) KABLO NO + PDF =================
    const T7 = S6end - 0.25, T7b = f.bar(10.25);
    const K = f.scene({ start: T7, end: T7b + 0.5, bg: "deep" });
    f.transition("iris", H, K, T7, 0.5);
    const s7 = f.shot(K, { src: IMG + "eplan-gorunum.webp", x: 70, y: 330, w: 860, h: 870, radius: 10, at: T7 + 0.1 });
    s7.zoom({ x: 120, y: 20, w: 720, h: 700 }, T7 + 1.0, 0.9);
    f.title(K, "Kablo no _otomatik_", { y: 205, size: 100, anim: "left", at: T7 + 0.25, dur: T7b + 0.4 - (T7 + 0.25) });

    const S8 = f.bar(11.5);
    const L = f.scene({ start: T7b, end: S8 + 0.3, bg: "deep" });
    f.transition("fade", K, L, T7b, 0.4);
    const s7b = f.shot(L, { src: IMG + "pdf-sema.webp", x: 70, y: 380, w: 860, h: 900, radius: 10, in: false });
    s7b.zoom({ x: 780, y: 80, w: 560, h: 560 }, T7b + 0.9, 0.8);
    f.title(L, "Antetli, vektörel *PDF*", { y: 205, size: 100, anim: "pop", at: T7b + 0.15, dur: S8 + 0.2 - (T7b + 0.15) });

    // ================= 8) EN GUCLU AN: teknisyenin telefonu =================
    const T8 = S8 - 0.2, END8 = f.bar(16);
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
    f.title(P, "Teknisyen _işaretler_", { y: 205, size: 92, anim: "up", at: T8 + 0.3, dur: 4.1 });
    const taps = [{ x: 300, y: 900 }, { x: 300, y: 1480 }, { x: 300, y: 2050 }];
    taps.forEach((t, i) => { const at = f.snap(T8 + 1.3 + i * 0.8); tapRing(phones[0].pt(t.x, t.y), at); show(i + 1, at + 0.05); });
    f.highlight(phones[3].rect({ x: 36, y: 175, w: 1098, h: 115 }), f.snap(T8 + 3.3), 1.1, { label: "3 / 36", color: f.C.ok });
    const tSorun = f.snap(T8 + 4.7);
    f.title(P, "Sorun? _Tek dokunuş_", { y: 205, size: 92, anim: "up", at: tSorun - 0.15, dur: 2.3 });
    show(4, tSorun);
    tapRing(phones[4].pt(220, 1270), tSorun + 0.1);
    f.title(P, "İnternetsiz, *tek dosya*", { y: 205, size: 92, anim: "up", at: tSorun + 2.3, dur: END8 + 0.3 - (tSorun + 2.3) });

    // ================= 9) KAPANIS =================
    const Z = f.scene({ start: END8, end: 49.3, bg: "grid" });
    f.transition("wipe", P, Z, END8, 0.45);
    f.el(Z, { x: 60, y: 330, w: 860, h: 1100, cls: "ghost", html: messyPanel("mp3", { highlight: false, seed: 7 }) });
    f.title(Z, "Nereye gittiği *listede*.", { y: 230, size: 96, anim: "pop", at: END8 + 0.3 });
    f.closing(Z, { icon: ICON, name: "MYG Electrical", at: END8 + 0.7, y: 470 });
  },
};
