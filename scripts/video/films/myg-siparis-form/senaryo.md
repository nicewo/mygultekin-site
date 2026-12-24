# MyG Sipariş Form: "Hangisinden?" (45 sn, hiphop 92 BPM)

Müzik: `hiphop`, 92 BPM, Ebmaj (sıcak, majör), drop 10,43 sn (4. ölçü başı) = listenin tek ekranda toplandığı an. 1 vuruş 0,652 sn, 1 ölçü 2,609 sn.
Görüntüler: `scripts/video/shots/myg-siparis-form/` (uygulamanın gerçek WPF arayüzü, `myg-siparis-form-arac` ile %TEMP% altındaki demo veri
klasöründen çizildi). PDF karesi, uygulamanın kendi `PdfFormWriter` çıktısının ilk sayfasıdır (Windows.Data.Pdf ile PNG'ye çizildi).
Kanca ve dert sahnelerindeki mesajlar sade çizimdir (uygulama ekranı değil, belirli bir mesajlaşma uygulaması da değil).

Önceki filmlerden farkı: kanca tipografi ya da pano çizimi değil, sohbet balonları; tempo yavaş (92 BPM) ve esprili; dert sahnesinde balonlar
yukarıdan düşüp yığılıyor; seçim adımı üç gerçek karenin art arda değişmesiyle akıyor; en güçlü an iki gerçek tıklama (rozet, "Yalnız eksikler").

| Saniye | Görüntü | Yazı | Ses |
|---|---|---|---|
| 0,0-3,9 | Sohbet paneli "Sahadan". İlk karede balon: "O kontaktörden 3 tane lazım". Her vuruşta yeni balon: Hangisinden? / Geçen aldığımızdan / 9 A mı, 12 A mı? / Bobini 24 V olan / Kodu neydi? | 2,0'da: Sonda: _ne geldi, ne yolda?_ (söz) | pop her balonda |
| 3,9-6,5 | Balonlar yukarıdan düşüp yığılır (Bir de sigorta, Klemens kaç tane?, Kablo da lazım…), kırmızı rozet "6". | Mesajda liste *kaybolur*. | push |
| 6,5-10,4 | `11-kategori` → `12-marka` → `13-model`: Kategori "Şalt", Marka "Schneider", Model "LC1D09BD", Miktar 3; her açılır listeye tıklama, sonra **Listeye Ekle**. | Kategori → _marka_ → *model* | wipe, tık |
| 10,4 (DROP) | Flaş → `14-eklendi` tam ekran: liste tek ekranda; sonra tabloya yakınlaşma, yeni satır yeşil vurgu. | *Liste hazır.* / Yeni satır: _LC1D09BD × 3_ | impact + drop |
| 14,3-18,3 | `14-eklendi`: "Değişiklikler açık olan Excel listesine kaydedilir." vurgusu; sonra "Projeden malzeme listesi (MYG Electrical)" düğmesi. | Her değişiklik _Excel'e_ yazılır / Şemadan liste: *tek tık* | slide |
| 18,3-22,2 | **PDF Çıkar**'a tıklama; `30-pdf` kayarak gelir (Malzeme Talep Formu), sonra 14. satıra yakınlaşma. | PDF: _Excel olmadan da_ / Şirket formunda, _sayfa sayfa_ | zoom |
| 22,2-26,1 | `01-genel-bakis` tam ekran, sonra "Ortak veri klasörü" (OneDrive yolu) ve son listeler. | Ortak klasör: _her bilgisayar_ / Değişiklik _kendiliğinden_ gelir | iris |
| 26,1-30,0 | `40-katalog`: PDF'den Oku, sonra Excel'den İçe Aktar vurgusu. | Katalog: _Excel'den, PDF'den_ / Çakışmada sorar, *ezmez* | blur |
| 30,0-40,4 | EN GÜÇLÜ AN (söz yerine gelir): `20-takip` özet "14 kalem: 8 geldi, 4 siparişte, 2 bekliyor", Durum sütunu (Geldi / Sipariş edildi / İstendi); son satırın rozetine tıklama → `22-rozet` "Sipariş edildi"; "Yalnız eksikler" kutusuna tıklama → `21-eksikler` 6 satır. | *Ne geldi, ne yolda?* / Geldi · _sipariş edildi_ · istendi / Rozete tıkla, _durum değişsin_ / *Yalnız eksikler.* / Kalan: _6 kalem_ | fade, impact, tık |
| 40,4-45,0 | Kapanış: simge + MyG Sipariş Form + myusufgultekin.web.app. Üstte "Hangisinden? Listede." (ilk kareye döner). | Hangisinden? *Listede.* | wipe, confirm |

## Doğruluk notları
- Kategori → marka → model süzme, aynı ürünün miktarı artırma / yeni satır ekleme, her değişikliğin Excel listesine yazılması, PDF'in Excel
  olmadan da üretilmesi, ortak klasör ve otomatik yükleme, katalogda çakışma sorulması, PDF'den/Excel'den katalog, `.mygsip` aktarımı ve
  sipariş takibi (İstendi / Sipariş edildi / Geldi, özet, "Yalnız eksikler") README'de ve kodda var (`MainWindow.xaml.cs`, `OrderTrackingService`).
- Rozet ve kutu tıklamaları araçta uygulamanın kendi `StatusBadge_Click` ve `OnlyMissingCheck` koduyla çalıştırılıp çekildi; takip durumları
  uygulamanın `OrderTrackingService.Update` metoduyla demo `.takip.json` dosyasına yazıldı. MYG Electrical düğmesine tıklanmadı (dosya seçici açılır), yalnız vurgulandı.
- Demo veride kontaktör (LC1D09BD) ana listeden çıkarıldı ki eklenince yeni satır olarak görünsün. Firma bilgisi uydurma ("Örnek Makina"), vergi no sıfır.
- Ortak klasör yolu araçta genel `C:\Users\Ortak\OneDrive\...` yazımıyla gösterilir.
- Lisans (GPLv3) ya da "ücretsiz" sözü filmde yok; süre/yüzde iddiası yok.
