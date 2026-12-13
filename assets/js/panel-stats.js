// Panel → İstatistik sekmesi. Olaylar: Firestore "events" (assets/js/stats.js yazar, firestore.rules: sadece yönetici okur).
// GitHub indirme sayıları: herkese açık GitHub API (release asset download_count, tüm zamanlar).
const RANGES = [
  { id: "today", label: "Bugün", days: 0 },
  { id: "7", label: "7 gün", days: 7 },
  { id: "30", label: "30 gün", days: 30 },
  { id: "90", label: "90 gün", days: 90 },
  { id: "365", label: "1 yıl", days: 365 }
];
const MAX_DOCS = 20000;
const C_VIEWS = "#D65A78", C_VISITORS = "#5B8FC9";   // dark yüzeyde (#22262D) doğrulandı

const TZ_COUNTRY = {
  "Europe/Istanbul": "Türkiye", "Asia/Istanbul": "Türkiye", "Europe/Berlin": "Almanya", "Europe/Vienna": "Avusturya",
  "Europe/Zurich": "İsviçre", "Europe/Amsterdam": "Hollanda", "Europe/Brussels": "Belçika", "Europe/Paris": "Fransa",
  "Europe/London": "Birleşik Krallık", "Europe/Dublin": "İrlanda", "Europe/Madrid": "İspanya", "Europe/Rome": "İtalya",
  "Europe/Warsaw": "Polonya", "Europe/Prague": "Çekya", "Europe/Bratislava": "Slovakya", "Europe/Budapest": "Macaristan",
  "Europe/Bucharest": "Romanya", "Europe/Sofia": "Bulgaristan", "Europe/Athens": "Yunanistan", "Europe/Kiev": "Ukrayna",
  "Europe/Kyiv": "Ukrayna", "Europe/Moscow": "Rusya", "Europe/Stockholm": "İsveç", "Europe/Oslo": "Norveç",
  "Europe/Copenhagen": "Danimarka", "Europe/Helsinki": "Finlandiya", "Europe/Lisbon": "Portekiz", "Europe/Belgrade": "Sırbistan",
  "Europe/Sarajevo": "Bosna-Hersek", "Europe/Skopje": "K. Makedonya", "Europe/Chisinau": "Moldova", "Asia/Nicosia": "Kıbrıs",
  "Europe/Nicosia": "Kıbrıs", "Asia/Famagusta": "Kıbrıs", "Asia/Baku": "Azerbaycan", "Asia/Tbilisi": "Gürcistan",
  "Asia/Almaty": "Kazakistan", "Asia/Tashkent": "Özbekistan", "Asia/Dubai": "BAE", "Asia/Riyadh": "S. Arabistan",
  "Asia/Qatar": "Katar", "Asia/Tehran": "İran", "Asia/Baghdad": "Irak", "Africa/Cairo": "Mısır", "Asia/Kolkata": "Hindistan",
  "Asia/Calcutta": "Hindistan", "Asia/Shanghai": "Çin", "Asia/Tokyo": "Japonya", "Asia/Seoul": "G. Kore",
  "Asia/Jakarta": "Endonezya", "Australia/Sydney": "Avustralya", "America/Sao_Paulo": "Brezilya", "America/Toronto": "Kanada"
};
const SECTION_NAMES = { about: "Hakkımda", expertise: "Uzmanlık", projects: "Projeler", contact: "İletişim" };
const TYPE_LABEL = { mobile: "Telefon", tablet: "Tablet", desktop: "Bilgisayar" };

