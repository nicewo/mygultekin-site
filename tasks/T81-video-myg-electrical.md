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
