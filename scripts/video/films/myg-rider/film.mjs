// MYG RideR dikey tanitim filmi (46 sn, rock-elektronik 140 BPM; muzikteki yukselme 2 olcu "motor devri", drop 4. olcu).
// Senaryo: senaryo.md. Goruntuler GERCEK: scripts/video/shots/myg-rider (emulator ekranlari + iki ekran kaydi).
// GPS verisi emulator benzetimidir; gercek surus cekimi yok (donanimda dogrulanmadi).
// Kadraj: ustteki "GPS iyi 0/6", "0/6 UYDU", "K 0°" (emulator verisi) ve alttaki kesik "Fotoğra/Sesli" dugme cubugu
// kirpilir; haritadaki "© OpenStreetMap contributors" yazisi kadrajda kalir.
// Kayitlar ~5 kare/sn: kareler cikarilir, hizlandirilir, ardisik kareler arasinda kisa capraz gecis yapilir.
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ffmpeg } from "../../lib/media.mjs";

const ICON = "/assets/images/myg-rider-icon.webp";
// kirpma kutulari (kaynak 1080x2400 pikseli): x, y, w, h
const CROP = {
  gs: [0, 560, 1080, 1310], // gosterge + sure/mesafe/ort/azami (ust kartlar ve km sayaci disarida)
  hm: [0, 280, 1080, 1765], // harita kaydi: gosterge alt yarisi + istatistik + harita (GPS hapi ve "Yön K 0°" disarida)
  s04: [0, 140, 1080, 2190], // surus detayi
  s05: [0, 120, 1080, 2190], // grafikler
  s06: [0, 420, 1080, 1340], // GPX paylasim sayfasi (dosya adi; ucuncu taraf uygulama simgeleri disarida)
};
const SRC_FPS = 5;

// Kaynak goruntulerden kirpilmis kareleri uretir (scripts/video/out altinda, git'e girmez).
function prepare(f) {
  const SH = join(f.repoRoot, "scripts", "video", "shots", "myg-rider");
  const OUT = join(f.repoRoot, "scripts", "video", "out", "myg-rider-kare");
  mkdirSync(OUT, { recursive: true });
  const crop = (c) => `crop=${c[2]}:${c[3]}:${c[0]}:${c[1]}`;
  const still = (name, src, c) => {
    const p = join(OUT, name + ".png");
    if (!existsSync(p)) ffmpeg(["-i", join(SH, src), "-vf", crop(c), p]);
    return p;
  };
  const frames = (prefix, src, c, seconds) => {
    const n = Math.round(seconds * SRC_FPS);
    const last = join(OUT, `${prefix}-${String(n).padStart(3, "0")}.jpg`);
    if (!existsSync(last)) ffmpeg(["-i", join(SH, src), "-t", String(seconds + 0.5), "-vf", `fps=${SRC_FPS},${crop(c)}`, "-q:v", "3", "-start_number", "0", join(OUT, `${prefix}-%03d.jpg`)]);
    return (i) => join(OUT, `${prefix}-${String(i).padStart(3, "0")}.jpg`);
  };
  return {
    g01: still("g01", "01-gosterge-hazir.png", CROP.gs),
    g02: still("g02", "02-gosterge-surus.png", CROP.gs),
    s04: still("s04", "04-surus-detay.png", CROP.s04),
    s05: still("s05", "05-grafikler.png", CROP.s05),
    s06: still("s06", "06-gpx-paylas.png", CROP.s06),
    gs: frames("gs", "gosterge-60sn.mp4", CROP.gs, 16),
    hm: frames("hm", "harita-25sn.mp4", CROP.hm, 19),
  };
}

