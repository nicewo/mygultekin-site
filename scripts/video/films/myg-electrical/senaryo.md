# MYG Electrical: dikey tanıtım filmi (46 sn)

Müzik: `synthwave`, 112 BPM, Em, drop 10,71 sn (şemanın kendi kendine kablolandığı an), bitiş 45,6 sn.
Bir ölçü = 2,14 sn; sahne geçişleri ölçü başına oturur.

Görüntü kaynakları (hepsi gerçek):
- `scripts/video/shots/myg-electrical/20..23-*.png`: `shots/myg-electrical-arac` (uygulamanın Screenshots aracının uyarlanmış kopyası).
  Demo projesinde `-M1` 25 mm kaydırılır (pinler bakışmaz, kablo yok) ve geri alınmış hali (kablolar var); KamaraFirin'de DRC.
- `24-malzeme.png`: PompaIstasyonu PDF rapor sayfası "Malzeme listesi" (aynı ISceneSink kompozisyonu, WPF çizici).
- `30..34-telefon-*.png`: `WiringChecklistHtml.Build` ile PompaIstasyonu'ndan üretilen HTML, Chrome'da 390x844 (3x), gerçek dokunuşlarla.
- `assets/images/apps/myg-electrical/eplan-gorunum.webp`, `pdf-sema.webp`.
- Masaüstü görüntülerinde sağdaki Özellikler paneli (örnek dosyadaki müşteri/kişi adları) kadraja hiç girmez.

| Saniye | Görüntü | Yazı | Ses |
|---|---|---|---|
| 0,0-2,0 | Karmakarışık pano çizimi (saha çizimi), kablolar çizilerek dolanıyor, turuncu kablo yanıp sönüyor, "?" balonu | **Bu kablo nereye gidiyor?** (ilk karede tam görünür) | müzik girişi, pop |
| 2,0-3,2 | aynı pano, hafif yakınlaşma | **En iyisi sonda: teknisyenin telefonu** (söz) | |
| 3,2-6,4 | push geçiş; soluk pano; "Elle çizim / Elle liste / Elle kontrol" sırayla gelir, kırmızı çizgiyle üstleri çizilir | altyazı: Bir yanlış kablo = sahada arıza | pop ×3, darbe |
| 6,4-10,7 | wipe; Demo şeması tam pencere 1 sn, sonra güç devresine yakınlaşma. `-M1` kaymış, K1-M1 arası kablo yok. İmleç M1'i tutar, sola sürükler | **Cihazı hizaya çek…** | tık |
| 10,7 (DROP) | flaş; aynı kadraj, M1 hizada, 3 kablo kendiliğinden çizilmiş, "3 kablo" vurgusu | **Kablo kendiliğinden** | darbe, müzik açılır |
| 12,9-15,0 | K1-M1 arasına yakınlaşma (kablo numaraları, pinler) | **Pinler hizada: bağlı** | |
| 15,0-20,4 | slide; KamaraFirin DRC. Önce tam görünüm, sonra kırmızı işaretli -PLC10 kutusu ("HATA" vurgusu), sonra DRC listesindeki hata satırı | **Kontrol hatayı yakalar** → **I7.3 iki girişe verilmiş** | pop |
| 20,4-24,6 | zoom; PDF rapor sayfası "Malzeme listesi" A4, sonra tabloya yakınlaşma | **Malzeme listesi hazır** → **Excel ve PDF rapor sayfası** | |
| 24,6-27,3 | iris; EPLAN görünümü: renkli kablolar, kablo numaraları | **Kablo no otomatik** | |
| 27,3-30,0 | fade; vektörel PDF şema sayfası, kumanda devresine yakınlaşma | **Antetli, vektörel PDF** | |
| 30,0-41,8 | blur; telefon. Kablolama listesi 0/36; vuruşlara oturan 3 dokunuş: 30, 31, 32 yeşil ✓, ilerleme 3/36 vurgusu; sonra 33 numaralı kablo "Sorun var" kırmızı | **Teknisyen işaretler** → **Sorun? Tek dokunuş** → **İnternetsiz, tek dosya** | tık ×4, pop |
| 41,8-46,0 | wipe; soluk pano (ilk kareye bağlanır), simge + ad + adres | **Nereye gittiği listede.** / MYG Electrical / myusufgultekin.web.app | pop, onay |

Doğruluk notları (README ve kod):
- Otomatik kablolama: "aynı hatta bulunan ve birbirine bakan pinler kendiliğinden düz kabloyla bağlanır" (README, `AutoWiring`); görüntüde gerçekten 13 → 10 kablo.
- DRC bulgusu `DRC-TERM-01 -PLC10: 'I7.3' bağlantı tanımı birden fazla parçada` gerçek çıktı; README de bu hatayı anar.
- Telefon listesi: "tek dosya, internetsiz" README'den. Liste HTML'i örnek proje için üretildi; sahada denendiği söylenmez.
- Süre, yüzde, "en iyi/tek" gibi iddia yok.
