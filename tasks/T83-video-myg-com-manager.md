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
