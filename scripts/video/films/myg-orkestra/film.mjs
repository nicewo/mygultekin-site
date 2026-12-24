// MyG Orkestra dikey tanitim filmi (45 sn, synthwave 100 BPM + orkestral vuruslar, drop 7.2 = iki cevap yan yana). Senaryo: senaryo.md
// Uygulama ekranlari gercek: uygulama reposunun docs/screenshots PNG'leri (2880x1800, sitedeki webp'lerin 1,8x kaynagi;
// ayarlar 1520x1720). Sohbetler uygulamanin ekran goruntusu aracinin uydurma demo verisidir; gercek istek yok.
// Koordinatlar sitedeki 1600x1000 webp pikseliyle yazildi, W() ile PNG pikseline cevrilir (ayarlar 1:1).
const SS = "D:/Github/MyG.Orkestra/docs/screenshots/";
const ORK = SS + "01-orkestra-modu.png", KAR = SS + "02-karsilastir-modu.png", AYR = SS + "03-ayarlar.png";
const ICON = "/assets/images/myg-orkestra-icon.svg";
const W = (x, y, w, h) => ({ x: x * 1.8, y: y * 1.8, w: w * 1.8, h: h * 1.8 });
const WP = (x, y) => ({ x: x * 1.8, y: y * 1.8 });
// karsilastir ekranindaki iki cevap karti (webp pikseli)
const CARD_CL = W(272, 283, 494, 253), CARD_GPT = W(781, 283, 494, 253);

