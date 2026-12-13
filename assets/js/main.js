(() => {
  // MYG TECH interactive network: light, responsive and brand-coloured.
  const canvas = document.getElementById("network");
  const ctx = canvas && canvas.getContext("2d", { alpha: true });
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isCoarse = window.matchMedia("(pointer: coarse)");
  let reducedMotion = motionQuery.matches;
  let points = [], width = 0, height = 0, raf = 0, lastFrame = 0;
  let pageVisible = !document.hidden;
  const pointer = { x: -1000, y: -1000, tx: -1000, ty: -1000, active: false };
  const ripples = [];
  const palette = {
    blue: [74, 139, 194],
    cyan: [95, 190, 218],
    burgundy: [166, 25, 61],
    silver: [166, 180, 196]
  };

  function resize() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.65);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const mobile = width < 700;
    const count = Math.min(mobile ? 58 : 118, Math.max(mobile ? 28 : 48,
      Math.floor(width * height / (mobile ? 24500 : 12500))));
    if (!points.length || Math.abs(points.length - count) > 12) {
      points = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - .5) * (mobile ? .20 : .29),
        vy: (Math.random() - .5) * (mobile ? .20 : .29),
        radius: Math.random() * 1.15 + .55,
        phase: Math.random() * Math.PI * 2,
        tone: i % 13 === 0 ? "burgundy" : (i % 5 === 0 ? "cyan" : "blue")
      }));
    }
    if (reducedMotion || !pageVisible) draw(0);
    else start();
  }

  function color(name, alpha) {
    const c = palette[name] || palette.blue;
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + alpha + ")";
  }

  function start() {
    if (!canvas || !ctx || reducedMotion || !pageVisible || raf) return;
    raf = requestAnimationFrame(frame);
  }

  function frame(time) {
    raf = 0;
    if (!pageVisible) return;
    const dt = lastFrame ? Math.min((time - lastFrame) / 16.67, 2) : 1;
    lastFrame = time;
    draw(dt);
    if (!reducedMotion && pageVisible) raf = requestAnimationFrame(frame);
  }

  function draw(dt) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const mobile = width < 700;
    const maxDistance = mobile ? 105 : 154;
    const pointerRadius = mobile ? 0 : 190;

    if (pointer.active && !mobile) {
      pointer.x += (pointer.tx - pointer.x) * .22;
      pointer.y += (pointer.ty - pointer.y) * .22;
      const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 245);
      glow.addColorStop(0, "rgba(74,139,194,.105)");
      glow.addColorStop(.42, "rgba(74,139,194,.035)");
      glow.addColorStop(1, "rgba(74,139,194,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(pointer.x - 245, pointer.y - 245, 490, 490);
    }

    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (!reducedMotion && dt) {
        p.phase += .008 * dt;
        p.x += p.vx * dt + Math.cos(p.phase) * .035;
        p.y += p.vy * dt + Math.sin(p.phase * .83) * .035;
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;
        if (p.y < -12) p.y = height + 12;
        if (p.y > height + 12) p.y = -12;

        if (pointer.active && pointerRadius) {
          const dx = p.x - pointer.x, dy = p.y - pointer.y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < pointerRadius * pointerRadius && dist2 > 1) {
            const dist = Math.sqrt(dist2);
            const force = (1 - dist / pointerRadius) * .075 * dt;
            p.x += (dx / dist) * force * 15;
            p.y += (dy / dist) * force * 15;
          }
        }
      }

      for (let j = i + 1; j < points.length; j++) {
        const q = points[j];
        const dx = p.x - q.x, dy = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDistance) {
          let alpha = (1 - dist / maxDistance) * (mobile ? .19 : .23);
          const isAccent = p.tone === "burgundy" || q.tone === "burgundy";
          const isCyan = p.tone === "cyan" || q.tone === "cyan";
          if (pointer.active && !mobile) {
            const midX = (p.x + q.x) / 2, midY = (p.y + q.y) / 2;
            const pdx = midX - pointer.x, pdy = midY - pointer.y;
            if (pdx * pdx + pdy * pdy < 210 * 210) alpha *= 2.15;
          }
          ctx.strokeStyle = color(isAccent ? "burgundy" : (isCyan ? "cyan" : "blue"), alpha);
          ctx.lineWidth = isAccent ? .85 : .65;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }

      const pulse = 1 + Math.sin(p.phase) * .18;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * pulse, 0, Math.PI * 2);
      ctx.fillStyle = color(p.tone, p.tone === "burgundy" ? .82 : .72);
      ctx.shadowBlur = p.tone === "burgundy" ? 9 : 6;
      ctx.shadowColor = color(p.tone, .55);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Click / tap energy rings.
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.radius += (r.max - r.radius) * .075;
      r.alpha *= .955;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.strokeStyle = color(r.tone, r.alpha);
      ctx.lineWidth = 1.1;
      ctx.stroke();
      if (r.alpha < .025 || r.radius > r.max - 1) ripples.splice(i, 1);
    }
  }

  if (canvas && ctx) {
    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", e => {
      if (e.pointerType === "touch" || isCoarse.matches) return;
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.active = true;
      if (reducedMotion) draw(0);
    }, { passive: true });
    window.addEventListener("pointerleave", () => {
      pointer.active = false;
      pointer.tx = pointer.ty = -1000;
    });
    window.addEventListener("pointerdown", e => {
      if (e.pointerType === "touch" || isCoarse.matches) return;
      ripples.push({ x: e.clientX, y: e.clientY, radius: 3, max: 155, alpha: .42, tone: "cyan" });
      if (reducedMotion) draw(0);
    }, { passive: true });
    document.addEventListener("visibilitychange", () => {
      pageVisible = !document.hidden;
      if (!pageVisible) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        lastFrame = 0;
      } else start();
    });
    const onMotionChange = e => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        draw(0);
      } else start();
    };
    if (motionQuery.addEventListener) motionQuery.addEventListener("change", onMotionChange);
    else if (motionQuery.addListener) motionQuery.addListener(onMotionChange);
  }

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false");
    }));
  }

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const revealTargets = document.querySelectorAll(".section-label,.about-grid,.principles,.section-heading,.skill-card,.project-card,.stack-content,.contact-content");
  revealTargets.forEach(el => el.classList.add("reveal"));
  if ("IntersectionObserver" in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
    }), { threshold: .12 });
    revealTargets.forEach(el => observer.observe(el));
  } else revealTargets.forEach(el => el.classList.add("visible"));
  // Hidden entry: 5 quick taps on the footer line open the private panel.
  const mark = document.querySelector(".footer-mark");
  if (mark) {
    let taps = 0, timer = 0;
    mark.addEventListener("click", () => {
      taps += 1; clearTimeout(timer);
      if (taps >= 5) { taps = 0; location.href = "/panel"; return; }
      timer = setTimeout(() => { taps = 0; }, 2000);
    });
  }

  // Bu cihazda daha once panele yonetici olarak girildiyse menude "Panel" goster.
  let knownAdmin = false;
  try { knownAdmin = localStorage.getItem("myg.panel") === "1"; } catch {}
  if (knownAdmin && nav && !nav.querySelector(".nav-panel")) {
    const link = document.createElement("a");
    link.href = "/panel"; link.className = "nav-panel"; link.textContent = "Panel";
    nav.insertBefore(link, nav.querySelector(".nav-contact"));
  }

  // Ürün kartları: son kararlı GitHub Release bilgisini dinamik göster.
  // Sayfa API'yi beklemez: önce önbellek / son bilinen sürüm basılır, API yanıtı gelince güncellenir.
  // Hata, zaman aşımı veya rate limit durumunda kart olduğu gibi kalır; indirme bağlantısı her zaman sabittir.
  // Son çare. Yayın sırasında CI (scripts/inject-release.sh) HTML'deki rozete güncel sürümü yazar;
  // o değer varsa bu sabitten önce kullanılır.
  const RELEASE_FALLBACK = {
    "nicewo/MYG.Electrical": { tag: "v0.2.20", date: "2026-11-28T12:12:00Z", note: "", known: true },
    "nicewo/MYG.HmiVncPanel": { tag: "v1.0.1", date: "2026-12-07T06:18:16Z", note: "", known: true },
    "nicewo/MyG.ComManager": { tag: "v2.1.3", date: "2026-12-09T12:04:59Z", note: "", known: true },
    "nicewo/MyG.SiparisForm": { tag: "v1.0.2", date: "2026-12-09T13:34:42Z", note: "", known: true }
  };
  function htmlFallback(card, repo) {
    const tag = (card.querySelector("[data-release-tag]") || {}).textContent || "";
    const date = card.getAttribute("data-release-date") || "";
    if (!TAG_RE.test(tag.trim())) return RELEASE_FALLBACK[repo];
    return { tag: tag.trim(), date, note: "", known: true };
  }
  const RELEASE_TTL = 6 * 60 * 60 * 1000;      // başarılı yanıt 6 saat önbellekte
  const RELEASE_RETRY = 30 * 60 * 1000;        // hata / rate limit sonrası 30 dk tekrar deneme
  const TAG_RE = /^v?\d+(\.\d+){1,3}([-+.][0-9A-Za-z.-]+)?$/;

  const readCache = key => { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch { return null; } };
  const writeCache = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };

  function releaseSummary(body) {
    if (typeof body !== "string") return "";
    const line = body.split(/\r?\n/).map(l => l.replace(/[#*_`>\[\]]/g, "").replace(/^\s*[-+]\s+/, "").trim()).find(Boolean) || "";
    return line.length > 160 ? line.slice(0, 157).trimEnd() + "…" : line;
  }

  function formatDate(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return "";
    try { return new Intl.DateTimeFormat("tr-TR", { day: "2-digit", month: "long", year: "numeric" }).format(d); }
    catch { return d.toISOString().slice(0, 10); }
  }

  function renderRelease(card, info) {
    if (!info || !TAG_RE.test(info.tag || "")) return;
    const tag = card.querySelector("[data-release-tag]");
    const date = card.querySelector("[data-release-date]");
    const note = card.querySelector("[data-release-note]");
    const badge = card.querySelector("[data-release-version]");
    if (tag) tag.textContent = info.tag;
    if (date) date.textContent = formatDate(info.date);
    if (badge) badge.title = info.known ? "Son bilinen sürüm (GitHub'a şu an ulaşılamadı)" : "GitHub Releases üzerindeki son kararlı sürüm";
    if (note) {
      note.textContent = "";
      if (info.note) {
        const b = document.createElement("b"); b.textContent = info.tag + " notu: ";
        note.append(b, info.note); note.hidden = false;
      } else note.hidden = true;
    }
  }

  async function fetchRelease(repo) {
    const ctrl = "AbortController" in window ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 6000) : 0;
    try {
      const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
        headers: { Accept: "application/vnd.github+json" }, cache: "no-store", signal: ctrl ? ctrl.signal : undefined
      });
      if (!res.ok) throw new Error("HTTP " + res.status); // 403/429 = rate limit, 404 = henüz release yok
      const data = await res.json();
      if (!data || data.draft || data.prerelease || !TAG_RE.test(data.tag_name || "")) throw new Error("Geçersiz release");
      return { tag: data.tag_name, date: data.published_at || data.created_at || "", note: releaseSummary(data.body) };
    } finally { clearTimeout(timer); }
  }

  function initReleaseCard(card) {
    const repo = card.getAttribute("data-release-repo");
    if (!repo) return;
    const key = "myg.release." + repo;
    const cached = readCache(key);
    // Anında: önbellekteki veya son bilinen sürümü göster.
    renderRelease(card, (cached && cached.info) || htmlFallback(card, repo));
    const now = Date.now();
    if (cached && cached.info && now - (cached.at || 0) < RELEASE_TTL) return;
    if (cached && cached.failedAt && now - cached.failedAt < RELEASE_RETRY) return;
    // Sonra: ilk boyamayı ve sayfa yüklemesini engellemeden, boşta API'yi sorgula.
    const refresh = () => fetchRelease(repo)
      .then(info => { writeCache(key, { info, at: Date.now() }); renderRelease(card, info); })
      .catch(() => writeCache(key, { info: cached && cached.info, at: cached && cached.at, failedAt: Date.now() }));
    if ("requestIdleCallback" in window) requestIdleCallback(refresh, { timeout: 2500 });
    else setTimeout(refresh, 300);
  }

  document.querySelectorAll("[data-release-repo]").forEach(initReleaseCard);

  // İletişim bağlantıları: adresler HTML'de ters yazılı durur, basit e-posta toplayıcılarını zorlaştırır.
  document.querySelectorAll("[data-contact]").forEach(a => {
    const v = (a.getAttribute("data-u") || "").split("").reverse().join("");
    if (!v) return;
    if (a.getAttribute("data-contact") === "mail") { a.href = "mailto:" + v; a.textContent = v; }
    else a.href = "tel:" + v;
  });

  // Ürün ekran görüntüleri: tıklayınca büyük görüntü (oklar / Esc / kaydırma ile gezinme)
  const galleries = document.querySelectorAll("[data-gallery]");
  if (galleries.length && typeof HTMLDialogElement === "function") {
    const box = document.createElement("dialog");
    box.className = "shot-lightbox";
    box.setAttribute("aria-label", "Ekran görüntüsü");
    box.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<button class="lb-close" type="button" aria-label="Kapat">✕</button>' +
      '<button class="lb-prev" type="button" aria-label="Önceki görüntü">‹</button>' +
      '<button class="lb-next" type="button" aria-label="Sonraki görüntü">›</button>';
    document.body.appendChild(box);
    const img = box.querySelector("img"), cap = box.querySelector("figcaption");
    let items = [], index = 0;
    const show = i => {
      index = (i + items.length) % items.length;
      const a = items[index];
      img.src = a.getAttribute("href");
      img.alt = a.querySelector("img").alt;
      cap.textContent = a.dataset.caption || "";
      if (items.length > 1) {
        const n = document.createElement("b");
        n.textContent = (index + 1) + " / " + items.length;
        cap.appendChild(n);
      }
    };
    galleries.forEach(g => {
      const list = Array.from(g.querySelectorAll("[data-gallery-item]"));
      list.forEach((a, i) => a.addEventListener("click", e => {
        e.preventDefault();
        items = list;
        box.toggleAttribute("data-single", list.length < 2);
        show(i);
        box.showModal();
      }));
    });
    box.querySelector(".lb-close").addEventListener("click", () => box.close());
    box.querySelector(".lb-prev").addEventListener("click", () => show(index - 1));
    box.querySelector(".lb-next").addEventListener("click", () => show(index + 1));
    box.addEventListener("click", e => { if (e.target === box) box.close(); });
    box.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft") show(index - 1);
      else if (e.key === "ArrowRight") show(index + 1);
    });
    let touchX = null;
    box.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", e => {
      if (touchX === null || items.length < 2) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      touchX = null;
    });
    box.addEventListener("close", () => { img.removeAttribute("src"); });
  }

  // Installable app / offline support.
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
  }
})();
