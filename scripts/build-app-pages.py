#!/usr/bin/env python3
"""Sitedeki tum uygulama icerigini assets/data/apps.json'dan statik HTML olarak uretir.

Uretilenler:
  index.html              ana sayfadaki uygulama kartlari (apps:start / apps:end arasi) ve JSON-LD kayitlari
  apps/<slug>/index.html  her gorunur uygulama icin tam statik sayfa (JSON-LD + SSS dahil)
  apps/index.html         tum uygulamalarin listelendigi /apps sayfasi
  sitemap.xml             ana sayfa + /apps + uygulama sayfalari

Sayfalar arama motorlari icin JavaScript'siz okunur. assets/js/app-detail.js yalnizca
galeriyi ve GitHub'daki son surum bilgisini doldurur, icerigi yeniden cizmez.
CI (GitHub Actions) yayindan once bu betigi calistirir; panelden apps.json duzenlemek yeterlidir.

Kart alanlari: name, icon, cardDescription, cardTags, cardNote (istege bagli not), shots (ilk 3'u kartta).
shots ogesi: [dosya, aciklama, etiket, kirpma]; kirpma istege bagli CSS object-position'dir ("50% 42%").
Yaninda <ad>-800.webp varsa kartta kucuk boy olarak kullanilir.

Kullanim:  python3 scripts/build-app-pages.py
"""
import html
import json
import re
import struct
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://myusufgultekin.web.app"
AUTHOR = {"@type": "Person", "@id": SITE + "/#person", "name": "Muhammed Yusuf Gültekin", "url": SITE + "/"}
CSS_VERSION = "7"
JS_VERSION = "4"
MAIN_JS = "/assets/js/main.js?v=12"

e = lambda v: html.escape(str(v if v is not None else ""), quote=True)


def asset(app, path):
    if path.startswith("/"):
        return path
    return f"/assets/images/apps/{app.get('imageDir') or app['slug']}/{path}"


def page_url(slug):
    return f"{SITE}/apps/{slug}"


