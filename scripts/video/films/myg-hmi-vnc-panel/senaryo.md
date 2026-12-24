# HMI VNC Paneli: "HMI orada, sen burada." (45 sn, tech-house 122 BPM)

Müzik: `tech-house`, 122 BPM, Em, seed 86, drop 9,84 sn (5. ölçü başı) = HMI'nin telefonda açıldığı an. 1 vuruş 0,492 sn, 1 ölçü 1,967 sn.
Girişte (0-9,8) yalnız davul ve gerilim; sahne sınırları drop'tan sonra ölçü başlarına oturur (`f.bar(3/6/9/11/15.5)`).

Görüntüler: `scripts/video/shots/myg-hmi-vnc-panel/` — uygulamanın gerçek WPF arayüzü, `myg-hmi-vnc-panel-arac` (reponun
`tools/Screenshots` aracının uyarlaması) ile demo veriyle çizildi. Kayıtlı makineler bölümü sitedeki eski görüntülerde olmadığı
için tüm ekranlar yeni alındı; QR penceresi de aynı araçla. Ağa, porta, firewall'a dokunulmadı; ayar dosyasına yazılmadı.
Müşteri adları demo ("Demo Seramik", "Örnek Laminasyon", "Test Atölyesi"), IP'ler örnek yerel adres.
Makine paneli, telefon ve ağ şeması sade çizimdir; uygulama ekranı gibi gösterilmez. Gerçek HMI/telefonla çekim yok: donanımda doğrulanmadı.

Önceki filmlerden farkı: kanca çizimli bölünmüş sahne (sağ üstte alarmda yanıp sönen panel, sol altta telefon, arada kesik çizgi
ve kırmızı ✕); dert sahnesi vuruşla sırayla gelen dört büyük satır; QR'a telefon silüeti aşağıdan gelip okuyor; drop'ta aynı panel
çizimi telefonun içinde açılıyor, ardından README'deki akış (telefon → bu PC:5900 → HMI:5900) şema olarak kuruluyor.

| Saniye | Görüntü | Yazı | Ses |
|---|---|---|---|
| 0,0-3,9 | Çizim: sağ üstte makine paneli, kırmızı ALARM şeridi ve lamba vuruşla yanıp söner; sol altta telefon; aradaki kesik çizgide 1,25'te kırmızı ✕. | **Makine alarmda.** → HMI orada, _sen burada._ → 2,55'te söz: Sona sakladım: *kayıtlı makineler* | Gerilimli giriş, ✕'te impact |
| 3,9-6,0 | Izgara zemin, dört satır vuruşla soldan/sağdan gelir. | Panele yürü. / Ekrana bak. / Masaya dön. / Bir alarm daha… · alt: Her seferinde _yürüyerek._ | push, her satırda pop |
| 6,0-8,1 | `10-kayitli-makineler`: Ağdaki VNC cihazları bölümüne yakınlaşma, imleç **Tara**'ya basar, HMI-HAT1 satırı yeşil vurgu, satırdaki **Yönlendir ›**'e tıklama. | PC köprü olur: _ağı tara_ · vurgu: HMI bulundu: VNC | wipe, tık |
| 8,1-9,84 | `13-qr`: panelin QR penceresi; telefon silüeti aşağıdan gelir, mavi tarama çizgisi QR'dan geçer. | QR'ı _okut_ | zoom, whoosh, confirm |
| 9,84 (DROP) | Flaş → büyük telefon çizimi, içinde aynı makine paneli (lamba yanıp söner). | HMI artık *telefonda* | impact + drop |
| 12,1-15,7 | Şema: Telefon (VNC uygulaması) → Bu PC :5900 → HMI :5900, oklar vuruşla çizilir. | PC aradaki _köprü_ · alt: Aynı yerel ağ. _İnternet gerekmez._ | pop'lar |
| 15,7-21,6 | `12-makineye-baglandi`: tam ekran, sonra durum kutusu; "Telefon bağlı … HMI bağlantısı var" satırı yeşil vurgu. Sonra **Ping + port testi**'ne tıklama ve vurgu. | Telefon bağlandı mı? _Panel söyler_ → Ping + port: _HMI'de VNC açık mı?_ · vurgu: 4 ping + port 5900 | slide, tık |
| 21,6-27,5 | Aynı ekran, Ethernet kartı: **HMI ağlarını ekle**'ye tıklama, "HMI ağları ekli" satırı yeşil vurgu; sonra **Eski ayara dön** vurgusu. | HMI kabloda mı? _Ağını ekle_ → Kapanınca _eski ayar_ geri gelir | blur, tık |
| 27,5-31,5 | `14-pencere-paylas`: pencere listesi, DOPSoft satırı turuncu vurgu, **Seçili pencereyi paylaş**'a tıklama, sonra "Pencere paylaşılıyor" durum kutusu. | PC'deki tek pencereyi _telefona ver_ → Telefonda _yalnız o_ | iris, tık |
| 31,5-35,9 | EN GÜÇLÜ AN (söz yerine gelir): `10` kayıtlı makineler listesi turuncu vurgu; arama kutusuna "örnek" yazılır, `11-makine-ara` ile liste 2 / 5'e süzülür. | Sona sakladığım: _kayıtlı makineler_ · vurgu: müşteri / makine / IP → Müşteriyi _ara_ | fade, tuş sesleri |
| 35,9-40,3 | "Örnek Laminasyon / Alev Hattı" satırına tıklama (`11b`, seçili), görüntü sağa kayar, **Bağlan**'a tıklama → `12`: durum kutusu yeşil "Yönlendirme açık · bu PC:5900 → 192.168.1.20:5900 · Telefon bağlı". | Tek tıkla _bağlan_ → Müşterinin makinesi _telefonunda_ · alt: Alev Hattı'na _yönlendirildi_ | tık, confirm |
| 40,3-45,0 | Kapanış: simge + HMI VNC Paneli + myusufgultekin.web.app. Üstte "Sen burada, **HMI elinde.**" (ilk karedeki "HMI orada, sen burada"ya bağlanır). | Sen burada, _HMI elinde._ | wipe, impact, son vuruşta confirm |

## Doğruluk notları
- Yönlendirme (`netsh portproxy` 5900 → HMI:5900), ağ taraması ve "RFB" ile VNC doğrulama, ping + 2 sn port testi, HMI ağlarını
  ekleme ve eski ayara dönüş, QR ile yerel sayfa üzerinden RealVNC Viewer'ın açılması ("internet istemez"), tek pencere paylaşımı
  (TightVNC), kayıtlı makineler (müşteri + makine adı, arama, Bağlan) README'de ve kodda var.
- Firewall kuralları `remoteip=localsubnet`: filmde yalnız aynı yerel ağ anlatılır, internetten uzaktan erişim vaadi yok.
- "Makine alarmda" ve telefondaki panel çizimi temsilîdir; telefondaki görüntü gerçek ekran kaydı değildir (donanımda doğrulanmadı).
- Lisans/ücret sözü filmde geçmez.
