# MyG Orkestra: dikey tanıtım filmi (45 sn)

- **Müzik:** `synthwave`, 100 BPM, Dm, seed 88. Vuruş 0,6 sn, ölçü 2,4 sn. **Drop 7,2 sn** = iki cevabın yan yana geldiği an.
  Orkestral vuruşlar (`music.hits`, pirinç/yaylı akor + timpani darbesi): 0 · 1,8 · 3,0 · 28,8 (Orkestra modu) · 40,8 (kapanış).
- **Görüntü:** uygulama reposunun `docs/screenshots` PNG'leri (sitedeki `assets/images/apps/myg-orkestra/` webp'lerinin yüksek çözünürlüklü kaynağı).
  Sohbetler ekran görüntüsü aracının uydurma demo verisidir; ekranda "Demo verisi" yazar.
- **Denge:** hiçbir model ötekinden iyi/kötü gösterilmez. Karşılaştır'da iki cevap eşit boyda; Orkestra'da sıra "önce/sonra" diye anlatılır ve
  "İlk konuşanı sen seç" ile sıranın kullanıcıya ait olduğu gösterilir. "Hatasız" denmez.
- **Önceki filmlerden fark:** kanca geri sayım ya da sorun sahnesi değil, iki gerçek cevap kartının çarpışması; synthwave + orkestral vuruş;
  dert sahnesi sade çizim (sekme/kopyala-yapıştır), ekran görüntüsü değil.

| Saniye | Görüntü | Yazı | Ses |
|---|---|---|---|
| 0-1,6 | Karşılaştır ekranından iki cevap kartı (Claude üstte, GPT altta) zıt yönlerden eğik kayarak gelir | **Aynı soru. İki cevap.** | orkestral vuruş, whoosh |
| 1,6-2,9 | Kartlar sırayla öne çıkar, başlıkları çerçevelenir | **Hangisi doğru?** | orkestral vuruş (1,8) |
| 2,85-4,7 | Push geçişi. İki hap: "GPT", "Claude" | **Sonda: biri yazar, öbürü denetler.** (söz) | orkestral vuruş (3,0) |
| 4,7-7,2 | Kopya kâğıdı iki sekme arasında gidip gelir, Ctrl+C / Ctrl+V tuşları basılır | **Sekme sekme kopyala, yapıştır…** · alt: Cevaplar ayrı pencerelerde | tuş tıkları, gerilim |
| 7,2-9,0 | **DROP** flaş geçiş: Karşılaştır modu tam ekran; iki kart sırayla çerçevelenir (Claude, GPT) | **Tek masada, yan yana.** | drop darbesi |
| 9,0-10,8 | Kullanıcı mesajına yakınlaşma ("SEN") | **Aynı mesaj, ikisine birden** | pop |
| 10,8-14,4 | Slide: iki kart alt alta, okunur boyda; başlıkları (model · Abonelik CLI) çerçevelenir | **İki cevap, paralel** → **Kendin karşılaştır.** | |
| 14,4-16,9 | Wipe: mod çubuğu; Tekli / Karşılaştır / Orkestra sırayla çerçevelenir | **Üç mod, tek tık** | pop ×3 |
| 16,9-19,2 | `@claude, @gpt, @ikisi` ipucu satırı | **@gpt yaz, tek modele sor** | |
| 19,2-21,6 | Zoom geçişi: cevap altındaki giriş/çıkış token, maliyet, süre satırı | **Her cevapta token ve süre** · Demo verisi | |
| 21,6-24,0 | Sağ panel "Bu ay" özeti | **Bu ay ne harcadın?** | |
| 24,0-26,4 | Iris: Ayarlar → Sağlayıcılar; Bağlantı: Abonelik (CLI) / API anahtarı | **Abonelik ya da API** | |
| 26,4-28,8 | Anahtar notu (Windows DPAPI) | **Anahtar şifreli saklanır** | |
| 28,8-31,4 | Blur: Orkestra ekranı tam; mod çubuğunda Orkestra'ya tıklama | **Sona sakladığım: Orkestra modu** | orkestral vuruş, tık |
| 31,4-33,8 | GPT cevabına yakınlaşma, başlık "önce" | **1 · GPT yanıtlar** | |
| 33,8-36,4 | Claude cevabı: "GPT'nin adresleri doğru. İki saha notu ekliyorum" çerçevesi, "sonra" | **2 · Claude doğrular, ekler** | onay sesi |
| 36,4-38,6 | "İlk konuşan: Claude · GPT" seçimi | **İlk konuşanı sen seç** | |
| 38,6-40,8 | Sağ panel: "Önce GPT yanıtlar, ardından Claude onun cevabını görüp ekler veya düzeltir." (söz yerine gelir) | **Biri yazar, öbürü denetler.** | |
| 40,8-45 | Fade: damga + simge + ad + adres; ilk kareye bağlanır ("Aynı soru.") | **Aynı soru. İki model, tek masa.** · MyG Orkestra · myusufgultekin.web.app | orkestral vuruş, son vuruş 44,4 |

## Dayanak (README)
Üç mod (Tekli, Karşılaştır, Orkestra), `@claude/@gpt/@ikisi` yönlendirme, model başına Abonelik (CLI) ya da API, token/maliyet sayacı ve aylık özet,
API anahtarının Windows DPAPI ile şifreli saklanması. Orkestra: "Önce seçili model yanıtlar, ardından diğeri onun cevabını görüp doğrular, ekler veya düzeltir."
