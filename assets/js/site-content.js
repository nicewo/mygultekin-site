// MYG TECH static JSON content loader — no Firebase / Firestore.
// Metinler index.html'dedir; site-content.json yalnizca farkli olan metni gunceller.
// Uygulama kartlari burada cizilmez: scripts/build-app-pages.py yayin sirasinda apps.json'dan uretir.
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

  const load = async url => {
    const r = await fetch(url, { cache: "no-cache" });
    if (!r.ok) throw Error(url + " " + r.status);
    return r.json();
  };
  try {
    const s = await load("/assets/data/site-content.json");
    renderHome(s.home || s);
  } catch (e) { console.warn("MYG JSON: statik HTML korunuyor", e); }
})();
