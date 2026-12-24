---
model: opus
max_turns: 80
---
# MYG HMI VNC Panel dikey tanıtım filmi

Repo: `D:\Github\MYG.HmiVncPanel`. T80 bitmiş olmalı (`tasks/done/T80-video-altyapisi.md`); `scripts/video/render.mjs` yoksa BLOCKED yaz.

- **Görüntüler:** `assets/images/apps/myg-hmi-vnc-panel/` ve repoda `docs/screenshots/`.
- **Müzik:** `tech-house`, 122 BPM, gergin başlar; drop HMI telefonda açılınca.
- **Fikir:** Kanca: makine alarmda, operatör panelden uzakta, "HMI orada, sen burada." PC köprü oluyor: ağı tara, HMI'yi bul, QR okut, ekran telefonda. Sona saklanan an: kayıtlı makineler, müşteriyi ara, tek tıkla bağlan.
- Aynı yerel ağdaki kullanım anlatılır; internetten uzaktan erişim vaadi yok.

## Nasıl
1. Yalnız şunları oku: `scripts/video/KURALLAR.md`, `scripts/video/README.md`, aşağıdaki görüntüler ve uygulama reposunun README'si. Önceki filmlerden (`scripts/video/films/`) teknik olarak yararlan, ama kanca, tempo, müzik ve sahne düzeni farklı olsun.
2. Senaryoyu `scripts/video/films/myg-hmi-vnc-panel/senaryo.md` içine yaz (saniye, görüntü, yazı, ses). Aşağıdaki fikir başlangıç; daha güçlüsünü bulursan onu yap.
3. Filmi üret: `node scripts/video/render.mjs myg-hmi-vnc-panel`. Kareleri gör, düzelt.
4. `node scripts/video/publish.mjs myg-hmi-vnc-panel`. Paylaşım metnini `scripts/video/films/myg-hmi-vnc-panel/paylasim.md` içine yaz: 3 başlık seçeneği (en çok 60 karakter), 2 cümle açıklama, 5-8 etiket.

Uygulama repoları (`D:\Github\...`) salt okunur: orada dosya değiştirme. Eksik ya da bu gece eklenen özelliğin görüntüsü gerekiyorsa reponun `tools/Screenshots` aracından yararlan: `dotnet run --project <araç> -- <D:\Github\mygultekin-site\scripts\video\shots\myg-hmi-vnc-panel tam yolu>`. Yeni ekran için aracın uyarlanmış kopyasını `scripts/video/shots/myg-hmi-vnc-panel-arac/` altında yap.
Alınamayan görüntü için sahte ekran çizme; o özelliği filme koyma.

## Verify
`node scripts/video/render.mjs myg-hmi-vnc-panel` hatasız; 40-50 sn, 1080x1920, sesli. `assets/videos/myg-hmi-vnc-panel.mp4` ve `.webp` var, `apps/myg-hmi-vnc-panel/index.html` içinde video bölümü görünüyor.
