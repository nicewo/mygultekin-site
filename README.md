<div align="center">
  <a href="https://myusufgultekin.web.app/"><img src="./assets/myg-project-banner.svg" alt="MYG PORTFOLIO — MYG Tech" width="100%"></a>
  <p><a href="https://myusufgultekin.web.app/"><img src="https://img.shields.io/badge/LIVE-WEBSITE-16A34A?style=for-the-badge&logo=firebase&logoColor=white" alt="Live website"></a> <img src="https://img.shields.io/badge/HTML5-CSS3-JAVASCRIPT-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="Web technologies"> <img src="https://img.shields.io/badge/FIREBASE-HOSTING-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase"></p>
  <p><a href="https://myusufgultekin.web.app/">MYG TECH</a> · <a href="https://github.com/nicewo">GitHub</a></p>
</div>

---

# MYG — Muhammed Yusuf Gültekin

**Software & Electronics Engineer** — yazılım, gömülü sistemler, elektronik ve endüstriyel otomasyon portfolyosu.

🌐 **Canlı site:** [myusufgultekin.web.app](https://myusufgultekin.web.app) (Firebase Hosting, `main`'e her push'ta otomatik yayın)

> Tek resmi adres Firebase'dir. GitHub Pages kopyası (`nicewo.github.io/mygultekin-site`) açılırsa ziyaretçi otomatik olarak Firebase adresine yönlendirilir.

## İçerik

- **Herkese açık site** (`index.html`) — hakkımda, uzmanlık, projeler, araçlar, iletişim.
- **Ürün kartları:** MYG Electrical (IEC elektrik şeması), MYG HMI VNC Panel (HMI/VNC bağlantı aracı) ve MyG Com Manager (seri port + USB HID terminali) — ücretsiz Windows indirmeleri, sürüm rozetleri GitHub Releases'tan.
- **PWA** — telefona/masaüstüne uygulama olarak kurulur, çevrimdışı açılır.
- **Gizli panel** (`/panel`) — Google girişli, yalnızca yetkili hesap; kendi uygulamalarına kart kısayolları.
- **ops/** — vp100dev için tarayıcı terminali ve VP100 PLC arayüzü kurulum betiği (yayına çıkmaz).

## Marka

| Token | Renk | Kullanım |
|---|---|---|
| Charcoal | `#17191E` | Ana arka plan |
| Burgundy | `#A6193D` | Ana marka vurgusu |
| Parliament Blue | `#234B75` | Teknoloji vurgusu |
| Metallic Grey | `#C2C6CC` | Metin ve logo kontrastı |

Logo: MYG TECH yazı logosu (`myg-tech-logo.svg`), favicon: MG monogram (`myg-monogram.svg`).

## Teknoloji

- Saf HTML5, CSS3, vanilla JavaScript, SVG — derleme adımı yok.
- Firebase Hosting (statik site), Firebase Authentication (Google) + Cloud Firestore (yalnızca panel).
- Service worker (`sw.js`) ile çevrimdışı destek.

## Klasör yapısı

```text
mygultekin-site/
├── index.html              # ana sayfa
├── panel.html              # gizli panel (noindex)
├── 404.html
├── sw.js                   # service worker (CACHE sürümü)
├── manifest.webmanifest    # PWA
├── robots.txt, sitemap.xml
├── favicon.ico
├── firebase.json           # hosting ayarları, başlıklar, ignore listesi
├── .firebaserc             # proje: mygultekin-1ce3f
├── firestore.rules         # panel yetkisi (admins/{uid}) ve kart doğrulaması
├── assets/
│   ├── css/style.css
│   ├── js/main.js          # site: animasyon, menü, sürüm rozeti, iletişim, SW kaydı
│   ├── js/panel.js         # panel: Google giriş + Firestore kartlar
│   ├── js/panel-stats.js   # panel: İstatistik sekmesi
│   ├── js/stats.js         # anonim ziyaret istatistiği (events)
│   ├── images/             # logo, monogram, PWA ikonları, ürün ikonları, og-image.png (1200×630)
│   └── myg-project-banner.svg   # README görseli (yayına çıkmaz)
├── scripts/inject-release.sh    # CI: sürüm rozetini yayın anında günceller
├── ops/vp100dev-web-ssh.sh      # vp100dev terminal + PLC arayüzü kurulumu
├── docs/                   # geliştirme planı (yayına çıkmaz)
└── .github/workflows/firebase-hosting-merge.yml
```

## Yerelde çalıştırma

Site:

```bash
python -m http.server 5500
```

[http://localhost:5500](http://localhost:5500) adresini aç. Panel bu modda çalışmaz; panel için:

```bash
firebase emulators:start --project demo-myg
```

ve `http://127.0.0.1:5000/panel` (auth/firestore emülatörlerine kendiliğinden bağlanır).

## Yayın

`main`'e her push'ta ve her gün 03:17 UTC'de GitHub Actions siteyi Firebase Hosting'e yayınlar
(`.github/workflows/firebase-hosting-merge.yml`). Yayından önce `scripts/inject-release.sh`
MYG Electrical'ın son kararlı sürümünü HTML'deki rozete yazar (commit atmaz). İçerik değişince `sitemap.xml` içindeki `lastmod`'u elle güncelle.

**Firestore kuralları CI ile yayınlanmaz.** `firestore.rules` değişince elle:

```bash
firebase deploy --only firestore:rules
```

İlk kurulum (bir kez):

```bash
npm install -g firebase-tools
firebase login
firebase hosting:sites:create myusufgultekin
```

Firebase konsolunda: **Authentication → Sign-in method → Google** açık, **Authorized domains** listesinde
`myusufgultekin.web.app` var, **Firestore Database** oluşturulmuş (production mode).

### Değişiklik yayınlarken

- **Uygulama eklemek/değiştirmek:** yalnızca `assets/data/apps.json` düzenlenir, görseller `assets/images/apps/<slug>/` altına konur. Ana sayfa kartları, detay sayfaları, `/apps` ve sitemap yayın sırasında `scripts/build-app-pages.py` ile üretilir; bu HTML'leri elle düzenleme.
- CSS/JS değişince `index.html`, `404.html`, `panel.html` ve `sw.js` içindeki `?v=` numarasını artır.
- Kurulu uygulamalara hemen ulaşması için `sw.js` içindeki `CACHE` sürümünü artır.
- `main.js` içindeki `RELEASE_FALLBACK` artık sadece son çare; ara sıra güncellemek yeterli.

### Güvenlik başlıkları

`firebase.json` tüm yanıtlara `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`,
`X-Frame-Options: SAMEORIGIN` ve `frame-ancestors 'self'` CSP'si ekler (HSTS'yi Firebase kendisi ekler).
Firebase Auth kendi giriş sayfasını aynı alan adında iframe içinde açtığı için `SAMEORIGIN` seçildi; `DENY` yapma.

## İstatistik (panel → İstatistik sekmesi)

- `assets/js/stats.js` ana sayfada ve 404'te anonim olay yazar: sayfa görüntüleme, görülen bölüm/ürün kartı, indirme
  (GitHub release linkleri), dış bağlantı ve iletişim tıklaması, galeri açılışı, PWA kurulumu, sayfada kalma süresi ve kaydırma.
- Olaylar Firestore `events` koleksiyonuna REST ile yazılır (SDK yüklenmez). Çerez yok, IP saklanmaz; ziyaretçi kimliği
  tarayıcıda rastgele bir sayıdır. Panelde giriş yapılmış cihazlar, Do Not Track/GPC açık tarayıcılar ve botlar sayılmaz.
- `firestore.rules`: herkes yalnızca **ekleyebilir** (alanlar, türler, boyutlar sıkı; sunucu zamanı zorunlu), sadece yönetici okur/siler.
- Panel ekranı (`assets/js/panel-stats.js`): ziyaretçi/oturum/süre, günlük grafik, kaynak, bölge (saat dilimi), cihaz, işletim sistemi,
  tarayıcı, dil, görülen bölümler, son oturumlar ve uygulama bazında indirmeler (siteden + GitHub release `download_count`, tüm zamanlar).
- Kurallar değişince elle yayınla: `firebase deploy --only firestore:rules --project mygultekin-1ce3f`

## Uygulama olarak kurma (PWA)

Android Chrome → menü → **Uygulamayı yükle**; iPhone Safari → Paylaş → **Ana Ekrana Ekle**.

## Gizli panel

- Giriş: footer'daki **"DESIGNED & BUILT WITH PURPOSE."** yazısına 2 saniye içinde 5 kez dokun, doğrudan `/panel`,
  veya bu cihazda daha önce yönetici girişi yapıldıysa menüdeki **Panel** bağlantısı.
- Google ile giriş yapılır; yetki `firestore.rules` ile sunucu tarafında kontrol edilir. Sayfanın gizli olması güvenlik değildir.
- İlk girişte panel hesabın **UID**'sini gösterir. Firebase konsolunda **Firestore → `admins`** koleksiyonuna belge kimliği bu UID olan boş bir belge ekle. Admin kaydı koddan yazılamaz.
- Panel ayarları `/__/firebase/init.json` adresinden alır; repoda API anahtarı yoktur.
- Kartlar Firestore `apps` koleksiyonunda durur (başlık, etiket, açıklama, `https://`/`http://`/`ssh://` adres, kopyalanacak komut). **Kartlara şifre veya anahtar yazılmaz**; kurallar fazladan alanı ve `javascript:` gibi adresleri reddeder.

## vp100dev web terminali ve PLC arayüzü

`ops/vp100dev-web-ssh.sh`, vp100dev üzerinde `ttyd` (tarayıcı terminali, tmux oturumu), Caddy ve Tailscale Funnel kurar:

| Adres | Zincir | Koruma |
|---|---|---|
| `https://vp100dev.<tailnet>.ts.net` | Funnel → Caddy `127.0.0.1:8082` → ttyd `127.0.0.1:7681` | Basic Auth + oturum çerezi |
| `https://vp100dev.<tailnet>.ts.net:8443` | Funnel → Caddy `127.0.0.1:8081` → VPRuntime `127.0.0.1:8080` | Basic Auth + oturum çerezi |

- **Funnel adresi internete açıktır** (telefonda Tailscale gerekmez). `*.ts.net` adresleri sertifika kayıtlarında herkese görünür, bu yüzden iki servis de kullanıcı adı + şifre ister.
- iOS Safari WebSocket isteğinde Basic Auth göndermediği için, şifreyle girişten sonra Caddy `HttpOnly; Secure` bir `vpauth` çerezi verir (30 gün). `/ws` ve `/token` bu çerezle açılır; diğer her yol şifre ister.
- Şifre ve çerez anahtarı ilk kurulumda rastgele üretilir, `/etc/vp100dev-web/web.env` (root, 600) dosyasında durur; ttyd'nin komut satırına veya ortamına girmez. Şifre kurulum sonunda bir kez gösterilir. Yeni şifre (eski çerezler de geçersiz olur): `sudo rm /etc/vp100dev-web/web.env` ve betiği yeniden çalıştır.
- Betik, Funnel'ı açmadan önce iki proxy'nin de şifresiz 401 döndüğünü kontrol eder; dönmezse durur.
- Sadece Tailscale ağına açmak için: `FUNNEL=0 bash vp100dev-web-ssh.sh`. Runtime farklı porttaysa: `VP_PORT=<port>`.
- `ops/` klasörü yayına çıkmaz.

## Lisans

Kaynak kod MIT lisanslıdır. MYG adı ve logosu, kişisel kimlik, fotoğraflar, proje adları, portfolyo metinleri ve diğer kişisel/marka materyalleri bu lisansla yeniden kullanıma açılmaz. Bkz. [LICENSE](LICENSE).

---

Built by **Muhammed Yusuf Gültekin**.
