# Dikey tanıtım filmleri: ortak kurallar

Bu klasör siteyle yayınlanmaz (`firebase.json` içinde `scripts/**` hariç).

## Biçim
- 1080x1920, 30 fps, **40-50 saniye**, H.264 (yuv420p, faststart) + AAC stereo. Dosya en çok 14 MB.
- Türkçe. Barlow Condensed (başlık) + Roboto (küçük yazı), `latin-ext` dahil: ğ ş ı İ ö ç ü doğru çıkmalı.
- Renkler: antrasit `#0D1116`, elektrik mavisi `#2E9BFF`, turuncu `#FF8A1F`.
- Önemli yazı ve hareket Shorts güvenli alanında: üst 200 px, alt 420 px ve sağ 140 px boş kalır.

## Ekrana kilitleme (asıl hedef)
- **0-2 sn kanca:** ilk karede hareket ve en çok 5 kelime. İzleyenin başına gelen somut bir dert ya da merak sorusu. Logo, "merhaba", yavaş açılış YOK. İlk kare kapak gibi tek başına da okunmalı.
- 3. saniyede sona kalan bir söz ver ("en iyisi sonda" gibi, uygulamaya özgü) ve sonda onu gerçekten göster.
- Film uygulamada **neler olduğunu** da göstersin: sitedeki özellik listesindeki ana özellikler ve öne çıkan yenilikler en az birer sahne alır. Uygulama yeni bir ana özellik kazanınca film güncellenir.
- En geç 2-3 saniyede bir yeni olay: yakınlaşma, tıklama, yazı, renk değişimi, ekran geçişi. Aynı geçiş arka arkaya iki kez kullanılmaz.
- Akış: kanca → derdi yaşat (3-5 sn) → çözüm anı, müzik burada açılır → 3-4 gerçek kullanım, her biri "ne yapıyor, ne kazandırıyor" → en güçlü an → 4-5 sn kapanış.
- Kapanış: uygulama simgesi + adı + `myusufgultekin.web.app`. Son kare ilk kareye bağlanır, döngüde izlenince kopmaz.
- Yazı kısa: ekranda aynı anda en çok 7 kelime, en az 1,2 sn durur. Sessiz izleyen de her şeyi anlar.

## Görüntü
- Uygulama ekranları GERÇEK görüntüdür. Tüm pencereyi küçücük gösterme: tam ekranı 1 sn göster, sonra anlatılan yere yakınlaş; yazılar telefonda okunur olmalı. İmleç, tıklama halkası, vurgulama çerçevesi, yazılan metin gibi hareketler görüntünün üstüne eklenir ve gerçek düğmeye denk gelir.
- Bulanıklık olmasın: PNG'yi kaynak çözünürlüğünün 1,6 katından fazla büyütme; gerekirse ekran görüntüsünü daha yüksek ölçekle yeniden al.
- Saha sahneleri (pano, kablo, motor) sade çizimle anlatılabilir; uygulama ekranı gibi gösterilmez. Çizim işi bilen birine inandırıcı gelmeli: kablo klemensten çıkar, kanala girer, sarkar; rastgele eğri çizilmez (örnek: `films/myg-electrical/pano.mjs`).
- Müşteri, firma, kişi adı, gerçek IP/anahtar görünmez; yalnız demo verisi.

## Müzik ve ses
- Müzik `music.mjs` ile kodla üretilir: telifsiz ve bize ait. İnternetten müzik indirme.
- Kurgu müziğe oturur: sahne geçişleri vuruşa, çözüm anı "drop"a, kapanış son vuruşa denk gelir.
- Efektler (tıklama, geçiş, darbe) müziğin üstünde duyulur ama boğmaz. Son ses yaklaşık -14 LUFS, tepe en çok -1 dBTP.

## Doğruluk
- Yalnız kodda gerçekten olan özellik gösterilir. "En iyi", "tek", yüzde, süre, kullanıcı sayısı gibi kanıtsız iddia yok.
- Sahada denenmemiş şey "denendi" gibi sunulmaz.
- Lisans ya da "ücretsiz" sözü ancak o reponun `LICENSE` ve README'si destekliyorsa yazılır.
- Filmde ve commit metninde Claude/Anthropic adı geçmez (Orkestra filminde ürün özelliği olarak Claude ve GPT adı geçebilir; logoları kullanılmaz).

## Bitince kontrol
Son videodan 12 kare al, tek görselde birleştir ve bakarak kontrol et: okunmayan ya da taşan yazı, boş kare, güvenli alan dışına çıkan öğe, bozuk Türkçe harf varsa düzelt ve yeniden üret. En çok 2 düzeltme turu.
Tur sayın azalırsa sahneyi sadeleştir, ama düzgün biten bir video teslim et.
