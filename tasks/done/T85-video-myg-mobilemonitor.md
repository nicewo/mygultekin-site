---
model: opus
max_turns: 80
---
# MyG MobileMonitor dikey tanıtım filmi

Repo: `D:\Github\MyG.MobileMonitor`. T80 bitmiş olmalı (`tasks/done/T80-video-altyapisi.md`); `scripts/video/render.mjs` yoksa BLOCKED yaz.

- **Görüntüler:** `assets/images/apps/myg-mobile-monitor/` (kontrol merkezi, Deck paneli, QR ile ekle).
- **Müzik:** `synthwave` + yükselen tempo, 120 BPM, drop tabletin ekran olduğu anda.
- **Fikir:** Kanca: çöpe düşen eski tablet, "ATMA! O bir monitör." QR okut, pencereyi tablete sürükle, Deck'te CPU/GPU canlı. Sona saklanan an: program değişince Deck tuşlarının da değişmesi.
- Aksesuar (AOA/UsbDk) modu kaldırıldı, gösterme. Bağlantı: Wi-Fi veya USB kablo.

## Nasıl
1. Yalnız şunları oku: `scripts/video/KURALLAR.md`, `scripts/video/README.md`, aşağıdaki görüntüler ve uygulama reposunun README'si. Önceki filmlerden (`scripts/video/films/`) teknik olarak yararlan, ama kanca, tempo, müzik ve sahne düzeni farklı olsun.
2. Senaryoyu `scripts/video/films/myg-mobilemonitor/senaryo.md` içine yaz (saniye, görüntü, yazı, ses). Aşağıdaki fikir başlangıç; daha güçlüsünü bulursan onu yap.
3. Filmi üret: `node scripts/video/render.mjs myg-mobilemonitor`. Kareleri gör, düzelt.
4. `node scripts/video/publish.mjs myg-mobilemonitor`. Paylaşım metnini `scripts/video/films/myg-mobilemonitor/paylasim.md` içine yaz: 3 başlık seçeneği (en çok 60 karakter), 2 cümle açıklama, 5-8 etiket.

Uygulama repoları (`D:\Github\...`) salt okunur: orada dosya değiştirme. Eksik ya da bu gece eklenen özelliğin görüntüsü gerekiyorsa reponun `desktop/tools/Screenshots` aracından yararlan: `dotnet run --project <araç> -- <D:\Github\mygultekin-site\scripts\video\shots\myg-mobilemonitor tam yolu>`. Yeni ekran için aracın uyarlanmış kopyasını `scripts/video/shots/myg-mobilemonitor-arac/` altında yap.
Alınamayan görüntü için sahte ekran çizme; o özelliği filme koyma.

## Verify
`node scripts/video/render.mjs myg-mobilemonitor` hatasız; 40-50 sn, 1080x1920, sesli. `assets/videos/myg-mobilemonitor.mp4` ve `.webp` var, `apps/myg-mobilemonitor/index.html` içinde video bölümü görünüyor.


## Result (2026-12-25 00:33, opus)
Local build: 

MobileMonitor filmi hazır ve yayınlandı. `node scripts/video/render.mjs myg-mobilemonitor` hatasız bitti: 45,01 sn, 1080x1920, 30 fps, sesli, 4,43 MB, -14,0 LUFS. `apps/myg-mobilemonitor/index.html` artık videoyu içeriyor.
**Deck tuşları sahnesi:** Elimdeki Deck görüntüsünde yalnız CPU/GPU kutuları vardı, tuşlar yoktu. Bu yüzden `myg-mobilemonitor-arac` ile uygulamanın PC'deki Deck düzenleyicisinden gerçek görüntü aldım (Ana, Tarayıcı, ISPSoft sayfaları; VS Code da alındı ama filmde yok). Filmde "öndeki program: chrome / NewISPSoft" çipi çıkınca tuşlar o programın sayfasına geçiyor. Gösterilen ekran PC'deki düzenleyici; tabletin kendisinde bu geçişin görüntüsü yok.
**Akış:** Kanca: çöpe düşen tablet, "ATMA! O bir monitör." 3. saniyede söz veriliyor: program değişince tuşlar değişir. Sonra QR okutma, Kontrol Merkezi, 10,0 sn'de drop ile tablet ikinci ekran oluyor, pencere tablete sürükleniyor. Ardından Wi-Fi/USB kablo seçimi, Monitör/Deck modu ve canlı CPU/GPU, sonda da söz verilen tuş değişimi. Müzik synthwave, 120 BPM.
- **Çizimler:** Çöp kutusu, monitör, tablet ve pencere kutuları sade çizim; uygulama ekranı gibi sunulmuyor.
- **Gösterilmeyenler:** Aksesuar modu filmde yok. Gerçek tabletle çekim yapılmadı (donanimda dogrulanmadi).
- **Paylaşım etiketi:** "Stream Deck" bir marka adı olduğu için `#streamdeck` yerine `#pcpaneli` yazdım.
- **Uygulama reposu:** Hiçbir dosyasını değiştirmedim; araç uygulamayı derlerken yalnız kendi derleme çıktılarını oluşturdu.
STATUS: SUCCESS
Files changed: scripts/video/films/myg-mobilemonitor/{film.mjs,senaryo.md,paylasim.md}, scripts/video/shots/myg-mobilemonitor-arac/{Arac.csproj,Program.cs}, scripts/video/shots/myg-mobilemonitor/{20-deck-ana,21-deck-tarayici,22-deck-vscode,23-deck-ispsoft}.png, assets/videos/myg-mobilemonitor.mp4, assets/videos/myg-mobilemonitor.webp, assets/data/apps.json, apps/myg-mobilemonitor/index.html (publish)
Build/Test: `dotnet run --project scripts/video/shots/myg-mobilemonitor-arac -- <shots>` OK (4 PNG, 2240x1480); `node scripts/video/render.mjs myg-mobilemonitor` OK (45,01 sn, 1080x1920, 30 fps, AAC stereo, 4,43 MB, -14,0 LUFS, -5,2 dBTP); `node scripts/video/publish.mjs myg-mobilemonitor` OK, sayfada video bölümü var
Remaining: Tablette tuş değişimi gerçek cihazda çekilmedi (donanimda dogrulanmadi); filmdeki tuş sahnesi PC'deki Deck düzenleyicisinin görüntüsü.
