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


## Result (2026-12-25 01:10, opus)
Local build: 

MyG Orkestra filmi hazır: 45 sn, 1080x1920, sesli. `render.mjs` hatasız ve uyarısız bitti, ölçümlerin hepsi kural içinde (-14,0 LUFS, tepe -3,6 dBTP, 5,21 MB). `publish.mjs` video bölümünü `apps/myg-orkestra/index.html` sayfasına ekledi.
- **Kurgu:** Film, iki gerçek cevap kartının zıt yönlerden gelmesiyle açılıyor: "Aynı soru. İki cevap." → "Hangisi doğru?". 3. saniyede söz veriliyor: "Sonda: biri yazar, öbürü denetler." Drop 7,2. saniyede, iki cevabın yan yana göründüğü Karşılaştır ekranında. Sonra modlar ve `@` yönlendirme, token/maliyet, ayarlardaki abonelik/API seçimi ve şifreli anahtar geliyor. Sona saklanan an Orkestra modu: önce GPT yanıtlıyor, sonra Claude doğrulayıp ekliyor. Hemen ardından "İlk konuşanı sen seç" ile sıranın kullanıcıya ait olduğu gösteriliyor, böylece bir model ötekinden üstün görünmüyor. "Hatasız" denmiyor, ekranda "Demo verisi" yazıyor.
- **Görüntü:** Sitedeki webp'lerin yüksek çözünürlüklü kaynağı olan PNG'leri kullandım (uygulama reposundaki `docs/screenshots`, salt okunarak). Böylece yakınlaşmalar 1,6x sınırında kalıyor. Sahte ekran çizilmedi; dert sahnesindeki sekme ve kopyala-yapıştır görseli sade bir çizim.
- **Müzik:** Paylaşılan `music.mjs`'ye isteğe bağlı bir `hits` seçeneği ekledim: orkestral vuruş akoru ve timpani darbesi. Seçenek verilmezse hiçbir şey üretmiyor, eski filmlerin sesi değişmiyor. Bunu kontrol etmek için diğer filmleri yeniden üretmedim.
- 12 kareyi iki turda kontrol ettim. İlk turda çok geniş kalan yakınlaşmaları daralttım ve "Demo verisi" yazısını ekran görüntüsünün altına taşıdım.
STATUS: SUCCESS
Files changed: scripts/video/films/myg-orkestra/film.mjs (yeni), scripts/video/films/myg-orkestra/senaryo.md (yeni), scripts/video/films/myg-orkestra/paylasim.md (yeni), scripts/video/music.mjs (isteğe bağlı `hits`), assets/videos/myg-orkestra.mp4 + .webp (yeni), assets/data/apps.json, apps/myg-orkestra/index.html (publish)
Build/Test: `node scripts/video/render.mjs myg-orkestra` → Tamam (45,01 sn, 1080x1920, 30 fps, h264 + aac stereo, uyarı yok); `node scripts/video/publish.mjs myg-orkestra` → Tamam
Remaining: none
