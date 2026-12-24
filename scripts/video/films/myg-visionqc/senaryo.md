# MYG VisionQC: "Hangisi hatalı?" (45 sn, dikey)

Müzik: `rock-elektronik`, 128 BPM, Em, seed 87. 1 ölçü = 1,875 sn. **Drop 7,5 sn = ilk NOK'un yakalandığı an.** Bitiş 44,6.
Görüntüler: uygulamanın kendi pencereleri (MainWindow, SettingsWindow), kendi `InspectionEngine`'i ve ölçüm fonksiyonları;
kare = repodaki `samples/Demo/cam0`, reçete = `recipes/Demo.json` (değiştirilmedi). Araç: `scripts/video/shots/myg-visionqc-arac`.
Kamera, PLC, seri port açılmadı (donanımda doğrulanmadı). Tarama sonuçları ve vardiya özeti **demo verisidir**.

Gerçek ölçüm sonucu (araçla yoklandı): `frame_001` OK, `frame_002` (hafif eğik kenar) EdgeAngleH=1, tolerans 0-2 içinde, **OK**;
`frame_003` (delik yok) **NOK**: DarkCount=900 (sınır 0-100), Difference=769 (sınır 120-140). Film yalnız bu gerçek NOK'u kullanır.

Önceki filmlerden farkı: kanca bir dert değil, izleyene verilen **görev** (2 saniyelik bulmaca + geri sayım çubuğu);
müzik rock-elektronik; drop sorunun cevabıyla aynı anda; sahneler hep "ekran + tek vurgu", ayrı şema sahnesi yok.

| Sn | Görüntü | Yazı | Ses |
|---|---|---|---|
| 0-2,0 | 6 parça karesi (gerçek örnek kareler, 2x3) sağdan kayarak yerleşir; turuncu süre çubuğu 2 sn'de biter | **Hangisi hatalı? 2 saniyen var.** | 3 tik |
| 2,0-3,6 | Diğer 5 parça söner, 5. parça büyür; deliğin olması gereken yere kırmızı çerçeve "delik yok" | **Sonda: vardiyanın en çok hatası** (söz) | darbe |
| 3,6-7,5 | (push) Bant: kareler hızlanarak akar, aralarında deliksiz parça da geçer | Saatlerce aynı parça. → Biri kaçarsa? · alt: Göz yorulur, hat durmaz. | |
| **7,5 DROP** | (flash) Operatör ekranı, 03-nok: kırmızı çerçeve, "DarkCount, Difference HATASI" | **Kamera yakaladı.** | darbe |
| 8,5-10 | Parçaya yakınlaş; DarkCount bölgesi kırmızı, etiket "DarkCount: 900" | | pop |
| 10,1-13,1 | Durum bandına yakınlaş, vurgu | Hangi ölçüm? Ekranda yazar. · alt: Hatalı parça ayrılır. | |
| 13,1-16,9 | (slide) 02-ok: yeşil çerçeve, ONAYLANDI; mesafe (GapRunL) ve kenar açısı (EdgeAngleH) bölgeleri vurgulanır | Sağlam parça: ONAYLANDI | onay |
| 16,9-22,5 | (wipe) Ayarlar → Kameralar, reçete kartı: X/Y/Width/Height → Min/Max-Ofset → "Gelen: 900" kırmızı | Her ürüne bir reçete → Alt ve üst sınır → Gelen 900, sınır 100 | pop ×3 |
| 22,5-26,3 | (zoom) 02-ok: QR bölgesi yeşil → alt şeritte "QR: MYG-001" | QR kodu da okur → Okunan kod altta | |
| 26,3-30,0 | (iris) Tarama Sonuçları tablosu: Difference ve DarkCount satırlarında ✗ | Her tarama kayıtta · alt: Günlük kayıt + SQLite | |
| **30,0-37,5 en güçlü an** | (blur) Tarama Sonuçları üstü: "Son 8 saat" seçilir; özet şeridine yakınlaş, "En çok hata: DarkCount (10), Difference (10)" turuncu vurgu; sonra "CSV'ye kaydet" tıklanır | Sona sakladığım: vardiya özeti → En çok hata: DarkCount → CSV ile rapora · alt: Demo verisi | tık, darbe |
| 37,5-45 | (fade) Kapanış: uygulama simgesi (uygulama reposundaki SVG) + MYG VisionQC + myusufgultekin.web.app | **Hangisi hatalı? Kamera söyler.** (ilk kareye bağlanır) | darbe, onay |

Notlar
- Hız ve doğruluk iddiası yok. Ekrandaki "OK %: 95.8" ve "İşlem: 9 ms" uygulamanın demo verisi/bu PC üzerindeki çıktısıdır; yazıyla öne çıkarılmaz.
- Vardiya: son 8 saate yayılmış 236 demo çevrimi (40 eğik ama tolerans içi, 9 deliksiz) aynı motorla sahte saatle yazıldı; ekrandaki 2 çevrim de eklenince 238.
- 05b (ROI düzenleme görünümü) alındı ama NOK bandıyla karışık durduğu için filmde kullanılmadı.
