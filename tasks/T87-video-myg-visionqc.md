---
model: opus
max_turns: 80
---
# MYG VisionQC dikey tanıtım filmi

Repo: `D:\Github\MYG.VisionQC`. T80 bitmiş olmalı (`tasks/done/T80-video-altyapisi.md`); `scripts/video/render.mjs` yoksa BLOCKED yaz.

- **Görüntüler:** sitede ve repoda hazır ekran görüntüsü yok; repodaki `samples/`, `recipes/` ve `assets/` ile gerçek pencereden alınacak.
- **Müzik:** `rock-elektronik`, 128 BPM, drop ilk NOK yakalandığı anda.
- **Fikir:** Kanca: 6 parça hızla geçiyor, "Hangisi hatalı? 2 saniyen var." İzleyen arar, sonra kamera hatayı kutuyla işaretler. Reçete, ölçüm bölgeleri, OK/NOK. Sona saklanan an: gün sonunda en çok hangi ölçümden hata geldiğini gösteren vardiya özeti.
- Tarama sonuçları demo verisidir. Hız, doğruluk yüzdesi gibi ölçülmemiş değer yazma. Seçtiğin 2-3 ekranı `assets/images/apps/myg-visionqc/` altına webp olarak da koy ve sayfasına ekle.

## Nasıl
1. Yalnız şunları oku: `scripts/video/KURALLAR.md`, `scripts/video/README.md`, aşağıdaki görüntüler ve uygulama reposunun README'si. Önceki filmlerden (`scripts/video/films/`) teknik olarak yararlan, ama kanca, tempo, müzik ve sahne düzeni farklı olsun.
2. Senaryoyu `scripts/video/films/myg-visionqc/senaryo.md` içine yaz (saniye, görüntü, yazı, ses). Aşağıdaki fikir başlangıç; daha güçlüsünü bulursan onu yap.
3. Filmi üret: `node scripts/video/render.mjs myg-visionqc`. Kareleri gör, düzelt.
4. `node scripts/video/publish.mjs myg-visionqc`. Paylaşım metnini `scripts/video/films/myg-visionqc/paylasim.md` içine yaz: 3 başlık seçeneği (en çok 60 karakter), 2 cümle açıklama, 5-8 etiket.

Uygulama repoları (`D:\Github\...`) salt okunur: orada dosya değiştirme. Eksik ya da bu gece eklenen özelliğin görüntüsü gerekiyorsa başka bir reponun aracını örnek al (`D:\Github\MyG.ComManager\tools\Screenshots`, özellikle `Shot.cs`) ve `scripts/video/shots/myg-visionqc-arac/` altında VisionQC projesine başvuran küçük bir araç yap. Kamera, PLC ve seri porta bağlanma; örnek görüntü ve demo reçetesi kullan.
Alınamayan görüntü için sahte ekran çizme; o özelliği filme koyma.

## Verify
`node scripts/video/render.mjs myg-visionqc` hatasız; 40-50 sn, 1080x1920, sesli. `assets/videos/myg-visionqc.mp4` ve `.webp` var, `apps/myg-visionqc/index.html` içinde video bölümü görünüyor.
