# DriveAssistant ve RideR'ı siteye ekle
model: sonnet
max_turns: 40

- `assets/data/apps.json`: mevcut kayıtların bütün alanlarını izleyerek `myg-drive-assistant` (repo `nicewo/MyG.DriveAssistant`, setup `MyG.DriveAssistant-win-Setup.exe`, portable `MyG.DriveAssistant-win-Portable.zip`) ve `myg-rider` (repo `nicewo/MyGRideR`, yalnız APK: `myg-rider.apk`) ekle. İçeriği yerel repoların README'sinden al: `../MyG.DriveAssistant/README.md`, `../MyGRideR/README.md`. DriveAssistant'ın `notice` alanı: parametreler üretici kılavuzlarından derlendi, gerçek sürücüde henüz doğrulanmadı.
- `setup` alanı olmayan kayıt (RideR) `scripts/build-app-pages.py`'de hata vermemeli; Windows indirme düğmesi yerine APK düğmesi çıkmalı.
- Görseller: `../MyG.DriveAssistant/src/MyG.DriveAssistant/bin` altındaki exe ile `MyG.DriveAssistant.exe --smoke <klasör>` ekran PNG'leri üretir; en açıklayıcı 3 tanesini `assets/images/apps/myg-drive-assistant/` altına koy (Pillow varsa webp, yoksa png). RideR için `../MyGRideR/assets/logo.png` ve varsa docs görselleri; ekran görüntüsü yoksa galeri bölümü çıkmasın, uydurma görsel yapma.
- Ana sayfa `index.html`'de yazılım kartları elle yazılı: ikisi için de aynı yapıda kart ekle, sayı/numara etiketlerini düzelt.
- `myg-orkestra` kaydının `notice`, SSS ve `metaDescription` alanlarını düzelt: varsayılan olarak modellerin bilgisayara erişimi yoktur; kullanıcı klasör seçip yazma izni verirse Claude o klasördeki dosyaları onay sormadan değiştirebilir (`../MyG.Orkestra/README.md`).
- `scripts/seo_content_patch.py` dosyasına dokunma.

## Ortak kurallar
- Arayüz metinleri Türkçe, mevcut tema ve stil kaynakları kullanılır. Yeni NuGet paketi yalnız görev açıkça isterse.
- Kayıtlı ayar ve dosya biçimleri geriye uyumlu kalır (yeni alanlar isteğe bağlı).
- Yeni mantık arayüzden ayrı bir sınıfta olur ve test edilir.
- Kullanıcıya görünen yeni özellik README'ye 1-2 satırla eklenir. Uydurma teknik veri (register, sipariş no, arıza kodu) yazılmaz.

## Verify
`python scripts/build-app-pages.py` hatasız biter; üretilen sayfalarda bozuk `<img>` ya da `href` yok (dosyaların varlığını kontrol et).


## Result (2026-12-24 22:02, sonnet)
Local build: 

STATUS: SUCCESS
Files changed: `assets/data/apps.json` (`myg-drive-assistant` ve `myg-rider` eklendi; `myg-orkestra` `notice`, `metaDescription` ve SSS düzeltildi), `scripts/build-app-pages.py` (`setup` isteğe bağlı), `index.html` (008 ve 009 kartları), `apps/myg-drive-assistant/` ve `apps/myg-rider/` (yeni üretilen sayfalar), `apps/index.html`, `sitemap.xml` ve diğer app sayfaları (üretimle yenilendi), `assets/images/apps/myg-drive-assistant/logo.webp`, `assets/images/apps/myg-rider/logo.webp`, `assets/images/myg-drive-assistant-icon.webp`, `assets/images/myg-rider-icon.webp`
Build/Test: `python scripts/build-app-pages.py` hatasız bitti. Üretilen sayfalar ve `index.html` içinde bozuk yerel `src`/`href` yok. RideR sayfasında Windows düğmesi yok, tek APK düğmesi var.
Remaining:
- DriveAssistant ekran görüntüleri yok. `MyG.DriveAssistant.exe --smoke` çalıştırma izni bu oturumda verilmedi. Uydurma görsel koymadım, bu yüzden iki yeni sayfada galeri bölümü çıkmıyor. Hero olarak uygulama logosu kullanıldı. Exe'yi çalıştırıp 3 PNG'yi `shots` alanına eklemek yeterli.
- RideR için gerçek ekran görüntüsü yok. `docs/design/reference.png` bir tasarım referansı olduğu için kullanmadım. Hero olarak `assets/logo.png` var.
- Yeni kartlarda sürüm rozeti (`data-release-repo`) yok, çünkü sürüm etiketi uydurmak istemedim.
- RideR APK'sının GitHub release'inde `myg-rider.apk` adıyla bulunduğunu doğrulamadım.
- RideR ekran kapalıyken kayıt özelliği "donanimda dogrulanmadi" olarak işaretlendi.
- DriveAssistant ve RideR için lisans metni "depodaki dosyalara bakın, lisans iddia edilmiyor" şeklinde yazıldı, çünkü README'lerde lisans bilgisi yok.
