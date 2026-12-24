---
model: opus
max_turns: 80
---
# MyG Orkestra dikey tanıtım filmi

Repo: `D:\Github\MyG.Orkestra`. T80 bitmiş olmalı (`tasks/done/T80-video-altyapisi.md`); `scripts/video/render.mjs` yoksa BLOCKED yaz.

- **Görüntüler:** `assets/images/apps/myg-orkestra/` (Orkestra modu, Karşılaştır modu, ayarlar).
- **Müzik:** `synthwave` + orkestral vuruşlar, 100 BPM, drop iki cevabın yan yana geldiği anda.
- **Fikir:** Kanca: aynı soruya iki farklı cevap, "Hangisi doğru?" İki model yan yana, sonra biri diğerini denetliyor. Sona saklanan an: Orkestra modunda biri cevaplar, diğeri doğrular.
- Ekrandaki sohbet demo verisidir. Bir modeli diğerinden iyi ya da kötü gösterme. "Hatasız" deme.

## Nasıl
1. Yalnız şunları oku: `scripts/video/KURALLAR.md`, `scripts/video/README.md`, aşağıdaki görüntüler ve uygulama reposunun README'si. Önceki filmlerden (`scripts/video/films/`) teknik olarak yararlan, ama kanca, tempo, müzik ve sahne düzeni farklı olsun.
2. Senaryoyu `scripts/video/films/myg-orkestra/senaryo.md` içine yaz (saniye, görüntü, yazı, ses). Aşağıdaki fikir başlangıç; daha güçlüsünü bulursan onu yap.
3. Filmi üret: `node scripts/video/render.mjs myg-orkestra`. Kareleri gör, düzelt.
4. `node scripts/video/publish.mjs myg-orkestra`. Paylaşım metnini `scripts/video/films/myg-orkestra/paylasim.md` içine yaz: 3 başlık seçeneği (en çok 60 karakter), 2 cümle açıklama, 5-8 etiket.

Uygulama repoları (`D:\Github\...`) salt okunur: orada dosya değiştirme. Eksik ya da bu gece eklenen özelliğin görüntüsü gerekiyorsa reponun `tools/Screenshots` aracından yararlan: `dotnet run --project <araç> -- <D:\Github\mygultekin-site\scripts\video\shots\myg-orkestra tam yolu>`. Yeni ekran için aracın uyarlanmış kopyasını `scripts/video/shots/myg-orkestra-arac/` altında yap.
Alınamayan görüntü için sahte ekran çizme; o özelliği filme koyma.

## Verify
`node scripts/video/render.mjs myg-orkestra` hatasız; 40-50 sn, 1080x1920, sesli. `assets/videos/myg-orkestra.mp4` ve `.webp` var, `apps/myg-orkestra/index.html` içinde video bölümü görünüyor.
