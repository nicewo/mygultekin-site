// MyG Sipariş Form dikey tanitim filmi (45 sn, hiphop 92 BPM). Senaryo: senaryo.md
// Uygulama goruntuleri gercek WPF arayuzu, demo veriyle: scripts/video/shots/myg-siparis-form/ (myg-siparis-form-arac).
// Kaynak piksel koordinatlari 2880x2000 (PDF karesi 2000x2829). Kanca ve dert sahnelerindeki mesajlar sade cizimdir, uygulama ekrani degildir.
const SH = "/scripts/video/shots/myg-siparis-form/";
const P = (n) => SH + n + ".png";

export default {
  title: "MyG Sipariş Form: Hangisinden? Listede.",
  duration: 45,
  poster: 0.5,
  music: { style: "hiphop", bpm: 92, key: "Ebmaj", seed: 84, drop: 10.435, end: 44.6 },
  css: `
.chat{position:absolute;background:#121922;border:3px solid #26313D;border-radius:46px;overflow:hidden}
.chat-head{position:absolute;left:0;top:0;right:0;height:110px;background:#18212C;border-bottom:2px solid #26313D}
.chat-av{position:absolute;left:34px;top:24px;width:62px;height:62px;border-radius:50%;background:#FF8A1F;
  font-family:var(--head);font-weight:800;font-size:40px;color:#0D1116;text-align:center;line-height:62px}
.chat-nm{position:absolute;left:120px;top:28px;font-family:var(--body);font-weight:700;font-size:40px;color:#E8EDF3}
.bub{position:absolute;opacity:0;font-family:var(--body);font-weight:500;font-size:46px;line-height:1.2;padding:22px 32px;
  border-radius:34px;max-width:620px;white-space:nowrap}
.bub.in{background:#232E3B;color:#E8EDF3;border-bottom-left-radius:8px}
.bub.out{background:#2E9BFF;color:#06121F;border-bottom-right-radius:8px}
.fall{position:absolute;opacity:0;font-family:var(--body);font-weight:500;font-size:44px;padding:18px 28px;border-radius:30px;
  white-space:nowrap;background:#232E3B;color:#E8EDF3;border:2px solid #33414F}
.badge{position:absolute;left:760px;top:440px;width:96px;height:96px;border-radius:50%;background:#FF4D4F;opacity:0;
  font-family:var(--head);font-weight:800;font-size:56px;color:#fff;text-align:center;line-height:96px;box-shadow:0 0 30px rgba(255,77,79,.6)}
`,

  build(f) {
    const D = f.beats.drop, b = f.beats.beat;
    const BOX = { x: 60, y: 430, w: 880, h: 900 };

    // ================= 1) KANCA 0 - 3.91: telefona dusen mesajlar =================
    const T1 = f.bar(-2.5);
    const A = f.scene({ start: 0, end: T1 + 0.5, bg: "deep" });
    const CH = { x: 70, y: 400, w: 860, h: 1060 };
    f.el(A, { x: CH.x, y: CH.y, w: CH.w, h: CH.h, cls: "chat",
      html: `<div class="chat-head"><div class="chat-av">S</div><div class="chat-nm">Sahadan</div></div>` });
    const msgs = [
      ["in", "O kontaktörden 3 tane lazım"],
      ["out", "Hangisinden?"],
      ["in", "Geçen aldığımızdan"],
      ["out", "9 A mı, 12 A mı?"],
      ["in", "Bobini 24 V olan"],
      ["out", "Kodu neydi?"],
    ];
    msgs.forEach(([side, t], i) => {
      const id = f.uid("bub"), y = CH.y + 150 + i * 140;
      const pos = side === "in" ? `left:${CH.x + 30}px` : `right:${1080 - CH.x - CH.w + 30}px`;
      f.html(A, `<div id="${id}" class="bub ${side}" style="${pos};top:${y}px">${t}</div>`);
      if (i === 0) {
        // kapak karesi: ilk mesaj ilk karede okunur, kucuk bir sicrama ile
        f.set(id, { opacity: 1 }, 0);
        f.tw(id, { scale: 1.08 }, { scale: 1, duration: 0.35, ease: "back.out(2)" }, 0);
        f.sfx("pop", 0.02, 0.6);
      } else {
        const at = i * b * 0.95;
        f.tw(id, { opacity: 0, y: 40, scale: 0.85 }, { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: "back.out(2)" }, at);
        f.sfx("pop", at, 0.5);
      }
    });
    f.title(A, "Sonda: _ne geldi, ne yolda?_", { y: 205, size: 92, anim: "up", at: 2.0, dur: T1 + 0.4 - 2.0 });

    // ================= 2) DERT 3.91 - 6.52: mesajlar ust uste yigilir =================
    const T2 = f.bar(-1.5);
    const B = f.scene({ start: T1, end: T2 + 0.5, bg: "grid" });
    f.transition("push", A, B, T1, 0.45);
    f.title(B, "Mesajda liste *kaybolur*.", { y: 205, size: 104, anim: "left", at: T1 + 0.2, dur: T2 + 0.4 - (T1 + 0.2) });
    const falls = [
      ["Bir de sigorta", 90, -4], ["Klemens kaç tane?", 330, 3], ["Kablo da lazım", 120, -2],
      ["Hangi marka?", 420, 5], ["Fotoğraf at", 80, 2], ["Hepsini yaz bana", 300, -5],
    ];
    const badge = f.el(B, { cls: "badge", html: "6" });
    falls.forEach(([t, x, rot], i) => {
      const id = f.uid("fall"), yEnd = 1330 - i * 118;
      f.html(B, `<div id="${id}" class="fall" style="left:${x}px;top:${yEnd}px">${t}</div>`);
      const at = T1 + 0.35 + i * b * 0.5;
      f.tw(id, { opacity: 1, y: -900 - yEnd, rotation: 0 }, { opacity: 1, y: 0, rotation: rot, duration: 0.32, ease: "bounce.out" }, at);
      f.sfx("pop", at + 0.25, 0.35);
    });
    f.tw(badge, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.5)" }, T1 + 0.35 + 6 * b * 0.5);

    // ================= 3) COZUM T2 - drop: kategori -> marka -> model =================
    const C = f.scene({ start: T2, end: D + 0.3, bg: "plain" });
    f.transition("wipe", B, C, T2, 0.4);
    const R_CAT = { x: 590, y: 470, w: 560, h: 150 };
    const R_BRA = { x: 1100, y: 470, w: 560, h: 150 };
    const R_MOD = { x: 1610, y: 470, w: 640, h: 150 };
    const R_ADD = { x: 2200, y: 470, w: 560, h: 150 };
    const t1 = T2 + 1.3, t2 = T2 + 2.4;
    const c1 = f.shot(C, Object.assign({ src: P("11-kategori"), start: R_CAT, at: T2 + 0.05 }, BOX));
    const c2 = f.shot(C, Object.assign({ src: P("12-marka"), start: R_CAT, in: false }, BOX));
    const c3 = f.shot(C, Object.assign({ src: P("13-model"), start: R_BRA, in: false }, BOX));
    f.set(c2.id, { opacity: 0 }, 0); f.set(c2.id, { opacity: 1 }, t1);
    f.set(c3.id, { opacity: 0 }, 0); f.set(c3.id, { opacity: 1 }, t2);
    f.title(C, "Kategori → _marka_ → *model*", { y: 205, size: 96, anim: "up", at: T2 + 0.15, dur: D - 0.1 - (T2 + 0.15) });
    f.click(c1.pt(860, 555), T2 + 0.6, { move: 0.35 });
    c2.zoom(R_BRA, t1, 0.4);
    f.click(c2.pt(1370, 555), t1 + 0.6, { move: 0.3 });
    c3.zoom(R_MOD, t2, 0.35);
    f.click(c3.pt(1925, 555), t2 + 0.45, { move: 0.3 });
    c3.zoom(R_ADD, t2 + 0.8, 0.35);
    f.click(c3.pt(2610, 555), D - 0.2, { move: 0.3 });
    f.cursorHide(D);

    // ================= 4) DROP 10.43: liste tek ekranda =================
    const S1 = f.bar(1.5);
    const E = f.scene({ start: D, end: S1 + 0.5, bg: "plain" });
    f.transition("flash", C, E, D - 0.16, 0.4);
    const e1 = f.shot(E, Object.assign({ src: P("14-eklendi"), in: false }, BOX));
    f.title(E, "*Liste hazır.*", { y: 205, size: 140, anim: "pop", at: D + 0.05, dur: 1.75 });
    const GRID = { x: 900, y: 1180, w: 1110, h: 760 };
    e1.zoom(GRID, D + 1.4, 0.6);
    f.title(E, "Yeni satır: _LC1D09BD × 3_", { y: 205, size: 92, anim: "up", at: D + 1.9, dur: S1 + 0.4 - (D + 1.9) });
    f.highlight(e1.rect({ x: 905, y: 1866, w: 1095, h: 50 }), f.snap(D + 2.3), 1.5, { label: "kontaktör eklendi", color: f.C.ok });

    // ================= 5) EXCEL KAYDI + MYG ELECTRICAL =================
    const S2 = f.bar(3);
    const G = f.scene({ start: S1, end: S2 + 0.5, bg: "plain" });
    f.transition("slide", E, G, S1, 0.45);
    const g1 = f.shot(G, Object.assign({ src: P("14-eklendi"), in: false, start: { x: 540, y: 290, w: 760, h: 140 } }, BOX));
    f.title(G, "Her değişiklik _Excel'e_ yazılır", { y: 205, size: 96, anim: "left", at: S1 + 0.2, dur: 1.9 });
    f.highlight(g1.rect({ x: 552, y: 352, w: 505, h: 44 }), f.snap(S1 + 0.7), 1.3, { label: "anında kayıt" });
    g1.zoom({ x: 590, y: 720, w: 720, h: 160 }, S1 + 2.0, 0.5);
    f.title(G, "Şemadan liste: *tek tık*", { y: 205, size: 100, anim: "up", at: S1 + 2.15, dur: S2 + 0.4 - (S1 + 2.15) });
    f.highlight(g1.rect({ x: 605, y: 765, w: 582, h: 64 }), f.snap(S1 + 2.6), 1.25, { label: "MYG Electrical · .mygsip" });

    // ================= 6) PDF CIKTI =================
    const S3 = f.bar(4.5);
    const H = f.scene({ start: S2, end: S3 + 0.5, bg: "deep" });
    f.transition("zoom", G, H, S2, 0.5);
    const h1 = f.shot(H, Object.assign({ src: P("14-eklendi"), in: false, start: { x: 2280, y: 80, w: 580, h: 160 } }, BOX));
    f.title(H, "PDF: _Excel olmadan da_", { y: 205, size: 100, anim: "pop", at: S2 + 0.2, dur: 2.0 });
    f.click(h1.pt(2700, 158), f.snap(S2 + 0.9), { move: 0.4 });
    f.cursorHide(S2 + 1.3);
    const tPdf = S2 + 1.3;
    const h2 = f.shot(H, Object.assign({ src: P("30-pdf"), in: false, start: { x: 0, y: 60, w: 2000, h: 1300 } }, BOX));
    f.tw(h2.id, { opacity: 0, y: 120 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, tPdf);
    f.set(h2.id, { opacity: 0 }, 0);
    f.sfx("whoosh", tPdf - 0.05, 0.45);
    h2.zoom({ x: 70, y: 1300, w: 900, h: 500 }, S2 + 2.3, 0.6);
    f.title(H, "Şirket formunda, _sayfa sayfa_", { y: 205, size: 92, anim: "up", at: S2 + 2.25, dur: S3 + 0.4 - (S2 + 2.25) });
    f.highlight(h2.rect({ x: 75, y: 1502, w: 890, h: 58 }), f.snap(S2 + 2.95), 0.95, { label: "14 · LC1D09BD · 3" });

    // ================= 7) ORTAK KLASOR =================
    const S4 = f.bar(6);
    const K = f.scene({ start: S3, end: S4 + 0.5, bg: "grid" });
    f.transition("iris", H, K, S3, 0.5);
    const k1 = f.shot(K, Object.assign({ src: P("01-genel-bakis"), in: false }, BOX));
    f.title(K, "Ortak klasör: _her bilgisayar_", { y: 205, size: 96, anim: "left", at: S3 + 0.2, dur: 2.1 });
    k1.zoom({ x: 30, y: 1010, w: 560, h: 200 }, S3 + 1.0, 0.6);
    f.highlight(k1.rect({ x: 55, y: 1078, w: 375, h: 44 }), f.snap(S3 + 1.7), 1.05, { label: "OneDrive klasörü" });
    f.title(K, "Değişiklik _kendiliğinden_ gelir", { y: 205, size: 96, anim: "up", at: S3 + 2.35, dur: S4 + 0.4 - (S3 + 2.35) });
    k1.zoom({ x: 30, y: 1120, w: 560, h: 340 }, S3 + 2.85, 0.5);

    // ================= 8) KATALOG =================
    const S5 = f.bar(7.5);
    const L = f.scene({ start: S4, end: S5 + 0.5, bg: "plain" });
    f.transition("blur", K, L, S4, 0.45);
    const l1 = f.shot(L, Object.assign({ src: P("40-katalog"), in: false, start: { x: 600, y: 120, w: 1100, h: 340 } }, BOX));
    f.title(L, "Katalog: _Excel'den, PDF'den_", { y: 205, size: 96, anim: "pop", at: S4 + 0.2, dur: 2.0 });
    l1.zoom({ x: 600, y: 440, w: 880, h: 150 }, S4 + 0.7, 0.5);
    f.highlight(l1.rect({ x: 825, y: 479, w: 208, h: 66 }), f.snap(S4 + 1.3), 0.95, { label: "PDF'den oku" });
    l1.zoom({ x: 1250, y: 440, w: 800, h: 150 }, S4 + 2.0, 0.5);
    f.title(L, "Çakışmada sorar, *ezmez*", { y: 205, size: 100, anim: "up", at: S4 + 2.2, dur: S5 + 0.4 - (S4 + 2.2) });
    f.highlight(l1.rect({ x: 1271, y: 479, w: 277, h: 66 }), f.snap(S4 + 2.6), 1.2, { label: "Excel'den güncelle" });

    // ================= 9) EN GUCLU AN: siparis takibi =================
    const S6 = f.bar(11.5);
    const Q = f.scene({ start: S5, end: S6 + 0.5, bg: "grid" });
    f.transition("fade", L, Q, S5, 0.35);
    const R_SUM = { x: 590, y: 960, w: 700, h: 200 };
    const R_DUR = { x: 1980, y: 1180, w: 800, h: 760 };
    const q1 = f.shot(Q, Object.assign({ src: P("20-takip"), in: false, start: R_SUM }, BOX));
    f.title(Q, "*Ne geldi, ne yolda?*", { y: 205, size: 120, anim: "pop", at: S5 + 0.1, dur: 2.0 });
    f.sfx("impact", S5 + 0.1, 0.6);
    f.highlight(q1.rect({ x: 600, y: 1045, w: 425, h: 48 }), f.snap(S5 + 0.6), 1.3, { label: "tek bakışta özet", color: f.C.ok });
    q1.zoom(R_DUR, S5 + 2.0, 0.6);
    f.title(Q, "Geldi · _sipariş edildi_ · istendi", { y: 205, size: 84, anim: "up", at: S5 + 2.15, dur: 2.2 });
    f.highlight(q1.rect({ x: 2348, y: 1220, w: 218, h: 46 }), f.snap(S5 + 2.7), 1.1, { label: "geldi", color: f.C.ok });
    f.highlight(q1.rect({ x: 2348, y: 1370, w: 218, h: 46 }), f.snap(S5 + 3.3), 1.0, { label: "yolda" });
    // rozete tiklama: 22-rozet (uygulamanin kendi tiklama kodu, Istendi -> Siparis edildi)
    const tBadge = f.snap(S5 + 4.6);
    const q2 = f.shot(Q, Object.assign({ src: P("22-rozet"), in: false, start: R_DUR }, BOX));
    f.set(q2.id, { opacity: 0 }, 0); f.set(q2.id, { opacity: 1 }, tBadge + 0.05);
    f.title(Q, "Rozete tıkla, _durum değişsin_", { y: 205, size: 92, anim: "left", at: S5 + 4.4, dur: 2.0 });
    f.click(q1.pt(2457, 1891), tBadge, { move: 0.45 });
    f.highlight(q2.rect({ x: 2348, y: 1868, w: 218, h: 46 }), tBadge + 0.15, 1.1, { label: "sipariş edildi" });
    // yalniz eksikler
    const R_CHK = { x: 590, y: 960, w: 700, h: 220 };
    q2.zoom(R_CHK, S5 + 6.2, 0.5);
    f.cursorHide(S5 + 6.0);
    const tChk = f.snap(S5 + 7.0);
    const q3 = f.shot(Q, Object.assign({ src: P("21-eksikler"), in: false, start: R_CHK }, BOX));
    f.set(q3.id, { opacity: 0 }, 0); f.set(q3.id, { opacity: 1 }, tChk + 0.05);
    f.click(q2.pt(620, 1114), tChk, { move: 0.4 });
    f.title(Q, "*Yalnız eksikler.*", { y: 205, size: 120, anim: "pop", at: tChk, dur: 1.6 });
    q3.zoom({ x: 1150, y: 1150, w: 900, h: 400 }, tChk + 0.9, 0.6);
    f.cursorHide(tChk + 0.6);
    f.title(Q, "Kalan: _6 kalem_", { y: 205, size: 120, anim: "up", at: tChk + 1.65, dur: S6 + 0.4 - (tChk + 1.65) });
    f.highlight(q3.rect({ x: 1160, y: 1218, w: 860, h: 300 }), f.snap(tChk + 2.0), 1.4, { label: "henüz gelmedi" });

    // ================= 10) KAPANIS =================
    const Z = f.scene({ start: S6, end: 45, bg: "deep" });
    f.transition("wipe", Q, Z, S6, 0.45);
    f.title(Z, "Hangisinden? *Listede.*", { y: 230, size: 110, anim: "pop", at: S6 + 0.3 });
    f.closing(Z, { icon: P("icon"), name: "MyG Sipariş Form", at: S6 + 0.7, y: 500 });
  },
};