export default {
  title: "MYG RideR: Telefonun gösterge paneli olsa?",
  duration: 46,
  poster: 1.0,
  music: { style: "rock-elektronik", bpm: 140, key: "Em", seed: 89, drop: 6.857, end: 45.6 },
  css: `
.sq{position:absolute;left:0;top:0;transform-origin:0 0;display:block;max-width:none}
.small{position:absolute;font-family:var(--body);font-size:34px;color:#9AA8B8;opacity:0;white-space:nowrap}
.chip{position:absolute;opacity:0;font-family:var(--head);font-weight:800;font-size:76px;color:#E8EDF3;white-space:nowrap;
  background:var(--panel);border:3px solid var(--line);border-radius:22px;padding:8px 30px}
.chip b{color:#FF8A1F}
.tap{position:absolute;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;border:7px solid #fff;opacity:0}
.route{fill:none;stroke:#FF8A1F;stroke-width:16;stroke-linecap:round;stroke-linejoin:round}
.pin{opacity:0}
`,

  build(f) {
    const P = prepare(f);
    const D = f.beats.drop, B = f.beats.bar, b = f.beats.beat; // 6.857, 1.714, 0.4286
    const BOX = { x: 70, y: 470, w: 870, h: 880 };
    const fade = (id, at, d = 0.25, from = 0, to = 1) => f.tw(id, { opacity: from }, { opacity: to, duration: d }, at);
    const small = (sc, str, at, until, y = 1385) => {
      const id = f.uid("sm");
      f.html(sc, `<div id="${id}" class="small" style="left:70px;top:${y}px">${str}</div>`);
      fade(id, at); fade(id, until - 0.25, 0.25, 1, 0);
    };
    const tap = (sc, p, at) => {
      const id = f.uid("tap");
      f.html(sc, `<div id="${id}" class="tap" style="left:${p.x}px;top:${p.y}px"></div>`);
      f.tw(id, { opacity: 0.95, scale: 0.3 }, { opacity: 0, scale: 1.5, duration: 0.5, ease: "power2.out" }, at);
      f.sfx("click", at - 0.01, 0.85);
    };
    // Kare dizisi (ekran kaydi): ayni kutuda ust uste kareler, her yeni kare kisa capraz gecisle gelir.
    // items: [{ src, t }]; zoom/pt/rect f.shot ile ayni kaynak-piksel mantigi (1,6x siniri dahil).
    const seq = (sc, items, box, W, H, start) => {
      const id = f.uid("seq"), inner = id + "-in";
      let html = `<div id="${id}" class="shot" style="left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px;border-radius:22px">` +
        `<div id="${inner}" class="sq" style="width:${W}px;height:${H}px">`;
      const ids = items.map((it, k) => {
        const a = f.asset(it.src), iid = `${id}-f${k}`;
        html += `<img id="${iid}" src="${a.rel}" alt="" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;opacity:${k === 0 ? 1 : 0}">`;
        return iid;
      });
      f.html(sc, html + "</div></div>");
      items.forEach((it, k) => {
        if (k === 0) return;
        const gap = it.t - items[k - 1].t, d = Math.max(0.04, Math.min(0.12, gap * 0.6));
        f.tw(ids[k], { opacity: 0 }, { opacity: 1, duration: d, ease: "none" }, it.t);
        f.set(ids[k - 1], { opacity: 0 }, it.t + d);
      });
      const stateFor = (r) => {
        let s = r ? Math.min(box.w / r.w, box.h / r.h) : Math.min(box.w / W, box.h / H);
        if (s > 1.6) { f.warn(`kare dizisi ${s.toFixed(2)}x buyuyordu, 1.6x ile sinirlandi`); s = 1.6; }
        const cx = r ? r.x + r.w / 2 : W / 2, cy = r ? r.y + r.h / 2 : H / 2;
        let x = box.w / 2 - cx * s, y = box.h / 2 - cy * s;
        if (W * s >= box.w) x = Math.min(0, Math.max(box.w - W * s, x)); else x = (box.w - W * s) / 2;
        if (H * s >= box.h) y = Math.min(0, Math.max(box.h - H * s, y)); else y = (box.h - H * s) / 2;
        return { x: +x.toFixed(2), y: +y.toFixed(2), scale: +s.toFixed(4) };
      };
      const keys = [{ t: -1, st: stateFor(start) }];
      f.set(inner, keys[0].st, 0);
      const o = {
        id,
        state(t = Infinity) { let k = keys[0]; for (const q of keys) if (q.t <= t) k = q; return k.st; },
        zoom(r, at, dur = 0.7) {
          const prev = keys[keys.length - 1].st, st = stateFor(r);
          f.tw(inner, prev, Object.assign({}, st, { duration: dur, ease: "power3.inOut" }), at);
          keys.push({ t: at, st });
          return o;
        },
        pt(px, py, t = Infinity) { const s = o.state(t); return { x: box.x + s.x + px * s.scale, y: box.y + s.y + py * s.scale }; },
        rect(r, t = Infinity) { const p = o.pt(r.x, r.y, t), s = o.state(t).scale; return { x: p.x, y: p.y, w: r.w * s, h: r.h * s }; },
      };
      return o;
    };
    const [GW, GH] = [CROP.gs[2], CROP.gs[3]];
    const [MW, MH] = [CROP.hm[2], CROP.hm[3]];

    // ================= 1) KANCA 0 - 2 olcu: gaz aciliyor, gosterge yukseliyor =================
    const T1 = D - 2 * B; // 3.43 (muzikte yukselme burada baslar)
    const A = f.scene({ start: 0, end: T1 + 0.5, bg: "deep" });
    const hook = seq(A, [
      { src: P.g01, t: 0 },
      { src: P.g02, t: 0.55 },
      { src: P.gs(0), t: 1.0 },
      { src: P.gs(10), t: 1.35 },
      { src: P.gs(20), t: 1.65 },
    ], { x: 70, y: 470, w: 870, h: 870 }, GW, GH, { x: 90, y: 10, w: 900, h: 900 });
    f.tw(hook.id, { scale: 0.9, opacity: 0.6 }, { scale: 1, opacity: 1, duration: 0.5, ease: "power3.out" }, 0);
    f.title(A, "Telefonun\n*gösterge paneli* olsa?", { y: 215, size: 108, anim: "pop", at: 0, dur: 2.25 });
    f.sfx("whoosh", 0.5, 0.45);
    f.title(A, "Sonda: sürüşün\n_haritadaki izi_", { y: 215, size: 108, anim: "up", at: 2.3, dur: T1 + 0.4 - 2.3 });

    // ================= 2) DERT: yol bitti, iz yok =================
    const C0 = D; // drop
    const Bs = f.scene({ start: T1, end: C0 + 0.3, bg: "grid" });
    f.transition("push", A, Bs, T1, 0.45);
    const pid = f.uid("route");
    f.html(Bs, `<svg class="abs" style="left:70px;top:560px" width="870" height="620" viewBox="0 0 870 620">` +
      `<path id="${pid}" class="route" pathLength="1000" stroke-dasharray="1000" stroke-dashoffset="1000" ` +
      `d="M60 520 C 180 500, 200 380, 320 380 S 470 470, 560 360 S 640 160, 800 110"/></svg>`);
    f.tw(pid, { strokeDashoffset: 1000, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, duration: 1.0, ease: "power2.inOut" }, T1 + 0.2);
    f.tw(pid, { strokeDashoffset: 0, opacity: 1 }, { strokeDashoffset: -1000, opacity: 0.15, duration: 1.1, ease: "power2.in" }, T1 + 1.5);
    f.title(Bs, "Yol bitti,\n_iz nerede?_", { y: 215, size: 120, anim: "left", at: T1 + 0.1, dur: C0 - 0.05 - (T1 + 0.1) });
    [["Kaç <b>km?</b>", 120, 700], ["Hangi <b>yol?</b>", 330, 900], ["Ortalama <b>hız?</b>", 150, 1100]].forEach(([s, x, y], i) => {
      const id = f.uid("chip"), at = f.snap(T1 + 1.3 + i * 2 * b);
      f.html(Bs, `<div id="${id}" class="chip" style="left:${x}px;top:${y}px">${s}</div>`);
      f.tw(id, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.2)" }, at);
      f.sfx("pop", at, 0.5);
    });

    // ================= 3) DROP: canli gosterge =================
    const E0 = f.bar(4); // 13.71
    const C = f.scene({ start: C0, end: E0 + 0.5, bg: "plain" });
    f.transition("flash", Bs, C, C0 - 0.16, 0.4);
    const SPD = 1.5, items = [];
    for (let k = 0; C0 + k / (SRC_FPS * SPD) < E0 + 0.5; k++) items.push({ src: P.gs(20 + k), t: +(C0 + k / (SRC_FPS * SPD)).toFixed(3) });
    const gC = seq(C, items, BOX, GW, GH, null);
    f.tw(gC.id, { scale: 1.12 }, { scale: 1, duration: 0.35, ease: "back.out(2)" }, C0);
    f.title(C, "BAŞLAT'a bas,\n*gözün yolda*", { y: 215, size: 112, anim: "pop", at: C0 + 0.05, dur: 2.2 });
    small(C, "Emülatör · benzetim GPS verisi", C0 + 0.4, E0 + 0.3);
    const tH = f.bar(1.5); // 9.43
    gC.zoom({ x: 200, y: 200, w: 680, h: 520 }, tH - 0.3, 0.55);
    f.title(C, "Hız: _büyük, net_", { y: 215, size: 124, anim: "left", at: tH, dur: 1.9 });
    const tS = f.bar(2.5); // 11.14
    gC.zoom({ x: 0, y: 930, w: 1080, h: 370 }, tS - 0.3, 0.55);
    f.title(C, "Süre, mesafe, hız:\n_canlı_", { y: 215, size: 100, anim: "up", at: tS, dur: E0 + 0.4 - tS });
    f.highlight(gC.rect({ x: 548, y: 940, w: 300, h: 90 }, tS + 0.4), f.snap(tS + 0.6), 1.4, { label: "Mesafe" });

    // ================= 4) HARITA: rota izi =================
    const F0 = f.bar(8); // 20.57
    const E = f.scene({ start: E0, end: F0 + 0.5, bg: "grid" });
    f.transition("wipe", C, E, E0, 0.4);
    const MSPD = 2.5, mItems = [];
    for (let k = 0; E0 + k / (SRC_FPS * MSPD) < F0 + 0.5; k++) mItems.push({ src: P.hm(k), t: +(E0 + k / (SRC_FPS * MSPD)).toFixed(3) });
    const mE = seq(E, mItems, BOX, MW, MH, null);
    f.title(E, "Rota _haritada_\nçizilir", { y: 215, size: 116, anim: "up", at: E0 + 0.1, dur: 2.9 });
    small(E, "Emülatör · benzetim GPS verisi", E0 + 0.4, F0 + 0.3);
    mE.zoom({ x: 0, y: 1070, w: 1080, h: 690 }, E0 + 0.9, 0.6);
    const tT = f.bar(5.5); // 16.29
    mE.zoom({ x: 380, y: 1300, w: 700, h: 460 }, tT - 0.3, 0.6);
    f.highlight(mE.rect({ x: 470, y: 1390, w: 300, h: 110 }, tT + 0.4), f.snap(tT + 0.4), 1.5, { label: "sürüş izi", color: f.C.orange });
    const tO = f.bar(6.5); // 18.0
    f.title(E, "OpenStreetMap,\n_API anahtarı yok_", { y: 215, size: 108, anim: "left", at: tO - 0.9, dur: F0 + 0.4 - (tO - 0.9) });
    f.highlight(mE.rect({ x: 590, y: 1705, w: 450, h: 42 }, tO), f.snap(tO + 0.3), 1.5);

    // ================= 5) SURUS KAYDI: ozet kartlari =================
    const G0 = f.bar(12); // 27.43
    const F = f.scene({ start: F0, end: G0 + 0.5, bg: "plain" });
    f.transition("slide", E, F, F0, 0.45);
    const s4 = f.shot(F, Object.assign({ src: P.s04, in: false, radius: 22, start: { x: 0, y: 850, w: 1080, h: 1340 } }, BOX));
    f.title(F, "Her sürüş\n*kaydedilir*", { y: 215, size: 120, anim: "pop", at: F0 + 0.1, dur: 2.6 });
    // ust kenar kartlarda kalir: haritadaki iz sona saklanir
    s4.zoom({ x: 40, y: 880, w: 1000, h: 1010 }, F0 + 1.1, 0.6);
    f.highlight(s4.rect({ x: 55, y: 895, w: 307, h: 180 }, F0 + 1.8), f.snap(F0 + 1.9), 1.2);
    const tK = f.bar(9.75); // 23.57
    f.title(F, "Mesafe, süre, duruş,\n_irtifa farkı_", { y: 215, size: 104, anim: "up", at: tK - 0.8, dur: G0 + 0.4 - (tK - 0.8) });
    f.highlight(s4.rect({ x: 719, y: 895, w: 307, h: 180 }, tK), f.snap(tK), 1.2);
    f.highlight(s4.rect({ x: 719, y: 1100, w: 307, h: 180 }, tK + 1.5), f.snap(tK + 1.5), 1.3, { color: f.C.orange });

    // ================= 6) GRAFIKLER =================
    const H0 = f.bar(15); // 32.57
    const G = f.scene({ start: G0, end: H0 + 0.5, bg: "grid" });
    f.transition("zoom", F, G, G0, 0.5);
    const s5 = f.shot(G, Object.assign({ src: P.s05, in: false, radius: 22, start: { x: 0, y: 980, w: 1080, h: 1210 } }, BOX));
    s5.zoom({ x: 40, y: 1000, w: 1000, h: 580 }, G0 + 0.8, 0.55);
    f.title(G, "Hız / zaman\n_grafiği_", { y: 215, size: 120, anim: "left", at: G0 + 0.1, dur: 2.4 });
    const tI = f.bar(13.5); // 30.0
    s5.zoom({ x: 40, y: 1600, w: 1000, h: 590 }, tI - 0.3, 0.55);
    f.title(G, "İrtifa / mesafe:\n_inişler, çıkışlar_", { y: 215, size: 108, anim: "up", at: tI, dur: H0 + 0.4 - tI });

    // ================= 7) EN GUCLU AN: bitmis surusun izi + GPX paylas =================
    const Z0 = f.bar(20); // 41.14
    const H = f.scene({ start: H0, end: Z0 + 0.5, bg: "deep" });
    f.transition("iris", G, H, H0, 0.5);
    const MAP = { x: 53, y: 167, w: 975, h: 683 };
    const h4 = f.shot(H, Object.assign({ src: P.s04, in: false, radius: 22, start: MAP }, BOX));
    f.title(H, "Sona sakladığım:\n*sürüşün izi*", { y: 215, size: 112, anim: "pop", at: H0 + 0.1, dur: 2.6 });
    // baslangic ve bitis noktalari
    [[134, 380, f.C.bad], [946, 595, f.C.ok]].forEach(([px, py, col], i) => {
      const p = h4.pt(px, py, H0 + 0.5), id = f.uid("pin"), at = f.snap(H0 + 0.9 + i * 2 * b);
      f.html(H, `<div id="${id}" class="tap pin" style="left:${p.x}px;top:${p.y}px;border-color:${col}"></div>`);
      f.tw(id, { opacity: 1, scale: 0.3 }, { opacity: 0, scale: 1.6, duration: 0.6, ease: "power2.out" }, at);
      f.sfx("pop", at, 0.5);
    });
    small(H, "Emülatör · benzetim GPS verisi", H0 + 0.4, Z0 + 0.3);
    const tG = f.bar(16.75); // 35.57
    h4.zoom({ x: 40, y: 860, w: 1000, h: 560 }, tG - 0.5, 0.55);
    f.title(H, "Tek dokunuş:\n_GPX paylaş_", { y: 215, size: 116, anim: "left", at: tG, dur: 2.2 });
    const btn = h4.rect({ x: 53, y: 1323, w: 975, h: 95 }, tG);
    f.highlight(btn, f.snap(tG + 0.2), 1.0);
    const tP = f.bar(17.5); // 36.86
    tap(H, { x: btn.x + btn.w / 2, y: btn.y + btn.h / 2 }, tP);
    // paylasim sayfasi (gercek ekran)
    const h6 = f.shot(H, Object.assign({ src: P.s06, in: false, radius: 22, start: null }, BOX));
    f.set(h6.id, { opacity: 0 }, 0);
    f.tw(h6.id, { opacity: 0, y: 120 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, tP + 0.2);
    f.sfx("whoosh", tP + 0.12, 0.5);
    h6.zoom({ x: 30, y: 1040, w: 760, h: 300 }, tP + 1.0, 0.55);
    const tF = f.bar(18.5); // 38.57
    f.title(H, "GPX 1.1 dosyası,\n*istediğin yere*", { y: 215, size: 108, anim: "up", at: tF - 0.4, dur: Z0 + 0.4 - (tF - 0.4) });
    f.highlight(h6.rect({ x: 170, y: 1160, w: 520, h: 64 }, tF), f.snap(tF + 0.2), 2.0, { label: ".gpx", color: f.C.orange });

    // ================= 8) KAPANIS =================
    const Z = f.scene({ start: Z0, end: 46, bg: "deep" });
    f.transition("fade", H, Z, Z0, 0.35);
    f.closing(Z, { icon: ICON, name: "MYG RideR", at: Z0 + 0.3, y: 520 });
  },
};
