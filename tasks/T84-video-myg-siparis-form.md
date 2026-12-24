---
model: opus
max_turns: 80
---
# MyG Sipariş Form dikey tanıtım filmi

Repo: `D:\Github\MyG.SiparisForm`. T80 bitmiş olmalı (`tasks/done/T80-video-altyapisi.md`); `scripts/video/render.mjs` yoksa BLOCKED yaz.

- **Görüntüler:** `assets/images/apps/myg-siparis-form/` (genel bakış, liste düzenleme, katalog).
- **Müzik:** `hiphop`, 92 BPM, sıcak ve esprili; drop listenin tek ekranda toplandığı anda.
- **Fikir:** Kanca: telefona üst üste düşen mesajlar, "O kontaktörden 3 tane lazım", "hangisinden?". Sonra kategori, marka, model seç; liste hazır; PDF çıktı. Sona saklanan an: hangi malzeme geldi, hangisi yolda tek bakışta (sipariş takibi).

## Nasıl
1. Yalnız şunları oku: `scripts/video/KURALLAR.md`, `scripts/video/README.md`, aşağıdaki görüntüler ve uygulama reposunun README'si. Önceki filmlerden (`scripts/video/films/`) teknik olarak yararlan, ama kanca, tempo, müzik ve sahne düzeni farklı olsun.
2. Senaryoyu `scripts/video/films/myg-siparis-form/senaryo.md` içine yaz (saniye, görüntü, yazı, ses). Aşağıdaki fikir başlangıç; daha güçlüsünü bulursan onu yap.
3. Filmi üret: `node scripts/video/render.mjs myg-siparis-form`. Kareleri gör, düzelt.
4. `node scripts/video/publish.mjs myg-siparis-form`. Paylaşım metnini `scripts/video/films/myg-siparis-form/paylasim.md` içine yaz: 3 başlık seçeneği (en çok 60 karakter), 2 cümle açıklama, 5-8 etiket.

Uygulama repoları (`D:\Github\...`) salt okunur: orada dosya değiştirme. Eksik ya da bu gece eklenen özelliğin görüntüsü gerekiyorsa reponun `tools/Screenshots` aracından yararlan: `dotnet run --project <araç> -- <D:\Github\mygultekin-site\scripts\video\shots\myg-siparis-form tam yolu>`. Yeni ekran için aracın uyarlanmış kopyasını `scripts/video/shots/myg-siparis-form-arac/` altında yap.
Alınamayan görüntü için sahte ekran çizme; o özelliği filme koyma.

## Verify
`node scripts/video/render.mjs myg-siparis-form` hatasız; 40-50 sn, 1080x1920, sesli. `assets/videos/myg-siparis-form.mp4` ve `.webp` var, `apps/myg-siparis-form/index.html` içinde video bölümü görünüyor.
