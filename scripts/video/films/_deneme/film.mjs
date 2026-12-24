// 6 saniyelik hat denemesi: muzik + drop, tiklama, gecisler, yakinlasma, vurgu, sayac, yazi yazma, Turkce harfler.
// Ciktisi out/ altinda kalir (slug "_" ile basliyor).
const SHOT = "/assets/images/apps/myg-electrical/01-sema-editoru.webp"; // 1600x1000

export default {
  title: "Deneme klibi",
  duration: 6,
  short: true, // 40-50 sn kuralindan muaf
  poster: 0.6,
  music: { style: "synthwave", bpm: 120, key: "Am", seed: 5, drop: 2, end: 4.6 },

  build(f) {
    // --- 0-2 sn: kanca ---
    const A = f.scene({ start: 0, end: 2.2 });
    f.title(A, "Bu kablo\n*nereye* gidiyor?", { y: 260, size: 140, anim: "pop", at: 0 });
    f.text(A, "ğ ü ş ı ö ç  İ Ğ Ü Ş Ö Ç", { y: 590, size: 56, font: "body", color: f.C.muted, anim: "fade", at: 0.3, check: false });
    const s1 = f.shot(A, { src: SHOT, x: 40, y: 860, w: 880, h: 550, frame: "monitor", at: 0.1 });
    const drc = s1.pt(352, 790, 0); // "DRC calistir (F7)" dugmesi
    f.cursorShow({ x: 700, y: 1000 }, 0.4);
    f.click(drc, 1.35, { move: 0.7 });

    // --- drop: flash gecis, yakinlasma + vurgu + sayac ---
    const B = f.scene({ start: 2, end: 4.2, bg: "deep" });
    const flashAt = f.beats.drop - 0.16;
    f.transition("flash", A, B, flashAt, 0.4);
    f.cursorHide(flashAt);
    const s2 = f.shot(B, { src: SHOT, x: 40, y: 330, w: 880, h: 990, at: 2.0, in: false });
    s2.zoom({ x: 280, y: 690, w: 560, h: 350 }, 2.15, 0.7);
    f.highlight(s2.rect({ x: 296, y: 776, w: 116, h: 30 }, 3), 2.9, 1.3, { label: "DRC" });
    f.counter(B, { from: 0, to: 33, at: 2.3, dur: 1.0, x: 60, y: 1340, size: 120, suffix: " kablo", color: f.C.orange, w: 800 });
    f.type(B, "Çağrı İşığı Ölçüm", { x: 60, y: 230, size: 64, at: 2.4, cps: 14 });

    // --- kapanis ---
    const C = f.scene({ start: 4, end: 6, bg: "grid" });
    f.transition("wipe", B, C, f.snap(4.0), 0.45);
    f.closing(C, { icon: "/assets/images/myg-electrical-icon.webp", name: "MYG Electrical", at: 4.35, y: 520 });
  },
};
