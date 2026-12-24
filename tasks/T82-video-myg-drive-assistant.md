---
model: opus
max_turns: 80
---
# MyG Drive Assistant dikey tanıtım filmi

Repo: `D:\Github\MyG.DriveAssistant`. T80 bitmiş olmalı (`tasks/done/T80-video-altyapisi.md`); `scripts/video/render.mjs` yoksa BLOCKED yaz.

- **Görüntüler:** sitede yalnız logo var; gerçek ekranları uygulama kendisi alır (aşağıda).
- **Müzik:** `tech-house`, 126 BPM, drop sihirbazın açıldığı anda.
- **Fikir:** Kanca: kalın bir sürücü kılavuzu masaya düşüyor, "300 sayfa. 6 parametre lazım." (sayfa sayısını yalnız çizim mizahı olarak ver, belirli markaya bağlama). Sonra: markayı seç, uygulamayı seç, motor etiketini gir, bağlantı şeması hazır, parametreler hazır. Sona saklanan an: yaz, geri oku, doğrula ve rapor.
- Hiçbir seri gerçek sürücüde denenmedi: "sahada denendi" deme. Küçük yazıyla "Parametreler kılavuzdan, sahada kontrol edin" 2 sn görünsün. Program motoru çalıştırmaz; öyle gösterme.
- Seçtiğin 3 ekranı `assets/images/apps/myg-drive-assistant/` altına webp olarak da koy ve uygulama sayfasına ekle (şimdi yalnız logo var).

## Nasıl
1. Yalnız şunları oku: `scripts/video/KURALLAR.md`, `scripts/video/README.md`, aşağıdaki görüntüler ve uygulama reposunun README'si. Önceki filmlerden (`scripts/video/films/`) teknik olarak yararlan, ama kanca, tempo, müzik ve sahne düzeni farklı olsun.
2. Senaryoyu `scripts/video/films/myg-drive-assistant/senaryo.md` içine yaz (saniye, görüntü, yazı, ses). Aşağıdaki fikir başlangıç; daha güçlüsünü bulursan onu yap.
3. Filmi üret: `node scripts/video/render.mjs myg-drive-assistant`. Kareleri gör, düzelt.
4. `node scripts/video/publish.mjs myg-drive-assistant`. Paylaşım metnini `scripts/video/films/myg-drive-assistant/paylasim.md` içine yaz: 3 başlık seçeneği (en çok 60 karakter), 2 cümle açıklama, 5-8 etiket.

Uygulama repoları (`D:\Github\...`) salt okunur: orada dosya değiştirme. Eksik ya da bu gece eklenen özelliğin görüntüsü gerekiyorsa uygulamayı kendi görüntü moduyla çalıştır: `dotnet run --project D:\Github\MyG.DriveAssistant\src\MyG.DriveAssistant -- --smoke D:\Github\mygultekin-site\scripts\video\shots\myg-drive-assistant`. Her sürücü ve adım için PNG üretir; hepsine bakma, dosya adından 6-8 tane seç, kullanılmayanları sil.
Alınamayan görüntü için sahte ekran çizme; o özelliği filme koyma.

## Verify
`node scripts/video/render.mjs myg-drive-assistant` hatasız; 40-50 sn, 1080x1920, sesli. `assets/videos/myg-drive-assistant.mp4` ve `.webp` var, `apps/myg-drive-assistant/index.html` içinde video bölümü görünüyor.
