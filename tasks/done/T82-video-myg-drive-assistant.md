---
model: opus
max_turns: 80
---
# MyG Drive Assistant dikey tanıtım filmi

Repo: `D:\Github\MyG.DriveAssistant`. T80 bitmiş olmalı (`tasks/done/T80-video-altyapisi.md`); `scripts/video/render.mjs` yoksa BLOCKED yaz.

- **Görüntüler:** sitede yalnız logo var; gerçek ekranları uygulama kendisi alır (aşağıda).
- **Müzik:** `tech-house`, 126 BPM, drop sihirbazın açıldığı anda.
- **Fikir:** Kanca: kalın bir sürücü kılavuzu masaya düşüyor, "300 sayfa. 6 parametre lazım." (sayfa sayısını yalnız çizim mizahı olarak ver, belirli markaya bağlama). Sonra: markayı seç, uygulamayı seç, motor etiketini gir, bağlantı şeması hazır, parametreler hazır. Sona saklanan an: yaz, geri oku, doğrula ve rapor.
- Hiçbir seri gerçek sürücüde denenmedi: "sahada denendi" deme. Küçük yazıyla "Parametreler kılavuzdan, sahada kontrol edin" 2 sn görünsün. Program motoru çalıştırmaz; öyle gösterme.
- Seçtiğin 3 ekranı `assets/images/apps/myg-drive-assistant/` altına webp olarak da koy ve uygulama sayfasına ekle (şimdi yalnız logo var).

## Nasıl
1. Yalnız şunları oku: `scripts/video/KURALLAR.md`, `scripts/video/README.md`, aşağıdaki görüntüler ve uygulama reposunun README'si. Önceki filmlerden (`scripts/video/films/`) teknik olarak yararlan, ama kanca, tempo, müzik ve sahne düzeni farklı olsun.
2. Senaryoyu `scripts/video/films/myg-drive-assistant/senaryo.md` içine yaz (saniye, görüntü, yazı, ses). Aşağıdaki fikir başlangıç; daha güçlüsünü bulursan onu yap.
3. Filmi üret: `node scripts/video/render.mjs myg-drive-assistant`. Kareleri gör, düzelt.
4. `node scripts/video/publish.mjs myg-drive-assistant`. Paylaşım metnini `scripts/video/films/myg-drive-assistant/paylasim.md` içine yaz: 3 başlık seçeneği (en çok 60 karakter), 2 cümle açıklama, 5-8 etiket.

Uygulama repoları (`D:\Github\...`) salt okunur: orada dosya değiştirme. Eksik ya da bu gece eklenen özelliğin görüntüsü gerekiyorsa uygulamayı kendi görüntü moduyla çalıştır: `dotnet run --project D:\Github\MyG.DriveAssistant\src\MyG.DriveAssistant -- --smoke D:\Github\mygultekin-site\scripts\video\shots\myg-drive-assistant`. Her sürücü ve adım için PNG üretir; hepsine bakma, dosya adından 6-8 tane seç, kullanılmayanları sil.
Alınamayan görüntü için sahte ekran çizme; o özelliği filme koyma.

## Verify
`node scripts/video/render.mjs myg-drive-assistant` hatasız; 40-50 sn, 1080x1920, sesli. `assets/videos/myg-drive-assistant.mp4` ve `.webp` var, `apps/myg-drive-assistant/index.html` içinde video bölümü görünüyor.


## Result (2026-12-24 23:54, opus)
Local build: 

- **Film akışı:** Markasız kalın bir kılavuz masaya düşüyor, ilk karede "300 sayfa. Lazım olan bir liste." yazıyor. Ardından sayfa sayfa arama derdi geliyor. Sihirbaz drop anında (7,62 sn) açılıyor ve üstteki 6 adımlı gösterge sırayla yanıyor: marka/seri → uygulama → motor etiketi → bağlantı şeması → parametreler. Sona saklanan an: yedekle → farkı onayla → yaz → geri oku, doğrula → rapor.
- **Doğruluk:**
  - "Parametreler kılavuzdan, sahada kontrol edin." 2,2 sn görünüyor.
  - Modbus sahnesinde "Görüntü: sürücüsüz simülasyon modu" yazıyor.
  - "Motoru çalıştırmaz" README'deki güvenlik ilkesine dayanıyor; filmde motor dönmüyor, start gösterilmiyor.
  - "Sahada denendi" sözü yok.
- **Ekranlar:** Hepsi gerçek; uygulamanın kendi `--smoke` moduyla alındı. 8 ekran tuttum, kullanılmayan 933 PNG'yi sildim. Karşılaştır ve yazıldı ekranlarındaki yedek yolunda senin Windows kullanıcı klasörün görünüyordu; yalnız o adı küçük bir kutuyla maskeledim, ekranın başka yerine dokunmadım.
- **Sayfa:** 3 webp `assets/data/apps.json` içindeki `shots` listesine eklendi.
- **Hook değişikliği:** Fikirdeki "6 parametre lazım" yerine "Lazım olan bir liste" dedim, çünkü ekranda gerçek liste 24 parametre ve çelişirdi.
- **Netlik:** Uygulama ekranları 1240x820 çözünürlükte geliyor ve büyütme en çok 1,6 kat. Küçük yazılar telefonda okunuyor ama sınırda. Smoke modunda yüksek çözünürlük seçeneği yok.
- **Diğer sayfalar:** `publish.mjs`, `build-app-pages.py` ile diğer uygulama sayfalarını, `apps/index.html` ve `sitemap.xml` dosyasını da yeniden üretti. `git diff` çalıştırma izni olmadığı için bu dosyalarda ne değiştiğine bakamadım; commit'ten önce kontrol etmen gerekiyor.
STATUS: SUCCESS
Files changed: scripts/video/films/myg-drive-assistant/{film.mjs,senaryo.md,paylasim.md}; scripts/video/shots/myg-drive-assistant/ (8 PNG); assets/images/apps/myg-drive-assistant/{01-surucu-secimi,02-baglanti-semasi,03-parametreler}.webp; assets/data/apps.json (shots + publish'in yazdığı video alanı); assets/videos/myg-drive-assistant.{mp4,webp}; apps/myg-drive-assistant/index.html ve publish.mjs'nin yeniden ürettiği diğer apps/*/index.html, apps/index.html, sitemap.xml
Build/Test: `node scripts/video/render.mjs myg-drive-assistant` → "Tamam.", 46.51 sn, 1080x1920, 30 fps, h264 + aac stereo, 4.90 MB, -14.0 LUFS, tepe -5.0 dBTP, kurgu uyarısı yok; `node scripts/video/publish.mjs myg-drive-assistant` → Tamam; sayfada video ve 3 ekran görüntüsü kontrol edildi
Remaining: Kaynak ekranlar 1240x820, büyütme 1,6x ile sınırlı, küçük yazılar telefonda sınırda okunuyor; render sırasında engellemeyen 404 kaynak uyarıları çıktı, incelenmedi; publish'in yeniden yazdığı diğer sayfaların farkına bakılamadı (git diff izni yok); "donanımda doğrulanmadı" (Modbus ekranları simülasyon modu)