def json_ld(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


def setup_url(app, key):
    return f"https://github.com/{app['repo']}/releases/latest/download/{quote(app[key])}"


def head(title, description, url, image, ld, robots="index,follow,max-image-preview:large"):
    return f"""<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#111013">
<title>{e(title)}</title>
<meta name="description" content="{e(description)}">
<meta name="robots" content="{robots}">
<link rel="canonical" href="{e(url)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="MYG TECH">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(description)}">
<meta property="og:url" content="{e(url)}">
<meta property="og:image" content="{e(image)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(title)}">
<meta name="twitter:description" content="{e(description)}">
<meta name="twitter:image" content="{e(image)}">
<link rel="icon" href="/favicon.ico">
<link rel="icon" type="image/svg+xml" href="/assets/images/favicon.svg">
<link rel="stylesheet" href="/assets/css/app-detail.css?v={CSS_VERSION}">
<script type="application/ld+json">{json_ld(ld)}</script>
</head>
<body>
<canvas id="network" aria-hidden="true"></canvas>
"""


def header(github_url):
    return f"""<header class="app-header">
<a href="/" aria-label="MYG TECH ana sayfa"><img src="/assets/images/myg-tech-logo.svg" alt="MYG Tech"></a>
<nav class="app-nav"><a href="/">Portfolyo</a><a href="/apps">Tüm uygulamalar</a><a href="{e(github_url)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a></nav>
</header>
"""


FOOTER = """<footer class="app-footer"><a href="/">MYG TECH — ANA SAYFA ↗</a><span>SOFTWARE / ELECTRONICS / AUTOMATION</span><span>© MYG TECH</span></footer>
"""

MODAL = """<div class="image-modal" hidden aria-modal="true" role="dialog" aria-label="Uygulama görseli"><div class="modal-inner"><div class="modal-top"><span class="modal-counter">1 / 1</span><button class="modal-close" type="button" aria-label="Kapat">×</button></div><button class="modal-arrow modal-prev" type="button" aria-label="Önceki">‹</button><div class="modal-stage"><img alt=""></div><button class="modal-arrow modal-next" type="button" aria-label="Sonraki">›</button><div class="modal-thumbs"></div></div></div>
"""


def section(no, eyebrow, title, lead, body):
    lead_html = f"<p>{e(lead)}</p>" if lead else ""
    return (f'<section class="section"><div class="section-head"><div><div class="eyebrow">{no:02d} / {e(eyebrow)}</div>'
            f'<h2>{e(title)}</h2></div>{lead_html}</div>{body}</section>\n')


def video_section(app, video):
    """Hero'dan sonra dikey (9:16) tanitim videosu bolumu. apps.json'da `video` alani varsa uretilir."""
    title = video.get("title") or f"{app['name']} tanıtım videosu"
    poster = f' poster="{e(video["poster"])}"' if video.get("poster") else ""
    secs = video.get("seconds")
    note = f"<small>Süre: yaklaşık {e(secs)} sn</small>" if secs else ""
    return (f'<section class="app-video" aria-label="{e(title)}"><div class="app-video-frame">'
            f'<video controls playsinline preload="none"{poster} aria-label="{e(title)}">'
            f'<source src="{e(video["src"])}" type="video/mp4"></video></div>'
            f'<div class="app-video-text"><div class="eyebrow">VIDEO</div><h2>{e(title)}</h2>{note}</div></section>\n')


def video_object(app, video, url, hero):
    vo = {"@type": "VideoObject", "@id": url + "#video", "name": video.get("title") or f"{app['name']} tanıtım videosu",
          "description": app["description"], "contentUrl": SITE + video["src"],
          "thumbnailUrl": SITE + (video.get("poster") or hero), "inLanguage": "tr-TR",
          "author": AUTHOR}
    if video.get("uploadDate"):
        vo["uploadDate"] = video["uploadDate"]
    if video.get("seconds"):
        vo["duration"] = f"PT{int(video['seconds'])}S"
    return vo


def app_page(app, all_apps):
    slug, name, repo = app["slug"], app["name"], app["repo"]
    url = page_url(slug)
    title = app.get("seoTitle") or f"{name} | MYG TECH"
    desc = app.get("metaDescription") or app["description"]
    hero = asset(app, app["hero"])
    faq = app.get("faq") or []
    about = app.get("about") or []

    software = {
        "@type": "SoftwareApplication", "@id": url + "#software", "name": name,
        "description": app["description"], "url": url, "image": SITE + hero,
        "screenshot": [SITE + asset(app, s[0]) for s in app.get("shots", [])],
        "applicationCategory": app.get("schemaCategory", "UtilitiesApplication"),
        "operatingSystem": app.get("os", "Windows 10/11 (x64)"),
        "inLanguage": "tr-TR", "isAccessibleForFree": True,
        "offers": {"@type": "Offer", "price": "0", "priceCurrency": "TRY"},
        "author": AUTHOR,
        "downloadUrl": setup_url(app, "setup" if app.get("setup") else "apk"),
        "codeRepository": f"https://github.com/{repo}",
        "softwareRequirements": "; ".join(app.get("requirements", [])),
    }
    graph = [software, {
        "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Ana Sayfa", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Uygulamalar", "item": SITE + "/apps"},
            {"@type": "ListItem", "position": 3, "name": name, "item": url}]}]
    if faq:
        graph.append({"@type": "FAQPage", "@id": url + "#faq", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]})

    apk_btn = (f'<a class="app-btn secondary" data-apk-download href="{e(setup_url(app, "apk"))}">Android APK indir ↓</a>'
               if app.get("apk") else "")
    setup_btn = (f'<a class="app-btn" data-setup-download href="{e(setup_url(app, "setup"))}">Windows kurulumunu indir ↓</a>'
                 if app.get("setup") else "")
    if not app.get("setup"):
        apk_btn = apk_btn.replace("app-btn secondary", "app-btn", 1)
    dl_btns = setup_btn + apk_btn
    tags = "".join(f'<span class="trust-chip">{e(t)}</span>' for t in app.get("tags", []))

    video = app.get("video")
    if video and video.get("src"):
        graph.append(video_object(app, video, url, hero))

    out = [head(title, desc, url, SITE + hero, {"@context": "https://schema.org", "@graph": graph}),
           header(f"https://github.com/{repo}")]
    out.append(f'<main class="app-wrap" id="app-content" data-repo="{e(repo)}" data-setup="{e(app.get("setup", ""))}" data-apk="{e(app.get("apk", ""))}">\n')
    out.append(f'<nav class="crumb" aria-label="Konum"><a href="/">MYG TECH</a> / <a href="/apps">UYGULAMALAR</a> / {e(app["category"])}</nav>\n')
    out.append(f'<section class="app-hero"><div><div class="app-kicker">{e(app["kicker"])}</div><h1>{app["title"]}<em>.</em></h1>'
               f'<p class="app-lead">{e(app["description"])}</p>'
               f'<div class="app-actions">{dl_btns}<a class="app-btn secondary" href="https://github.com/{e(repo)}" target="_blank" rel="noopener noreferrer">Kaynak kodu / GitHub ↗</a></div>'
               f'<div class="trust-row"><span class="trust-chip"><b>ÜCRETSİZ</b> İNDİRME</span>{tags}</div></div>'
               f'<div class="app-visual"><img src="{e(hero)}" alt="{e(app["heroAlt"])}" fetchpriority="high"><div class="visual-label"><span>{e(app["visualLabel"])}</span><span>MYG TECH / PRODUCT</span></div></div></section>\n')

    if video and video.get("src"):
        out.append(video_section(app, video))

    n = 1
    if about:
        paras = "".join(f"<p>{e(p)}</p>" for p in about)
        out.append(section(n, "OVERVIEW", app.get("aboutTitle") or f"{name} nedir?", None, f'<div class="about-text">{paras}</div>'))
        n += 1

    features = "".join(f'<article class="feature"><small>{i:02d} / FEATURE</small><h3>{e(f[0])}</h3><p>{e(f[1])}</p></article>'
                       for i, f in enumerate(app.get("features", []), 1))
    out.append(section(n, "CAPABILITIES", "Hangi işi kolaylaştırır?", app.get("notice"), f'<div class="feature-grid">{features}</div>'))
    n += 1

    shots = "".join(
        f'<a class="screen" href="{e(asset(app, s[0]))}" data-shot data-alt="{e(s[1])}"><img src="{e(asset(app, s[0]))}" '
        f'alt="{e(name + " — " + s[1])}" loading="{"eager" if i < 2 else "lazy"}" decoding="async">'
        f'<span><b>{e(s[1])}</b><i>{e(s[2] if len(s) > 2 else "UYGULAMA İÇİ")} ↗</i></span></a>'
        for i, s in enumerate(app.get("shots", [])))
    if shots:
        out.append(section(n, "IN THE APP", "Ekran görüntüleri",
                           app.get("shotsNote") or "Uygulamanın gerçek ekranları. Görsele tıklayarak büyütebilir, sağ-sol oklarıyla diğer görüntülere geçebilirsin.",
                           f'<div class="screens">{shots}</div>'))
        n += 1

    li = lambda items: "".join(f"<li>{e(x)}</li>" for x in items)
    out.append(section(n, "USE CASES", "Kimler için?", "Örnek kullanım alanları ve gerekli sistem koşulları.",
                       f'<div class="details-grid"><div class="detail-block"><h3>Örnek kullanım alanları</h3><ul>{li(app.get("audience", []))}</ul></div>'
                       f'<div class="detail-block"><h3>Sistem gereksinimleri</h3><ul>{li(app.get("requirements", []))}</ul></div></div>'))
    n += 1

    if faq:
        items = "".join(f'<details class="faq-item"{" open" if i == 0 else ""}><summary>{e(q)}</summary><p>{e(a)}</p></details>'
                        for i, (q, a) in enumerate(faq))
        out.append(section(n, "FAQ", "Sık sorulan sorular", None, f'<div class="faq-list" id="sss">{items}</div>'))
        n += 1

    out.append(section(n, "RELEASE", "Güncel sürüm", None,
                       f'<div class="release-box"><div><div class="eyebrow">LATEST STABLE RELEASE</div><h3>{e(name)}</h3>'
                       f'<p data-release-status>Son sürüm ve yayın notları GitHub Releases üzerinden yayınlanır.</p>'
                       f'<p>Yayın tarihi: <span data-release-date>—</span></p><pre class="release-notes" data-release-notes hidden></pre>'
                       f'<a class="app-btn secondary" data-release-link href="https://github.com/{e(repo)}/releases/latest" target="_blank" rel="noopener noreferrer">Tüm sürümleri gör ↗</a></div>'
                       f'<div><div class="release-version" data-version>GitHub</div><div class="release-date">LATEST VERSION</div></div></div>'))
    n += 1

    license_link = (f'<a href="{e(app["licenseUrl"])}" target="_blank" rel="noopener noreferrer">Lisansı incele ↗</a>'
                    if app.get("licenseUrl") else "")
    out.append(section(n, "TRANSPARENCY", "İndirme ve lisans",
                       "Kurulum dosyası, kaynak kodu ve lisans bilgileri doğrudan ilgili GitHub deposuna bağlıdır.",
                       f'<div class="trust-panel"><article class="trust-card"><b>Ücretsiz indirme</b><p>Bu sayfadan sunulan son yayın paketi ücretsiz olarak indirilebilir.</p></article>'
                       f'<article class="trust-card"><b>Lisans bilgisi</b><p>{e(app.get("license", ""))}</p>{license_link}</article>'
                       f'<article class="trust-card"><b>Kaynak ve sürüm geçmişi</b><p>Kaynak kodu, yayın dosyaları ve sürüm geçmişi GitHub deposunda incelenebilir.</p>'
                       f'<a href="https://github.com/{e(repo)}" target="_blank" rel="noopener noreferrer">Depoyu aç ↗</a></article></div>'))
    n += 1

    others = [a for a in all_apps if a["slug"] != slug]
    other_links = "".join(f'<a class="trust-card related-card" href="/apps/{e(a["slug"])}"><b>{e(a["name"])}</b><p>{e(a.get("cardDescription", ""))}</p></a>'
                          for a in others)
    out.append(section(n, "MORE", "Diğer ücretsiz uygulamalar", None, f'<div class="trust-panel">{other_links}</div>'))

    out.append(f'<section class="section"><div class="release-box"><div><div class="eyebrow">DOWNLOAD / {e(app["category"])}</div><h3>Kullanmaya başla.</h3>'
               f'<p>Kurulum dosyasını son yayın sayfasından indir. Kurulum ve sürüm notları için GitHub deposunu inceleyebilirsin.</p></div>'
               f'<div class="app-actions">{dl_btns}</div></div></section>\n')
    out.append("</main>\n")
    out.append(FOOTER + MODAL)
    out.append(f'<script src="{MAIN_JS}"></script>\n<script src="/assets/js/app-detail.js?v={JS_VERSION}"></script>\n</body></html>\n')
    return "".join(out)


