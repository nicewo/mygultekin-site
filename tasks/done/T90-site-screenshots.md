model: sonnet
max_turns: 35
# T90 Yeni ekran görüntülerini siteye ekle (webp + galeri)

## Girdi
`.screenshots-in/<slug>/` klasörleri (git'e girmez, `claude-runner\run-screenshots.ps1` doldurur). Her klasörde:
- `NN-ad.png` (2x çekilmiş PNG'ler)
- `captions.txt` → her satır `dosya-adı.png | Kısa Türkçe açıklama`
Olası slug'lar ve sitedeki kartları:
| slug | index.html'deki kart |
|---|---|
| `myg-electrical` | `<h3>MYG Electrical</h3>` (product-card, galerisi ZATEN var: `data-gallery="myg-electrical"`) |
| `myg-mobile-monitor` | `<h3>MyG MobileMonitor</h3>` (ücretsiz uygulama / product-card) |
| `realvisionlab` | `<h3>RealVisionLab</h3>` (project-card) |
| `myg-jarvis` | `<h3>MyG JARVIS</h3>` (project-card) |
| `myg-pc-timer-control` | `<h3>MyG PC Timer Control</h3>` (mini-project) |
| `amerika-kamara-firin` | `<h3>Amerika Kamara Fırın</h3>` (mini-project) |
Sadece klasörü OLAN slug'ları işle; olmayanlara dokunma. Hiç klasör yoksa STATUS: BLOCKED ("girdi yok").

## Yapılacaklar
1. Her PNG için `assets/images/apps/<slug>/<ad>.webp` (en fazla 1600 px genişlik) ve `<ad>-800.webp` (800 px genişlik) üret.
   Python + Pillow kullan (`python -c "import PIL"`; yoksa `python -m pip install --user pillow`), kalite 82, `method=6`.
   Oranı koru. PNG'leri repoya KOPYALAMA, sadece webp'ler girsin.
2. index.html'de ilgili karta galeri ekle — mevcut örneği birebir izle: `data-gallery="myg-hmi-vnc-panel"` bloğu
   (`<div class="product-shots" data-gallery="<slug>" ...>`, `<a class="product-shot" ... data-gallery-item data-caption="Uygulama · açıklama">`,
   `<img src=...-800.webp srcset="...-800.webp 800w, ....webp 1600w" sizes="(max-width: 760px) 92vw, 34vw" alt=... width=.. height=.. loading="lazy" decoding="async">`,
   `<span>açıklama</span>`). width/height gerçek 1600'lük webp boyutu olsun.
   - MYG Electrical: yeni galeri AÇMA; mevcut `data-gallery="myg-electrical"` bloğunun BAŞINA yeni arayüz görüntülerini ekle,
     mevcut PDF/EPLAN görsellerini (pdf-sema, eplan-gorunum, pdf-kapak) silmeden sona bırak.
   - product-card (MobileMonitor): galeri, diğer ürün kartlarındaki gibi `project-info` div'inin hemen ARDINDAN, `</article>`'dan önce.
   - project-card (RealVisionLab, JARVIS): aynı yapı; mevcut CSS görseline (`project-visual`) dokunma. Yerleşim bozuluyorsa
     `assets/css/style.css`'te bu kart türü için en küçük ek kuralı yaz.
   - mini-project (PC Timer, Amerika): kart küçük; tek bir küçük önizleme (ilk görüntü) + tıklayınca aynı `data-gallery` ile tüm görüntüler
     açılsın. Diğer görüntüleri `hidden` bağlantılar olarak ekleyebilirsin; önce `assets/js/main.js`'teki galeri kodunun gizli
     öğeleri desteklediğini kontrol et, desteklemiyorsa en küçük değişiklikle destekle.
3. `sw.js` içindeki `CACHE` sürümünü bir artır (ör. myg-v14 → myg-v15) ki kurulu PWA'lar yeni dosyaları alsın.
4. Görsel yolları/başlıklar dışında içerik metinlerini değiştirme.

## Verify
- `python -c` ile oluşturulan her webp'nin açıldığını ve boyutlarını yazdır.
- index.html'deki her yeni `assets/images/apps/...webp` yolunun diskte var olduğunu bir python betiğiyle doğrula.
- `node -e` ile index.html'de açılan/kapanan `<div` ve `<article` sayısının dengeli olduğunu kontrol et.
- `git status`: yalnızca index.html, sw.js, (gerekirse) style.css/main.js ve yeni webp'ler değişmiş olmalı.


## Result (2026-12-13 21:14, sonnet)
Local build: 

Dört slug'ın (MobileMonitor, JARVIS, PC Timer Control, Amerika Kamara Fırın) galerileri `index.html`'e eklendi. Görsellerin açıldığını ve div/article dengesini kontrol ettim ama tarayıcıda açıp bakmadım. Mobile Monitor kartındaki dikey görseller ve mini kartların küçük önizlemesi gözle kontrol edilmedi.
- **Eşleme:** `myg-electrical` ve `realvisionlab` klasörleri yoktu, onlara dokunmadım.
- **Webp'ler:** 10 PNG'den 20 webp üretildi (kalite 82, `method=6`, oran korunmuş). PNG'ler repoya kopyalanmadı.
- **Dar kaynaklar:** Bazı kaynaklar 1600 px'ten dar: `myg-mobile-monitor/01-ana-pencere` 960, `myg-mobile-monitor/02-qr-eslestirme` 840, `myg-jarvis/03-api-ayarlari` 1120. Bunlarda `width`/`height` ve `srcset` gerçek genişliği kullanıyor, 1600w yazmıyor.
- **MobileMonitor:** Galeri `project-info`'dan sonra, `</article>`'dan önce. Görseller dikey olduğu için CSS'e `product-shots-portrait` ekledim; aksi halde 16/10 kırpma görüntüyü bozuyordu.
- **JARVIS:** Galeri ok bağlantısından sonra, `</article>`'dan önce. Görevdeki gibi `project-info`'nun hemen ardına koysam ok bağlantısı üçüncü satıra kayardı. `project-visual`'a dokunmadım.
- **Mini kartlar (PC Timer, Amerika):** İlk görüntü önizleme olarak görünüyor, diğerleri `hidden` bağlantı. `main.js` gizli öğeleri zaten işliyor, bu yüzden dokunmadım. Gizli bağlantılarda da `<img>` var, çünkü lightbox `alt`'ı oradan okuyor.
- **CSS:** `.product-shot[hidden]{display:none}`, `.mini-shots` ve `.product-shots-portrait` kuralları `style.css`'in sonuna eklendi.
- **`sw.js`:** `CACHE` `myg-v14`'ten `myg-v15`'e çıkarıldı.
- **Geçici dosyalar:** Dönüştürme ve doğrulama betikleri `tasks/` altında yazılıp silindi. `tasks/` zaten izlenmeyen klasördü.
STATUS: SUCCESS
Files changed: index.html, sw.js, assets/css/style.css, assets/images/apps/{myg-mobile-monitor,myg-jarvis,myg-pc-timer-control,amerika-kamara-firin}/*.webp (20 yeni dosya)
Build/Test: Pillow ile 20 webp açıldı, boyutlar yazdırıldı. `index.html`'deki 40 `assets/images/apps/...webp` yolunun hepsi diskte var (eksik yok). div açılış/kapanış 150/150, article 22/22. `git status`: yalnızca beklenen dosyalar değişti.
Remaining: `myg-electrical` ve `realvisionlab` klasörleri girdi olarak gelmedi, işlenmedi. Görsel yerleşim tarayıcıda gözle kontrol edilmedi.