export default {
  title: "MyG Orkestra: aynı soru, iki cevap. Hangisi doğru?",
  duration: 45,
  poster: 0.6,
  music: { style: "synthwave", bpm: 100, key: "Dm", seed: 88, drop: 7.2, end: 44.6, hits: [0, 1.8, 3.0, 28.8, 40.8] },
  css: `
.tabp{position:absolute;height:120px;border-radius:60px;font-family:var(--head);font-weight:800;font-size:72px;line-height:120px;text-align:center;color:#F3F6FA;background:#151B23}
.tabp.g{border:5px solid #2E9BFF;box-shadow:0 0 40px rgba(46,155,255,.35)}
.tabp.c{border:5px solid #FF8A1F;box-shadow:0 0 40px rgba(255,138,31,.35)}
.chip{position:absolute;width:150px;height:96px;border-radius:14px;background:#F3F6FA;box-shadow:0 10px 30px rgba(0,0,0,.5)}
.chip i{position:absolute;left:22px;height:10px;border-radius:5px;background:#9AA6B4}
.key{position:absolute;padding:0 30px;height:96px;border-radius:16px;background:#1C242E;border:3px solid #3A4757;border-bottom-width:9px;font-family:var(--body);font-weight:700;font-size:48px;line-height:84px;color:#F3F6FA;white-space:nowrap}
.vs{position:absolute;font-family:var(--head);font-weight:800;font-size:120px;color:#FF8A1F;text-shadow:0 0 30px rgba(255,138,31,.6)}
.stamp{position:absolute;font-family:var(--head);font-weight:800;white-space:nowrap;color:#F3F6FA;transform-origin:20% 50%}
.stamp b{color:#FF8A1F}
`,

  build(f) {
    const D = f.beats.drop; // 7.2
    const BOX = { x: 60, y: 470, w: 880, h: 900 };
    const shot = (sc, src, o = {}) => f.shot(sc, Object.assign({ src, in: false }, BOX, o));
    const TOP = { x: 60, y: 560, w: 880, h: 455 }, BOT = { x: 60, y: 1035, w: 880, h: 455 };

    // ================= 1) KANCA 0 - 2.85: ayni soru, iki cevap =================
    const A = f.scene({ start: 0, end: 3.3, bg: "deep" });
    const hc = f.shot(A, Object.assign({ src: KAR, in: false, start: CARD_CL, radius: 16 }, TOP));
    const hg = f.shot(A, Object.assign({ src: KAR, in: false, start: CARD_GPT, radius: 16 }, BOT));
    f.tw(hc.id, { x: -700, rotation: -6 }, { x: 0, rotation: -2, duration: 0.45, ease: "power3.out" }, 0);
    f.tw(hg.id, { x: 700, rotation: 6 }, { x: 0, rotation: 2, duration: 0.45, ease: "power3.out" }, 0.1);
    f.title(A, "Aynı soru.\n*İki cevap.*", { y: 215, size: 120, anim: "none", at: 0, dur: 1.6 });
    f.sfx("whoosh", 0.0, 0.5);
    // 1.8: "Hangisi dogru?" kartlar sirayla one cikar
    f.title(A, "_Hangisi_ doğru?", { y: 250, size: 140, anim: "pop", at: 1.6, dur: 1.4 });
    f.tw(hc.id, { scale: 1, rotation: -2 }, { scale: 1.04, rotation: 0, duration: 0.2, ease: "back.out(2)" }, 1.8);
    f.tw(hc.id, { scale: 1.04, rotation: 0 }, { scale: 1, rotation: -2, duration: 0.2 }, 2.2);
    f.tw(hg.id, { scale: 1, rotation: 2 }, { scale: 1.04, rotation: 0, duration: 0.2, ease: "back.out(2)" }, 2.4);
    f.highlight(hc.rect(W(288, 300, 46, 15)), 1.8, 1.2, { color: f.C.orange });
    f.highlight(hg.rect(W(797, 300, 26, 15)), 2.4, 0.9);

    // ================= 2) SOZ + DERT 2.85 - drop: sekme sekme kopyala yapistir =================
    const B = f.scene({ start: 2.85, end: D + 0.3, bg: "grid" });
    f.transition("push", A, B, 2.85, 0.4);
    f.title(B, "Sonda: biri yazar,\n_öbürü denetler._", { y: 215, size: 108, anim: "up", at: 3.0, dur: 1.7 });
    const tg = f.el(B, { x: 70, y: 720, w: 360, cls: "tabp g", html: "GPT" });
    const tcl = f.el(B, { x: 570, y: 720, w: 360, cls: "tabp c", html: "Claude" });
    f.tw(tg, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "power3.out" }, 3.15);
    f.tw(tcl, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "power3.out" }, 3.3);
    const chip = f.el(B, { x: 175, y: 900, cls: "chip", html: [20, 40, 60].map((y, i) => `<i style="top:${y}px;width:${i === 2 ? 70 : 106}px"></i>`).join("") });
    const kC = f.el(B, { x: 90, y: 1130, cls: "key", html: "Ctrl + C" });
    const kV = f.el(B, { x: 590, y: 1130, cls: "key", html: "Ctrl + V" });
    f.set(chip, { opacity: 0 }, 0);
    f.tw(chip, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.25 }, 3.6);
    // kopya kagidi iki sekme arasinda gidip gelir
    const hops = [4.2, 5.4, 6.0, 6.6];
    hops.forEach((t, i) => {
      const toRight = i % 2 === 0;
      f.tw(chip, { x: toRight ? 0 : 500 }, { x: toRight ? 500 : 0, duration: 0.45, ease: "power2.inOut" }, t);
      const k = toRight ? kC : kV;
      f.tw(k, { y: 0 }, { y: 8, duration: 0.07, yoyo: true, repeat: 1 }, t - 0.1);
      f.sfx("click", t - 0.1, 0.45);
    });
    f.title(B, "Sekme sekme\n*kopyala, yapıştır…*", { y: 215, size: 108, anim: "left", at: 4.75, dur: D - 0.05 - 4.75 });
    f.caption(B, "Cevaplar _ayrı pencerelerde_", { at: 4.0, dur: D - 0.1 - 4.0 });

    // ================= 3) DROP 7.2: iki cevap yan yana =================
    const S1 = f.bar(1.5); // 10.8
    const C = f.scene({ start: D, end: S1 + 0.5, bg: "plain" });
    f.transition("flash", B, C, D - 0.16, 0.4);
    const sk = shot(C, KAR);
    f.tw(sk.id, { scale: 1.12 }, { scale: 1, duration: 0.35, ease: "back.out(2)" }, D);
    f.title(C, "Tek masada,\n*yan yana.*", { y: 215, size: 120, anim: "pop", at: D + 0.05, dur: 1.85 });
    f.highlight(sk.rect(CARD_CL), f.beat(1), 1.3, { label: "Claude", color: f.C.orange });
    f.highlight(sk.rect(CARD_GPT), f.beat(1.5), 1.1, { label: "GPT" });
    const tM = f.beat(3); // 9.0
    sk.zoom(W(612, 180, 380, 80), tM, 0.5);
    f.title(C, "Aynı mesaj,\n_ikisine birden_", { y: 215, size: 120, anim: "left", at: tM + 0.1, dur: S1 + 0.4 - (tM + 0.1) });
    f.highlight(sk.rect(W(622, 188, 360, 66), tM + 0.5), f.snap(tM + 0.6), 1.1, { label: "SEN", color: f.C.orange });

    // ================= 4) KARSILASTIR: cevaplar alt alta, okunur =================
    const S2 = f.bar(3); // 14.4
    const K = f.scene({ start: S1, end: S2 + 0.5, bg: "grid" });
    f.transition("slide", C, K, S1, 0.4);
    const kc = f.shot(K, Object.assign({ src: KAR, in: false, start: CARD_CL, radius: 16 }, TOP));
    const kg = f.shot(K, Object.assign({ src: KAR, in: false, start: CARD_GPT, radius: 16 }, BOT));
    f.tw(kg.id, { y: 200, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" }, S1 + 0.3);
    f.title(K, "İki cevap,\n_paralel_", { y: 215, size: 120, anim: "up", at: S1 + 0.1, dur: 1.85 });
    f.highlight(kc.rect(W(286, 299, 238, 17)), f.snap(S1 + 0.6), 1.2, { color: f.C.orange });
    f.highlight(kg.rect(W(795, 299, 175, 17)), f.snap(S1 + 1.2), 1.2);
    f.title(K, "Kendin\n*karşılaştır.*", { y: 215, size: 120, anim: "pop", at: S1 + 2.0, dur: S2 + 0.35 - (S1 + 2.0) });

    // ================= 5) MODLAR + @ yonlendirme =================
    const S3 = f.bar(5); // 19.2
    const E = f.scene({ start: S2, end: S3 + 0.5, bg: "deep" });
    f.transition("wipe", K, E, S2, 0.4);
    const sm = shot(E, KAR, { start: W(258, 790, 310, 60) });
    f.title(E, "Üç mod,\n_tek tık_", { y: 215, size: 125, anim: "pop", at: S2 + 0.1, dur: 2.4 });
    [[312, 53], [373, 83], [464, 78]].forEach(([x, w], i) => {
      const t = f.snap(S2 + 0.6 + i * 0.6);
      f.highlight(sm.rect(W(x, 805, w, 31)), t, 0.6 + (i === 2 ? 0.3 : 0), { label: ["Tekli", "Karşılaştır", "Orkestra"][i], color: i === 1 ? f.C.orange : undefined });
    });
    const tA = S2 + 2.55; // 16.95
    sm.zoom(W(458, 924, 310, 24), tA, 0.5);
    f.title(E, "_@gpt_ yaz,\ntek modele sor", { y: 215, size: 120, anim: "left", at: tA + 0.05, dur: S3 + 0.35 - (tA + 0.05) });
    f.highlight(sm.rect(W(474, 928, 275, 16), tA + 0.5), f.snap(tA + 0.6), 1.4, { label: "@claude · @gpt · @ikisi", color: f.C.orange });

    // ================= 6) TOKEN + MALIYET =================
    const S4 = f.bar(7); // 24.0
    const G = f.scene({ start: S3, end: S4 + 0.5, bg: "grid" });
    f.transition("zoom", E, G, S3, 0.4);
    const st = shot(G, ORK, { start: W(278, 640, 320, 45) });
    f.title(G, "Her cevapta\n_token ve süre_", { y: 215, size: 120, anim: "up", at: S3 + 0.1, dur: 2.3 });
    f.highlight(st.rect(W(285, 657, 280, 18)), f.snap(S3 + 0.7), 1.4, { label: "giriş · çıkış · süre", color: f.C.orange });
    const tB = S3 + 2.4; // 21.6
    st.zoom(W(1300, 500, 310, 148), tB, 0.5);
    f.title(G, "Bu ay ne\n*harcadın?*", { y: 215, size: 120, anim: "left", at: tB + 0.05, dur: S4 + 0.35 - (tB + 0.05) });
    f.highlight(st.rect(W(1345, 525, 225, 105), tB + 0.5), f.snap(tB + 0.6), 1.4, { label: "aylık özet" });
    f.caption(G, "Demo verisi", { size: 40, y: 1395, at: S3 + 0.6, dur: S4 - 0.1 - (S3 + 0.6) });

    // ================= 7) AYARLAR: abonelik ya da API, anahtar sifreli =================
    const S5 = f.bar(9); // 28.8
    const H = f.scene({ start: S4, end: S5 + 0.5, bg: "plain" });
    f.transition("iris", G, H, S4, 0.45);
    const sa = shot(H, AYR, { start: { x: 52, y: 215, w: 1382, h: 785 } });
    f.title(H, "Abonelik\n_ya da_ API", { y: 215, size: 125, anim: "pop", at: S4 + 0.1, dur: 2.3 });
    sa.zoom({ x: 70, y: 300, w: 870, h: 80 }, S4 + 0.7, 0.5);
    f.highlight(sa.rect({ x: 528, y: 320, w: 192, h: 36 }, S4 + 1.2), f.snap(S4 + 1.2), 0.9, { label: "CLI", color: f.C.orange });
    f.highlight(sa.rect({ x: 748, y: 320, w: 172, h: 36 }, S4 + 1.8), f.snap(S4 + 1.8), 0.8, { label: "API" });
    const tK = S4 + 2.4; // 26.4
    sa.zoom({ x: 520, y: 700, w: 800, h: 160 }, tK, 0.5);
    f.title(H, "Anahtar\n*şifreli* saklanır", { y: 215, size: 120, anim: "up", at: tK + 0.05, dur: S5 + 0.35 - (tK + 0.05) });
    f.highlight(sa.rect({ x: 525, y: 788, w: 780, h: 60 }, tK + 0.5), f.snap(tK + 0.6), 1.5, { label: "Windows DPAPI", color: f.C.orange });

    // ================= 8) EN GUCLU AN: Orkestra modu =================
    const S6 = f.bar(14); // 40.8
    const O = f.scene({ start: S5, end: S6 + 0.5, bg: "deep" });
    f.transition("blur", H, O, S5, 0.45);
    const so = shot(O, ORK);
    f.title(O, "Sona sakladığım:\n*Orkestra modu*", { y: 215, size: 110, anim: "pop", at: S5 + 0.1, dur: 2.5 });
    f.sfx("impact", S5 + 0.1, 0.45);
    so.zoom(W(275, 790, 310, 60), S5 + 1.0, 0.5);
    const pO = WP(503, 820);
    f.click(so.pt(pO.x, pO.y, S5 + 1.5), f.snap(S5 + 1.8), { move: 0.4, color: f.C.orange });
    f.cursorHide(S5 + 2.4);
    // 1: GPT yanitlar
    const t1 = S5 + 2.6; // 31.4
    so.zoom(W(272, 283, 420, 200), t1, 0.5);
    f.title(O, "1 · GPT\n_yanıtlar_", { y: 215, size: 125, anim: "left", at: t1 + 0.05, dur: 2.4 });
    f.highlight(so.rect(W(286, 299, 175, 17), t1 + 0.5), f.snap(t1 + 0.6), 1.5, { label: "önce" });
    // 2: Claude dogrular, ekler
    const t2 = t1 + 2.4; // 33.8
    so.zoom(W(272, 493, 420, 200), t2, 0.5);
    f.title(O, "2 · Claude\n*doğrular, ekler*", { y: 215, size: 120, anim: "up", at: t2 + 0.05, dur: 2.5 });
    f.highlight(so.rect(W(287, 533, 312, 20), t2 + 0.5), f.snap(t2 + 0.6), 1.7, { label: "sonra", color: f.C.orange });
    f.sfx("confirm", f.snap(t2 + 0.6), 0.5);
    // ilk konusan secilebilir: hicbir model ustun gosterilmez
    const t3 = t2 + 2.6; // 36.4
    so.zoom(W(1000, 798, 310, 44), t3, 0.45);
    f.title(O, "İlk konuşanı\n_sen seç_", { y: 215, size: 125, anim: "pop", at: t3 + 0.05, dur: 2.1 });
    f.highlight(so.rect(W(1155, 805, 132, 32), t3 + 0.45), f.snap(t3 + 0.6), 1.4, { label: "Claude · GPT", color: f.C.orange });
    // soz yerine gelir: biri yazar, obur denetler
    const t4 = t3 + 2.2; // 38.6
    so.zoom(W(1300, 125, 310, 132), t4, 0.45);
    f.title(O, "Biri yazar,\n*öbürü denetler.*", { y: 215, size: 115, anim: "left", at: t4 + 0.05, dur: S6 + 0.3 - (t4 + 0.05) });
    f.highlight(so.rect(W(1345, 195, 222, 40), t4 + 0.45), f.snap(t4 + 0.6), 1.4, { color: f.C.orange });
    f.caption(O, "Demo verisi", { size: 40, y: 1395, at: S5 + 0.8, dur: S6 - 0.1 - (S5 + 0.8) });

    // ================= 9) KAPANIS =================
    const Z = f.scene({ start: S6, end: 45, bg: "deep" });
    f.transition("fade", O, Z, S6, 0.35);
    const stp = f.el(Z, { x: 70, y: 210, html: "Aynı soru.<br><b>İki model, tek masa.</b>", cls: "stamp", style: "font-size:96px;line-height:1.05" });
    f.tw(stp, { scale: 1.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "power3.out" }, S6 + 0.15);
    f.closing(Z, { icon: ICON, name: "MyG Orkestra", at: S6 + 0.7, y: 560 });
  },
};
