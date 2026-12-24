// MYG VisionQC dikey tanitim filmi (45 sn, rock-elektronik 128 BPM, drop 7.5 = ilk NOK yakalandigi an). Senaryo: senaryo.md
// Uygulama ekranlari gercek (uygulamanin kendi pencereleri + InspectionEngine), demo veriyle:
// scripts/video/shots/myg-visionqc (arac: shots/myg-visionqc-arac). Parca kareleri repodaki samples/Demo/cam0 goruntuleri.
// Tarama sonuclari ve vardiya ozeti demo verisidir; kamera/PLC ile cekim yok (donanimda dogrulanmadi).
const SH = "/scripts/video/shots/myg-visionqc/";
const SM = "D:/Github/MYG.VisionQC/samples/Demo/cam0/";
// uygulamanin kendi simgesi (uygulama reposu); sitedeki assets/images/myg-visionqc-icon.svg farkli bir cizim
const ICON = "D:/Github/MYG.VisionQC/assets/myg-visionqc-icon.svg";
const GOOD = SM + "frame_001.png", SKEW = SM + "frame_002.png", HOLE = SM + "frame_003.png";
// operator ekrani (2560x2048): ornek kare pikseli -> ekran goruntusu pikseli
const OP = (sx, sy) => ({ x: 324 + sx * 2.9875, y: 470 + sy * 2.9875 });
const OPR = (x, y, w, h) => { const p = OP(x, y); return { x: p.x, y: p.y, w: w * 2.9875, h: h * 2.9875 }; };

