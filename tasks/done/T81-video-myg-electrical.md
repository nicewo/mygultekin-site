---
model: opus
max_turns: 80
---
# MYG Electrical dikey tanıtım filmi

Repo: `D:\Github\MYG.Electrical`. T80 bitmiş olmalı (`tasks/done/T80-video-altyapisi.md`); `scripts/video/render.mjs` yoksa BLOCKED yaz.

- **Görüntüler:** `assets/images/apps/myg-electrical/` (şema editörü, cihaz özellikleri, pompa istasyonu, EPLAN görünümü, PDF); repodaki `samples/`.
- **Müzik:** `synthwave`, 112 BPM, drop şemanın kendi kendine kablolandığı anda.
- **Fikir:** Kanca: karmakarışık pano kablosu ve "Bu kablo nereye gidiyor?". Sonra şema çiziliyor, birbirine bakan pinler otomatik kablolanıyor, kontrol hatayı kırmızı yakalıyor, malzeme listesi ve PDF çıkıyor. Sona saklanan an: teknisyenin telefonda kabloyu çekip işaretlediği liste.
- Telefondaki liste gerçek çıktıdır: `src/MYG.Electrical.Core/Reports/WiringChecklistHtml.cs` ürettiği HTML'i örnek projeyle alıp telefon boyutunda görüntüle.

## Nasıl
1. Yalnız şunları oku: `scripts/video/KURALLAR.md`, `scripts/video/README.md`, aşağıdaki görüntüler ve uygulama reposunun README'si. Önceki filmlerden (`scripts/video/films/`) teknik olarak yararlan, ama kanca, tempo, müzik ve sahne düzeni farklı olsun.
2. Senaryoyu `scripts/video/films/myg-electrical/senaryo.md` içine yaz (saniye, görüntü, yazı, ses). Aşağıdaki fikir başlangıç; daha güçlüsünü bulursan onu yap.
3. Filmi üret: `node scripts/video/render.mjs myg-electrical`. Kareleri gör, düzelt.
4. `node scripts/video/publish.mjs myg-electrical`. Paylaşım metnini `scripts/video/films/myg-electrical/paylasim.md` içine yaz: 3 başlık seçeneği (en çok 60 karakter), 2 cümle açıklama, 5-8 etiket.

Uygulama repoları (`D:\Github\...`) salt okunur: orada dosya değiştirme. Eksik ya da bu gece eklenen özelliğin görüntüsü gerekiyorsa reponun `tools/Screenshots` aracından yararlan: `dotnet run --project <araç> -- <D:\Github\mygultekin-site\scripts\video\shots\myg-electrical tam yolu>`. Yeni ekran için aracın uyarlanmış kopyasını `scripts/video/shots/myg-electrical-arac/` altında yap.
Alınamayan görüntü için sahte ekran çizme; o özelliği filme koyma.

## Verify
`node scripts/video/render.mjs myg-electrical` hatasız; 40-50 sn, 1080x1920, sesli. `assets/videos/myg-electrical.mp4` ve `.webp` var, `apps/myg-electrical/index.html` içinde video bölümü görünüyor.


## Result (2026-12-24 23:40, opus)
Local build: 

Film hazır ve sayfada yayında. `node scripts/video/render.mjs myg-electrical` hatasız bitti: video 46,0 sn, 1080x1920, H.264 ve AAC stereo sesli, 5,7 MB, ses düzeyi -14,0 LUFS. `apps/myg-electrical/index.html` içinde video bölümü var; çıkan kontrol karelerine baktım, taşan yazı ya da bozuk Türkçe harf yok.
- **Görüntüler gerçek:** yeni ekranlar için `myg-electrical-arac` aracını yazdım (uygulamanın Screenshots aracının uyarlanmış kopyası). Demo projesinde `-M1` motoru 25 mm kaydırılınca aradaki 3 kablo kayboluyor, hizaya gelince geri çıkıyor (sayfada 13 → 10 kablo). Kamara Fırın'daki DRC hatası gerçek çıktı: `-PLC10: 'I7.3'` adresi iki yerde kullanılmış. Malzeme listesi, Pompa İstasyonu'nun PDF rapor sayfasıyla aynı çizim kodundan çıktı. Telefondaki liste `WiringChecklistHtml.Build` ile üretilen HTML'in kendisi; Chrome'da telefon boyutunda açıp gerçek düğmelere dokunarak çektim.
- **Kurgu:** kanca "Bu kablo nereye gidiyor?", 3. saniyede "En iyisi sonda: teknisyenin telefonu" sözü var ve sondaki telefon sahnesi bu sözü karşılıyor. Müzik synthwave, 112 BPM; drop 10,7. saniyede, kabloların kendiliğinden çekildiği anda. Arka arkaya aynı geçiş yok, son kare ilk kareye bağlanıyor.
- **Kırpılan bölge:** masaüstü görüntülerinde sağdaki Özellikler paneli örnek dosyadaki gerçek müşteri ve kişi adlarını gösteriyor ("Data Otomasyon", "MYUSU"). Araç bu adları değiştiriyor ama panel yenilenmiyor. Bu yüzden panel filmde hiç kadraja girmiyor.
- **Kapak sayfası:** antette ad geçtiği için PDF kapak sayfası filmde kullanılmadı.
**Uygulamada gördüğüm bir hata (MYG.Electrical, dokunmadım):** telefon listesinde "Kısa not" kutusu her satırda görünüyor. Kutu gizli işaretli, ama CSS'teki `.note{display:block}` bunu geçersiz kılıyor; kutu yalnız "Sorun var" seçilince çıkmalı. Filmde de bu haliyle görünüyor.
STATUS: SUCCESS
Files changed: scripts/video/films/myg-electrical/film.mjs, scripts/video/films/myg-electrical/senaryo.md, scripts/video/films/myg-electrical/paylasim.md, scripts/video/shots/myg-electrical-arac/{Arac.csproj,Program.cs,.gitignore}, scripts/video/shots/myg-electrical-telefon.mjs, scripts/video/shots/myg-electrical/ (20-24 png, 30-34 png, kablolama.html, telefon-kutular.json), assets/videos/myg-electrical.mp4, assets/videos/myg-electrical.webp, assets/data/apps.json, apps/myg-electrical/index.html
Build/Test: `dotnet run --project scripts/video/shots/myg-electrical-arac -- …` OK; `node scripts/video/shots/myg-electrical-telefon.mjs` OK; `node scripts/video/render.mjs myg-electrical` OK (46,02 sn, 1080x1920, aac stereo, 5,70 MB, -14,0 LUFS, -4,6 dBTP, uyarı yok); `node scripts/video/publish.mjs myg-electrical` OK
Remaining: Uygulamada `.note{display:block}` yüzünden "Kısa not" kutusu her satırda görünüyor (MYG.Electrical, dokunulmadı). Aracın Özellikler paneli değiştirilen adları göstermiyor (panel filmde kırpıldı).
