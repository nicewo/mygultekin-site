---
model: opus
max_turns: 80
---
# MYG RideR dikey tanıtım filmi

Repo: `D:\Github\MyGRideR`. T80 bitmiş olmalı (`tasks/done/T80-video-altyapisi.md`); `scripts/video/render.mjs` yoksa BLOCKED yaz.

- **Görüntüler:** repoda gerçek ekran görüntüsü yok, `docs/design/reference.png` yalnız tasarım örneğidir ve uygulama ekranı gibi gösterilemez.
- **Müzik:** `rock-elektronik`, 140 BPM, motor devri gibi yükselen giriş.
- **Fikir:** Kanca: gaz açılıyor, "Telefonun gösterge paneli olsa?" Hız, harita, rota kaydı. Sona saklanan an: bitmiş sürüşün haritadaki izi ve GPX paylaşımı.
- Sürerken telefona bakmayı ya da hız yapmayı özendirme; gerçek sürüşte doğrulandığını söyleme.

## Nasıl
1. Yalnız şunları oku: `scripts/video/KURALLAR.md`, `scripts/video/README.md`, aşağıdaki görüntüler ve uygulama reposunun README'si. Önceki filmlerden (`scripts/video/films/`) teknik olarak yararlan, ama kanca, tempo, müzik ve sahne düzeni farklı olsun.
2. Senaryoyu `scripts/video/films/myg-rider/senaryo.md` içine yaz (saniye, görüntü, yazı, ses). Aşağıdaki fikir başlangıç; daha güçlüsünü bulursan onu yap.
3. Filmi üret: `node scripts/video/render.mjs myg-rider`. Kareleri gör, düzelt.
4. `node scripts/video/publish.mjs myg-rider`. Paylaşım metnini `scripts/video/films/myg-rider/paylasim.md` içine yaz: 3 başlık seçeneği (en çok 60 karakter), 2 cümle açıklama, 5-8 etiket.

Uygulama repoları (`D:\Github\...`) salt okunur: orada dosya değiştirme. Eksik ya da bu gece eklenen özelliğin görüntüsü gerekiyorsa `C:\adb\adb.exe` ile bağlı telefon varsa uygulamadan ekran görüntüsü almayı dene (yalnız ekran görüntüsü; telefona kurulum yapma, ayar değiştirme). İzin verilmezse ya da telefon yoksa ve elinde en az 3 gerçek ekran bulunmuyorsa BLOCKED yaz ve hangi ekranların gerektiğini tek tek listele.
Alınamayan görüntü için sahte ekran çizme; o özelliği filme koyma.

## Verify
`node scripts/video/render.mjs myg-rider` hatasız; 40-50 sn, 1080x1920, sesli. `assets/videos/myg-rider.mp4` ve `.webp` var, `apps/myg-rider/index.html` içinde video bölümü görünüyor.
