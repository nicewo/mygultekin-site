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


## Result (2026-12-25 01:02, opus)
Local build: 

The VisionQC film is rendered and published: 45.0 s, 1080x1920, with sound (-14.1 LUFS, peak -3.7 dBTP). The render passed every check with no film warnings, and the page now has a video section and a screenshots section.
**Change from the brief:** the hook's defective part is the one with the missing hole (`frame_003`). I tested the three sample frames with the app's own inspection engine and the unchanged Demo recipe. The slightly skewed part (`frame_002`) passes: its edge angle measured 1, and the limit is 0-2. Only `frame_003` fails, on DarkCount (900 against a 0-100 limit) and Difference (769 against 120-140). So the skewed part stays in the film as an OK part, and I did not touch the recipe.
**Screenshots:** a small tool in `scripts/video/shots/myg-visionqc-arac/` draws the app's real windows offscreen.
- It uses the repo's sample frames and recipe, with a fake output device. Camera, PLC and serial port are never opened (donanimda dogrulanmadi).
- When the settings window opens, the app normally checks for real cameras (opens indexes 0-5). The tool stops that by adding a "running" OpenCV source that is never actually started.
- For the shift summary, it fed 236 demo cycles, spread over the last 8 hours, through the same engine with a fake clock. These go to a temp folder, not the user's real results.
**Film:** the "Son 8 saat" summary shows the top failure as "DarkCount (10), Difference (10)". The two tie, because every missing-hole part fails both measurements. The screen shows "OK %" and cycle-time values from the app, but no caption claims speed or accuracy, and "Demo verisi" is on screen during the summary.
**Site icon:** `assets/images/myg-visionqc-icon.svg` is a different drawing from the app's icon (it reads like "PF"). The closing scene uses the real icon from the app repo instead. The site file is unchanged, and it's still what the page and its preview images use; fixing that needs your call.
**Page edits:** besides the video and screenshots sections, I renumbered the sections after the new one and changed the CSS version to `v=6` to match the other pages.
STATUS: SUCCESS
Files changed: apps/myg-visionqc/index.html (video section via publish, new screenshots section, section numbers, CSS version), assets/videos/myg-visionqc.mp4, assets/videos/myg-visionqc.webp, assets/images/apps/myg-visionqc/{operator-nok,recete,vardiya-ozeti}.webp, scripts/video/films/myg-visionqc/{film.mjs,senaryo.md,paylasim.md}, scripts/video/shots/myg-visionqc/*.png, scripts/video/shots/myg-visionqc-arac/{Arac.csproj,Program.cs,Shot.cs,webp.mjs}
Build/Test: `dotnet build` of the tool: 0 warnings, 0 errors. `node scripts/video/render.mjs myg-visionqc`: all checks OK (45.01 sn, 1080x1920, h264+aac, 4.50 MB, -14.1 LUFS). `node scripts/video/publish.mjs myg-visionqc`: OK, build-app-pages ran.
Remaining: the site icon `assets/images/myg-visionqc-icon.svg` doesn't match the app's icon (needs your decision). Building the tool also builds the VisionQC App project, so build output lands in the app repo's bin/obj, and its build step regenerates `Assets/myg-visionqc.ico`. Camera/PLC behaviour donanimda dogrulanmadi.
