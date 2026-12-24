# MyG Drive Assistant: dikey tanıtım filmi (46,5 sn)

Müzik: `tech-house`, 126 BPM, Am, drop 7,62 sn (sihirbazın açıldığı an), bitiş 46,2 sn.
Bir ölçü = 1,905 sn; sahne geçişleri ölçü başına oturur.

Fikir: kalın bir kılavuz masaya düşer; izleyenin derdi "300 sayfanın içinden bana lazım olan birkaç satırı bulmak".
Film, sihirbazın 6 adımını üstte bir adım göstergesiyle sırayla yakıp bu "tek liste"yi kurar; en güçlü an sona saklanır:
yedekle → farkı onayla → yaz → geri oku, doğrula → rapor.

Görüntü kaynakları:
- Uygulama ekranları GERÇEK: `dotnet run --project ...MyG.DriveAssistant -- --smoke scripts/video/shots/myg-drive-assistant`
  (uygulamanın kendi görüntü modu, 1240x820). Seçilen 8 dosya: `delta-ms300_terminal-run-modbus-speed_1..6.png`,
  `1-karsilastir.png`, `2-yazildi.png`; kalan 933 dosya silindi.
- `1-karsilastir` ve `2-yazildi`: yedek yolundaki Windows kullanıcı klasörü adı 40x18 px kutuyla maskelendi; başka değişiklik yok.
- Kılavuz ve sayfa kartları sade çizim (saha çizimi); marka yok, "300 s." yalnız çizim mizahı.
- Modbus ekranları simülasyon modunda ("Simülasyon (sürücü yokken dene)"); filmde küçük yazıyla belirtilir.

| Saniye | Görüntü | Yazı | Ses |
|---|---|---|---|
| 0,0-0,3 | Markasız kalın "SÜRÜCÜ KILAVUZU" yukarıdan masaya düşüyor (ilk karede kitap ve yazı görünür) | **300 sayfa. Lazım olan bir liste.** (ilk karede tam) | müzik girişi |
| 0,3-2,0 | Çarpma, kitap hafif ezilir, toz bulutları; renkli not sekmeleri | | darbe |
| 2,0-3,8 | aynı kitap, hafif sallanma | **En iyisi sonda: yaz, geri oku, doğrula** (söz) | |
| 3,8-7,6 | push; üç kılavuz sayfası vuruşlarla savrularak gelir (s. 87, 142, 231), her birinde "??-??" ve turuncu soru işareti; drop'tan önce sayfalar içe çekilir | **Hangi sayfa? Hangi kod?** / altyazı: Motor bekliyor, sen arıyorsun | whoosh ×3 |
| 7,6 (DROP) | flaş; sihirbaz 1. adım (Sürücü) tam pencere; üstte 6 adımlı gösterge belirir, 1 yanar | **Markayı seç** | darbe, müzik açılır |
| 8,6-11,4 | marka ve seri alanına yakınlaşma; Delta'ya tık, MS300 kartına tık ve "MS300" vurgusu ("Kılavuzdan, denenmedi" rozetleri ekranda) | **Seriyi seç: MS300** | tık, pop |
| 11,4-14,3 | slide; 2. adım Uygulama; ilk tarife tık, vurgu | **Uygulamayı seç** | tık, pop |
| 14,3-18,1 | zoom; 3. adım Motor etiketi; kW/V/A/Hz/d/dk alanları vurgu, sonra "4 kutup · senkron 1500 d/dk" yeşil vurgu | **Motor etiketini gir** → **Kutup sayısı hazır** | pop ×2 |
| 18,1-22,9 | wipe; 4. adım Bağlantılar tam pencere → güç + RS-485 bölümü (motor etiketi değerleri vurgusu) → kumanda girişleri MI1-MI3 vurgusu | **Bağlantı şeması hazır** → **Hangi uca ne bağlanır** | pop ×2 |
| 22,9-27,6 | iris; 5. adım Parametreler tablosu; "girilecek değer" sütunu vurgusu, sonra Modbus adres sütunu | **Parametreler hazır** → **Kod, değer, Modbus** / küçük yazı 2,2 sn: *Parametreler kılavuzdan, sahada kontrol edin.* | pop ×2 |
| 27,6-34,3 | blur; RS-485 bölümü (simülasyon) tam pencere → yakınlaşma; "2. Yedekle ve karşılaştır" tık; "Start girişleri açık, motor duruyor" kutusuna yakınlaşma ve vurgu; "3. Farkları yaz (12)" tık | **Önce yedek, sonra fark** → **Motoru çalıştırmaz** → **Farkı onayla, yaz** / küçük yazı: *Görüntü: sürücüsüz simülasyon modu* | tık ×2, pop |
| 34,3-39,0 | fade; aynı kadraj, "12 değer yazıldı, geri okunup doğrulandı" satırı yeşil "DOĞRULANDI"; tabloda "Sürücüde" sütunu "aynı" vurgusu | **Geri oku, doğrula** → **Her değer geri okundu** | onay, pop |
| 39,0-41,9 | slide; 6. adım Devreye alma raporu; "Raporu kaydet ve aç" tık; gösterge 6/6 | **Ve teslim raporu** | tık |
| 41,9-46,5 | wipe; soluk kılavuz çizimi (ilk kareye bağlanır), simge + ad + adres | **300 sayfa yerine bir liste.** / MyG Drive Assistant / myusufgultekin.web.app | pop, onay |

Doğruluk notları (README ve ekranlar):
- Hiçbir seri gerçek sürücüde denenmedi: "sahada denendi" yok; kartlardaki "Kılavuzdan, denenmedi" rozetleri ekranda kalır,
  "Parametreler kılavuzdan, sahada kontrol edin." 2,2 sn görünür, Modbus sahnesi "simülasyon modu" diye etiketlenir.
- "Motoru çalıştırmaz": README "Program motoru asla çalıştırmaz: start komutu hiçbir register'a yazılmaz". Filmde motor dönmez, start gösterilmez.
- Yedek → fark → onay → yaz → geri oku/doğrula ve "12 değer yazıldı, geri okunup doğrulandı" ekranın kendi metni.
- "4 kutup · senkron 1500 d/dk" uygulamanın hesapladığı değer (1,5 kW, 400 V, 3,4 A, 50 Hz, 1420 d/dk örnek etiket).
- 24 parametre, 11 marka gibi sayılar filmde iddia olarak kullanılmadı; süre, yüzde, "en iyi/tek" yok.
- "300 sayfa" belirli bir markaya bağlanmayan çizim mizahıdır.
