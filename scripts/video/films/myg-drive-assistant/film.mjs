// MyG Drive Assistant dikey tanitim filmi (46,5 sn, tech-house 126 BPM). Senaryo: senaryo.md
// Uygulama goruntuleri gercek: uygulamanin kendi --smoke modu (scripts/video/shots/myg-drive-assistant/, 1240x820).
// 1-karsilastir / 2-yazildi: yedek yolundaki Windows kullanici klasoru adi maskelendi (yalniz o 40x18 px).
// Kilavuz, sayfa kartlari: saha cizimi (uygulama ekrani degil). Hicbir seri gercek surucude denenmedi; ekranlar simulasyon modu.
const SH = "/scripts/video/shots/myg-drive-assistant/";
const STEP = (n) => SH + `delta-ms300_terminal-run-modbus-speed_${n}.png`;
const ICON = "/assets/images/myg-drive-assistant-icon.webp";

// ---- saha cizimi: kalin surucu kilavuzu (markasiz) ----
function manual(id, { tabs = true } = {}) {
  const W = 760, H = 860;
  let s = `<svg id="${id}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" style="position:absolute;left:0;top:0;overflow:visible">`;
  // sayfa kenari (kalinlik)
  s += `<path d="M640,60 L730,110 L730,850 L640,800 Z" fill="#D9DEE5"/>`;
  for (let y = 120; y < 840; y += 9) s += `<path d="M646,${y - 52} L726,${y - 8}" stroke="#AEB6C0" stroke-width="2"/>`;
  s += `<path d="M40,800 L640,800 L730,850 L130,850 Z" fill="#C6CCD4"/>`;
  for (let x = 60; x < 640; x += 11) s += `<path d="M${x},803 L${x + 86},848" stroke="#A5ADB8" stroke-width="1.5"/>`;
  // yapiskan not sekmeleri
  if (tabs) {
    const cols = ["#FF8A1F", "#2E9BFF", "#3BD17A", "#FFD23F", "#FF4D4F"];
    cols.forEach((c, i) => { const y = 150 + i * 120; s += `<rect x="${700 + (i % 2) * 10}" y="${y}" width="70" height="44" rx="5" fill="${c}" transform="rotate(${i % 2 ? 6 : -4} 735 ${y + 22})"/>`; });
  }
  // kapak
  s += `<rect x="20" y="40" width="630" height="770" rx="16" fill="#263241" stroke="#3B4B5E" stroke-width="6"/>`;
  s += `<rect x="20" y="40" width="54" height="770" rx="10" fill="#1C2632"/>`;
  s += `<rect x="74" y="140" width="576" height="26" fill="#FF8A1F"/>`;
  s += `<text x="120" y="330" font-family="Barlow Condensed" font-weight="800" font-size="118" fill="#E8EDF3">SÜRÜCÜ</text>`;
  s += `<text x="120" y="450" font-family="Barlow Condensed" font-weight="800" font-size="118" fill="#E8EDF3">KILAVUZU</text>`;
  s += `<text x="122" y="520" font-family="Roboto" font-size="34" fill="#8FA0B3">Parametre · Klemens · Modbus</text>`;
  s += `<rect x="120" y="640" width="210" height="76" rx="12" fill="none" stroke="#2E9BFF" stroke-width="5"/>`;
  s += `<text x="225" y="692" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="50" fill="#2E9BFF">300 s.</text>`;
  return s + "</svg>";
}

// ---- saha cizimi: kilavuz sayfasi karti ----
function page(no) {
  let h = `<div class="pgno">s. ${no}</div>`;
  for (let i = 0; i < 12; i++) {
    const w = 60 + ((no * 7 + i * 13) % 35);
    h += i === 6 ? `<div class="pgq"><span>??-??</span><b>?</b></div>` : `<div class="pgl" style="width:${w}%"></div>`;
  }
  return h;
}