export function initStats({ db, fs, status }) {
  const $ = id => document.getElementById(id);
  const root = $("stats-root");
  const cache = new Map();
  let current = "30", loading = false;

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  };
  const nf = new Intl.NumberFormat("tr-TR");
  const fmt = n => nf.format(Math.round(n));
  const dur = s => !s ? "—" : s < 60 ? `${Math.round(s)} sn` : s < 3600 ? `${Math.floor(s / 60)} dk ${Math.round(s % 60)} sn` : `${Math.floor(s / 3600)} sa ${Math.round(s % 3600 / 60)} dk`;
  const region = tz => !tz ? "Bilinmiyor" : TZ_COUNTRY[tz] || (tz.startsWith("America/") ? `Amerika (${tz.split("/").pop().replace(/_/g, " ")})` : tz.split("/").pop().replace(/_/g, " "));
  // Ürün adları ana sayfadaki kartlardan okunur (siteInfo); bulunamazsa depo adı.
  const names = { repo: new Map(), id: new Map() };
  const appName = repo => names.repo.get(repo.toLowerCase()) || repo.split("/").pop().replace(/\./g, " ");
  const cardName = id => names.id.get(id) || id.replace(/-/g, " ");

  // ---------- Araç çubuğu ----------
  const bar = el("div", "stats-bar");
  const btns = RANGES.map(r => {
    const b = el("button", "stats-range", r.label);
    b.type = "button"; b.dataset.range = r.id;
    b.addEventListener("click", () => load(r.id));
    bar.append(b);
    return b;
  });
  const refresh = el("button", "stats-range stats-refresh", "↻ Yenile");
  refresh.type = "button";
  refresh.addEventListener("click", () => { cache.delete(current); load(current); });
  bar.append(refresh);
  const note = el("p", "stats-note", "Kendi cihazların (panele giriş yapılmış) ve Do Not Track açık tarayıcılar sayılmaz. Çerez ve IP saklanmaz.");
  const body = el("div", "stats-body");
  root.replaceChildren(bar, body, note);

  async function fetchEvents(range) {
    const days = RANGES.find(r => r.id === range).days;
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (days ? days - 1 : 0));
    // Firestore tek sorguda en fazla 10.000 belge döndürür: 5.000'lik sayfalarla oku.
    const PAGE = 5000, rows = [];
    let last = null, size = 0;
    do {
      const parts = [fs.collection(db, "events"), fs.where("ts", ">=", fs.Timestamp.fromDate(start)), fs.orderBy("ts", "desc")];
      if (last) parts.push(fs.startAfter(last));
      parts.push(fs.limit(Math.min(PAGE, MAX_DOCS - rows.length)));
      const snap = await fs.getDocs(fs.query(...parts));
      size = snap.size;
      for (const d of snap.docs) { const x = d.data(); x.time = x.ts ? x.ts.toDate() : new Date(); rows.push(x); }
      last = snap.docs[snap.docs.length - 1];
    } while (size === PAGE && rows.length < MAX_DOCS);
    return { rows, start, days, capped: rows.length >= MAX_DOCS };
  }

  let ghCache = null;
  async function fetchGithub(repos) {
    if (ghCache) return ghCache;
    const out = {};
    await Promise.all(repos.map(async repo => {
      try {
        const res = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100`, { headers: { Accept: "application/vnd.github+json" } });
        if (!res.ok) throw new Error(res.status);
        const rels = await res.json();
        const assets = {};
        let total = 0, latest = 0, latestTag = "";
        rels.filter(r => !r.draft).forEach((r, i) => {
          for (const a of r.assets || []) {
            const kind = kindOf(a.name);
            assets[kind] = (assets[kind] || 0) + a.download_count;
            // Güncelleme dosyaları (RELEASES, *.json, *.nupkg) kurulu uygulamaların otomatik kontrolüdür, kişi sayılmaz.
            if (kind !== "Güncelleme") { total += a.download_count; if (i === 0) latest += a.download_count; }
          }
          if (i === 0) latestTag = r.tag_name;
        });
        out[repo] = { total, latest, latestTag, assets, releases: rels.length };
      } catch (e) { out[repo] = { error: String(e.message || e) }; }
    }));
    return (ghCache = out);
  }
  function kindOf(name) {
    if (/setup\.exe$/i.test(name)) return "Kurulum";
    if (/portable|\.zip$/i.test(name)) return "Portable";
    if (/\.apk$/i.test(name)) return "Android";
    if (/\.(nupkg|json|txt|sha\d*|sig|yml)$|RELEASES|delta/i.test(name)) return "Güncelleme";
    return "Diğer";
  }

  async function load(range) {
    if (loading) return;
    current = range;
    btns.forEach(b => b.classList.toggle("active", b.dataset.range === range));
    loading = true;
    body.replaceChildren(el("p", "stats-note", "Yükleniyor…"));
    try {
      let data = cache.get(range);
      if (!data) { data = await fetchEvents(range); cache.set(range, data); }
      const repos = await siteRepos();
      render(data, await fetchGithub(repos));
    } catch (err) {
      body.replaceChildren(el("p", "stats-note error", `İstatistik okunamadı: ${err.code || err.message}. firestore.rules yayınlandı mı?`));
    } finally { loading = false; }
  }

  // Panelde ürün kartları yok: depo listesini ve ürün adlarını ana sayfadan oku.
  let repoList = null;
  async function siteRepos() {
    if (repoList) return repoList;
    repoList = [];
    try {
      const html = await (await fetch("/", { cache: "no-store" })).text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      doc.querySelectorAll("[data-release-repo]").forEach(card => {
        const repo = card.dataset.releaseRepo;
        const title = (card.querySelector("h3") || {}).textContent || "";
        if (!repoList.includes(repo)) repoList.push(repo);
        if (title.trim()) { names.repo.set(repo.toLowerCase(), title.trim()); if (card.id) names.id.set(card.id, title.trim()); }
      });
      doc.querySelectorAll("main section[id], .project-card[id]").forEach(el => {
        const h = el.querySelector("h3, h2");
        if (el.id && !names.id.has(el.id) && h) names.id.set(el.id, h.textContent.trim().replace(/\s+/g, " ").slice(0, 60));
      });
    } catch {}
    return repoList;
  }

  // ---------- Hesaplama ----------
  function aggregate({ rows, start, days }) {
    const views = rows.filter(r => r.t === "view");
    const visitors = new Set(views.map(r => r.v));
    const newVisitors = new Set(views.filter(r => r.n).map(r => r.v));
    const sessions = new Map();
    for (const r of [...rows].reverse()) {
      let s = sessions.get(r.s);
      if (!s) sessions.set(r.s, s = { id: r.s, v: r.v, first: r.time, last: r.time, views: 0, secs: 0, scroll: 0, downloads: [], clicks: 0, info: null });
      s.last = r.time;
      if (r.t === "view") { s.views++; if (!s.info) s.info = r; }
      if (r.t === "leave") { s.secs += r.x || 0; s.scroll = Math.max(s.scroll, r.sc || 0); }
      if (r.t === "download") s.downloads.push(r.k);
      if (r.t === "click" || r.t === "contact") s.clicks++;
    }
    const sess = [...sessions.values()].filter(s => s.info);
    const withTime = sess.filter(s => s.secs > 0);
    const avgSecs = withTime.length ? withTime.reduce((a, s) => a + s.secs, 0) / withTime.length : 0;
    const bounce = sess.length ? sess.filter(s => s.views <= 1 && s.secs < 10 && !s.downloads.length).length / sess.length : 0;

    // Zaman serisi: bugün → saatlik, diğer → günlük
    const buckets = [];
    if (!days) {
      for (let h = 0; h < 24; h++) buckets.push({ label: `${String(h).padStart(2, "0")}:00`, key: h, views: 0, vis: new Set() });
      for (const r of views) { const b = buckets[r.time.getHours()]; b.views++; b.vis.add(r.v); }
    } else {
      const idx = new Map();
      for (let i = 0; i < days; i++) {
        const d = new Date(start); d.setDate(d.getDate() + i);
        const key = d.toDateString();
        const b = { label: d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }), key, views: 0, vis: new Set() };
        idx.set(key, b); buckets.push(b);
      }
      for (const r of views) { const b = idx.get(r.time.toDateString()); if (b) { b.views++; b.vis.add(r.v); } }
    }

    const count = (list, f) => {
      const m = new Map();
      for (const x of list) { const k = f(x); if (k === null || k === undefined) continue; m.set(k, (m.get(k) || 0) + 1); }
      return [...m.entries()].sort((a, b) => b[1] - a[1]);
    };
    const firstViews = sess.map(s => s.info);
    const downloads = rows.filter(r => r.t === "download");
    const sectionSeen = count(rows.filter(r => r.t === "section"), r => r.k);
    return {
      views: views.length, visitors: visitors.size, newVisitors: newVisitors.size, sessions: sess.length,
      avgSecs, bounce, downloads, buckets, sess,
      installs: rows.filter(r => r.t === "install").length,
      sources: count(firstViews, r => r.u ? `${r.u} (kampanya)` : r.r || "Doğrudan / yer imi"),
      devices: count(firstViews, r => TYPE_LABEL[r.d] || r.d || "?"),
      os: count(firstViews, r => r.o || "?"),
      browsers: count(firstViews, r => r.b || "?"),
      regions: count(firstViews, r => region(r.tz)),
      langs: count(firstViews, r => (r.l || "?").split("-")[0]),
      pwa: firstViews.filter(r => r.a).length,
      pages: count(views, r => r.p.endsWith("#404") ? "404 (bulunamadı)" : r.p),
      sections: sectionSeen.filter(([k]) => SECTION_NAMES[k]).map(([k, n]) => [SECTION_NAMES[k], n]),
      cards: sectionSeen.filter(([k]) => !SECTION_NAMES[k]).map(([k, n]) => [cardName(k), n]),
      clicks: count(rows.filter(r => r.t === "click"), r => r.k),
      contacts: count(rows.filter(r => r.t === "contact"), r => r.k === "mailto" ? "E-posta" : r.k === "tel" ? "Telefon" : r.k),
      gallery: count(rows.filter(r => r.t === "gallery"), r => cardName(r.k))
    };
  }

  // ---------- Çizim ----------
  function render(data, gh) {
    const a = aggregate(data);
    const out = [];

    const tiles = el("div", "stats-tiles");
    const tile = (label, value, sub) => {
      const t = el("div", "stats-tile");
      t.append(el("small", "", label), el("strong", "", value));
      if (sub) t.append(el("span", "", sub));
      tiles.append(t);
    };
    tile("ZİYARETÇİ", fmt(a.visitors), `${fmt(a.newVisitors)} yeni · ${fmt(a.visitors - a.newVisitors)} geri dönen`);
    tile("OTURUM", fmt(a.sessions), `hemen çıkma %${Math.round(a.bounce * 100)}`);
    tile("SAYFA GÖRÜNTÜLEME", fmt(a.views), a.sessions ? `oturum başına ${(a.views / a.sessions).toFixed(1)}` : "");
    tile("ORT. SÜRE", dur(a.avgSecs), "oturum başına");
    tile("İNDİRME (SİTEDEN)", fmt(a.downloads.length), `${fmt(new Set(a.downloads.map(d => d.v)).size)} kişi`);
    tile("UYGULAMA OLARAK", fmt(a.pwa), `oturum · ${fmt(a.installs)} yeni kurulum`);
    out.push(tiles);

    out.push(section(data.days ? "Günlük ziyaret" : "Bugün saatlik ziyaret", chart(a.buckets)));
    out.push(section("Uygulama indirmeleri", downloadsTable(a, gh),
      "Siteden: seçili aralıkta bu sitedeki indirme düğmesine tıklama (senin cihazların hariç). GitHub indirme: tüm zamanlar, tüm sürümlerde kurulum + portable + APK (senin indirmelerin ve otomatik araçlar dahil). Güncelleme isteği: kurulu uygulamaların otomatik güncelleme kontrolü; kişi sayısı değildir."));

    const grid = el("div", "stats-grid");
    grid.append(
      listBox("Nereden geldiler", a.sources, a.sessions),
      listBox("Bölge (saat dilimi)", a.regions, a.sessions),
      listBox("Cihaz", a.devices, a.sessions),
      listBox("İşletim sistemi", a.os, a.sessions),
      listBox("Tarayıcı", a.browsers, a.sessions),
      listBox("Dil", a.langs, a.sessions),
      listBox("Görülen bölümler", a.sections, a.sessions, "oturumların yüzdesi"),
      listBox("Görülen ürün kartları", a.cards, a.sessions, "oturumların yüzdesi"),
      listBox("Ekran görüntüsü galerisi", a.gallery, null),
      listBox("Dış bağlantı tıklamaları", a.clicks, null),
      listBox("İletişim tıklamaları", a.contacts, null),
      listBox("Sayfalar", a.pages, a.views)
    );
    out.push(grid);
    out.push(section("Son oturumlar", sessionsTable(a.sess)));
    if (data.capped) out.push(el("p", "stats-note", `Not: ilk ${fmt(MAX_DOCS)} olay gösterildi; daha kısa bir aralık seç.`));
    body.replaceChildren(...out);
  }

  function section(title, content, hint) {
    const s = el("section", "stats-box");
    s.append(el("h3", "", title));
    if (hint) s.append(el("p", "stats-hint", hint));
    s.append(content);
    return s;
  }

  function listBox(title, entries, total, hint) {
    const box = el("section", "stats-box");
    box.append(el("h3", "", title));
    if (hint) box.append(el("p", "stats-hint", hint));
    if (!entries.length) { box.append(el("p", "stats-empty", "Veri yok")); return box; }
    const max = entries[0][1];
    const ul = el("ul", "stats-list");
    for (const [k, n] of entries.slice(0, 10)) {
      const li = el("li");
      const pct = total ? ` · %${Math.round(n / total * 100)}` : "";
      const label = el("span", "stats-k", k); label.title = k;
      li.append(label, el("b", "", fmt(n) + pct));
      const barEl = el("i"); barEl.style.width = `${Math.max(2, n / max * 100)}%`;
      li.append(barEl);
      ul.append(li);
    }
    if (entries.length > 10) ul.append(el("li", "stats-more", `+${entries.length - 10} daha`));
    box.append(ul);
    return box;
  }

  function downloadsTable(a, gh) {
    const wrap = el("div", "stats-table-wrap");
    const t = el("table", "stats-table");
    const head = el("tr");
    ["Uygulama", "Siteden", "Kurulum", "Portable", "Android", "GitHub indirme", "Son sürüm", "Güncelleme isteği"].forEach(h => head.append(el("th", "", h)));
    t.append(head);
    const repos = Object.keys(gh);
    const byRepo = new Map();
    for (const d of a.downloads) {
      const repo = d.k.split("/").slice(0, 2).join("/").toLowerCase();
      const kind = kindOf(d.k.split("/").pop());
      const x = byRepo.get(repo) || { total: 0 };
      x.total++; x[kind] = (x[kind] || 0) + 1;
      byRepo.set(repo, x);
    }
    for (const repo of repos) {
      const g = gh[repo] || {};
      const s = byRepo.get(repo.toLowerCase()) || { total: 0 };
      const tr = el("tr");
      tr.append(el("td", "", appName(repo)), el("td", "num", fmt(s.total)),
        el("td", "num", fmt(s.Kurulum || 0)), el("td", "num", fmt(s.Portable || 0)), el("td", "num", fmt(s.Android || 0)));
      if (g.error) { const td = el("td", "", "GitHub'a ulaşılamadı"); td.colSpan = 3; tr.append(td); }
      else {
        const parts = Object.entries(g.assets || {}).filter(([k]) => k !== "Güncelleme").map(([k, n]) => `${k} ${fmt(n)}`).join(" · ");
        const td = el("td", "num", fmt(g.total || 0)); td.title = parts + (g.assets && g.assets["Güncelleme"] ? ` · otomatik güncelleme dosyaları ${fmt(g.assets["Güncelleme"])}` : "");
        tr.append(td, el("td", "num", g.latestTag ? `${fmt(g.latest)} (${g.latestTag})` : "—"),
          el("td", "num", fmt((g.assets && g.assets["Güncelleme"]) || 0)));
      }
      t.append(tr);
    }
    wrap.append(t);
    return wrap;
  }

  function sessionsTable(sess) {
    const wrap = el("div", "stats-table-wrap");
    const t = el("table", "stats-table");
    const head = el("tr");
    ["Zaman", "Bölge", "Cihaz", "Kaynak", "Süre", "Kaydırma", "İndirdi"].forEach(h => head.append(el("th", "", h)));
    t.append(head);
    const list = [...sess].sort((x, y) => y.first - x.first).slice(0, 40);
    if (!list.length) { const tr = el("tr"); const td = el("td", "stats-empty", "Veri yok"); td.colSpan = 7; tr.append(td); t.append(tr); }
    for (const s of list) {
      const i = s.info;
      const tr = el("tr");
      const when = s.first.toLocaleString("tr-TR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
      tr.append(
        el("td", "", when + (i.n ? " · yeni" : "")),
        el("td", "", region(i.tz)),
        el("td", "", `${TYPE_LABEL[i.d] || i.d || "?"} · ${i.o || "?"} · ${i.b || "?"}${i.a ? " · uygulama" : ""}`),
        el("td", "", i.u || i.r || "Doğrudan"),
        el("td", "num", dur(s.secs)),
        el("td", "num", s.scroll ? `%${s.scroll}` : "—"),
        el("td", "", s.downloads.length ? s.downloads.map(k => `${appName(k.split("/").slice(0, 2).join("/"))} (${kindOf(k.split("/").pop())})`).join(", ") : "—")
      );
      t.append(tr);
    }
    wrap.append(t);
    return wrap;
  }

  // Çizgi grafik: sayfa görüntüleme + tekil ziyaretçi, tek eksen, üzerine gelince değerler.
  function chart(buckets) {
    const NS = "http://www.w3.org/2000/svg";
    const W = Math.max(300, Math.round((root.clientWidth || 900) - 42)), H = W < 600 ? 210 : 240, L = 38, R = 14, T = 14, B = 28;
    const pw = W - L - R, ph = H - T - B;
    const vals = buckets.map(b => ({ label: b.label, views: b.views, vis: b.vis.size }));
    const max = Math.max(4, ...vals.map(v => v.views));
    const raw = max / 4, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const tick = Math.max(1, [1, 2, 2.5, 5, 10].map(m => m * mag).find(t => t >= raw));
    const top = tick * 4;
    const x = i => L + (vals.length === 1 ? pw / 2 : i * pw / (vals.length - 1));
    const y = v => T + ph - v / top * ph;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("class", "stats-chart");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", `Ziyaret grafiği: toplam ${vals.reduce((a, v) => a + v.views, 0)} görüntüleme`);
    const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.append(e); return e; };
    for (let g = 0; g <= 4; g++) {
      const v = top / 4 * g;
      mk("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: "grid" });
      const tx = mk("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end", class: "axis" }); tx.textContent = fmt(v);
    }
    const every = Math.ceil(vals.length / Math.max(3, Math.floor(pw / 85)));
    vals.forEach((v, i) => {
      const last = i === vals.length - 1;
      if (last ? (i % every && (i % every) * pw / (vals.length - 1) < 60) : i % every) return;
      const anchor = vals.length > 1 && i === 0 ? "start" : vals.length > 1 && last ? "end" : "middle";
      const tx = mk("text", { x: x(i), y: H - 8, "text-anchor": anchor, class: "axis" }); tx.textContent = v.label;
    });
    const line = (key, color) => {
      const d = vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v[key]).toFixed(1)}`).join("");
      mk("path", { d, fill: "none", stroke: color, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" });
    };
    line("views", C_VIEWS); line("vis", C_VISITORS);
    const cross = mk("line", { x1: 0, x2: 0, y1: T, y2: T + ph, class: "cross", visibility: "hidden" });
    const dotA = mk("circle", { r: 4.5, fill: C_VIEWS, stroke: "#22262D", "stroke-width": 2, visibility: "hidden" });
    const dotB = mk("circle", { r: 4.5, fill: C_VISITORS, stroke: "#22262D", "stroke-width": 2, visibility: "hidden" });

    const wrap = el("div", "stats-chart-wrap");
    const legend = el("div", "stats-legend");
    legend.innerHTML = `<span><i style="background:${C_VIEWS}"></i>Sayfa görüntüleme</span><span><i style="background:${C_VISITORS}"></i>Tekil ziyaretçi</span>`;
    const tip = el("div", "stats-tip"); tip.hidden = true;
    wrap.append(legend, svg, tip);

    const move = ev => {
      const rect = svg.getBoundingClientRect();
      const px = (ev.clientX - rect.left) / rect.width * W;
      const i = Math.max(0, Math.min(vals.length - 1, Math.round(vals.length === 1 ? 0 : (px - L) / pw * (vals.length - 1))));
      const v = vals[i];
      for (const [e, k] of [[dotA, "views"], [dotB, "vis"]]) { e.setAttribute("cx", x(i)); e.setAttribute("cy", y(v[k])); e.setAttribute("visibility", "visible"); }
      cross.setAttribute("x1", x(i)); cross.setAttribute("x2", x(i)); cross.setAttribute("visibility", "visible");
      tip.hidden = false;
      tip.replaceChildren(el("b", "", v.label), el("span", "", `Görüntüleme: ${fmt(v.views)}`), el("span", "", `Ziyaretçi: ${fmt(v.vis)}`));
      const left = x(i) / W * rect.width;
      tip.style.left = `${Math.min(rect.width - 150, Math.max(0, left + 12))}px`;
    };
    const hide = () => { tip.hidden = true; [dotA, dotB, cross].forEach(e => e.setAttribute("visibility", "hidden")); };
    svg.addEventListener("pointermove", move);
    svg.addEventListener("pointerdown", move);
    svg.addEventListener("pointerleave", hide);
    return wrap;
  }

  return { show: () => { if (!body.childElementCount || !cache.size) load(current); } };
}
