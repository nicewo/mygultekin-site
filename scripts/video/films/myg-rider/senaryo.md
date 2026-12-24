# MYG RideR: dikey tanıtım filmi senaryosu

46 sn, 1080x1920, 30 fps. Müzik: `rock-elektronik`, 140 BPM, Em, seed 89. Vuruş 0,43 sn, ölçü 1,71 sn.
Giriş motor devri gibi yükselir (müzikteki yükselme 3,43–6,86 sn), drop 6,86 sn (4. ölçü başı). Sahne geçişleri ölçü başlarına oturur.

Görüntüler gerçek: `scripts/video/shots/myg-rider` (emülatör ekranları + iki ekran kaydı). GPS verisi benzetimdir;
ekranlı sahnelerde altta "Emülatör · benzetim GPS verisi" yazar. Gerçek sürüş çekimi yok (donanımda doğrulanmadı).

Kadraj: üstteki "GPS iyi · 0/6", "0/6 UYDU", "K 0°" ve "Yön K 0°" (emülatör verisi) ile alttaki kesik
"Fotoğra / Sesli" düğme çubuğu kırpılır. Haritadaki "© OpenStreetMap contributors" yazısı kadrajda kalır.
Kayıtlar ~5 kare/sn: kareler çıkarılır, gösterge 1,5x, harita 2,5x hızlandırılır, ardışık kareler kısa çapraz geçişle yumuşatılır.
Paylaşım sayfasında üçüncü taraf uygulama simgeleri kadraj dışında kalır; yalnız GPX dosya adı görünür.

Önceki filmlerden farkı: kanca bir dert değil merak sorusu ve yükselen gösterge; dert sahnesi çizimle (silinen rota izi);
tempo 140 BPM rock; sonda saklanan an bir ekran değil, filmin başında silinen izin gerçek haritadaki karşılığı.

| Saniye | Görüntü | Yazı | Ses |
|---|---|---|---|
| 0,0–2,3 | **Kanca.** Gerçek gösterge kareleri arka arkaya: 0 → 34 → 61 → 66 → 75 km/h, ibre yükselir ("gaz açılıyor"). Yalnız gösterge kadrajda. | **Telefonun _gösterge paneli_ olsa?** | Pad açılır, alçak bas; whoosh |
| 2,3–3,6 | Gösterge durur | **Sonda: sürüşün _haritadaki izi_** (söz) | |
| 3,4–6,9 | **Dert.** Izgara zemin; turuncu rota çizgisi çizilir, sonra silinip söner. Vuruşlarda soru kartları: "Kaç km?", "Hangi yol?", "Ortalama hız?" | **Yol bitti, _iz nerede?_** | push geçişi; motor devri gibi yükselen ton, trampet sıklaşır; pop'lar |
| 6,9 | Flaş geçiş | | **Drop** (darbe + crash) |
| 6,9–9,1 | Canlı gösterge kaydı (gösterge + süre/mesafe/ort./azami), sayılar akar | **BAŞLAT'a bas, _gözün yolda_** | |
| 9,1–11,1 | Hız rakamına yakınlaşma | **Hız: _büyük, net_** | |
| 11,1–13,7 | İstatistiklere yakınlaşma; "Mesafe" değeri vurgulanır | **Süre, mesafe, hız: _canlı_** | pop |
| 13,7–17,1 | wipe → harita kaydı: önce tüm ekran, sonra harita; turuncu iz ilerler, "sürüş izi" vurgusu | **Rota _haritada_ çizilir** | whoosh, pop |
| 17,1–20,6 | Harita yakın; "© OpenStreetMap contributors" vurgulanır | **OpenStreetMap, _API anahtarı yok_** | pop |
| 20,6–22,8 | slide → sürüş detayı (harita kadraj dışında), özet kartlarına yakınlaşma, "MESAFE 5.1 km" | **Her sürüş _kaydedilir_** | pop |
| 22,8–27,4 | Kartlar: duruş, irtifa farkı vurgulanır | **Mesafe, süre, duruş, _irtifa farkı_** | pop'lar |
| 27,4–30,0 | zoom → grafikler: hız/zaman | **Hız / zaman _grafiği_** | |
| 30,0–32,6 | İrtifa/mesafe grafiği | **İrtifa / mesafe: _inişler, çıkışlar_** | |
| 32,6–35,1 | iris → **saklanan an:** biten sürüşün haritadaki izi; başlangıç (kırmızı) ve bitiş (yeşil) noktalarında halka | **Sona sakladığım: _sürüşün izi_** | pop'lar |
| 35,1–37,4 | "GPX paylaş" düğmesine yakınlaşma, vurgu, dokunma halkası | **Tek dokunuş: _GPX paylaş_** | tık |
| 37,0–41,1 | Gerçek Android paylaşım sayfası kayarak gelir; `MYG-RideR-20261224-2134.gpx` dosya adı vurgulanır | **GPX 1.1 dosyası, _istediğin yere_** | whoosh, pop |
| 41,1–46,0 | fade → kapanış: simge, "MYG RideR", `myusufgultekin.web.app`; koyu zemin ilk karenin koyu göstergesine bağlanır | MYG RideR | son vuruş ~45 sn, confirm |

## Doğruluk notları
- Gösterilen her özellik README'de ve gerçek ekranda var: GPS hız göstergesi, süre/mesafe/ort./azami, Mapsui + OpenStreetMap harita (API anahtarı yok), SQLite'ta saklanan sürüşler, sürüş detayı (rota, kartlar, hız/irtifa grafikleri), GPX 1.1 paylaşımı.
- Sürerken telefona bakmayı ya da hız yapmayı özendiren yazı yok; "BAŞLAT'a bas, gözün yolda" yazısı tersini söyler. Kanca hızı vurgulamaz, en yüksek değer 77 km/h.
- "Gerçek sürüşte denendi" sözü yok; ekran kapalı kayıt filme konmadı (gerçek sürüşte doğrulanmadı).
- Fotoğraf ve sesli komut özellikleri için hazır görüntü yok; filme konmadı.
