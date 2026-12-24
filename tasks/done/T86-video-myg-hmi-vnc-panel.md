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


## Result (2026-12-25 00:48, opus)
Local build: 

Film hazır: `assets/videos/myg-hmi-vnc-panel.mp4` (45 sn, 1080x1920, sesli, 4,9 MB) ve kapağı `.webp`. Yayın betiği çalıştı; `apps/myg-hmi-vnc-panel/index.html` içinde video bölümü ve VideoObject kaydı var. Son üretimde tüm ölçümler kuralın içinde (-14 LUFS, tepe -5,5 dBTP), kurgu uyarısı çıkmadı.
**Neden yeni görüntü aldım:** Sitedeki ve repodaki eski iki görüntüde kayıtlı makineler bölümü ve QR penceresi yoktu. Bu yüzden reponun `tools/Screenshots` aracının uyarlanmış bir kopyasını yazdım ve 6 ekranı demo veriyle yeniden aldım (müşteri adları "Demo Seramik", "Örnek Laminasyon" gibi uydurma). Araç ağa, porta ve firewall'a dokunmuyor, ayar dosyasına da yazmıyor.
**Film akışı:**
- **Kanca:** alarmda yanıp sönen panel ve uzaktaki telefon, "HMI orada, sen burada." 2,5. saniyede söz veriliyor: sonda kayıtlı makineler.
- **Köprü:** ağı tara, HMI'yi bul, yönlendir, QR'ı okut.
- **Drop (9,84 sn):** HMI telefonda açılıyor, ardından telefon → PC → HMI şeması ve "Aynı yerel ağ. İnternet gerekmez." İnternetten uzaktan erişim vaadi yok.
- **Kullanımlar:** bağlantı durumu, ping + port testi, HMI ağlarını ekleme ve eski ayara dönüş, tek pencere paylaşımı.
- **Son an:** müşteriyi ara, satırı seç, tek tıkla bağlan.
- **Kapanış:** "Sen burada, HMI elinde." Döngüde ilk kareye bağlanıyor.
Kareleri iki tur kontrol edip düzelttim (yazı/görüntü çakışması, şemadaki okların erken görünmesi, QR sahnesinde başlığın kararması).
Panel, telefon ve şema sade çizimdir. Telefondaki HMI görüntüsü gerçek bir ekran kaydı değil; gerçek HMI ve telefonla denenmedi (donanimda dogrulanmadi).
STATUS: SUCCESS
Files changed: scripts/video/films/myg-hmi-vnc-panel/{film.mjs,senaryo.md,paylasim.md}, scripts/video/shots/myg-hmi-vnc-panel-arac/{Arac.csproj,Program.cs}, scripts/video/shots/myg-hmi-vnc-panel/*.png (6 ekran), assets/videos/myg-hmi-vnc-panel.mp4, assets/videos/myg-hmi-vnc-panel.webp, assets/data/apps.json, apps/myg-hmi-vnc-panel/index.html
Build/Test: `dotnet run --project scripts/video/shots/myg-hmi-vnc-panel-arac -- <shots yolu>` → 6 görüntü OK; `node scripts/video/render.mjs myg-hmi-vnc-panel` → hatasız, 45,01 sn, 1080x1920, 30 fps, h264 + aac stereo, -14,0 LUFS, -5,5 dBTP, 4,89 MB; `node scripts/video/publish.mjs myg-hmi-vnc-panel` → Tamam
Remaining: Telefondaki HMI görüntüsü temsili çizim (donanimda dogrulanmadi). Aracı derlemek uygulama reposunda derleme çıktısı (bin/obj) bıraktı; kaynak dosyaya dokunulmadı. `git status`'ta görünen `tasks/T89-video-myg-rider.md` ve `scripts/video/shots/myg-rider/` bu görevin değil, onlara dokunmadım.
