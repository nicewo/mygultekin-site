// HMI VNC Paneli dikey tanitim filmi (45 sn, tech-house 122 BPM, drop 9.84 = HMI telefonda). Senaryo: senaryo.md
// Uygulama ekranlari gercek, demo veriyle: scripts/video/shots/myg-hmi-vnc-panel (arac: myg-hmi-vnc-panel-arac).
// Makine paneli, telefon ve ag semasi sade cizimdir (uygulama ekrani gibi gosterilmez).
// Gercek HMI/telefonla cekim yok (donanimda dogrulanmadi).
const SH = "/scripts/video/shots/myg-hmi-vnc-panel/";
const ICON = "/assets/images/myg-hmi-vnc-icon.svg";
const OFF = -33; // "Kapali" durumundaki karelerde (10, 11, 11b) ust bant daha kisa: icerik 33 px yukarida

export default {
  title: "HMI VNC Paneli: HMI orada, sen burada.",
  duration: 45,
  poster: 0.6,
  music: { style: "tech-house", bpm: 122, key: "Em", seed: 86, drop: 9.84, end: 44.6 },
  css: `
.hmi{position:absolute;border-radius:18px;background:#2A333D;box-shadow:0 26px 50px rgba(0,0,0,.55), inset 0 0 0 2px #3A4552}
.hmi .scr{position:absolute;left:16px;top:16px;right:16px;bottom:56px;border-radius:8px;background:#0B1016;overflow:hidden}
.hmi .scr i{position:absolute;border-radius:5px;background:#1F2A36}
.hmi .scr .al{position:absolute;left:8%;right:8%;bottom:10%;height:26%;border-radius:8px;background:#FF4D4F;
  font-family:var(--head);font-weight:800;color:#fff;display:flex;align-items:center;justify-content:center;letter-spacing:.06em}
.hmi .lamp{position:absolute;bottom:14px;width:28px;height:28px;border-radius:50%;background:#FF4D4F;box-shadow:0 0 24px 6px rgba(255,77,79,.65)}
.hmi .key{position:absolute;bottom:16px;width:44px;height:24px;border-radius:6px;background:#3A4552}
.ph{position:absolute;border-radius:46px;background:#05080C;border:10px solid #2A333D;box-shadow:0 30px 60px rgba(0,0,0,.6), inset 0 0 0 2px #3A4552}
.ph .scr{position:absolute;left:10px;top:30px;right:10px;bottom:30px;border-radius:18px;background:linear-gradient(160deg,#10161D,#0A0E13);overflow:hidden}
.ph .notch{position:absolute;left:50%;top:9px;width:70px;height:10px;margin-left:-35px;border-radius:5px;background:#1A222C}
.dash{position:absolute;height:0;border-top:8px dashed #4A5868;transform-origin:0 50%}
.xmark{position:absolute;font-family:var(--head);font-weight:800;color:#FF4D4F;font-size:150px;line-height:1;text-shadow:0 0 40px rgba(255,77,79,.6)}
.walk{position:absolute;font-family:var(--head);font-weight:800;color:#F3F6FA;white-space:nowrap;opacity:0}
.walk b{color:#FF8A1F}
.node{position:absolute;opacity:0;text-align:center;font-family:var(--body);font-size:36px;color:#C9D3DE;white-space:nowrap}
.node .ic{margin:0 auto 18px;border-radius:18px;background:#16202A;border:4px solid #2E9BFF;box-shadow:0 0 30px rgba(46,155,255,.35)}
.node b{display:block;font-family:var(--head);font-weight:800;font-size:46px;color:#F3F6FA}
.arrow{position:absolute;height:10px;border-radius:5px;background:#2E9BFF;box-shadow:0 0 20px rgba(46,155,255,.7);transform-origin:0 50%}
.phc{position:absolute;border-radius:50px;border:12px solid #2A333D;box-shadow:0 20px 50px rgba(0,0,0,.6)}
.scanl{position:absolute;height:6px;background:#2E9BFF;opacity:0;box-shadow:0 0 30px 8px rgba(46,155,255,.6)}
.stamp{position:absolute;font-family:var(--head);font-weight:800;white-space:nowrap;color:#F3F6FA;transform-origin:20% 50%}
.stamp b{color:#2E9BFF}
`,

  build(f) {
    const D = f.beats.drop, b = f.beats.beat; // 9.84, 0.492
    const BOX = { x: 60, y: 460, w: 880, h: 870 };
    const fade = (id, at, d = 0.25, from = 0, to = 1) => f.tw(id, { opacity: from }, { opacity: to, duration: d }, at);
    // sade makine paneli cizimi: ekran bloklari + "ALARM" seridi + lamba
    const hmi = (sc, { x, y, w, h, alarm = true }) => {
      const id = f.uid("hmi"), fs = Math.round(w * 0.11);
      f.html(sc, `<div id="${id}" class="hmi" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">` +
        `<div class="scr"><i style="left:8%;top:10%;width:50%;height:12%"></i><i style="left:8%;top:30%;width:26%;height:22%"></i>` +
        `<i style="left:38%;top:30%;width:26%;height:22%"></i><i style="left:68%;top:30%;width:24%;height:22%"></i>` +
        (alarm ? `<div id="${id}-al" class="al" style="font-size:${fs}px">ALARM</div>` : "") + `</div>` +
        `<div id="${id}-l" class="lamp" style="left:${w - 52}px"></div><div class="key" style="left:22px"></div><div class="key" style="left:78px"></div></div>`);
      return id;
    };
    const blink = (id, at, n) => f.js(`tl.fromTo("#${id}",{opacity:1},{opacity:.25,duration:${b / 2},repeat:${n},yoyo:true,ease:"steps(1)",immediateRender:false},${at});`);
    const phone = (sc, { x, y, w, h }) => {
      const id = f.uid("ph");
      f.html(sc, `<div id="${id}" class="ph" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="notch"></div><div id="${id}-s" class="scr"></div></div>`);
      return id;
    };

    // ================= 1) KANCA 0 - 3.9: makine alarmda, operator uzakta =================
    const T1 = 3.9;
    const A = f.scene({ start: 0, end: T1 + 0.5, bg: "deep" });
    const H1 = hmi(A, { x: 540, y: 520, w: 380, h: 330 });
    blink(H1 + "-l", 0, 15); blink(H1 + "-al", 0, 15);
    const P1 = phone(A, { x: 110, y: 930, w: 230, h: 410 });
    const dl = f.el(A, { x: 350, y: 1000, w: 0, cls: "dash" });
    f.tw(dl, { width: 0, rotation: -38 }, { width: 330, rotation: -38, duration: 0.5, ease: "power2.out" }, 0);
    const xm = f.el(A, { x: 430, y: 790, html: "✕", cls: "xmark" });
    f.tw(xm, { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, 1.25);
    f.sfx("impact", 1.25, 0.6);
    f.tw(P1, { y: 30, opacity: 0.6 }, { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" }, 0);
    f.title(A, "Makine *alarmda.*", { y: 215, size: 130, anim: "none", at: 0, dur: 1.25 });
    f.title(A, "HMI orada,\n_sen burada._", { y: 215, size: 120, anim: "pop", at: 1.25, dur: 1.3 });
    f.title(A, "Sona sakladım:\n*kayıtlı makineler*", { y: 215, size: 104, anim: "up", at: 2.55, dur: T1 + 0.45 - 2.55 });

    // ================= 2) DERT 3.9 - 6.0: panele yuru, bak, geri don =================
    const T2 = 6.0;
    const B = f.scene({ start: T1, end: T2 + 0.5, bg: "grid" });
    f.transition("push", A, B, T1, 0.45);
    const steps = [["Panele *yürü.*", 0], ["Ekrana *bak.*", 1], ["Masaya *dön.*", 2], ["Bir alarm daha…", 3]];
    steps.forEach(([s, i]) => {
      const id = f.el(B, { x: 70, y: 470 + i * 190, html: s.replace(/\*(.+?)\*/g, "<b>$1</b>"), cls: "walk", style: "font-size:140px" });
      const at = T1 + 0.35 + i * 2 * b;
      f.tw(id, { opacity: 0, x: i % 2 ? 80 : -80 }, { opacity: 1, x: 0, duration: 0.22, ease: "power3.out" }, at);
      f.sfx("pop", at, 0.5);
    });
    f.caption(B, "Her seferinde _yürüyerek._", { y: 1300, at: T1 + 0.4, dur: T2 + 0.3 - (T1 + 0.4) });

    // ================= 3) KOPRU 6.0 - 8.1: agi tara, HMI'yi bul, yonlendir =================
    const T3 = 8.1;
    const C = f.scene({ start: T2, end: T3 + 0.5, bg: "plain" });
    f.transition("wipe", B, C, T2, 0.4);
    const s10 = f.shot(C, Object.assign({ src: SH + "10-kayitli-makineler.png", in: false }, BOX));
    f.title(C, "PC köprü olur:\n_ağı tara_", { y: 215, size: 110, anim: "left", at: T2 + 0.1, dur: 2.0 });
    s10.zoom({ x: 40, y: 1130 + OFF, w: 1080, h: 450 }, T2 + 0.4, 0.45);
    f.click(s10.pt(1010, 1205 + OFF, T2 + 0.9), T2 + 0.95, { move: 0.4 });
    f.highlight(s10.rect({ x: 72, y: 1255 + OFF, w: 1005, h: 92 }, T2 + 1.3), T2 + 1.3, 0.8, { label: "HMI bulundu: VNC", color: f.C.ok });
    f.click(s10.pt(991, 1303 + OFF, T2 + 1.7), T2 + 1.75, { move: 0.3 });
    f.cursorHide(T2 + 2.0);

    // ================= 4) QR 8.1 - drop =================
    const E = f.scene({ start: T3, end: D + 0.3, bg: "plain" });
    f.transition("zoom", C, E, T3, 0.4);
    const sq = f.shot(E, Object.assign({ src: SH + "13-qr.png", in: false }, BOX));
    f.title(E, "QR'ı _okut_", { y: 215, size: 130, anim: "pop", at: T3 + 0.1, dur: D - 0.05 - (T3 + 0.1) });
    const qr = sq.rect({ x: 96, y: 198, w: 615, h: 615 });
    const pw = qr.w + 80, ph = qr.h + 300;
    const pc = f.el(E, { x: qr.x - 40, y: qr.y - 150, w: pw, h: ph, cls: "phc" });
    f.tw(pc, { y: 900, opacity: 1 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.out" }, T3 + 0.35);
    f.sfx("whoosh", T3 + 0.3, 0.5);
    const sl = f.el(E, { x: qr.x, y: qr.y, w: qr.w, cls: "scanl" });
    f.tw(sl, { opacity: 1, y: 0 }, { opacity: 1, y: qr.h, duration: 0.7, ease: "power1.inOut" }, T3 + 0.85);
    f.set(sl, { opacity: 0 }, T3 + 1.6);
    f.sfx("confirm", T3 + 1.55, 0.5);

    // ================= 5) DROP 9.84: HMI telefonda + ag semasi =================
    const S1 = f.bar(3); // 15.74
    const G = f.scene({ start: D, end: S1 + 0.5, bg: "deep" });
    f.transition("flash", E, G, D - 0.16, 0.4);
    const PG = { x: 290, y: 470, w: 420, h: 800 };
    const pg = phone(G, PG);
    // telefon ekraninda ayni makine paneli (sema)
    const hg = hmi(G, { x: PG.x + 30, y: PG.y + 190, w: PG.w - 60, h: 330 });
    f.tw(pg, { scale: 1.25 }, { scale: 1, duration: 0.35, ease: "back.out(2)" }, D);
    f.tw(hg, { scale: 1.25, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2)" }, D);
    blink(hg + "-l", D, 7); blink(hg + "-al", D, 7);
    f.title(G, "HMI artık\n*telefonda*", { y: 215, size: 130, anim: "pop", at: D + 0.05, dur: 2.2 });
    // sema: telefon -> bu PC -> HMI (README'deki akis)
    const tS = D + 2.3;
    f.tw(pg, { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.6, duration: 0.3, ease: "power2.in" }, tS - 0.1);
    f.tw(hg, { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.6, duration: 0.3, ease: "power2.in" }, tS - 0.1);
    // simgeler: telefon, monitor, makine paneli (ayni sade cizim dili)
    const ICONS = {
      ph: `<div class="ph" style="left:80px;top:0;width:110px;height:200px;border-width:6px;border-radius:22px"><div class="scr" style="top:16px;bottom:16px;left:6px;right:6px;border-radius:8px"></div></div>`,
      pc: `<div style="position:absolute;left:20px;top:30px;width:220px;height:140px;border-radius:10px;background:#0A0E13;border:8px solid #2E9BFF"></div>` +
        `<div style="position:absolute;left:105px;top:178px;width:50px;height:22px;background:#2A333D"></div>`,
      hm: `<div class="hmi" style="left:25px;top:20px;width:210px;height:180px;border-radius:12px"><div class="scr" style="left:10px;top:10px;right:10px;bottom:40px">` +
        `<i style="left:8%;top:12%;width:50%;height:18%"></i><i style="left:8%;top:44%;width:38%;height:36%"></i><i style="left:54%;top:44%;width:38%;height:36%"></i></div>` +
        `<div class="lamp" style="left:172px;bottom:9px;width:20px;height:20px;background:#3DDC84;box-shadow:0 0 16px 4px rgba(61,220,132,.6)"></div></div>`,
    };
    const node = (x, ic, title, sub, at) => {
      const id = f.el(G, { x, y: 560, w: 260, h: 340, cls: "node", html: `<div style="position:relative;height:220px">${ICONS[ic]}</div><b>${title}</b>${sub}` });
      f.tw(id, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(2)" }, at);
      f.sfx("pop", at, 0.55);
    };
    node(70, "ph", "Telefon", "VNC uygulaması", tS + 0.2);
    node(370, "pc", "Bu PC", ":5900", tS + 0.2 + b);
    node(670, "hm", "HMI", ":5900", tS + 0.2 + 2 * b);
    [[300, tS + 0.4 + b], [600, tS + 0.4 + 2 * b]].forEach(([x, at]) => {
      const id = f.el(G, { x, y: 665, w: 80, cls: "arrow" });
      f.set(id, { opacity: 0 }, 0);
      f.tw(id, { scaleX: 0, opacity: 1 }, { scaleX: 1, opacity: 1, duration: 0.3, ease: "power2.out" }, at);
    });
    f.title(G, "PC aradaki _köprü_", { y: 215, size: 120, anim: "left", at: tS + 0.1, dur: S1 + 0.4 - (tS + 0.1) });
    f.caption(G, "Aynı yerel ağ. _İnternet gerekmez._", { y: 1180, at: tS + 1.4, dur: S1 + 0.3 - (tS + 1.4) });

    // ================= 6) DURUM + PING =================
    const S2 = f.bar(6); // 21.64
    const K = f.scene({ start: S1, end: S2 + 0.5, bg: "grid" });
    f.transition("slide", G, K, S1, 0.45);
    const s12 = f.shot(K, Object.assign({ src: SH + "12-makineye-baglandi.png", in: false }, BOX));
    f.title(K, "Telefon bağlandı mı?\n_Panel söyler_", { y: 215, size: 104, anim: "up", at: S1 + 0.2, dur: 2.6 });
    s12.zoom({ x: 1290, y: 0, w: 640, h: 420 }, S1 + 0.9, 0.5);
    f.highlight(s12.rect({ x: 1338, y: 112, w: 530, h: 38 }, S1 + 1.5), S1 + 1.5, 1.4, { color: f.C.ok });
    const tP = S1 + 3.0;
    s12.zoom({ x: 480, y: 290, w: 640, h: 300 }, tP - 0.1, 0.5);
    f.title(K, "Ping + port:\n_HMI'de VNC açık mı?_", { y: 215, size: 100, anim: "left", at: tP, dur: S2 + 0.4 - tP });
    f.click(s12.pt(955, 400, tP + 0.6), f.snap(tP + 0.9), { move: 0.4 });
    f.highlight(s12.rect({ x: 832, y: 355, w: 245, h: 91 }, tP + 1.2), f.snap(tP + 1.4), 1.3, { label: "4 ping + port 5900" });
    f.cursorHide(tP + 2.4);

    // ================= 7) ETHERNET: HMI aglarini ekle, eski ayara don =================
    const S3 = f.bar(9); // 27.54
    const L = f.scene({ start: S2, end: S3 + 0.5, bg: "plain" });
    f.transition("blur", K, L, S2, 0.45);
    const se = f.shot(L, Object.assign({ src: SH + "12-makineye-baglandi.png", in: false }, BOX));
    f.title(L, "HMI kabloda mı?\n_Ağını ekle_", { y: 215, size: 110, anim: "pop", at: S2 + 0.15, dur: 2.7 });
    se.zoom({ x: 1180, y: 170, w: 980, h: 200 }, S2 + 0.6, 0.5);
    f.click(se.pt(2004, 243, S2 + 1.2), f.snap(S2 + 1.4), { move: 0.4 });
    f.highlight(se.rect({ x: 1214, y: 287, w: 426, h: 30 }, S2 + 1.8), f.snap(S2 + 1.9), 1.0, { label: "HMI ağları eklendi", color: f.C.ok });
    const tR = S2 + 3.0;
    f.title(L, "Kapanınca\n_eski ayar_ geri gelir", { y: 215, size: 104, anim: "up", at: tR, dur: 2.3 });
    f.click(se.pt(1765, 243, tR + 0.3), f.snap(tR + 0.6), { move: 0.4 });
    f.cursorHide(tR + 1.0);
    f.highlight(se.rect({ x: 1662, y: 215, w: 206, h: 56 }, tR + 0.9), tR + 0.9, 1.3, { label: "Eski ayara dön" });
    const tK = S2 + 5.3;
    void tK;

    // ================= 8) PENCERE PAYLAS =================
    const S4 = f.bar(11); // 31.47
    const P = f.scene({ start: S3, end: S4 + 0.5, bg: "grid" });
    f.transition("iris", L, P, S3, 0.45);
    const sp = f.shot(P, Object.assign({ src: SH + "14-pencere-paylas.png", in: false }, BOX));
    f.title(P, "PC'deki tek pencereyi\n_telefona ver_", { y: 215, size: 104, anim: "left", at: S3 + 0.15, dur: 2.3 });
    sp.zoom({ x: 40, y: 1620, w: 1080, h: 460 }, S3 + 0.5, 0.5);
    f.highlight(sp.rect({ x: 75, y: 1849, w: 999, h: 52 }, S3 + 1.0), S3 + 1.0, 1.1, { label: "yalnız bu pencere", color: f.C.orange });
    f.click(sp.pt(916, 1995, S3 + 1.5), f.snap(S3 + 2.0), { move: 0.4 });
    f.cursorHide(S3 + 2.4);
    const tW = S3 + 2.5;
    sp.zoom({ x: 1290, y: 0, w: 640, h: 420 }, tW - 0.1, 0.45);
    f.title(P, "Telefonda _yalnız o_", { y: 215, size: 120, anim: "pop", at: tW, dur: S4 + 0.4 - tW });

    // ================= 9) EN GUCLU AN: kayitli makineler, ara, tek tikla baglan =================
    const S5 = f.bar(15.5); // 40.33
    const Q = f.scene({ start: S4, end: S5 + 0.5, bg: "deep" });
    f.transition("fade", P, Q, S4, 0.35);
    const MR = { x: 40, y: 560 + OFF, w: 760, h: 600 };
    const q0 = f.shot(Q, Object.assign({ src: SH + "10-kayitli-makineler.png", in: false, start: MR }, BOX));
    f.title(Q, "Sona sakladığım:\n_kayıtlı makineler_", { y: 215, size: 104, anim: "pop", at: S4 + 0.1, dur: 2.3 });
    f.highlight(q0.rect({ x: 72, y: 791 + OFF, w: 715, h: 338 }), S4 + 0.8, 1.5, { label: "müşteri / makine / IP", color: f.C.orange });
    const tA = S4 + 2.4;
    f.title(Q, "Müşteriyi _ara_", { y: 215, size: 130, anim: "left", at: tA, dur: 2.0 });
    const sb = q0.pt(112, 675);
    f.type(Q, "örnek", { x: sb.x, y: sb.y - 2, size: 30, at: tA + 0.2, cps: 9, caretUntil: tA + 1.0 });
    const swap = (src, at, start) => {
      const s = f.shot(Q, Object.assign({ src, in: false, start }, BOX));
      f.set(s.id, { opacity: 0 }, 0);
      f.tw(s.id, { opacity: 0 }, { opacity: 1, duration: 0.15 }, at);
      return s;
    };
    const q1 = swap(SH + "11-makine-ara.png", tA + 1.05, MR);
    f.sfx("pop", tA + 1.05, 0.5);
    f.highlight(q1.rect({ x: 72, y: 604, w: 200, h: 40 }), tA + 1.15, 1.2);
    const tC = S4 + 4.5;
    f.title(Q, "Tek tıkla _bağlan_", { y: 215, size: 130, anim: "up", at: tC, dur: 2.4 });
    f.click(q1.pt(420, 837 + OFF), f.snap(tC + 0.4), { move: 0.4 });
    const q2 = swap(SH + "11b-makine-secili.png", f.snap(tC + 0.4), MR);
    // Baglan dugmesi sagda: secili gorunumde saga kay
    const MRb = Object.assign({}, MR, { x: 360 });
    const tPan = f.snap(tC + 0.4) + 0.3;
    q2.zoom(MRb, tPan, 0.4);
    const tB = f.snap(tC + 1.4);
    f.click(q2.pt(1008, 731 + OFF, tB), tB, { move: 0.35 });
    const MR2 = Object.assign({}, MRb, { y: MRb.y - OFF });
    const q3 = swap(SH + "12-makineye-baglandi.png", tB + 0.05, MR2);
    f.cursorHide(tB + 0.4);
    const tZ = S4 + 6.5;
    q3.zoom({ x: 1290, y: 0, w: 640, h: 420 }, tZ - 0.2, 0.5);
    f.sfx("confirm", tZ, 0.6);
    f.highlight(q3.rect({ x: 1327, y: 31, w: 566, h: 132 }, tZ + 0.4), tZ + 0.3, S5 - tZ - 0.2, { color: f.C.ok });
    f.title(Q, "Müşterinin makinesi\n_telefonunda_", { y: 215, size: 104, anim: "pop", at: tZ, dur: S5 + 0.4 - tZ });
    f.caption(Q, "Alev Hattı'na _yönlendirildi_", { y: 1350, at: tZ + 0.3, dur: S5 + 0.3 - (tZ + 0.3) });

    // ================= 10) KAPANIS =================
    const Z = f.scene({ start: S5, end: 45, bg: "deep" });
    f.transition("wipe", Q, Z, S5, 0.4);
    const st = f.el(Z, { x: 70, y: 210, html: "Sen burada, <b>HMI elinde.</b>", cls: "stamp", style: "font-size:104px" });
    f.tw(st, { scale: 1.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "power3.out" }, S5 + 0.3);
    f.sfx("impact", S5 + 0.3, 0.5);
    f.closing(Z, { icon: ICON, name: "HMI VNC Paneli", at: S5 + 0.8, y: 520 });
  },
};
