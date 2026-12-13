/* MYG Tech — anonim ziyaret istatistiği.
   Çerez yok, IP saklanmaz, üçüncü taraf analitik yok. Olaylar doğrudan projenin kendi
   Firestore'una (events koleksiyonu) REST ile yazılır; okumak yalnızca panel yöneticisine açıktır.
   Sayılmayanlar: bu cihazda panele giriş yapılmışsa (sahibi), Do Not Track / GPC açıksa, botlar, yerel geliştirme. */
(() => {
  "use strict";
  const PROJECT = "mygultekin-1ce3f";
  const MAX_EVENTS = 40;               // bir sayfa yüklemesinde en fazla olay (kötüye kullanım sınırı)
  const host = location.hostname;

  let skip = !/\.(web\.app|firebaseapp\.com)$/.test(host);
  try { if (localStorage.getItem("myg.panel") === "1" || localStorage.getItem("myg.notrack") === "1") skip = true; } catch {}
  if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true) skip = true;
  if (navigator.webdriver || /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|telegram/i.test(navigator.userAgent)) skip = true;
  if (skip) return;

  const rnd = n => {
    const a = new Uint8Array(n); crypto.getRandomValues(a);
    return Array.from(a, b => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
  };
  const store = (s, k, make) => {
    try { let v = s.getItem(k); if (!v) { v = make(); s.setItem(k, v); return [v, true]; } return [v, false]; }
    catch { return [make(), true]; }
  };
  const [visitor, isNew] = store(localStorage, "myg.vid", () => rnd(12));
  const [session, newSession] = store(sessionStorage, "myg.sid", () => rnd(12));

  const ua = navigator.userAgent;
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad|iPod/.test(ua) ? "iOS"
    : /Mac OS X/.test(ua) ? (navigator.maxTouchPoints > 1 ? "iOS" : "macOS") : /CrOS/.test(ua) ? "ChromeOS" : /Linux/.test(ua) ? "Linux" : "Diğer";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\/|Opera/.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung"
    : /YaBrowser/.test(ua) ? "Yandex" : /Firefox|FxiOS/.test(ua) ? "Firefox" : /Chrome|CriOS/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "Diğer";
  const w = Math.min(screen.width || innerWidth, 9999);
  const device = /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? "tablet"
    : /Mobi|iPhone|Android/.test(ua) || w < 700 ? "mobile" : "desktop";
  const pwa = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch {}
  let ref = "";
  try { if (document.referrer) { const r = new URL(document.referrer); if (r.hostname !== host) ref = r.hostname.replace(/^www\./, ""); } } catch {}
  const qs = new URLSearchParams(location.search);
  const utm = (qs.get("utm_source") || qs.get("ref") || "").slice(0, 60);
  const path = (location.pathname + (document.title && /404|bulunamad/i.test(document.title) ? "#404" : "")).slice(0, 100);

  let apiKey = null, sent = 0;
  const keyReady = fetch("/__/firebase/init.json").then(r => r.ok ? r.json() : null).then(c => { apiKey = c && c.apiKey; }).catch(() => {});

  const fv = v => typeof v === "boolean" ? { booleanValue: v } : Number.isInteger(v) ? { integerValue: String(v) } : { stringValue: String(v) };

  function send(type, extra = {}) {
    if (sent >= MAX_EVENTS) return;
    sent++;
    const data = { t: type, v: visitor, s: session, p: path, ...extra };
    keyReady.then(() => {
      if (!apiKey) return;
      const fields = {};
      for (const [k, v] of Object.entries(data)) if (v !== "" && v !== undefined && v !== null) fields[k] = fv(v);
      const base = `projects/${PROJECT}/databases/(default)/documents`;
      fetch(`https://firestore.googleapis.com/v1/${base}:commit?key=${apiKey}`, {
        method: "POST", keepalive: true, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ writes: [{
          update: { name: `${base}/events/${rnd(20)}`, fields },
          currentDocument: { exists: false },
          updateTransforms: [{ fieldPath: "ts", setToServerValue: "REQUEST_TIME" }]
        }] })
      }).catch(() => {});
    });
  }

  // Sayfa görüntüleme
  send("view", { n: isNew, ns: newSession, r: ref, u: utm, d: device, o: os, b: browser,
    l: (navigator.language || "").slice(0, 10), tz: tz.slice(0, 40), w, a: pwa });

  // İndirmeler ve dış bağlantılar
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    const card = a.closest("[id]");
    const where = card ? card.id.slice(0, 40) : "";
    let m;
    if ((m = href.match(/github\.com\/([^/]+\/[^/]+)\/releases\/(?:latest\/)?download\/(?:[^/]+\/)?([^/?#]+)/i))) {
      send("download", { k: `${m[1]}/${m[2]}`.slice(0, 120), c: where });
    } else if (/^mailto:|^tel:/i.test(href)) {
      send("contact", { k: href.slice(0, 7).replace(/:.*/, ""), c: where });
    } else if (/^https?:/i.test(href) && !href.includes(host)) {
      send("click", { k: href.replace(/^https?:\/\/(www\.)?/, "").slice(0, 120), c: where });
    }
  }, { capture: true });

  // Hangi bölüm / ürün kartı görüldü (oturum başına bir kez)
  if ("IntersectionObserver" in window) {
    let seen = {};
    try { seen = JSON.parse(sessionStorage.getItem("myg.seen") || "{}"); } catch {}
    const io = new IntersectionObserver(entries => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const id = en.target.id; io.unobserve(en.target);
        if (seen[id]) continue;
        seen[id] = 1;
        try { sessionStorage.setItem("myg.seen", JSON.stringify(seen)); } catch {}
        send("section", { k: id.slice(0, 120) });
      }
    }, { threshold: 0.35 });
    const watch = () => document.querySelectorAll("main section[id], .product-card[id], .project-card[id]").forEach(el => io.observe(el));
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", watch) : watch();
  }

  // Ekran görüntüsü galerisi açıldı mı
  document.addEventListener("click", e => {
    const g = e.target.closest && e.target.closest("[data-gallery] a, .gallery a, .product-shots a");
    if (g) { const c = g.closest("[id]"); send("gallery", { k: c ? c.id.slice(0, 120) : "" }); }
  }, { capture: true });

  // PWA kurulumu
  addEventListener("appinstalled", () => send("install", { d: device, o: os }));

  // Sayfada kalma süresi ve en derin kaydırma (sayfa gizlenince bir kez)
  const start = performance.now();
  let maxScroll = 0, left = false;
  addEventListener("scroll", () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    if (h > 0) maxScroll = Math.max(maxScroll, Math.round(scrollY / h * 100));
  }, { passive: true });
  const leave = () => {
    if (left) return; left = true;
    const secs = Math.round((performance.now() - start) / 1000);
    if (secs >= 1) send("leave", { x: Math.min(secs, 86400), sc: Math.min(maxScroll, 100) });
  };
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") leave(); });
  addEventListener("pagehide", leave);
})();
