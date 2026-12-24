# Uygulama sayfalarına dikey video alanı
model: sonnet
max_turns: 30

Videolar sonra eklenecek; şimdi yalnız altyapı.
- `apps.json` kaydına isteğe bağlı `video` alanı: `{ "src": "/assets/videos/<slug>.mp4", "poster": "/assets/videos/<slug>.webp", "title": "...", "seconds": 20 }`.
- `scripts/build-app-pages.py`: alan varsa sayfada hero'dan sonra dikey (9:16) video bölümü; `<video controls playsinline preload="none" poster>`; masaüstünde en çok 360 px genişlik ve yanında kısa metin, telefonda ortada tam genişliğe yakın. Ayrıca JSON-LD `VideoObject`. `EXTRA_PAGES`'deki VisionQC sayfası için de aynı bölüm elle eklenebilecek şekilde küçük bir yorum işareti bırak.
- Alan yoksa sayfa bugünküyle birebir aynı kalır. Şimdi hiçbir kayda `video` ekleme.
- CSS mevcut değişkenlerle, `firebase.json`'da mp4 için uzun önbellek başlığı. `sw.js` videoları önbelleğe almamalı.

## Ortak kurallar
- Arayüz metinleri Türkçe, mevcut tema ve stil kaynakları kullanılır. Yeni NuGet paketi yalnız görev açıkça isterse.
- Kayıtlı ayar ve dosya biçimleri geriye uyumlu kalır (yeni alanlar isteğe bağlı).
- Yeni mantık arayüzden ayrı bir sınıfta olur ve test edilir.
- Kullanıcıya görünen yeni özellik README'ye 1-2 satırla eklenir. Uydurma teknik veri (register, sipariş no, arıza kodu) yazılmaz.

## Verify
`python scripts/build-app-pages.py` hatasız biter; üretilen sayfalarda bozuk `<img>` ya da `href` yok (dosyaların varlığını kontrol et).