def apps_index(apps):
    url = SITE + "/apps"
    title = "Ücretsiz Windows Mühendislik ve Otomasyon Yazılımları | MYG TECH"
    desc = ("Elektrik şema çizimi, Modbus RTU test, HMI VNC erişimi, Android ikinci ekran, malzeme talep formu ve "
            "endüstriyel görüntü işleme için ücretsiz Windows uygulamaları.")
    entries = [{"path": f"/apps/{a['slug']}", "name": a["name"], "card": a.get("cardDescription", ""),
                "icon": a.get("icon", "")} for a in apps]
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "@id": url + "#page", "url": url, "name": title, "description": desc,
         "inLanguage": "tr-TR", "author": AUTHOR},
        {"@type": "ItemList", "itemListElement": [
            {"@type": "ListItem", "position": i, "url": SITE + x["path"], "name": x["name"]} for i, x in enumerate(entries, 1)]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Ana Sayfa", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Uygulamalar", "item": url}]}]}
    cards = "".join(
        f'<a class="feature app-card" href="{e(x["path"])}">'
        + (f'<img src="{e(x["icon"])}" alt="" width="48" height="48" loading="lazy">' if x["icon"] else "")
        + f'<h3>{e(x["name"])}</h3><p>{e(x["card"])}</p><small>DETAYLAR ↗</small></a>' for x in entries)
    out = [head(title, desc, url, SITE + "/assets/images/og-image.png", ld), header("https://github.com/nicewo")]
    out.append('<main class="app-wrap">\n<nav class="crumb" aria-label="Konum"><a href="/">MYG TECH</a> / UYGULAMALAR</nav>\n')
    out.append('<section class="app-hero apps-hero"><div><div class="app-kicker">MYG SOFTWARE / ÜCRETSİZ UYGULAMALAR</div>'
               '<h1>Ücretsiz<br>uygulamalar<em>.</em></h1>'
               f'<p class="app-lead">{e(desc)} Hepsi sahada karşılaşılan gerçek ihtiyaçlardan doğdu; kurulum dosyaları ve kaynak kodları GitHub üzerinden yayınlanır.</p></div></section>\n')
    out.append(f'<section class="section"><div class="feature-grid">{cards}</div></section>\n</main>\n')
    out.append(FOOTER + f'<script src="{MAIN_JS}"></script>\n</body></html>\n')
    return "".join(out)


