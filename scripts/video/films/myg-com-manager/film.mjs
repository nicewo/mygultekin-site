// MyG Com Manager dikey tanitim filmi (45 sn, drum-bass 172 BPM). Senaryo: senaryo.md
// Uygulama goruntuleri gercek WPF arayuzu, demo veriyle: scripts/video/shots/myg-com-manager/ (myg-com-manager-arac).
// Hicbir ekran gercek cihazla cekilmedi (donanimda dogrulanmadi). Kaynak piksel koordinatlari 2480x1640 (17/18: 2800 genis).
const SH = "/scripts/video/shots/myg-com-manager/";
const ICON = SH + "icon.png";

export default {
  title: "MyG Com Manager: Cevap yok? Tara.",
  duration: 45,
  poster: 0.6,
  music: { style: "drum-bass", bpm: 172, key: "F#m", seed: 83, drop: 9.77, end: 44.6 },
  css: `
.black{position:absolute;left:0;top:0;width:1080px;height:1920px;background:#000}
.noans{position:absolute;font-family:var(--head);font-weight:800;color:#FF4D4F;white-space:nowrap;
  text-shadow:0 0 40px rgba(255,77,79,.55)}
.q{position:absolute;opacity:0;font-family:var(--head);font-weight:800;white-space:nowrap}
.chip{position:absolute;left:70px;top:1360px;opacity:0;font-family:var(--head);font-weight:800;font-size:84px;white-space:nowrap;
  background:var(--panel);border:3px solid var(--line);border-radius:18px;padding:6px 30px}
.chip b{color:#FF4D4F}
.chip.ok{border-color:#3BD17A}
.chip.ok b{color:#3BD17A}
.small{position:absolute;font-family:var(--body);font-size:34px;color:#9AA8B8;opacity:0}
.mask{position:absolute;background:#14171B;transform-origin:100% 50%;opacity:0}
.scan{position:absolute;width:6px;margin-left:-3px;background:#2E9BFF;opacity:0;box-shadow:0 0 24px 6px rgba(46,155,255,.7)}
`,

  build(f) {
    const D = f.beats.drop, b = f.beats.beat;
    const BOX = { x: 60, y: 430, w: 880, h: 900 };
    const small = (sc, str, at, dur, y = 1400) => {
      const id = f.uid("sm");
      f.html(sc, `<div id="${id}" class="small" style="left:70px;top:${y}px">${str}</div>`);
      f.tw(id, { opacity: 0 }, { opacity: 1, duration: 0.25 }, at);
      f.tw(id, { opacity: 1 }, { opacity: 0, duration: 0.25 }, at + dur - 0.25);
    };

    // ================= 1) KANCA 0 - 3.49: siyah ekran, "Cevap yok." =================
    const T1 = f.bar(-4.5);
    const A = f.scene({ start: 0, end: T1 + 0.5, bg: "deep" });
    f.el(A, { cls: "black" });
    const na = f.el(A, { x: 70, y: 560, html: "Cevap yok.", cls: "noans", style: "font-size:180px" });
    f.set(na, { opacity: 1 }, 0);
    // kapak karesi (0.6 sn) tam parlak kalsin: yanip sonme 0.7'de baslar
    f.js(`tl.fromTo("#${na}",{opacity:1},{opacity:.45,duration:${b / 2},repeat:${Math.floor((T1 - 0.7) / b) * 2 - 1},yoyo:true,ease:"steps(1)",immediateRender:false},0.7);`);
    f.tw(na, { scale: 1.06 }, { scale: 1, duration: 0.3, ease: "power2.out" }, 0);
    f.sfx("impact", 0.02, 0.6);
    const qs = [["9600 mü?", 70, 860, "#FF8A1F"], ["19200?", 330, 1010, "#2E9BFF"], ["8E1 mi?", 140, 1160, "#E8EDF3"]];
    qs.forEach(([t, x, y, c], i) => {
      const id = f.uid("q");
      f.html(A, `<div id="${id}" class="q" style="left:${x}px;top:${y}px;font-size:120px;color:${c}">${t}</div>`);
      const at = 0.35 + i * 2 * b;
      f.tw(id, { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(2)" }, at);
      f.tw(id, { opacity: 1 }, { opacity: 0, duration: 0.2 }, 1.95);
      f.sfx("pop", at, 0.6);
    });
    f.title(A, "En iyisi sonda:\n_canlı trend_", { y: 205, size: 96, anim: "up", at: 2.05, dur: T1 + 0.4 - 2.05 });

    // ================= 2) DERT 3.49 - 6.28: zaman asimi =================
    const T2 = f.bar(-2.5);
    const B = f.scene({ start: T1, end: T2 + 0.5, bg: "grid" });
    f.transition("push", A, B, T1, 0.45);
    const s0 = f.shot(B, Object.assign({ src: SH + "00-cevap-yok.png", in: false }, BOX));
    f.title(B, "Zaman aşımı. *Yine.*", { y: 205, size: 100, anim: "left", at: T1 + 0.2, dur: T2 + 0.4 - (T1 + 0.2) });
    s0.zoom({ x: 790, y: 640, w: 1100, h: 200 }, T1 + 0.9, 0.5);
    f.highlight(s0.rect({ x: 800, y: 690, w: 1080, h: 68 }, T1 + 1.3), T1 + 1.3, 0.9, { label: "cevap yok", color: f.C.bad });
    s0.zoom({ x: 1778, y: 830, w: 633, h: 400 }, T1 + 2.0, 0.45);
    f.caption(B, "Baud mu? *Kablo mu?*", { y: 1360, at: T1 + 1.3, dur: T2 + 0.3 - (T1 + 1.3) });

    // ================= 3) TARAMA 6.28 - drop =================
    const C = f.scene({ start: T2, end: D + 0.3, bg: "plain" });
    f.transition("wipe", B, C, T2, 0.4);
    const REG = { x: 790, y: 330, w: 910, h: 300 };
    const scans = [0, 1, 2, 3].map((i) => {
      const s = f.shot(C, Object.assign({ src: SH + `1${i}-tara-${i}.png`, start: REG, in: i === 0, at: T2 + 0.05 }, BOX));
      if (i > 0) { f.set(s.id, { opacity: 0 }, 0); f.set(s.id, { opacity: 1 }, T2 + 0.5 + i * 2 * b); }
      return s;
    });
    f.title(C, "Otomatik algıla:\n_yalnız okur_", { y: 205, size: 96, anim: "up", at: T2 + 0.15, dur: D - 0.05 - (T2 + 0.15) });
    f.click(scans[0].pt(873, 490), T2 + 0.45, { move: 0.3 });
    f.cursorHide(T2 + 0.9);
    const combos = ["9600 8E1", "9600 8N1", "9600 8O1", "9600 8N2", "19200 8E1", "19200 8N1"];
    const step = (D - 0.2 - (T2 + 0.5)) / combos.length;
    combos.forEach((c, i) => {
      const id = f.uid("chip"), last = i === combos.length - 1;
      f.html(C, `<div id="${id}" class="chip${last ? " ok" : ""}">${c} <b>${last ? "…" : "✗"}</b></div>`);
      const at = T2 + 0.5 + i * step;
      f.tw(id, { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.12, ease: "power2.out" }, at);
      if (!last) f.set(id, { opacity: 0 }, at + step);
      f.sfx("click", at, 0.45);
    });

    // ================= 4) DROP 9.77: buldu =================
    const S1 = f.bar(2);
    const E = f.scene({ start: D, end: S1 + 0.5, bg: "plain" });
    f.transition("flash", C, E, D - 0.16, 0.4);
    const s1 = f.shot(E, Object.assign({ src: SH + "14-bulundu.png", in: false, start: { x: 790, y: 560, w: 970, h: 320 } }, BOX));
    f.title(E, "*Buldu:* 19200 8N1, slave 2", { y: 205, size: 92, anim: "pop", at: D + 0.05, dur: 1.65 });
    f.highlight(s1.rect({ x: 805, y: 748, w: 931, h: 89 }), D + 0.3, 1.5, { label: "cihaz cevap verdi", color: f.C.ok });
    f.sfx("confirm", D + 0.3, 0.6);
    f.title(E, "Tek tıkla _bağlan_", { y: 205, size: 100, anim: "up", at: D + 1.7, dur: S1 + 0.35 - (D + 1.7) });
    f.click(s1.pt(1663, 792), f.snap(D + 2.1), { move: 0.4 });

    // ================= 5) REGISTER OKU =================
    const S2 = f.bar(5);
    const G = f.scene({ start: S1, end: S2 + 0.5, bg: "plain" });
    f.transition("slide", E, G, S1, 0.45);
    f.cursorHide(S1);
    const s2 = f.shot(G, Object.assign({ src: SH + "15-oku.png", in: false }, BOX));
    f.title(G, "Bağlan, _register oku_", { y: 205, size: 100, anim: "left", at: S1 + 0.2, dur: 2.2 });
    small(G, "Demo verisi", S1 + 0.4, 2.4);
    s2.zoom({ x: 798, y: 785, w: 952, h: 591 }, S1 + 0.95, 0.6);
    f.highlight(s2.rect({ x: 809, y: 1106, w: 931, h: 42 }), f.snap(S1 + 1.7), 1.2, { label: "değişen değer turuncu" });
    f.title(G, "Delta adıyla: *D0, D100*", { y: 205, size: 96, anim: "up", at: S1 + 2.4, dur: S2 + 0.4 - (S1 + 2.4) });
    f.highlight(s2.rect({ x: 1214, y: 862, w: 84, h: 490 }), f.snap(S1 + 2.8), 1.2, { label: "D0…D11" });

    // ================= 6) TOPLU AKTARIM =================
    const S3 = f.bar(8);
    const H = f.scene({ start: S2, end: S3 + 0.5, bg: "plain" });
    f.transition("zoom", G, H, S2, 0.5);
    const s3 = f.shot(H, Object.assign({ src: SH + "16-toplu.png", in: false, start: { x: 795, y: 330, w: 1130, h: 300 } }, BOX));
    f.title(H, "Toplu aktarım: _120 register_", { y: 205, size: 96, anim: "pop", at: S2 + 0.2, dur: 2.0 });
    f.highlight(s3.rect({ x: 1025, y: 403, w: 136, h: 78 }, S2 + 0.9), f.snap(S2 + 0.9), 1.2, { label: "kaynak: slave 2" });
    s3.zoom({ x: 798, y: 1297, w: 722, h: 210 }, S2 + 2.0, 0.6);
    f.title(H, "Slave 3'e yaz, _geri oku_", { y: 205, size: 96, anim: "left", at: S2 + 2.2, dur: S3 + 0.4 - (S2 + 2.2) });
    f.click(s3.pt(1391, 1443), f.snap(S2 + 2.9), { move: 0.4 });
    f.highlight(s3.rect({ x: 826, y: 1423, w: 429, h: 42 }), f.snap(S2 + 3.2), 0.95, { label: "doğrula ✓", color: f.C.ok });

    // ================= 7) MODBUS TCP =================
    const S4 = f.bar(11);
    const K = f.scene({ start: S3, end: S4 + 0.5, bg: "deep" });
    f.transition("iris", H, K, S3, 0.5);
    f.cursorHide(S3);
    const s4 = f.shot(K, Object.assign({ src: SH + "17-tcp.png", in: false, start: { x: 1828, y: 240, w: 952, h: 250 } }, BOX));
    f.title(K, "Aynı sayfa: *Modbus TCP*", { y: 205, size: 96, anim: "up", at: S3 + 0.2, dur: 2.1 });
    f.highlight(s4.rect({ x: 2183, y: 283, w: 470, h: 52 }, S3 + 0.8), f.snap(S3 + 0.8), 1.3, { label: "IP + port 502" });
    s4.zoom({ x: 1971, y: 766, w: 754, h: 489 }, S3 + 2.0, 0.6);
    f.title(K, "Okuma, yazma, toplu: _TCP'de de_", { y: 205, size: 88, anim: "pop", at: S3 + 2.2, dur: S4 + 0.4 - (S3 + 2.2) });
    f.highlight(s4.rect({ x: 1988, y: 778, w: 722, h: 32 }), f.snap(S3 + 2.9), 1.1, { label: "MBAP çerçeve" });

    // ================= 8) CIHAZ SABLONU =================
    const S5 = f.bar(14);
    const P = f.scene({ start: S4, end: S5 + 0.5, bg: "grid" });
    f.transition("blur", K, P, S4, 0.45);
    const TPL = SH + "18-sablon-trend.png";
    const s5 = f.shot(P, Object.assign({ src: TPL, in: false, start: { x: 790, y: 330, w: 1300, h: 380 } }, BOX));
    f.title(P, "Cihaz şablonu: *bir kez* kur", { y: 205, size: 92, anim: "left", at: S4 + 0.2, dur: 2.0 });
    f.click(s5.pt(1465, 449, S4 + 1.2), f.snap(S4 + 1.2), { move: 0.45 });
    s5.zoom({ x: 800, y: 849, w: 1102, h: 431 }, S4 + 1.8, 0.6);
    f.cursorHide(S4 + 1.8);
    f.title(P, "Ad, adres, çarpan, birim", { y: 205, size: 96, anim: "up", at: S4 + 2.2, dur: S5 + 0.4 - (S4 + 2.2) });
    f.highlight(s5.rect({ x: 1300, y: 935, w: 178, h: 340 }), f.snap(S4 + 2.6), 1.3, { label: "D100 · M10 · D200" });

    // ================= 9) EN GUCLU AN: canli trend =================
    const S6 = f.bar(22);
    const Q = f.scene({ start: S5, end: S6 + 0.5, bg: "grid" });
    f.transition("fade", P, Q, S5, 0.35);
    const q1 = f.shot(Q, Object.assign({ src: TPL, in: false, start: { x: 2150, y: 849, w: 577, h: 431 } }, BOX));
    f.title(Q, "Grafik kutusunu _işaretle_", { y: 205, size: 96, anim: "pop", at: S5 + 0.15, dur: 2.2 });
    f.click(q1.pt(2564, 965), f.snap(S5 + 1.0), { move: 0.45 });
    f.cursorHide(S5 + 1.9);
    // tum grafik: ayni goruntu, ikinci katman; cizgiler soldan saga acilan maskeyle belirir
    const tRev = f.snap(S5 + 2.45);
    // grafik dikey filmde kucuk kalmasin: ayar adimi + oturma bolumu (0.88x)
    const CH = { x: 1180, y: 1250, w: 1000, h: 700 };
    const q2 = f.shot(Q, Object.assign({ src: TPL, in: false, start: CH }, BOX));
    f.set(q2.id, { opacity: 0 }, 0);
    f.tw(q2.id, { opacity: 0 }, { opacity: 1, duration: 0.25 }, tRev - 0.3);
    const pr = q2.rect({ x: 942, y: 1450, w: 1750, h: 425 }, tRev);
    const px0 = Math.max(pr.x, BOX.x), px1 = Math.min(pr.x + pr.w, BOX.x + BOX.w);
    const plot = { x: px0, y: pr.y, w: px1 - px0, h: pr.h };
    const mk = f.el(Q, { x: plot.x, y: plot.y - 4, w: plot.w + 6, h: plot.h + 8, cls: "mask" });
    const ln = f.el(Q, { x: plot.x, y: plot.y - 10, h: plot.h + 20, cls: "scan" });
    f.set(mk, { opacity: 1 }, tRev - 0.3);
    f.tw(mk, { scaleX: 1 }, { scaleX: 0, duration: 2.0, ease: "none" }, tRev);
    f.tw(ln, { opacity: 1, x: 0 }, { opacity: 1, x: plot.w, duration: 2.0, ease: "none" }, tRev);
    f.set(ln, { opacity: 0 }, tRev + 2.05);
    f.title(Q, "*Canlı trend*", { y: 205, size: 130, anim: "pop", at: tRev, dur: 2.6 });
    f.sfx("impact", tRev, 0.7);
    const tStep = tRev + 2.75;
    f.title(Q, "Ayar değişti, _sıcaklık izliyor_", { y: 205, size: 92, anim: "up", at: tStep, dur: 2.7 });
    f.highlight(q2.rect({ x: 1440, y: 1440, w: 70, h: 145 }, tStep + 0.6), f.snap(tStep + 0.6), 1.6, { label: "ayar 180 → 240 °C" });
    const tLeg = tStep + 2.8;
    q2.zoom({ x: 800, y: 1340, w: 900, h: 360 }, tLeg - 0.2, 0.6);
    f.title(Q, "En çok 6 seri · _CSV_", { y: 205, size: 96, anim: "left", at: tLeg, dur: S6 + 0.4 - tLeg });
    f.highlight(q2.rect({ x: 1070, y: 1380, w: 170, h: 42 }), f.snap(tLeg + 0.5), 1.4, { label: "son değer", color: f.C.ok });

    // ================= 10) KAPANIS =================
    const Z = f.scene({ start: S6, end: 45, bg: "deep" });
    f.transition("wipe", Q, Z, S6, 0.45);
    f.title(Z, "Cevap yok? *Tara.*", { y: 230, size: 110, anim: "pop", at: S6 + 0.3 });
    f.closing(Z, { icon: ICON, name: "MyG Com Manager", at: S6 + 0.7, y: 500 });
  },
};
