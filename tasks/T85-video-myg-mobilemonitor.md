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
