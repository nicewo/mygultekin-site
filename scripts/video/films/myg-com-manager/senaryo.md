# MyG Com Manager: "Cevap yok." (45 sn, drum-bass 172 BPM)

Müzik: `drum-bass`, 172 BPM, F#m, drop 9,77 sn (7. ölçü başı) = cihazın ilk cevap verdiği an. 1 vuruş 0,349 sn, 1 ölçü 1,395 sn.
Görüntüler: `scripts/video/shots/myg-com-manager/` (uygulamanın gerçek WPF arayüzü, `myg-com-manager-arac` ile demo veriyle çizildi;
hiçbir porta bağlanılmadı). Hiçbir ekran gerçek cihazla çekilmedi: donanımda doğrulanmadı.

Önceki filmlerden farkı: kanca çizim değil, siyah ekranda tipografi; tempo 172 BPM ve yarım ölçüde bir kesme; tarama anı görüntü
değişimiyle (dört gerçek ilerleme karesi) akıyor; sonda gizlenen trend, maskenin soldan sağa açılmasıyla "canlı" çiziliyor.

| Saniye | Görüntü | Yazı | Ses |
|---|---|---|---|
| 0,0-3,5 | Simsiyah ekran. Kırmızı "Cevap yok." ilk karede okunur, her vuruşta yanıp söner. Altta sırayla düşen sorular. | **Cevap yok.** / 9600 mü? / 19200? / 8E1 mi? → 2,05'te üstte "En iyisi sonda: canlı trend" (söz) | Müzik girişi, her soruda pop |
| 3,5-6,3 | `00-cevap-yok`: tam ekran 1 sn, sonra kırmızı durum çubuğu (vurgu "cevap yok"), sonra HEX trafikte art arda TX + "Zaman aşımı". | Zaman aşımı. *Yine.* / alt: Baud mu? Kablo mu? | push geçişi |
| 6,3-9,8 | `10..13-tara`: Otomatik algıla sekmesi, imleç **Tara**'ya basar; ilerleme satırı 2/28 → 3/28 → 4/28 → 6/28 akar (gerçek tarama sırası). Altta büyük çip: 9600 8E1 ✗, 9600 8N1 ✗, 9600 8O1 ✗, 9600 8N2 ✗, 19200 8E1 ✗, 19200 8N1 … | Otomatik algıla: _yalnız okur_ | wipe, her çipte tık |
| 9,8 (DROP) | Flaş → `14-bulundu`: sonuç satırı yeşil vurgu "cihaz cevap verdi". | **Buldu:** 19200 8N1, slave 2 | impact + drop |
| 11,5-12,6 | Satırdaki **Bağlan**'a tıklama. | Tek tıkla _bağlan_ | tık |
| 12,6-16,7 | `15-oku`: tam ekran, sonra register tablosu; değişen satır turuncu vurgu, sonra Delta sütunu. | Bağlan, _register oku_ / Delta adıyla: D0, D100 · küçük not "Demo verisi" | slide |
| 16,7-20,9 | `16-toplu`: kaynak slave 2 vurgusu, sonra "Hedefe yaz" paneli; **Toplu yaz**'a tıklama, "geri oku, doğrula" kutusu yeşil vurgu. | Toplu aktarım: _120 register_ / Slave 3'e yaz, _geri oku_ | zoom |
| 20,9-25,1 | `17-tcp`: Bağlantı: TCP, IP + port 502 vurgusu, sonra HEX trafikte MBAP çerçeveleri. | Aynı sayfa: *Modbus TCP* / Okuma, yazma, toplu: _TCP'de de_ | iris |
| 25,1-29,3 | `18-sablon-trend`: şablon seçici ve **Oku**'ya tıklama, sonra satırlar (ad, tür, adres, biçim, çarpan, birim), adres sütunu vurgusu. | Cihaz şablonu: *bir kez* kur / Ad, adres, çarpan, birim | blur |
| 29,3-31,8 | Aynı ekran sağ taraf: **Grafik** kutusuna tıklama. | Grafik kutusunu işaretle | fade |
| 31,8-34,6 | EN GÜÇLÜ AN: tüm trend grafiği; çizgiler soldan sağa açılan maskeyle "canlı" belirir. | *Canlı trend* | impact |
| 34,6-37,4 | Ayar değeri 180 → 240 °C adımına yakınlaşma, vurgu; sıcaklık eğrisi izliyor. | Ayar değişti, _sıcaklık izliyor_ | pop |
| 37,4-40,5 | Seri listesi (renk, ad, son değer) yakın plan. | En çok 6 seri · _CSV_ | |
| 40,5-45,0 | Kapanış: simge + MyG Com Manager + myusufgultekin.web.app. Üstte "Cevap yok? Tara." (ilk kareye döner). | Cevap yok? *Tara.* | wipe, son vuruşta confirm |

## Doğruluk notları
- Tarama sırası `ScanPlan.Build` ile birebir (9600: 8E1, 8N1, 8O1, 8N2; 19200: 8E1, 8N1); 28 kombinasyon, yalnız okuma sorgusu (README: "asla yazmaz").
- Değişen değerin turuncu yanması, Delta adları, toplu aktarımda geri okuyup doğrulama, Modbus TCP (IP + 502, MBAP), cihaz şablonu,
  en çok 6 seri ve CSV'ye kaydetme README'de ve kodda var. Hazır şablon gelmez: filmde "bir kez kur" denir.
- IP `192.168.1.20` demo özel ağ adresidir. Şablon klasörü satırı kullanıcı adı görünmesin diye `%AppData%\...` genel yazımıyla çizildi.
- Lisans, "ücretsiz", süre/yüzde iddiası yok.
