// MyG MobileMonitor dikey tanitim filmi (45 sn, synthwave 120 BPM, drop 10.0 = tablet ekran olur). Senaryo: senaryo.md
// Uygulama ekranlari gercek, demo veriyle: site gorselleri (assets/images/apps/myg-mobile-monitor) ve Deck duzenleyici
// (scripts/video/shots/myg-mobilemonitor, arac: myg-mobilemonitor-arac). Cizim sahneleri sade semadir.
// Gercek tabletle cekim yok (donanimda dogrulanmadi).
const IMG = "/assets/images/apps/myg-mobile-monitor/";
const SH = "/scripts/video/shots/myg-mobilemonitor/";
const ICON = "/assets/images/myg-mobilemonitor-icon.svg";

export default {
  title: "MyG MobileMonitor: ATMA! O bir monitör.",
  duration: 45,
  poster: 0.6,
  music: { style: "synthwave", bpm: 120, key: "Dm", seed: 85, drop: 10, end: 44.6 },
  css: `
.stamp{position:absolute;font-family:var(--head);font-weight:800;white-space:nowrap;color:#FF4D4F;
  text-shadow:0 0 50px rgba(255,77,79,.55);transform-origin:20% 50%}
.tab{position:absolute;border-radius:34px;background:#05080C;border:12px solid #2A333D;
  box-shadow:0 30px 60px rgba(0,0,0,.6), inset 0 0 0 2px #3A4552}
.tab .scr{position:absolute;left:10px;top:10px;right:10px;bottom:10px;border-radius:18px;
  background:linear-gradient(135deg,#10161D,#0A0E13)}
.tab .glow{position:absolute;left:10px;top:10px;right:10px;bottom:10px;border-radius:18px;opacity:0;
  background:radial-gradient(circle at 40% 35%,#5DB4FF 0%,#2E9BFF 35%,#0E3A66 100%);box-shadow:0 0 60px rgba(46,155,255,.6)}
.tab .cam{position:absolute;left:50%;top:-8px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:#11161C}
.dusty{filter:grayscale(1) brightness(.75)}
.bin{position:absolute;background:repeating-linear-gradient(90deg,#1E2732 0 34px,#16202A 34px 40px);
  clip-path:polygon(0 0,100% 0,88% 100%,12% 100%);border-radius:6px}
.lid{position:absolute;background:#2A3542;border-radius:14px;box-shadow:0 6px 0 #1A222C}
.mon{position:absolute;background:#0A0E13;border:10px solid #2A333D;border-radius:14px;box-shadow:0 24px 50px rgba(0,0,0,.55)}
.win{position:absolute;border-radius:10px;background:#1A222C;border:2px solid #3A4757;box-shadow:0 14px 30px rgba(0,0,0,.55);overflow:hidden}
.win::before{content:"";position:absolute;left:0;top:0;right:0;height:30px;background:#2E9BFF}
.win.o::before{background:#FF8A1F}
.win.g::before{background:#5C6B7C}
.win i{position:absolute;left:18px;height:12px;border-radius:6px;background:#2E3A48}
.num{position:absolute;font-family:var(--head);font-weight:800;color:#fff;text-align:center;opacity:0;text-shadow:0 0 30px rgba(0,0,0,.6)}
.vf{position:absolute;opacity:0;border:0}
.vf b{position:absolute;width:70px;height:70px;border-color:#FF8A1F;border-style:solid;border-width:0}
.vf b:nth-child(1){left:0;top:0;border-left-width:10px;border-top-width:10px;border-top-left-radius:18px}
.vf b:nth-child(2){right:0;top:0;border-right-width:10px;border-top-width:10px;border-top-right-radius:18px}
.vf b:nth-child(3){left:0;bottom:0;border-left-width:10px;border-bottom-width:10px;border-bottom-left-radius:18px}
.vf b:nth-child(4){right:0;bottom:0;border-right-width:10px;border-bottom-width:10px;border-bottom-right-radius:18px}
.scanl{position:absolute;height:6px;background:#FF8A1F;opacity:0;box-shadow:0 0 30px 8px rgba(255,138,31,.6)}
.prog{position:absolute;opacity:0;font-family:var(--body);font-size:46px;white-space:nowrap;color:#E8EDF3;
  background:var(--panel);border:3px solid var(--line);border-radius:18px;padding:10px 26px}
.prog b{font-family:var(--head);font-weight:800;color:#FF8A1F;font-size:58px}
.small{position:absolute;font-family:var(--body);font-size:34px;color:#9AA8B8;opacity:0;white-space:nowrap}
.pulse{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:#2E9BFF;opacity:0;
  box-shadow:0 0 0 0 rgba(46,155,255,.7)}
.tap{position:absolute;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;border:6px solid #fff;opacity:0}
`,

  build(f) {
    const D = f.beats.drop, b = f.beats.beat; // 10.0, 0.5
    const BOX = { x: 60, y: 430, w: 880, h: 900 };
    const fade = (id, at, d = 0.25, from = 0, to = 1) => f.tw(id, { opacity: from }, { opacity: to, duration: d }, at);
    const small = (sc, str, at, dur, y = 1350) => {
      const id = f.uid("sm");
      f.html(sc, `<div id="${id}" class="small" style="left:70px;top:${y}px">${str}</div>`);
      fade(id, at); fade(id, at + dur - 0.25, 0.25, 1, 0);
    };
    const tablet = (sc, { x, y, w, h, cls = "", id }) => {
      id = id || f.uid("tab");
      f.html(sc, `<div id="${id}" class="tab ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">` +
        `<div class="scr"></div><div id="${id}-g" class="glow"></div><div class="cam"></div></div>`);
      return id;
    };

    // ================= 1) KANCA 0 - 3.0: cope dusen tablet, "ATMA!" =================
    const T1 = 3.0;
    const A = f.scene({ start: 0, end: T1 + 0.5, bg: "deep" });
    f.el(A, { x: 300, y: 1090, w: 400, h: 380, cls: "bin" });
    f.el(A, { x: 270, y: 1060, w: 460, h: 34, cls: "lid" });
    const tb = tablet(A, { x: 240, y: 640, w: 520, h: 360, cls: "dusty" });
    f.tw(tb, { y: -330, rotation: -32 }, { y: 0, rotation: -7, duration: 0.45, ease: "power2.in" }, 0);
    f.tw(tb, { y: 0, rotation: -7 }, { y: -18, rotation: -4, duration: 0.18, ease: "power2.out" }, 0.45);
    f.tw(tb, { y: -18, rotation: -4 }, { y: 0, rotation: -5, duration: 0.25, ease: "power2.inOut" }, 0.63);
    f.sfx("impact", 0.43, 0.75);
    const at1 = f.el(A, { x: 70, y: 200, html: "ATMA!", cls: "stamp", style: "font-size:230px" });
    f.tw(at1, { scale: 1.35, opacity: 1 }, { scale: 1, opacity: 1, duration: 0.25, ease: "power3.out" }, 0);
    f.tw(at1, { scale: 1, opacity: 1 }, { scale: 1, opacity: 0, duration: 0.2 }, 1.75);
    const mon1 = f.title(A, "O bir *monitör.*", { y: 450, size: 110, anim: "pop", at: 0.75, dur: 1.2 });
    // tablet ekrani yanar, griligi kalkar
    f.tw(tb, { filter: "grayscale(1) brightness(.75)" }, { filter: "grayscale(0) brightness(1)", duration: 0.3 }, 0.95);
    fade(tb + "-g", 1.0, 0.3);
    f.sfx("pop", 0.75, 0.6);
    f.title(A, "Sonda: program değişince\n*tuşlar değişir*", { y: 220, size: 96, anim: "up", at: 1.95, dur: T1 + 0.45 - 1.95 });
    void mon1;

    // ================= 2) DERT 3.0 - 6.0: tek ekran, pencere ustune pencere =================
    const T2 = 6.0;
    const B = f.scene({ start: T1, end: T2 + 0.5, bg: "grid" });
    f.transition("push", A, B, T1, 0.45);
    f.el(B, { x: 90, y: 600, w: 800, h: 500, cls: "mon" });
    f.el(B, { x: 430, y: 1110, w: 140, h: 70, cls: "frame-stand" });
    f.el(B, { x: 340, y: 1176, w: 320, h: 16, cls: "frame-stand", style: "border-radius:8px" });
    const wins = [[120, 630, 460, 300, ""], [300, 680, 480, 320, "o"], [170, 760, 520, 300, "g"], [380, 740, 470, 330, ""], [230, 820, 500, 250, "o"]];
    wins.forEach(([x, y, w, h, c], i) => {
      const id = f.el(B, { x, y, w, h, cls: "win " + c, html: `<i style="top:60px;width:${w * 0.6}px"></i><i style="top:92px;width:${w * 0.4}px"></i><i style="top:124px;width:${w * 0.5}px"></i>` });
      const at = T1 + 0.4 + i * b;
      f.tw(id, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.18, ease: "back.out(2)" }, at);
      f.sfx("pop", at, 0.45);
    });
    f.title(B, "Tek ekran.\n_Pencere üstüne pencere._", { y: 215, size: 100, anim: "left", at: T1 + 0.2, dur: T2 + 0.4 - (T1 + 0.2) });
    f.caption(B, "Eski tablet *çekmecede.*", { y: 1300, at: T1 + 1.3, dur: T2 + 0.3 - (T1 + 1.3) });

    // ================= 3) QR 6.0 - 8.0 =================
    const T3 = 8.0;
    const C = f.scene({ start: T2, end: T3 + 0.5, bg: "plain" });
    f.transition("wipe", B, C, T2, 0.4);
    const sq = f.shot(C, Object.assign({ src: IMG + "03-qr-ile-ekle.webp", in: false }, BOX));
    f.title(C, "QR'ı okut, _eşleşsin_", { y: 215, size: 110, anim: "pop", at: T2 + 0.15, dur: T3 + 0.4 - (T2 + 0.15) });
    const QR = { x: 198, y: 333, w: 864, h: 864 };
    sq.zoom({ x: 150, y: 300, w: 960, h: 960 }, T2 + 0.6, 0.45);
    const qr = sq.rect(QR, T2 + 1.1);
    const vf = f.el(C, { x: qr.x - 24, y: qr.y - 24, w: qr.w + 48, h: qr.h + 48, cls: "vf", html: "<b></b><b></b><b></b><b></b>" });
    f.tw(vf, { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: 0.2, ease: "power2.out" }, T2 + 1.0);
    const sl = f.el(C, { x: qr.x, y: qr.y, w: qr.w, cls: "scanl" });
    f.tw(sl, { opacity: 1, y: 0 }, { opacity: 1, y: qr.h, duration: 0.8, ease: "power1.inOut" }, T2 + 1.1);
    f.set(sl, { opacity: 0 }, T2 + 1.95);
    f.sfx("confirm", T2 + 1.9, 0.5);

    // ================= 4) BAGLANDI 8.0 - drop =================
    const E = f.scene({ start: T3, end: D + 0.3, bg: "plain" });
    f.transition("slide", C, E, T3, 0.4);
    const KM = IMG + "01-kontrol-merkezi.webp";
    const se = f.shot(E, Object.assign({ src: KM, in: false }, BOX));
    f.title(E, "Tablet _bağlandı_", { y: 215, size: 120, anim: "up", at: T3 + 0.2, dur: D - 0.05 - (T3 + 0.2) });
    se.zoom({ x: 600, y: 425, w: 940, h: 140 }, T3 + 0.55, 0.5);
    f.highlight(se.rect({ x: 690, y: 472, w: 152, h: 28 }, T3 + 1.1), T3 + 1.1, D - 0.1 - (T3 + 1.1), { label: "Monitör olarak bağlı", color: f.C.ok });

    // ================= 5) DROP 10.0: tablet ikinci ekran =================
    const S1 = 16.0;
    const G = f.scene({ start: D, end: S1 + 0.5, bg: "deep" });
    f.transition("flash", E, G, D - 0.16, 0.4);
    const MON = { x: 70, y: 620, w: 520, h: 330 }, TAB = { x: 630, y: 700, w: 310, h: 210 };
    f.el(G, Object.assign({ cls: "mon" }, MON));
    f.el(G, { x: MON.x + MON.w / 2 - 60, y: MON.y + MON.h + 20, w: 120, h: 60, cls: "frame-stand" });
    f.el(G, { x: MON.x + MON.w / 2 - 140, y: MON.y + MON.h + 76, w: 280, h: 14, cls: "frame-stand", style: "border-radius:7px" });
    const tg = tablet(G, Object.assign({}, TAB));
    f.set(tg + "-g", { opacity: 1 }, D);
    f.tw(tg, { scale: 1.25 }, { scale: 1, duration: 0.35, ease: "back.out(2)" }, D);
    const n1 = f.el(G, { x: MON.x, y: MON.y + 70, w: MON.w + 20, html: "1", cls: "num", style: "font-size:150px" });
    const n2 = f.el(G, { x: TAB.x, y: TAB.y + 30, w: TAB.w + 24, html: "2", cls: "num", style: "font-size:130px" });
    fade(n1, D + 0.05, 0.15); fade(n2, D + 0.05, 0.15);
    fade(n1, D + 1.8, 0.2, 1, 0); fade(n2, D + 1.8, 0.2, 1, 0);
    f.title(G, "Tablet artık\n*ikinci ekran*", { y: 215, size: 120, anim: "pop", at: D + 0.05, dur: 1.9 });
    // pencere: monitorden tablete suruklenir
    const tW = D + 2.0;
    const win = f.el(G, { x: 150, y: 680, w: 340, h: 220, cls: "win", html: `<i style="top:56px;width:200px"></i><i style="top:86px;width:140px"></i><i style="top:116px;width:170px"></i>` });
    f.tw(win, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2)" }, tW);
    f.title(G, "Pencereyi sürükle, _bırak_", { y: 215, size: 110, anim: "left", at: tW, dur: 2.0 });
    const grab = { x: 320, y: 695 };
    f.click(grab, tW + 0.5, { move: 0.4 });
    const dx = TAB.x + 22 - 150, dy = TAB.y + 22 - 680, sc = (TAB.w - 44) / 340;
    f.tw(win, { x: 0, y: 0, scale: 1, opacity: 1 }, { x: dx, y: dy, scale: sc, duration: 0.8, ease: "power2.inOut" }, tW + 0.6);
    f.set(win, { transformOrigin: "0% 0%" }, tW + 0.55);
    f.cursorTo({ x: grab.x + dx + (320 - 150) * (sc - 1), y: grab.y + dy + (695 - 680) * (sc - 1) }, tW + 0.6, 0.8);
    f.sfx("whoosh", tW + 0.6, 0.5);
    f.cursorHide(tW + 1.6);
    // dokunma geri gider
    const tT = D + 4.0;
    f.title(G, "Windows onu\n*gerçek monitör* görür", { y: 215, size: 104, anim: "up", at: tT, dur: S1 + 0.4 - tT });
    f.caption(G, "Dokunmatik ve fare _PC'ye gider_", { y: 1300, at: tT + 0.3, dur: S1 + 0.3 - (tT + 0.3) });
    [0, 1].forEach((i) => {
      const id = f.uid("tap");
      const p = { x: TAB.x + 110 + i * 100, y: TAB.y + 110 };
      f.html(G, `<div id="${id}" class="tap" style="left:${p.x}px;top:${p.y}px"></div>`);
      const at = f.snap(tT + 0.8 + i * 0.5);
      f.tw(id, { opacity: 0.95, scale: 0.3 }, { opacity: 0, scale: 1.4, duration: 0.5, ease: "power2.out" }, at);
      f.sfx("click", at, 0.6);
    });

    // ================= 6) KONTROL MERKEZI: baglanti + mod =================
    const S2 = 22.0;
    const K = f.scene({ start: S1, end: S2 + 0.5, bg: "grid" });
    f.transition("zoom", G, K, S1, 0.5);
    const sk = f.shot(K, Object.assign({ src: KM, in: false }, BOX));
    f.title(K, "Wi-Fi ya da _USB kablo_", { y: 215, size: 110, anim: "pop", at: S1 + 0.2, dur: 1.9 });
    sk.zoom({ x: 30, y: 330, w: 550, h: 210 }, S1 + 0.8, 0.5);
    f.highlight(sk.rect({ x: 58, y: 482, w: 222, h: 32 }, S1 + 1.35), S1 + 1.35, 0.7, { label: "bağlantı türü" });
    f.title(K, "Her cihaz: *Monitör*\nya da _Deck_", { y: 215, size: 104, anim: "left", at: S1 + 2.1, dur: S2 + 0.4 - (S1 + 2.1) });
    sk.zoom({ x: 598, y: 425, w: 942, h: 300 }, S1 + 2.0, 0.55);
    f.highlight(sk.rect({ x: 692, y: 509, w: 92, h: 36 }, S1 + 2.6), f.snap(S1 + 2.6), 1.3, { label: "Galaxy Tab A7: Monitör" });
    f.highlight(sk.rect({ x: 790, y: 663, w: 68, h: 36 }, S1 + 4.0), S1 + 4.0, 1.3, { label: "Redmi Note 9: Deck", color: f.C.orange });
    f.click(sk.pt(824, 681, S1 + 5.0), S1 + 5.0, { move: 0.45 });
    f.cursorHide(S1 + 5.6);

    // ================= 7) DECK PANELI: canli degerler =================
    const S3 = 30.0;
    const P = f.scene({ start: S2, end: S3 + 0.5, bg: "plain" });
    f.transition("iris", K, P, S2, 0.5);
    // genis tablet goruntusu: kutu ekran oranina yakin, yakinlasinca bordo arka plan gorunmez
    const sp = f.shot(P, { src: IMG + "02-deck-paneli.webp", in: false, x: 60, y: 470, w: 880, h: 640 });
    f.title(P, "Deck: PC'nin\n_canlı paneli_", { y: 215, size: 110, anim: "up", at: S2 + 0.2, dur: 2.2 });
    sp.zoom({ x: 100, y: 220, w: 1400, h: 880 }, S2 + 0.9, 0.5);
    f.highlight(sp.rect({ x: 124, y: 292, w: 72, h: 26 }, S2 + 1.4), S2 + 1.4, 0.95, { label: "Bağlı", color: f.C.ok });
    const tC = S2 + 2.4;
    sp.zoom({ x: 126, y: 408, w: 668, h: 255 }, tC, 0.5);
    f.title(P, "CPU, GPU _anlık_", { y: 215, size: 120, anim: "pop", at: tC + 0.1, dur: 2.2 });
    small(P, "Demo verisi", tC + 0.3, 4.2, 1150);
    const pu = f.el(P, { x: 0, y: 0, cls: "pulse" });
    const pc = sp.pt(776, 536, tC + 0.6);
    f.set(pu, { left: pc.x, top: pc.y }, tC + 0.6);
    f.js(`tl.fromTo("#${pu}",{opacity:1,scale:.6},{opacity:.25,scale:1.6,duration:${b},repeat:2,yoyo:true,immediateRender:false},${tC + 0.6});`);
    f.set(pu, { opacity: 0 }, tC + 0.6 + 3 * b);
    sp.zoom({ x: 806, y: 408, w: 668, h: 255 }, tC + 1.3, 0.55);
    const tR = S2 + 4.6;
    sp.zoom({ x: 126, y: 676, w: 1008, h: 256 }, tR, 0.55);
    f.title(P, "RAM, disk, ağ:\n_tek bakış_", { y: 215, size: 110, anim: "left", at: tR + 0.1, dur: 1.9 });
    const tY = S2 + 6.6;
    sp.zoom({ x: 100, y: 220, w: 1400, h: 880 }, tY, 0.5);
    f.title(P, "Ekran yayını yok,\n_yalnız veri_", { y: 215, size: 110, anim: "up", at: tY + 0.05, dur: S3 + 0.4 - (tY + 0.05) });

    // ================= 8) EN GUCLU AN: program degisince tuslar degisir =================
    const S4 = 40.0;
    const Q = f.scene({ start: S3, end: S4 + 0.5, bg: "grid" });
    f.transition("blur", P, Q, S3, 0.45);
    const TILES = { x: 446, y: 60, w: 580, h: 590 };
    const q0 = f.shot(Q, Object.assign({ src: SH + "20-deck-ana.png", in: false }, BOX));
    f.title(Q, "Sona sakladığım:\n_Deck sayfaları_", { y: 215, size: 110, anim: "pop", at: S3 + 0.1, dur: 2.0 });
    q0.zoom({ x: 40, y: 60, w: 350, h: 920 }, S3 + 0.9, 0.5);
    f.highlight(q0.rect({ x: 66, y: 306, w: 210, h: 278 }, S3 + 1.4), S3 + 1.4, 1.5, { label: "⇄ programa bağlı", color: f.C.orange });
    const tA = S3 + 3.0;
    q0.zoom(TILES, tA - 0.4, 0.45);
    f.title(Q, "Program değişti,\n*tuşlar değişti*", { y: 215, size: 108, anim: "up", at: tA - 0.3, dur: 4.4 });
    const chip = (str, at, dur) => {
      const id = f.uid("prog");
      f.html(Q, `<div id="${id}" class="prog" style="left:70px;top:1350px">Öndeki program: <b>${str}</b></div>`);
      f.tw(id, { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.2, ease: "power2.out" }, at);
      f.tw(id, { opacity: 1, x: 0 }, { opacity: 0, x: 0, duration: 0.2 }, at + dur - 0.2);
      f.sfx("click", at, 0.7);
    };
    const swap = (src, at) => {
      const s = f.shot(Q, Object.assign({ src, in: false, start: TILES }, BOX));
      f.set(s.id, { opacity: 0 }, 0);
      f.tw(s.id, { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.25, ease: "power2.out" }, at);
      f.sfx("pop", at, 0.6);
      return s;
    };
    chip("chrome", f.snap(tA + 1.0) - 0.3, 1.9);
    swap(SH + "21-deck-tarayici.png", f.snap(tA + 1.0));
    chip("NewISPSoft", f.snap(tA + 3.0) - 0.3, 2.8);
    const qi = swap(SH + "23-deck-ispsoft.png", f.snap(tA + 3.0));
    f.title(Q, "ISPSoft öne gelince:\n_PLC tuşları_", { y: 215, size: 104, anim: "left", at: tA + 4.1, dur: 1.9 });
    f.highlight(qi.rect({ x: 456, y: 72, w: 126, h: 130 }, tA + 4.3), tA + 4.3, 1.4, { label: "Çevrimiçi" });
    const tZ = S3 + 8.0;
    qi.zoom({ x: 40, y: 280, w: 980, h: 700 }, tZ - 0.1, 0.5);
    f.title(Q, "Hazır sayfalar:\n_TIA, Excel, VS Code…_",{ y: 215, size: 100, anim: "pop", at: tZ, dur: S4 + 0.4 - tZ });
    f.highlight(qi.rect({ x: 62, y: 868, w: 300, h: 64 }, tZ + 0.5), tZ + 0.5, 1.4, { label: "bu programlar öndeyken aç" });

    // ================= 9) KAPANIS =================
    const Z = f.scene({ start: S4, end: 45, bg: "deep" });
    f.transition("fade", Q, Z, S4, 0.35);
    const at2 = f.el(Z, { x: 70, y: 200, html: 'ATMA! <span style="color:#F3F6FA">Bağla.</span>', cls: "stamp", style: "font-size:150px" });
    f.tw(at2, { scale: 1.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "power3.out" }, S4 + 0.3);
    f.sfx("impact", S4 + 0.3, 0.5);
    f.closing(Z, { icon: ICON, name: "MyG MobileMonitor", at: S4 + 0.8, y: 520 });
  },
};
