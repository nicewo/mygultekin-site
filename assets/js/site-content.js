// MYG TECH static JSON content loader — no Firebase / Firestore.
// Esas icerik index.html'dedir. JSON yalnizca farkli olan metni gunceller ve HTML'de
// karti olmayan uygulamayi ekler; HTML'deki bir karti, gorseli veya notu asla silmez.
// Bir uygulamayi gizlemek icin apps.json'da "visible": false kullanilir.
(async () => {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Bosluk, satir sonu, ok ve noktalama farklari icerik farki sayilmaz: HTML'deki bicimlendirme korunur.
  const norm = s => String(s ?? "").replace(/[^\p{L}\p{N}+#]/gu, "").toLocaleLowerCase("tr");
  const setText = (el, text) => { if (el && text && norm(el.textContent) !== norm(text)) el.textContent = text; };
  const setList = (el, items) => {
    if (!el || !items || !items.length) return;
    const now = [...el.querySelectorAll(":scope > span")].map(s => norm(s.textContent));
    if (now.join("|") !== items.map(norm).join("|")) el.innerHTML = items.map(x => "<span>" + esc(x) + "</span>").join("");
  };

  function renderHome(d) {
    const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
    if (d.hero) {
      const h = d.hero, h1 = $(".hero-copy h1");
      if (h1 && norm(h1.textContent) !== norm([h.title, h.accent, h.suffix].join(""))) {
        h1.innerHTML = esc(h.title) + " <span class='gradient-text'>" + esc(h.accent) + "</span> " + esc(h.suffix);
      }
      setText($(".hero-lead"), h.lead);
    }
    if (d.about) {
      setText($("#about .about-grid h2"), d.about.heading);
      const ps = all("#about .about-copy p");
      (d.about.paragraphs || []).forEach((t, i) => setText(ps[i], t));
    }
    const pr = all("#about .principles > div");
    (d.principles || []).forEach((p, i) => {
      if (!pr[i]) return;
      setText(pr[i].querySelector("strong"), p.title);
      setText(pr[i].querySelector("small"), p.description);
    });
    const ex = all("#expertise .skill-card:not(.skill-card-note)");
    (d.expertise || []).forEach((x, i) => {
      if (!ex[i]) return;
      setText(ex[i].querySelector("h3"), x.title);
      setText(ex[i].querySelector("p"), x.description);
      setList(ex[i].querySelector(".tags"), x.tags);
    });
    setText($("#projects .section-heading h2"), d.projectsHeading);
    setText($("#projects .section-heading p"), d.projectsLead);
    const en = all(".engineering-item");
    (d.engineeringProjects || []).forEach(p => {
      const item = en.find(e => norm((e.querySelector(".engineering-number") || {}).textContent) === norm(p.number));
      if (!item) return;
      setText(item.querySelector(".engineering-copy h3"), p.title);
      setText(item.querySelector(".engineering-copy h3 + p"), p.description);
    });
    setText($(".stack-band h2"), d.stackTitle);
    setList($(".stack-band .stack-cloud"), d.stackItems);
    if (d.contact) {
      setText($("#contact .contact-content > p"), d.contact.lead);
      setText($("#contact .contact-content h2"), d.contact.heading);
    }
  }

  function newCard(p, no) {
    const repo = "https://github.com/" + p.repo, page = "/apps/" + esc(p.slug), dir = "/assets/images/apps/" + esc(p.imageDir || p.slug) + "/";
    const actions = [[p.setup, "Setup"], [p.portable, "Portable"], [p.apk, "APK"]].filter(a => a[0]).map((a, i) =>
      "<a class='software-action" + (i ? "" : " software-primary") + "' href='" + esc(repo + "/releases/latest/download/" + encodeURIComponent(a[0])) + "'>" + a[1] + " <b>↓</b></a>").join("") +
      "<a class='software-action' href='" + esc(repo) + "' target='_blank' rel='noreferrer'>GitHub <b>↗</b></a>" +
      "<a class='software-action software-detail' href='" + page + "'>Detaylar ve video <b>↗</b></a>";
    const shots = (p.shots || []).slice(0, 3).map(s => {
      const file = Array.isArray(s) ? s[0] : s.file, cap = Array.isArray(s) ? s[1] : s.caption;
      return "<a class='product-shot' href='" + page + "'><img src='" + dir + esc(file) + "' alt='" + esc(p.name + " ekran görüntüsü: " + cap) + "' loading='lazy' decoding='async'><span>" + esc(cap) + "</span></a>";
    }).join("");
    const card = document.createElement("article");
    card.className = "software-card";
    card.id = p.slug;
    card.innerHTML = "<div class='software-card-head'><img class='software-icon' src='" + esc(p.icon) + "' alt='" + esc(p.name) + "' width='64' height='64' loading='lazy'><div class='software-title'><div class='software-overline'>MYG PRODUCT / " +
      String(no).padStart(3, "0") + " <span class='software-free'>FREE</span></div><h3><a class='software-link' href='" + page + "'>" + esc(p.name) + "</a></h3></div></div><p>" + esc(p.cardDescription || p.description) +
      "</p><div class='software-tags'>" + (p.cardTags || p.tags || []).map(t => "<span>" + esc(t) + "</span>").join("") + "</div><div class='software-actions'>" + actions + "</div>" +
      (shots ? "<div class='product-shots app-card-shots'>" + shots + "</div>" : "");
    return card;
  }

  function mergeProducts(apps) {
    const grid = document.querySelector(".software-grid");
    if (!grid) return;
    [...apps].sort((a, b) => (a.order || 0) - (b.order || 0)).forEach(p => {
      const card = [...grid.querySelectorAll(".software-card")].find(c =>
        c.id === p.slug || [...c.querySelectorAll("a.software-link")].some(a => a.getAttribute("href").replace(/\/$/, "") === "/apps/" + p.slug));
      if (p.visible === false) { if (card) card.remove(); return; }
      if (!card) { grid.append(newCard(p, grid.querySelectorAll(".software-card").length + 1)); return; }
      setText(card.querySelector(":scope > p"), p.cardDescription);
      setList(card.querySelector(".software-tags"), p.cardTags);
    });
  }

  const load = async url => {
    const r = await fetch(url, { cache: "no-cache" });
    if (!r.ok) throw Error(url + " " + r.status);
    return r.json();
  };
  // Iki dosya bagimsiz: biri bozulursa digeri yine uygulanir, sayfa her durumda HTML haliyle kalir.
  await Promise.all([
    load("/assets/data/site-content.json").then(s => renderHome(s.home || s)),
    load("/assets/data/apps.json").then(db => mergeProducts(db.apps || []))
  ].map(p => p.catch(e => console.warn("MYG JSON: statik HTML korunuyor", e))));
})();
