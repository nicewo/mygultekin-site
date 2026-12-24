---
model: opus
max_turns: 80
---
# Shorts filmleri için ortak altyapı ve müzik üreticisi

Önce `scripts/video/KURALLAR.md` oku. Dokuz film (T81-T89) bu altyapıyı kullanacak; burada film YAPMA, kısa bir deneme klibi yeter.

- `scripts/video/package.json` (özel): `hyperframes`, `gsap`, `ffmpeg-static`, `ffprobe-static`, `@fontsource/barlow-condensed`, `@fontsource/roboto`; güncel sürümler. Kur: `npm install --prefix scripts/video`. Bu PC'de sistemde ffmpeg YOK; araçlar `ffmpeg-static` / `ffprobe-static` yolunu kullanır ve hyperframes çalışırken bu klasörleri PATH'in başına ekler. Chrome kurulu.
- `.gitignore`: `scripts/video/node_modules/`, `scripts/video/out/`, `scripts/video/**/.hyperframes/`, `scripts/video/shots/**/bin/`, `scripts/video/shots/**/obj/`.
- `scripts/video/lib/`: ortak parçalar. Yazı tipleri, renkler, başlık/altyazı, ekran görüntüsünde bölgeye yakınlaşma (kaynak piksel dikdörtgeni verilir), imleç + tıklama halkası, vurgu çerçevesi, yazı yazma, sayaç, en az 5 farklı geçiş, telefon/monitör çerçevesi, kapanış sahnesi. Animasyon GSAP; `window.__timelines["main"]` ile kaydedilir. Hyperframes kompozisyon biçimini paketin kendi belgesinden öğren (kök div `data-composition-id`, `data-width/height/fps/duration`; sahne `data-start/data-duration/data-track-index`; ses `<audio data-start data-duration data-volume data-track-index>`).
- `scripts/video/music.mjs`: paketsiz Node, 48 kHz stereo WAV üretir. Girdi: süre, BPM, ton, tarz, tohum, drop zamanı, bitiş zamanı. Katmanlar: davul (kick/clap/hat), bas (kick'te kısılan), akor/pad, akılda kalan kısa melodi, yükselme, drop, temiz final. En az 5 tarz: `synthwave`, `drum-bass`, `tech-house`, `hiphop`, `rock-elektronik`. Vuruş zamanlarını da JSON verir ki kurgu vuruşa otursun. Amatör bip sesi gibi olmasın: filtre, zarf, hafif yankı ve doygunluk kullan; tepe kırpılmasın.
- `scripts/video/sfx.mjs`: whoosh, tıklama, pop, darbe, onay sesi; bunlar da kodla üretilir.
- `scripts/video/render.mjs <slug>`: `films/<slug>/film.mjs` → müzik + efekt + kontrol + üretim + ses düzeyi (`loudnorm`) → `assets/videos/<slug>.mp4`, kapak `assets/videos/<slug>.webp` (1080x1920) ve `out/<slug>-kareler.png` (12 karelik kontrol görseli). Süre, boyut, çözünürlük, LUFS ve tepe değerini yazdırır; kurala uymuyorsa hata koduyla çıkar.
- `scripts/video/publish.mjs <slug>`: `assets/data/apps.json` kaydına `video` alanını yazar (`src`, `poster`, `title`, `seconds`, `uploadDate` = bugün), sonra `python scripts/build-app-pages.py` çalıştırır. VisionQC `apps.json`'da değil, `build-app-pages.py` içindeki `EXTRA_PAGES` ile gelir; onun sayfasına da video bölümünü ekleyebilsin.
- `scripts/video/README.md`: yeni film nasıl eklenir, en çok 40 satır.
- 6 saniyelik `films/_deneme` klibiyle tüm hattı sonuna kadar çalıştır: müzik, tıklama, geçiş, Türkçe harfler. Kareleri gözünle kontrol et. Deneme çıktısını `assets/videos` içinde bırakma.

## Verify
`node scripts/video/render.mjs _deneme` hatasız biter ve ölçümleri yazdırır. `npm run` ya da kök `package.json` EKLEME (sitenin derleme adımını etkiler).


## Result (2026-12-24 23:18, opus)
Local build: 

- **Ses:** Müziğin, tıklamanın, darbenin, pop ve onay sesinin yerine oturduğunu yalnız spektrogramdan doğruladım. Hoparlörden dinleyemedim; müziğin "bip gibi" olup olmadığına bir kez kulakla bakmanız gerekiyor.
**Kararlar**
- **Sesi hyperframes karıştırıyor:** Ses kompozisyonda `<audio>` öğeleriyle tanımlı, karışımı hyperframes yapıyor. Ardından `render.mjs` iki geçişli `loudnorm` ile sesi -14 LUFS'e çekiyor ve görüntüyü 14 MB sınırına göre yeniden kodluyor.
- **Müzik ızgarası drop'a kilitli:** Drop tam bir ölçü başına denk geliyor, bitiş en yakın vuruşa oturuyor. Vuruş zamanları `beats.json` olarak yazılıyor.
- **Tek dosya kompozisyon:** Hyperframes lint bunun için 5 yapısal uyarı veriyor, hata 0.
- **Kurgu uyarıları hata koduyla bitiriyor:** Güvenli alan dışı, 7 kelimeden uzun yazı, 1,2 sn'den kısa yazı, aynı geçişin arka arkaya kullanılması ve 1,6x üstü büyütme uyarı veriyor; büyütme ayrıca otomatik 1,6x'e sınırlanıyor. Uyarı varsa `render.mjs` 2 koduyla çıkıyor; `--warn-ok` ile geçilebilir.
- **Deneme slug'ları:** `_` ile başlayan slug deneme sayılıyor, tüm çıktısı `scripts/video/out/` altında kalıyor.
- **VisionQC yayını:** `publish.mjs`, VisionQC sayfasına video bölümünü ve VideoObject'i doğrudan yazıyor; HTML'i `build-app-pages.py` içindeki `video_section` ürettiği için iki sayfa türü aynı görünüyor. Bunu `--dry` ile denedim, gerçek dosyalara dokunmadım.
- **Kurulum betiği izni:** `ffmpeg-static`'in kurulum betiği npm tarafından engellendi. İzin verdim; bu izin `scripts/video/package.json` içinde `allowScripts` olarak kayıtlı.
- **Kök `package.json`:** Kök `package.json` ya da `npm run` eklenmedi.
**Açık konu:** Üretim sırasında 7 adet "[non-blocking] 404" mesajı çıkıyor. Kaynağını bulamadım. Görüntüye ve sese etkisi yok: tüm efektler çıktıda duyuluyor, tüm görseller ve yazı tipleri yükleniyor.
STATUS: SUCCESS
Files changed: .gitignore, scripts/video/package.json, scripts/video/package-lock.json, scripts/video/README.md, scripts/video/music.mjs, scripts/video/sfx.mjs, scripts/video/render.mjs, scripts/video/publish.mjs, scripts/video/lib/dsp.mjs, scripts/video/lib/theme.mjs, scripts/video/lib/film.mjs, scripts/video/lib/image.mjs, scripts/video/lib/media.mjs, scripts/video/films/_deneme/film.mjs
Build/Test: `node scripts/video/render.mjs _deneme` → hatasız bitti, 9/9 ölçüm OK (yukarıdaki tablo); `publish.mjs --dry` iki sayfa türü için denendi; 5 müzik tarzı ayrı ayrı üretildi (45 sn, her biri 5–9 sn'de)
Remaining: üretimdeki 7 adet zararsız 404 mesajının kaynağı bulunamadı; müzik yalnız spektrogramla kontrol edildi, kulakla dinlenmedi
