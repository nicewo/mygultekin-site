---
model: opus
max_turns: 80
---
# MYG RideR dikey tanıtım filmi

Repo: `D:\Github\MyGRideR`. T80 bitmiş olmalı (`tasks/done/T80-video-altyapisi.md`); `scripts/video/render.mjs` yoksa BLOCKED yaz.

- **Görüntüler:** `scripts/video/shots/myg-rider/` HAZIR: uygulamanın emülatörde alınmış gerçek ekranları (1080x2400) ve iki gerçek ekran kaydı: `gosterge-60sn.mp4` (hız göstergesi canlı), `harita-25sn.mp4` (harita ve rota izi). Kayıtlar düşük kare hızlı; gerekirse hızlandır ya da kareler arasında yumuşat. GPS verisi benzetimdir.
- Kadraja alma: üstteki "0/6 UYDU" ve "K 0°" (emülatör verisi), en alttaki kesik "Fotoğra" / "Sesli" düğmeleri. Haritada "© OpenStreetMap contributors" yazısı görünür kalsın.
- `01`, `03`, `04` ve `05` görüntülerini `assets/images/apps/myg-rider/` altına webp olarak da koy ve uygulama sayfasına ekle (şimdi yalnız logo var).
- **Müzik:** `rock-elektronik`, 140 BPM, motor devri gibi yükselen giriş.
- **Fikir:** Kanca: gaz açılıyor, "Telefonun gösterge paneli olsa?" Hız, harita, rota kaydı. Sona saklanan an: bitmiş sürüşün haritadaki izi ve GPX paylaşımı.
- Sürerken telefona bakmayı ya da hız yapmayı özendirme; gerçek sürüşte doğrulandığını söyleme.

## Nasıl
1. Yalnız şunları oku: `scripts/video/KURALLAR.md`, `scripts/video/README.md`, aşağıdaki görüntüler ve uygulama reposunun README'si. Önceki filmlerden (`scripts/video/films/`) teknik olarak yararlan, ama kanca, tempo, müzik ve sahne düzeni farklı olsun.
2. Senaryoyu `scripts/video/films/myg-rider/senaryo.md` içine yaz (saniye, görüntü, yazı, ses). Aşağıdaki fikir başlangıç; daha güçlüsünü bulursan onu yap.
3. Filmi üret: `node scripts/video/render.mjs myg-rider`. Kareleri gör, düzelt.
4. `node scripts/video/publish.mjs myg-rider`. Paylaşım metnini `scripts/video/films/myg-rider/paylasim.md` içine yaz: 3 başlık seçeneği (en çok 60 karakter), 2 cümle açıklama, 5-8 etiket.

Uygulama reposu (`D:\Github\MyGRideR`) salt okunur: orada dosya değiştirme. Telefon, adb ya da emülatör KULLANMA; hazır görüntüler yeterli.
Alınamayan görüntü için sahte ekran çizme; o özelliği filme koyma.

## Verify
`node scripts/video/render.mjs myg-rider` hatasız; 40-50 sn, 1080x1920, sesli. `assets/videos/myg-rider.mp4` ve `.webp` var, `apps/myg-rider/index.html` içinde video bölümü görünüyor.