export default {
  title: "MyG Drive Assistant: 300 sayfa yerine bir liste",
  duration: 46.5,
  poster: 0.6,
  music: { style: "tech-house", bpm: 126, key: "Am", seed: 82, drop: 7.62, end: 46.2 },
  css: `
.desk{position:absolute;background:linear-gradient(#222B36,#141A21);border-top:4px solid #33404E}
.dust{position:absolute;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;background:radial-gradient(circle,rgba(190,200,212,.55),rgba(190,200,212,0) 70%);opacity:0}
.pg{position:absolute;width:440px;height:600px;background:#E9EDF2;border-radius:10px;padding:34px 34px;box-sizing:border-box;
  box-shadow:0 30px 80px rgba(0,0,0,.55);opacity:0}
.pgno{font-family:var(--head);font-weight:800;font-size:46px;color:#56606C;margin-bottom:22px}
.pgl{height:14px;background:#B7C0CA;border-radius:7px;margin:0 0 22px}
.pgq{display:flex;align-items:center;gap:18px;margin:0 0 22px;font-family:var(--head);font-weight:800;font-size:44px;color:#FF8A1F}
.pgq b{display:inline-block;width:62px;height:62px;border-radius:50%;background:#FF8A1F;color:#0D1116;text-align:center;line-height:62px;font-size:50px}
.steps{position:absolute;left:70px;top:334px;display:flex;gap:16px;opacity:0;z-index:40}
.stp{width:48px;height:48px;border-radius:50%;border:3px solid #33404E;background:#141A21;color:#6E7C8C;
  font-family:var(--head);font-weight:800;font-size:30px;line-height:42px;text-align:center;box-sizing:border-box}
.stp.on{position:absolute;left:0;top:0;border-color:#FF8A1F;background:#FF8A1F;color:#0D1116;opacity:0}
.small{position:absolute;font-family:var(--body);font-size:34px;color:#9AA8B8;opacity:0}
.ghost{position:absolute;opacity:.14;filter:blur(2px)}
`,

  build(f) {
    const D = f.beats.drop, beat = f.beats.beat;
    const BOX = { x: 60, y: 400, w: 880, h: 980 };
    const small = (sc, str, at, dur, y = 1405) => {
      const id = f.uid("sm");
      f.html(sc, `<div id="${id}" class="small" style="left:70px;top:${y}px">${str}</div>`);
      f.tw(id, { opacity: 0 }, { opacity: 1, duration: 0.25 }, at);
      f.tw(id, { opacity: 1 }, { opacity: 0, duration: 0.25 }, at + dur - 0.25);
    };

    // ================= 1) KANCA 0 - 3.81: kilavuz masaya duser =================
    const T1 = f.bar(-2);
    const A = f.scene({ start: 0, end: T1 + 0.5, bg: "deep" });
    f.el(A, { x: 0, y: 1330, w: 1080, h: 590, cls: "desk" });
    const shadow = f.el(A, { x: 110, y: 1300, w: 760, h: 60, style: "border-radius:50%;background:rgba(0,0,0,.55);filter:blur(14px)" });
    const book = f.el(A, { x: 110, y: 470, w: 760, h: 860, html: manual("bk"), style: "transform-origin:50% 100%" });
    f.tw(book, { y: -170, rotation: -9 }, { y: 0, rotation: -2, duration: 0.32, ease: "power3.in" }, 0);
    f.tw(shadow, { opacity: 0.2, scaleX: 0.6 }, { opacity: 1, scaleX: 1, duration: 0.32, ease: "power3.in" }, 0);
    f.tw(book, { scaleY: 0.94 }, { scaleY: 1, duration: 0.3, ease: "back.out(3)" }, 0.32);
    f.sfx("impact", 0.31, 0.9);
    [[150, 1320], [300, 1335], [700, 1335], [860, 1320], [500, 1340]].forEach(([x, y], i) => {
      const id = f.uid("dust");
      f.html(A, `<div id="${id}" class="dust" style="left:${x}px;top:${y}px"></div>`);
      f.tw(id, { opacity: 0.9, scale: 0.4, x: 0, y: 0 }, { opacity: 0, scale: 2.4, x: (x - 500) * 0.4, y: -60 - i * 10, duration: 0.7, ease: "power2.out" }, 0.33);
    });
    f.tw(book, { rotation: -2 }, { rotation: 1.5, duration: T1 + 0.5 - 0.7, ease: "sine.inOut" }, 0.7);
    // ilk kare kapak gibi okunsun: baslik 0. karede tam gorunur
    const hook = f.title(A, "300 sayfa.\nLazım olan *bir liste*.", { y: 205, size: 112, anim: "none", at: 0, dur: 2.05 });
    f.set(hook, { opacity: 1 }, 0);
    f.title(A, "En iyisi sonda:\n_yaz, geri oku, doğrula_", { y: 205, size: 96, anim: "up", at: 2.0, dur: T1 + 0.4 - 2.0 });

    // ================= 2) DERT 3.81 - 7.62: sayfa sayfa arama =================
    const B = f.scene({ start: T1, end: D + 0.3, bg: "grid" });
    f.transition("push", A, B, T1, 0.45);
    const pages = [[87, 120, 520, -9], [142, 330, 600, 5], [231, 520, 560, -3]].map(([no, x, y, r], i) => {
      const id = f.uid("pg");
      f.html(B, `<div id="${id}" class="pg" style="left:${x}px;top:${y}px">${page(no)}</div>`);
      const at = T1 + 0.3 + i * beat * 2;
      f.tw(id, { opacity: 0, x: 260, rotation: r + 25 }, { opacity: 1, x: 0, rotation: r, duration: 0.35, ease: "power3.out" }, at);
      f.sfx("whoosh", at - 0.05, 0.35);
      return id;
    });
    f.title(B, "Hangi sayfa?\n_Hangi kod?_", { y: 205, size: 110, anim: "left", at: T1 + 0.15, dur: D - 0.1 - (T1 + 0.15) });
    f.caption(B, "Motor bekliyor, sen *arıyorsun*", { y: 1300, at: T1 + 1.9, dur: D - 0.1 - (T1 + 1.9) });
    pages.forEach((id, i) => f.to(id, { x: [180, -30, -220][i], y: [100, 20, 60][i], scale: 0.3, opacity: 0, rotation: 0, duration: 0.4, ease: "power3.in" }, D - 0.55));

    // ---- adim gostergesi (sihirbazin 6 adimi), drop'tan rapora kadar ----
    let stepsHtml = `<div id="steps" class="steps">`;
    for (let i = 1; i <= 6; i++) stepsHtml += `<div style="position:relative"><div class="stp">${i}</div><div id="stp${i}" class="stp on">${i}</div></div>`;
    f.overlay.push(stepsHtml + `</div>`);
    const stepOn = (n, at) => f.tw("stp" + n, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.5)" }, at);

    // ================= 3) DROP 7.62: sihirbaz acilir, surucu secimi =================
    const S1end = f.bar(2);
    const C = f.scene({ start: D, end: S1end + 0.5, bg: "plain" });
    f.transition("flash", B, C, D - 0.16, 0.4);
    const s1 = f.shot(C, Object.assign({ src: STEP(1), in: false }, BOX));
    f.tw("steps", { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.3 }, D + 0.1);
    stepOn(1, D + 0.15);
    f.title(C, "Markayı seç", { y: 205, size: 88, anim: "pop", at: D + 0.05, dur: 2.35 });
    s1.zoom({ x: 375, y: 165, w: 560, h: 580 }, D + 1.0, 0.75);
    f.click(s1.pt(561, 220), f.snap(D + 2.1), { move: 0.5 });
    f.title(C, "Seriyi seç: _MS300_", { y: 205, size: 88, anim: "up", at: D + 2.4, dur: S1end + 0.4 - (D + 2.4) });
    const tMs = f.snap(D + 2.9);
    f.click(s1.pt(495, 690), tMs, { move: 0.45, sound: false });
    f.highlight(s1.rect({ x: 379, y: 654, w: 233, h: 75 }), tMs, 1.2, { label: "MS300" });

    // ================= 4) UYGULAMA =================
    const S2end = f.bar(3.5);
    const E = f.scene({ start: S1end, end: S2end + 0.5, bg: "plain" });
    f.transition("slide", C, E, S1end, 0.45);
    f.cursorHide(S1end);
    const s2 = f.shot(E, Object.assign({ src: STEP(2), in: false, start: { x: 375, y: 160, w: 800, h: 280 } }, BOX));
    stepOn(2, S1end + 0.3);
    f.title(E, "Uygulamayı seç", { y: 205, size: 88, anim: "left", at: S1end + 0.2, dur: S2end + 0.4 - (S1end + 0.2) });
    const tRec = f.snap(S1end + 1.2);
    f.click(s2.pt(640, 197), tRec, { move: 0.5 });
    f.highlight(s2.rect({ x: 379, y: 170, w: 785, h: 55 }), tRec + 0.05, 1.3, { label: "Klemensten start, hız Modbus" });

    // ================= 5) MOTOR ETIKETI =================
    const S3end = f.bar(5.5);
    const G = f.scene({ start: S2end, end: S3end + 0.5, bg: "plain" });
    f.transition("zoom", E, G, S2end, 0.5);
    f.cursorHide(S2end);
    const s3 = f.shot(G, Object.assign({ src: STEP(3), in: false, start: { x: 372, y: 170, w: 700, h: 170 } }, BOX));
    stepOn(3, S2end + 0.3);
    f.title(G, "Motor etiketini gir", { y: 205, size: 88, anim: "up", at: S2end + 0.2, dur: 1.9 });
    f.highlight(s3.rect({ x: 378, y: 196, w: 688, h: 42 }), S2end + 0.6, 1.5, { label: "kW · V · A · Hz · d/dk" });
    f.title(G, "Kutup sayısı _hazır_", { y: 205, size: 88, anim: "pop", at: S2end + 2.1, dur: S3end + 0.4 - (S2end + 2.1) });
    f.highlight(s3.rect({ x: 376, y: 306, w: 176, h: 24 }), f.snap(S2end + 2.3), 1.4, { label: "4 kutup", color: f.C.ok });

    // ================= 6) BAGLANTI SEMASI =================
    const S4end = f.bar(8);
    const H = f.scene({ start: S3end, end: S4end + 0.5, bg: "plain" });
    f.transition("wipe", G, H, S3end, 0.45);
    const s4 = f.shot(H, Object.assign({ src: STEP(4), in: false }, BOX));
    stepOn(4, S3end + 0.3);
    f.title(H, "Bağlantı şeması _hazır_", { y: 205, size: 88, anim: "left", at: S3end + 0.2, dur: 2.4 });
    s4.zoom({ x: 380, y: 180, w: 800, h: 360 }, S3end + 1.0, 0.7);
    f.highlight(s4.rect({ x: 794, y: 293, w: 190, h: 38 }, S3end + 1.8), f.snap(S3end + 1.8), 0.85, { label: "motor etiketinden" });
    s4.zoom({ x: 380, y: 560, w: 680, h: 200 }, S3end + 2.6, 0.7);
    f.title(H, "Hangi uca _ne bağlanır_", { y: 205, size: 88, anim: "up", at: S3end + 2.6, dur: S4end + 0.4 - (S3end + 2.6) });
    f.highlight(s4.rect({ x: 578, y: 598, w: 470, h: 92 }), f.snap(S3end + 3.4), 1.3, { label: "MI1 · MI2 · MI3" });

    // ================= 7) PARAMETRELER =================
    const S5end = f.bar(10.5);
    const K = f.scene({ start: S4end, end: S5end + 0.5, bg: "plain" });
    f.transition("iris", H, K, S4end, 0.5);
    const s5 = f.shot(K, Object.assign({ src: STEP(5), in: false, start: { x: 378, y: 325, w: 800, h: 400 } }, BOX));
    stepOn(5, S4end + 0.3);
    f.title(K, "Parametreler _hazır_", { y: 205, size: 88, anim: "pop", at: S4end + 0.2, dur: 2.3 });
    f.highlight(s5.rect({ x: 790, y: 393, w: 110, h: 330 }), f.snap(S4end + 1.0), 1.4, { label: "girilecek değer" });
    f.title(K, "Kod, değer, _Modbus_", { y: 205, size: 88, anim: "left", at: S4end + 2.5, dur: S5end + 0.4 - (S4end + 2.5) });
    s5.zoom({ x: 620, y: 380, w: 560, h: 345 }, S4end + 2.4, 0.7);
    f.highlight(s5.rect({ x: 996, y: 393, w: 64, h: 330 }), f.snap(S4end + 3.2), 1.3, { label: "Modbus" });
    small(K, "Parametreler kılavuzdan, sahada kontrol edin.", S4end + 2.4, 2.2);

    // ================= 8) EN GUCLU AN: yedekle, karsilastir, yaz =================
    const S6end = f.bar(14);
    const L = f.scene({ start: S5end, end: S6end + 0.5, bg: "plain" });
    f.transition("blur", K, L, S5end, 0.45);
    const RS = { x: 380, y: 180, w: 790, h: 360 };
    const s6 = f.shot(L, Object.assign({ src: SH + "1-karsilastir.png", in: false }, BOX));
    small(L, "Görüntü: sürücüsüz simülasyon modu", S5end + 0.4, 2.6);
    f.title(L, "Önce *yedek*, sonra fark", { y: 205, size: 88, anim: "up", at: S5end + 0.2, dur: 2.3 });
    s6.zoom(RS, S5end + 1.0, 0.7);
    f.click(s6.pt(907, 239, S5end + 2.0), f.snap(S5end + 2.0), { move: 0.5 });
    s6.zoom({ x: 385, y: 300, w: 560, h: 160 }, S5end + 2.35, 0.6);
    f.title(L, "Motoru _çalıştırmaz_", { y: 205, size: 88, anim: "pop", at: S5end + 2.5, dur: 2.0 });
    f.highlight(s6.rect({ x: 393, y: 379, w: 360, h: 22 }), f.snap(S5end + 2.7), 1.6, { label: "motor duruyor" });
    f.title(L, "Farkı onayla, *yaz*", { y: 205, size: 88, anim: "left", at: S5end + 4.5, dur: S6end + 0.4 - (S5end + 4.5) });
    f.click(s6.pt(455, 423), f.snap(S5end + 5.2), { move: 0.5 });

    // ================= 9) GERI OKU, DOGRULA =================
    const S7end = f.bar(16.5);
    const P = f.scene({ start: S6end, end: S7end + 0.5, bg: "plain" });
    f.transition("fade", L, P, S6end, 0.35);
    f.cursorHide(S6end + 0.1);
    const s7 = f.shot(P, Object.assign({ src: SH + "2-yazildi.png", in: false, start: RS }, BOX));
    f.title(P, "Geri oku, *doğrula*", { y: 205, size: 88, anim: "pop", at: S6end + 0.1, dur: 2.3 });
    f.highlight(s7.rect({ x: 393, y: 263, w: 740, h: 20 }), f.snap(S6end + 0.5), 1.8, { label: "DOĞRULANDI", color: f.C.ok });
    f.sfx("confirm", f.snap(S6end + 0.5), 0.6);
    s7.zoom({ x: 615, y: 545, w: 560, h: 180 }, S6end + 2.3, 0.7);
    f.title(P, "Her değer _geri okundu_", { y: 205, size: 88, anim: "up", at: S6end + 2.4, dur: S7end + 0.4 - (S6end + 2.4) });
    f.highlight(s7.rect({ x: 1058, y: 585, w: 112, h: 135 }), f.snap(S6end + 3.0), 1.4, { label: "aynı", color: f.C.ok });

    // ================= 10) RAPOR =================
    const S8end = f.bar(18);
    const R = f.scene({ start: S7end, end: S8end + 0.5, bg: "plain" });
    f.transition("slide", P, R, S7end, 0.45);
    const s8 = f.shot(R, Object.assign({ src: STEP(6), in: false, start: { x: 372, y: 170, w: 600, h: 280 } }, BOX));
    stepOn(6, S7end + 0.3);
    f.title(R, "Ve teslim _raporu_", { y: 205, size: 88, anim: "left", at: S7end + 0.2, dur: S8end + 0.4 - (S7end + 0.2) });
    f.click(s8.pt(455, 381), f.snap(S7end + 1.3), { move: 0.5 });
    f.cursorHide(S8end);
    f.to("steps", { opacity: 0, duration: 0.25 }, S8end);

    // ================= 11) KAPANIS =================
    const Z = f.scene({ start: S8end, end: 46.5, bg: "deep" });
    f.transition("wipe", R, Z, S8end, 0.45);
    f.el(Z, { x: 110, y: 470, w: 760, h: 860, cls: "ghost", html: manual("bk2", { tabs: false }) });
    f.title(Z, "300 sayfa yerine _bir liste_.", { y: 230, size: 92, anim: "pop", at: S8end + 0.3 });
    // f.closing ile ayni duzen; ad uzun oldugu icin 96 px (120 px'te iki satira tasiyor)
    const cAt = S8end + 0.7, cy = 470, x0 = 70, tw = 1080 - x0 - 140, cx = x0 + tw / 2;
    const glow = f.el(Z, { x: cx - 400, y: cy - 250, w: 800, h: 800, cls: "closing-glow" });
    f.tw(glow, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.8, ease: "power2.out" }, cAt);
    const ico = f.uid("ico");
    f.html(Z, `<img id="${ico}" class="closing-icon" src="${f.asset(ICON).rel}" alt="" style="left:${cx - 150}px;top:${cy}px;width:300px;height:300px">`);
    f.tw(ico, { opacity: 0, scale: 0.4, rotation: -8 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.5, ease: "back.out(1.8)" }, cAt);
    f.sfx("pop", cAt, 0.7);
    f.text(Z, "MyG Drive Assistant", { x: x0, w: tw, y: cy + 360, size: 96, align: "center", anim: "up", at: cAt + 0.25 });
    f.text(Z, "myusufgultekin.web.app", { x: x0, w: tw, y: cy + 490, size: 52, font: "body", align: "center", color: f.C.blue, anim: "fade", at: cAt + 0.55 });
    f.sfx("confirm", cAt + 0.55, 0.6);
  },
};
