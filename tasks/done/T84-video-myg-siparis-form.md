---
model: opus
max_turns: 80
---
# MyG Sipariş Form dikey tanıtım filmi

Repo: `D:\Github\MyG.SiparisForm`. T80 bitmiş olmalı (`tasks/done/T80-video-altyapisi.md`); `scripts/video/render.mjs` yoksa BLOCKED yaz.

- **Görüntüler:** `assets/images/apps/myg-siparis-form/` (genel bakış, liste düzenleme, katalog).
- **Müzik:** `hiphop`, 92 BPM, sıcak ve esprili; drop listenin tek ekranda toplandığı anda.
- **Fikir:** Kanca: telefona üst üste düşen mesajlar, "O kontaktörden 3 tane lazım", "hangisinden?". Sonra kategori, marka, model seç; liste hazır; PDF çıktı. Sona saklanan an: hangi malzeme geldi, hangisi yolda tek bakışta (sipariş takibi).

## Nasıl
1. Yalnız şunları oku: `scripts/video/KURALLAR.md`, `scripts/video/README.md`, aşağıdaki görüntüler ve uygulama reposunun README'si. Önceki filmlerden (`scripts/video/films/`) teknik olarak yararlan, ama kanca, tempo, müzik ve sahne düzeni farklı olsun.
2. Senaryoyu `scripts/video/films/myg-siparis-form/senaryo.md` içine yaz (saniye, görüntü, yazı, ses). Aşağıdaki fikir başlangıç; daha güçlüsünü bulursan onu yap.
3. Filmi üret: `node scripts/video/render.mjs myg-siparis-form`. Kareleri gör, düzelt.
4. `node scripts/video/publish.mjs myg-siparis-form`. Paylaşım metnini `scripts/video/films/myg-siparis-form/paylasim.md` içine yaz: 3 başlık seçeneği (en çok 60 karakter), 2 cümle açıklama, 5-8 etiket.

Uygulama repoları (`D:\Github\...`) salt okunur: orada dosya değiştirme. Eksik ya da bu gece eklenen özelliğin görüntüsü gerekiyorsa reponun `tools/Screenshots` aracından yararlan: `dotnet run --project <araç> -- <D:\Github\mygultekin-site\scripts\video\shots\myg-siparis-form tam yolu>`. Yeni ekran için aracın uyarlanmış kopyasını `scripts/video/shots/myg-siparis-form-arac/` altında yap.
Alınamayan görüntü için sahte ekran çizme; o özelliği filme koyma.

## Verify
`node scripts/video/render.mjs myg-siparis-form` hatasız; 40-50 sn, 1080x1920, sesli. `assets/videos/myg-siparis-form.mp4` ve `.webp` var, `apps/myg-siparis-form/index.html` içinde video bölümü görünüyor.


## Result (2026-12-25 00:22, opus)
Local build: 

MyG Sipariş Form'un 45 saniyelik dikey filmi hazır, render hatasız bitti ve site sayfasına eklendi.
- **Akış:** Film, telefona düşen mesajlarla açılıyor ("O kontaktörden 3 tane lazım", "Hangisinden?"). Ardından kategori → marka → model seçimi geliyor. Müzik "Liste hazır" anında açılıyor (10,4. saniye). Sonra Excel'e anında kayıt, MYG Electrical aktarımı, PDF çıktısı, ortak klasör ve katalog sahneleri var. Sona saklanan an sipariş takibi: özet, rozete tıklanınca durumun değişmesi ve "Yalnız eksikler" süzgeci. Kapanışta "Hangisinden? Listede." yazısı ilk kareye bağlanıyor.
- **Yeni ekran görüntüleri gerekti:** Sitedeki görüntülerde sipariş takibi yok, arayüz de eskimiş. Bu yüzden tüm kareleri uygulamanın ekran aracının uyarlanmış kopyasıyla demo veriyle yeniden çektim. Rozet ve "Yalnız eksikler" tıklamaları uygulamanın kendi koduyla çalıştırıldı.
- **PDF karesi gerçek:** Uygulamanın kendi PDF yazıcısının ürettiği belgenin ilk sayfası.
- **Demo veride bir değişiklik:** Kontaktörü ana listeden çıkardım ki eklenince yeni satır olarak görünsün.
- **Çizim olan kısım:** Yalnız açılıştaki sohbet balonları elle çizildi; uygulama ekranı olarak gösterilmiyor.
- **Tıklanmayan düğme:** MYG Electrical düğmesine tıklanmadı (dosya seçici açılıyor), yalnız vurgulandı.
- **Paylaşım metni:** Başlıkların en uzunu 54 karakter, 7 etiket var.
STATUS: SUCCESS
Files changed: scripts/video/films/myg-siparis-form/{film.mjs, senaryo.md, paylasim.md}; scripts/video/shots/myg-siparis-form-arac/{Arac.csproj, Program.cs, .gitignore}; scripts/video/shots/myg-siparis-form/*.png (yeni ekran görüntüleri + icon); assets/videos/myg-siparis-form.mp4, .webp; assets/data/apps.json; apps/myg-siparis-form/index.html
Build/Test: `dotnet run --project scripts/video/shots/myg-siparis-form-arac -- …` OK (12 görüntü); `node scripts/video/render.mjs myg-siparis-form` OK (45,01 sn, 1080x1920, 30 fps, h264 + aac stereo, -14,0 LUFS, -5,2 dBTP, 5,24 MB, kurgu uyarısı yok); `node scripts/video/publish.mjs myg-siparis-form` OK, video bölümü `apps/myg-siparis-form/index.html` içinde var.
Remaining: none
