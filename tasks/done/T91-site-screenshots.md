model: sonnet
max_turns: 35
# T91 (2. tur) Yeni ekran görüntülerini siteye ekle (webp + galeri)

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


## Result (2026-12-13 22:13, sonnet)
Local build: 

STATUS: SUCCESS
Files changed: index.html (MYG Electrical galerisinin başına 3 yeni arayüz görüntüsü eklendi; eski PDF/EPLAN görselleri sona kaldı), sw.js (CACHE myg-v15 → myg-v16), assets/images/apps/myg-electrical/{01-sema-editoru,02-cihaz-ozellikleri,03-pompa-istasyonu}.webp ve her birinin -800.webp'i (toplam 6 dosya, 1600×1000 ve 800×500)
Build/Test: Her webp Pillow ile açıldı, boyutlar yazdırıldı. index.html'deki tüm `assets/images/apps/...webp` yolları diskte var. `<div` 150 açılış / 150 kapanış, `<article` 22 / 22. `git status` yalnızca beklenen dosyaları gösteriyor. Pillow `pip --user` ile kuruldu.
Remaining: Yalnızca `myg-electrical` klasörü vardı, diğer slug'lara dokunulmadı. sw.js'te CACHE zaten myg-v15 idi, görevdeki örnekle aynı sürümdü. Bu yüzden v16 yaptım. Galeri dosyası aynı `product-shots-light` bloğunda duruyor. Yeni görüntüler koyu arayüz olduğu için açık arka plan görünümü gözle kontrol edilmedi.