def sitemap(apps, lastmod):
    paths = ["/", "/apps"] + [f"/apps/{a['slug']}" for a in apps]
    urls = "".join(f"  <url>\n    <loc>{SITE}{p}</loc>\n    <lastmod>{lastmod}</lastmod>\n  </url>\n" for p in paths)
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n'


def webp_size(path):
    """WebP genislik/yukseklik (CI'da ek paket gerekmesin diye baslik elle okunur)."""
    b = path.read_bytes()[:30]
    kind = b[12:16]
    if kind == b"VP8 ":
        w, h = struct.unpack("<HH", b[26:30])
        return w & 0x3FFF, h & 0x3FFF
    if kind == b"VP8L":
        bits = struct.unpack("<I", b[21:25])[0]
        return (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
    if kind == b"VP8X":
        return int.from_bytes(b[24:27], "little") + 1, int.from_bytes(b[27:30], "little") + 1
    raise SystemExit(f"WebP okunamadi: {path}")


def card_shot(app, shot):
    src = asset(app, shot[0])
    file = ROOT / src.lstrip("/")
    if not file.is_file():
        raise SystemExit(f"{app['slug']}: gorsel yok: {src}")
    w, h = webp_size(file)
    small = src.rsplit(".", 1)[0] + "-800.webp"
    if (ROOT / small.lstrip("/")).is_file():
        img = f'src="{e(small)}" srcset="{e(small)} 800w, {e(src)} {w}w" sizes="(max-width: 760px) 42vw, 18vw"'
    else:
        img = f'src="{e(src)}"'
    pos = f' style="object-position:{e(shot[3])}"' if len(shot) > 3 and shot[3] else ""
    return f"""            <a class="product-shot" href="{e(src)}" data-gallery-item data-caption="{e(app['name'])} · {e(shot[1])}">
              <img {img}{pos} alt="{e(app['name'])} ekran görüntüsü: {e(shot[1])}" width="{w}" height="{h}" loading="lazy" decoding="async">
              <span>{e(shot[1])}</span>
            </a>
"""


def home_card(app, no, release):
    slug, name, repo = e(app["slug"]), e(app["name"]), e(app["repo"])
    tag, date = release
    downloads = [(app.get("setup"), "Windows" if app.get("apk") else "Setup"), (app.get("portable"), "Portable"),
                 (app.get("apk"), "Android APK" if app.get("setup") else "APK")]
    actions = ""
    for file, label in downloads:
        if file:
            url = f"https://github.com/{repo}/releases/latest/download/{quote(file)}"
            first = not actions
            actions += (f'            <a class="software-action{" software-primary" if first else ""}" href="{url}"'
                        f'{" data-download" if first else ""}>{label} <b>↓</b></a>\n')
    tags = "".join(f"<span>{e(t)}</span>" for t in app.get("cardTags") or app.get("tags", []))
    note = f'          <div class="software-note">{e(app["cardNote"])}</div>\n' if app.get("cardNote") else ""
    shots = "".join(card_shot(app, s) for s in app.get("shots", [])[:3])
    if shots:
        shots = (f'          <div class="product-shots app-card-shots" data-gallery="{slug}" aria-label="{name} ekran görüntüleri">\n'
                 f'{shots}          </div>\n')
    return f"""        <article class="software-card" id="{slug}" data-release-repo="{repo}" data-release-date="{e(date)}">
          <div class="software-card-head">
            <img class="software-icon" src="{e(app.get("icon", ""))}" alt="{name}" width="64" height="64" loading="lazy">
            <div class="software-title"><div class="software-overline">MYG PRODUCT / {no:03d} <span class="software-free">FREE</span></div><h3><a class="software-link" href="/apps/{slug}">{name}</a></h3><div class="software-version release-badge" data-release-version>SON SÜRÜM <b data-release-tag>{e(tag)}</b></div></div>
          </div>
          <p>{e(app.get("cardDescription") or app["description"])}</p>
          <div class="software-tags">{tags}</div>
          <div class="software-actions">
{actions}            <a class="software-action" href="https://github.com/{repo}" target="_blank" rel="noreferrer">GitHub <b>↗</b></a>
            <a class="software-action software-detail" href="/apps/{slug}">{"Detaylar ve video" if app.get("video") else "Detaylar"} <b>↗</b></a>
          </div>
{note}{shots}        </article>
"""


def home_page(text, apps):
    """index.html icindeki kartlari ve SoftwareApplication JSON-LD kayitlarini yeniler; gerisine dokunmaz."""
    block = re.search(r"(<!-- apps:start[^\n]*-->\n).*?([ \t]*<!-- apps:end -->)", text, re.S)
    if not block:
        raise SystemExit("index.html: apps:start / apps:end isaretleri bulunamadi")
    # Son bilinen surum korunur; inject-release.sh yayinda gunceller, API kapaliysa bu deger kalir.
    known = {}
    for m in re.finditer(r'<article\b[^>]*data-release-repo="([^"]+)" data-release-date="([^"]*)".*?data-release-tag>([^<]*)<', block[0], re.S):
        known[m[1]] = (m[3], m[2])
    cards = "".join(home_card(a, i, known.get(a["repo"], ("GitHub", ""))) for i, a in enumerate(apps, 1))
    text = text[:block.start()] + block[1] + cards + block[2] + text[block.end():]

    ld = re.search(r'(<script type="application/ld\+json">)(.*?)(</script>)', text, re.S)
    data = json.loads(ld[2])
    data["@graph"] = [n for n in data["@graph"] if n.get("@type") != "SoftwareApplication"] + [{
        "@type": "SoftwareApplication", "@id": page_url(a["slug"]) + "#software", "name": a["name"],
        "description": a["description"], "url": page_url(a["slug"]), "image": SITE + asset(a, a["hero"]),
        "applicationCategory": a.get("schemaCategory", "UtilitiesApplication"),
        "operatingSystem": a.get("os", "Windows 10/11 (x64)"), "inLanguage": "tr-TR", "isAccessibleForFree": True,
        "offers": {"@type": "Offer", "price": "0", "priceCurrency": "TRY"},
        "author": {"@id": AUTHOR["@id"]}, "downloadUrl": page_url(a["slug"])} for a in apps]
    body = json.dumps(data, ensure_ascii=False, indent=2).replace("</", "<\\/")
    return text[:ld.start(2)] + "\n" + body + "\n  " + text[ld.end(2):]


def main():
    db = json.loads((ROOT / "assets/data/apps.json").read_text(encoding="utf-8"))
    apps = sorted([a for a in db["apps"] if a.get("visible", True)], key=lambda a: a.get("order", 999))
    for app in apps:
        target = ROOT / "apps" / app["slug"] / "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(app_page(app, apps), encoding="utf-8")
        print("yazildi:", target.relative_to(ROOT))
    (ROOT / "apps/index.html").write_text(apps_index(apps), encoding="utf-8")
    print("yazildi: apps/index.html")
    home = ROOT / "index.html"
    home.write_text(home_page(home.read_text(encoding="utf-8"), apps), encoding="utf-8")
    print("yazildi: index.html (uygulama kartlari)")
    (ROOT / "sitemap.xml").write_text(sitemap(apps, db.get("updated", "")), encoding="utf-8")
    print("yazildi: sitemap.xml")


if __name__ == "__main__":
    main()