export default {
  title: "MYG VisionQC: hangisi hatalı? Kamera söyler.",
  duration: 45,
  poster: 0.5,
  music: { style: "rock-elektronik", bpm: 128, key: "Em", seed: 87, drop: 7.5, end: 44.6 },
  css: `
.bar{position:absolute;height:14px;border-radius:7px;background:#FF8A1F;box-shadow:0 0 24px rgba(255,138,31,.6);transform-origin:0 50%}
.belt{position:absolute;background:#151B23;border-top:6px solid #2A3542;border-bottom:6px solid #2A3542}
.belt i{position:absolute;top:50%;width:60px;height:6px;margin-top:-3px;background:#2A3542}
.stamp{position:absolute;font-family:var(--head);font-weight:800;white-space:nowrap;color:#F3F6FA;transform-origin:20% 50%}
.stamp b{color:#FF8A1F}
`,

  build(f) {
    const D = f.beats.drop; // 7.5
    const BOX = { x: 60, y: 460, w: 880, h: 870 };
    const shot = (sc, src, o = {}) => f.shot(sc, Object.assign({ src, in: false }, BOX, o));

    // ================= 1) KANCA 0 - 3.6: alti parca, biri hatali, 2 saniye =================
    const T1 = 3.6;
    const A = f.scene({ start: 0, end: T1 + 0.4, bg: "deep" });
    const order = [GOOD, SKEW, GOOD, GOOD, HOLE, SKEW];
    const tiles = order.map((src, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const s = f.shot(A, { src, in: false, x: 70 + col * 440, y: 530 + row * 325, w: 420, h: 315, radius: 14 });
      f.tw(s.id, { x: 160 + i * 40, opacity: 1 }, { x: 0, opacity: 1, duration: 0.35 + i * 0.05, ease: "power3.out" }, 0);
      return s;
    });
    f.title(A, "Hangisi hatalı?\n*2 saniyen var.*", { y: 215, size: 118, anim: "none", at: 0, dur: 2.0 });
    const bar = f.el(A, { x: 70, y: 496, w: 870, cls: "bar" });
    f.tw(bar, { scaleX: 1 }, { scaleX: 0, duration: 2.0, ease: "none" }, 0);
    [0.5, 1.0, 1.5].forEach((t) => f.sfx("click", t, 0.35));
    // 2. saniye: hatali parca isaretlenir (delik yok), digerleri soner
    tiles.forEach((s, i) => { if (i !== 4) f.tw(s.id, { opacity: 1 }, { opacity: 0.3, duration: 0.2 }, 2.0); });
    f.tw(tiles[4].id, { scale: 1 }, { scale: 1.06, duration: 0.25, ease: "back.out(2)" }, 2.0);
    f.highlight(tiles[4].rect({ x: 270, y: 170, w: 90, h: 90 }), 2.05, T1 - 2.05, { label: "delik yok", color: f.C.bad });
    f.sfx("impact", 2.0, 0.6);
    f.title(A, "Sonda: _vardiyanın en çok hatası_", { y: 215, size: 100, anim: "up", at: 2.05, dur: T1 + 0.3 - 2.05 });

    // ================= 2) DERT 3.6 - drop: saatlerce ayni parca =================
    const B = f.scene({ start: T1, end: D + 0.3, bg: "grid" });
    f.transition("push", A, B, T1, 0.4);
    f.el(B, { x: -20, y: 860, w: 1120, h: 360, cls: "belt", html: Array.from({ length: 10 }, (_, i) => `<i style="left:${i * 120}px"></i>`).join("") });
    const belt = [GOOD, SKEW, GOOD, GOOD, SKEW, GOOD, HOLE, GOOD, SKEW, GOOD, GOOD, SKEW];
    belt.forEach((src, i) => {
      const s = f.shot(B, { src, in: false, x: 1100 + i * 390, y: 905, w: 360, h: 270, radius: 10 });
      f.tw(s.id, { x: 0 }, { x: -5200, duration: D - T1, ease: "power1.in" }, T1);
    });
    f.title(B, "Saatlerce *aynı parça.*", { y: 215, size: 120, anim: "left", at: T1 + 0.25, dur: 1.85 });
    f.title(B, "Biri _kaçarsa?_", { y: 215, size: 140, anim: "pop", at: T1 + 2.1, dur: D - 0.05 - (T1 + 2.1) });
    f.caption(B, "Göz yorulur, hat durmaz.", { at: T1 + 1.0, dur: D - 0.1 - (T1 + 1.0) });

    // ================= 3) DROP 7.5: ilk NOK, kamera isaretler =================
    const S1 = f.bar(3); // 13.125
    const C = f.scene({ start: D, end: S1 + 0.5, bg: "plain" });
    f.transition("flash", B, C, D - 0.16, 0.4);
    const sn = shot(C, SH + "03-nok.png");
    f.tw(sn.id, { scale: 1.12 }, { scale: 1, duration: 0.35, ease: "back.out(2)" }, D);
    f.title(C, "Kamera *yakaladı.*", { y: 215, size: 115, anim: "pop", at: D + 0.05, dur: 2.5 });
    sn.zoom(OPR(150, 90, 340, 360), D + 1.0, 0.5);
    f.highlight(sn.rect(OPR(300, 200, 30, 30), D + 1.6), f.snap(D + 1.6), 1.25, { label: "DarkCount: 900", color: f.C.bad });
    const tB = D + 2.6;
    sn.zoom({ x: 560, y: 300, w: 1440, h: 150 }, tB, 0.5);
    f.title(C, "Hangi ölçüm?\n_Ekranda yazar._", { y: 215, size: 110, anim: "left", at: tB + 0.05, dur: S1 + 0.4 - (tB + 0.05) });
    f.highlight(sn.rect({ x: 550, y: 315, w: 1460, h: 110 }, tB + 0.7), f.snap(tB + 0.7), 1.6, { color: f.C.bad });
    f.caption(C, "Hatalı parça _ayrılır._", { at: tB + 0.9, dur: S1 + 0.3 - (tB + 0.9) });

    // ================= 4) OK: saglam parca onaylanir =================
    const S2 = f.bar(5); // 16.875
    const E = f.scene({ start: S1, end: S2 + 0.5, bg: "grid" });
    f.transition("slide", C, E, S1, 0.4);
    const so = shot(E, SH + "02-ok.png");
    f.title(E, "Sağlam parça:\n_ONAYLANDI_", { y: 215, size: 120, anim: "up", at: S1 + 0.15, dur: S2 + 0.35 - (S1 + 0.15) });
    so.zoom(OPR(40, 100, 580, 360), S1 + 1.0, 0.5);
    f.highlight(so.rect(OPR(60, 140, 131, 40), S1 + 1.6), f.snap(S1 + 1.6), 1.0, { label: "mesafe", color: f.C.ok });
    f.highlight(so.rect(OPR(190, 340, 250, 40), S1 + 2.2), f.snap(S1 + 2.4), 1.0, { label: "kenar açısı", color: f.C.ok });
    f.sfx("confirm", S1 + 0.9, 0.5);

    // ================= 5) RECETE: olcum bolgesi + sinirlar =================
    const S3 = f.bar(8); // 22.5
    const R = f.scene({ start: S2, end: S3 + 0.5, bg: "plain" });
    f.transition("wipe", E, R, S2, 0.4);
    const sr = shot(R, SH + "05-recete.png");
    f.title(R, "Her ürüne bir _reçete_", { y: 215, size: 120, anim: "pop", at: S2 + 0.1, dur: 2.5 });
    sr.zoom({ x: 30, y: 320, w: 880, h: 200 }, S2 + 0.9, 0.5);
    f.highlight(sr.rect({ x: 188, y: 410, w: 708, h: 96 }, S2 + 1.5), f.snap(S2 + 1.5), 1.1, { label: "ölçüm bölgesi" });
    const tL = S2 + 2.6;
    sr.zoom({ x: 890, y: 320, w: 620, h: 200 }, tL, 0.45);
    f.title(R, "Alt ve üst _sınır_", { y: 215, size: 120, anim: "left", at: tL + 0.05, dur: 1.5 });
    f.highlight(sr.rect({ x: 908, y: 410, w: 350, h: 96 }, tL + 0.5), f.snap(tL + 0.6), 0.9, { color: f.C.orange });
    const tG = S2 + 4.15;
    sr.zoom({ x: 1440, y: 330, w: 720, h: 200 }, tG, 0.4);
    f.title(R, "Gelen *900*, sınır 100", { y: 215, size: 120, anim: "up", at: tG + 0.05, dur: S3 + 0.35 - (tG + 0.05) });
    f.highlight(sr.rect({ x: 1945, y: 438, w: 198, h: 68 }, tG + 0.45), f.snap(tG + 0.5), 0.9, { color: f.C.bad });

    // ================= 6) QR =================
    const S4 = f.bar(10); // 26.25
    const Q = f.scene({ start: S3, end: S4 + 0.5, bg: "deep" });
    f.transition("zoom", R, Q, S3, 0.4);
    const sq = shot(Q, SH + "02-ok.png", { start: OPR(400, 230, 240, 250) });
    f.title(Q, "QR kodu da _okur_", { y: 215, size: 130, anim: "up", at: S3 + 0.1, dur: 2.0 });
    f.highlight(sq.rect(OPR(470, 290, 130, 130), S3 + 0.6), f.snap(S3 + 0.7), 1.2, { color: f.C.ok });
    const tQ = S3 + 2.05;
    sq.zoom({ x: 0, y: 1760, w: 700, h: 290 }, tQ, 0.45);
    f.title(Q, "Okunan kod _altta_", { y: 215, size: 130, anim: "left", at: tQ + 0.05, dur: S4 + 0.35 - (tQ + 0.05) });
    f.highlight(sq.rect({ x: 16, y: 1938, w: 168, h: 42 }, tQ + 0.5), f.snap(tQ + 0.55), 1.0, { label: "QR: MYG-001", color: f.C.ok });

    // ================= 7) KAYIT: her tarama tabloda =================
    const S5 = f.bar(12); // 30.0
    const G = f.scene({ start: S4, end: S5 + 0.5, bg: "grid" });
    f.transition("iris", Q, G, S4, 0.45);
    const st = shot(G, SH + "06-vardiya-ozeti.png", { start: { x: 20, y: 330, w: 900, h: 600 } });
    f.title(G, "Her tarama _kayıtta_", { y: 235, size: 104, anim: "pop", at: S4 + 0.1, dur: S5 + 0.35 - (S4 + 0.1) });
    st.zoom({ x: 770, y: 330, w: 1000, h: 300 }, S4 + 1.0, 0.6);
    f.highlight(st.rect({ x: 770, y: 380, w: 960, h: 38 }, S4 + 1.7), f.snap(S4 + 1.8), 1.1, { color: f.C.bad });
    f.highlight(st.rect({ x: 770, y: 553, w: 960, h: 38 }, S4 + 2.3), f.snap(S4 + 2.3), 1.1, { color: f.C.bad });
    f.caption(G, "Günlük kayıt + _SQLite_", { at: S4 + 0.8, dur: S5 + 0.2 - (S4 + 0.8) });

    // ================= 8) EN GUCLU AN: vardiya ozeti =================
    const S6 = f.bar(16); // 37.5
    const H = f.scene({ start: S5, end: S6 + 0.5, bg: "deep" });
    f.transition("blur", G, H, S5, 0.45);
    const sv = shot(H, SH + "06-vardiya-ozeti.png", { start: { x: 0, y: 60, w: 1000, h: 560 } });
    f.title(H, "Sona sakladığım:\n*vardiya özeti*", { y: 215, size: 110, anim: "pop", at: S5 + 0.1, dur: 2.4 });
    f.click(sv.pt(162, 204, S5 + 0.9), f.snap(S5 + 1.0), { move: 0.4 });
    f.highlight(sv.rect({ x: 22, y: 170, w: 280, h: 68 }, S5 + 1.2), f.snap(S5 + 1.2), 1.2, { label: "son 8 saat" });
    f.cursorHide(S5 + 1.6);
    const tT = S5 + 2.5;
    sv.zoom({ x: 300, y: 130, w: 640, h: 320 }, tT - 0.1, 0.5);
    f.title(H, "En çok hata:\n*DarkCount*", { y: 215, size: 120, anim: "up", at: tT, dur: 2.6 });
    f.highlight(sv.rect({ x: 322, y: 206, w: 560, h: 40 }, tT + 0.5), f.snap(tT + 0.6), 1.9, { label: "en çok hata", color: f.C.orange });
    f.sfx("impact", f.snap(tT + 0.6), 0.5);
    const tC = S5 + 5.1;
    sv.zoom({ x: 1760, y: 110, w: 620, h: 200 }, tC - 0.1, 0.45);
    f.title(H, "CSV ile _rapora_", { y: 215, size: 130, anim: "left", at: tC, dur: S6 + 0.35 - tC });
    f.click(sv.pt(2232, 205, tC + 0.6), f.snap(tC + 0.8), { move: 0.4 });
    f.cursorHide(tC + 1.5);
    f.caption(H, "Demo verisi", { size: 40, at: S5 + 0.6, dur: S6 + 0.2 - (S5 + 0.6) });

    // ================= 9) KAPANIS =================
    const Z = f.scene({ start: S6, end: 45, bg: "deep" });
    f.transition("fade", H, Z, S6, 0.35);
    const stp = f.el(Z, { x: 70, y: 210, html: "Hangisi hatalı?<br><b>Kamera söyler.</b>", cls: "stamp", style: "font-size:100px;line-height:1.05" });
    f.tw(stp, { scale: 1.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "power3.out" }, S6 + 0.25);
    f.sfx("impact", S6 + 0.25, 0.5);
    f.closing(Z, { icon: ICON, name: "MYG VisionQC", at: S6 + 0.8, y: 560 });
  },
};
