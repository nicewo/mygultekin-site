---
model: opus
max_turns: 80
---
# MYG RideR dikey tanıtım filmi

Repo: `D:\Github\MyGRideR`. T80 bitmiş olmalı (`tasks/done/T80-video-altyapisi.md`); `scripts/video/render.mjs` yoksa BLOCKED yaz.

- **Görüntüler:** `scripts/video/shots/myg-rider/` HAZIR: uygulamanın emülatörde alınmış gerçek ekranları (1080x2400) ve iki gerçek ekran kaydı: `gosterge-60sn.mp4` (hız göstergesi canlı), `harita-25sn.mp4` (harita ve rota izi). Kayıtlar düşük kare hızlı; gerekirse hızlandır ya da kareler arasında yumuşat. GPS verisi benzetimdir.
- Kadraja alma: üstteki "0/6 UYDU" ve "K 0°" (emülatör verisi), en alttaki kesik "Fotoğra" / "Sesli" düğmeleri. Haritada "© OpenStreetMap contributors" yazısı görünür kalsın.
- `01`, `03`, `04` ve `05` görüntülerini `assets/images/apps/myg-rider/` altına webp olarak da koy ve uygulama sayfasına ekle (şimdi yalnız logo var).
- **Müzik:** `rock-elektronik`, 140 BPM, motor devri gibi yükselen giriş.
- **Fikir:** Kanca: gaz açılıyor, "Telefonun gösterge paneli olsa?" Hız, harita, rota kaydı. Sona saklanan an: bitmiş sürüşün haritadaki izi ve GPX paylaşımı.
- Sürerken telefona bakmayı ya da hız yapmayı özendirme; gerçek sürüşte doğrulandığını söyleme.

## Nasıl
1. Yalnız şunları oku: `scripts/video/KURALLAR.md`, `scripts/video/README.md`, aşağıdaki görüntüler ve uygulama reposunun README'si. Önceki filmlerden (`scripts/video/films/`) teknik olarak yararlan, ama kanca, tempo, müzik ve sahne düzeni farklı olsun.
2. Senaryoyu `scripts/video/films/myg-rider/senaryo.md` içine yaz (saniye, görüntü, yazı, ses). Aşağıdaki fikir başlangıç; daha güçlüsünü bulursan onu yap.
3. Filmi üret: `node scripts/video/render.mjs myg-rider`. Kareleri gör, düzelt.
4. `node scripts/video/publish.mjs myg-rider`. Paylaşım metnini `scripts/video/films/myg-rider/paylasim.md` içine yaz: 3 başlık seçeneği (en çok 60 karakter), 2 cümle açıklama, 5-8 etiket.

Uygulama reposu (`D:\Github\MyGRideR`) salt okunur: orada dosya değiştirme. Telefon, adb ya da emülatör KULLANMA; hazır görüntüler yeterli.
Alınamayan görüntü için sahte ekran çizme; o özelliği filme koyma.

## Verify
`node scripts/video/render.mjs myg-rider` hatasız; 40-50 sn, 1080x1920, sesli. `assets/videos/myg-rider.mp4` ve `.webp` var, `apps/myg-rider/index.html` içinde video bölümü görünüyor.


## Result (2026-12-25 01:21, opus)
Local build: 

- Paylaşım sayfasında Drive, Gmail gibi başka uygulamaların simgeleri kadraj dışında.
- Ekran sahnelerinde altta "Emülatör · benzetim GPS verisi" yazıyor.
- "BAŞLAT'a bas, gözün yolda" yazısı sürerken telefona bakmamayı söylüyor; gerçek sürüşte doğrulandığına dair söz yok.
- Fotoğraf ve sesli komut için hazır görüntü olmadığından bu özellikler filmde yok.
**Ekran kayıtları:** saniyede 5 kare çıkarılıp gösterge 1,5x, harita 2,5x hızlandırıldı; kareler arasında kısa geçiş var. Kırpılmış kareleri film her üretimde `scripts/video/out/myg-rider-kare/` altına kendisi çıkarıyor; bu klasör git'e girmiyor.
**Site:**
- `01`, `03`, `04` ve `05` ekranları webp olarak eklendi ve sayfada "EMÜLATÖR · BENZETİM GPS" etiketiyle görünüyor.
- Site görselleri kırpılmadı, ekranın tamamı; yani "0/6 UYDU" sitede görünüyor. Kırpılmasını istersen söyle.
- `publish.mjs` video bölümünü yazdı. Bu sırada sayfa üreticisi diğer uygulama sayfalarını, `apps/index.html` ve `sitemap.xml`'i de yeniden yazdı. İçeriklerinin değişmemesini bekliyorum ama `git status` komutu izin gerektirdiği için kontrol edemedim.
- `publish.mjs` ilk çalıştırmada başarılı oldu, ama `--dry` denemesi yapmadan doğrudan yayınladım; README önce `--dry` ile denemeyi öneriyor.
**Bilinmeyen:** Render sırasında 5 tane "404 Not Found" uyarısı çıkıyor. Kaynağını bulamadım: sayfadaki görsel ve ses dosyalarının hepsi yerinde, kareler de eksiksiz çiziliyor.
STATUS: SUCCESS
Files changed: scripts/video/films/myg-rider/film.mjs (yeni), scripts/video/films/myg-rider/senaryo.md (yeni), scripts/video/films/myg-rider/paylasim.md (yeni), assets/images/apps/myg-rider/01-gosterge-hazir.webp, 03-harita-canli.webp, 04-surus-detay.webp, 05-grafikler.webp (yeni), assets/data/apps.json (myg-rider ekran görüntüleri ve video alanı), apps/myg-rider/index.html (video bölümü, ekran görüntüleri, VideoObject), assets/videos/myg-rider.mp4 ve myg-rider.webp (yeni); build-app-pages.py diğer app sayfalarını, apps/index.html ve sitemap.xml'i yeniden yazdı
Build/Test: `node scripts/video/render.mjs myg-rider` hatasız, tüm ölçümler OK (46,02 sn, 1080x1920, sesli, 4,58 MB); `node scripts/video/publish.mjs myg-rider` "Tamam"; video bölümü ve 4 ekran görüntüsü `apps/myg-rider/index.html` içinde var
Remaining: Görüntüler emülatörde benzetim GPS ile alındı, gerçek sürüş çekimi yok (donanimda dogrulanmadi). Render'daki 5 "404" uyarısının kaynağı bilinmiyor, çıktıyı etkilemiyor. `git status` izin gerektirdiği için yeniden yazılan diğer sayfaların değişip değişmediği kontrol edilmedi.
