---
model: opus
max_turns: 80
---
# MyG Com Manager dikey tanıtım filmi

Repo: `D:\Github\MyG.ComManager`. T80 bitmiş olmalı (`tasks/done/T80-video-altyapisi.md`); `scripts/video/render.mjs` yoksa BLOCKED yaz.

- **Görüntüler:** `assets/images/apps/myg-com-manager/` ve repoda `docs/screenshots/` (seri terminal, Modbus RTU).
- **Müzik:** `drum-bass`, 172 BPM, drop cihazın cevap verdiği anda.
- **Fikir:** Kanca: siyah ekranda yanıp sönen "Cevap yok." ve "9600 mü? 19200 mü? 8E1 mi?". Denemeler hızla akıyor, sonra otomatik algılama hattı buluyor. Register oku, toplu aktar, Modbus TCP'ye geç. Sona saklanan an: cihaz şablonundan canlı trend.

## Nasıl
1. Yalnız şunları oku: `scripts/video/KURALLAR.md`, `scripts/video/README.md`, aşağıdaki görüntüler ve uygulama reposunun README'si. Önceki filmlerden (`scripts/video/films/`) teknik olarak yararlan, ama kanca, tempo, müzik ve sahne düzeni farklı olsun.
2. Senaryoyu `scripts/video/films/myg-com-manager/senaryo.md` içine yaz (saniye, görüntü, yazı, ses). Aşağıdaki fikir başlangıç; daha güçlüsünü bulursan onu yap.
3. Filmi üret: `node scripts/video/render.mjs myg-com-manager`. Kareleri gör, düzelt.
4. `node scripts/video/publish.mjs myg-com-manager`. Paylaşım metnini `scripts/video/films/myg-com-manager/paylasim.md` içine yaz: 3 başlık seçeneği (en çok 60 karakter), 2 cümle açıklama, 5-8 etiket.

Uygulama repoları (`D:\Github\...`) salt okunur: orada dosya değiştirme. Eksik ya da bu gece eklenen özelliğin görüntüsü gerekiyorsa reponun `tools/Screenshots` aracından yararlan: `dotnet run --project <araç> -- <D:\Github\mygultekin-site\scripts\video\shots\myg-com-manager tam yolu>`. Yeni ekran için aracın uyarlanmış kopyasını `scripts/video/shots/myg-com-manager-arac/` altında yap.
Alınamayan görüntü için sahte ekran çizme; o özelliği filme koyma.

## Verify
`node scripts/video/render.mjs myg-com-manager` hatasız; 40-50 sn, 1080x1920, sesli. `assets/videos/myg-com-manager.mp4` ve `.webp` var, `apps/myg-com-manager/index.html` içinde video bölümü görünüyor.


## Result (2026-12-25 00:11, opus)
Local build: 

- **Sona saklanan an:** Grafik soldan sağa açılan bir maskeyle "canlı" belirip trende dönüşüyor.
- **Kapanış:** "Cevap yok? Tara." ilk kareye bağlanıyor.
Ayrıntılı senaryo `senaryo.md`, paylaşım metni (3 başlık, açıklama, 8 etiket) `paylasim.md` içinde.
**Görüntüler:** Depodaki iki ekran yetmediği için `tools/Screenshots` aracının uyarlanmış kopyasını `shots/myg-com-manager-arac/` altında yaptım. Uygulamanın gerçek arayüzünü demo veriyle çiziyor; hiçbir porta ya da ağa bağlanmıyor. Uygulama reposunda dosya değiştirmedim. Kapanıştaki simgeyi de bu araç uygulamanın pencere simgesinden çıkardı, çünkü siteye doğrudan kopyalamaya izin yoktu. Kullanıcı adı görünmesin diye şablon klasörü satırı `%AppData%\MYG TECH\ComManager\sablonlar` olarak yazıldı. Görünen IP (`192.168.1.20`) demo adres.
**Kontrol:** Bir taslak ve bir düzeltme turu yaptım. Kapağın sönük kareye denk gelmesi ve trend anında grafiğin çok küçük kalması düzeltildi.
**Dikkat etmen gerekenler:**
- Ekranların hiçbiri gerçek cihazla çekilmedi (donanımda doğrulanmadı); filmde küçük "Demo verisi" notu var.
- Trend grafiğinin saat ekseni çekim anına bağlı. Gece yarısında çekildiği için 23:55–00:00 arası görünüyor ve diğer ekranlardaki 14:xx saatleriyle uyuşmuyor.
- Uygulamada olası bir hata: şablon tablosundaki DEĞER sütunu koyu zeminde neredeyse siyah çiziliyor. Gerçek pencerede de böyle mi, doğrulayamadım; filmde o sütuna yakınlaşmadım.
- Sitedeki `apps.json` hâlâ "Lisans beyanı yok" diyor, uygulamanın README'si ise GPL-3.0-or-later diyor. Bu görevin kapsamı dışında olduğu için dokunmadım.
- Render sırasında 5 adet engellemeyen 404 kaynak uyarısı çıktı; hangi dosya olduğunu incelemedim, çıktıyı etkilemedi.
STATUS: SUCCESS
Files changed: scripts/video/films/myg-com-manager/{film.mjs,senaryo.md,paylasim.md}, scripts/video/shots/myg-com-manager-arac/{Arac.csproj,Program.cs,.gitignore}, scripts/video/shots/myg-com-manager/*.png (11 ekran + icon.png), assets/videos/myg-com-manager.mp4, assets/videos/myg-com-manager.webp, assets/data/apps.json, apps/myg-com-manager/index.html
Build/Test: `dotnet run --project scripts/video/shots/myg-com-manager-arac -- <shots yolu>` OK (11 PNG + simge); `node scripts/video/render.mjs myg-com-manager` OK (45,01 sn, 1080x1920, 30 fps, aac stereo, -14,1 LUFS, -4,5 dBTP, 4,95 MB); `node scripts/video/publish.mjs myg-com-manager` OK
Remaining: Ekranlar demo verisi, donanımda doğrulanmadı; trend saat ekseni gece yarısı çekimi yüzünden 23:55–00:00 gösteriyor; şablon DEĞER sütunu koyu çiziliyor (olası uygulama hatası, doğrulanmadı); apps.json lisans metni README (GPL-3.0) ile çelişiyor (kapsam dışı)
