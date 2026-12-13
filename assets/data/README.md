# MYG TECH içerik veritabanı

Bu klasör sitenin metin tabanlı içerik veritabanıdır. Firebase Firestore kullanılmaz. Site bu JSON dosyalarını doğrudan GitHub Pages/Firebase Hosting üzerinden okur.

## Dosyalar

- `site-content.json`: Ana sayfa metinleri ve bölümleri.
- `apps.json`: Uygulama ve ürün kartları ile uygulama detay sayfalarının verileri.

## Ana sayfa

`site-content.json` içindeki `home` nesnesi şu bölümleri taşır:

- `hero`: Ana başlık, alt başlık, CTA metinleri ve konum.
- `ticker`: Hareketli şeritteki kısa metinler.
- `about` ve `principles`: Hakkımda metinleri ve çalışma ilkeleri.
- `expertise`: Uzmanlık kartları. Her kayıt `icon`, `title`, `description`, `tags` alanlarını içerir.
- `projectsHeading`, `projectsLead`, `engineeringProjects`: Mühendislik projeleri.
- `stackTitle`, `stackItems`: Teknoloji etiketleri.
- `contact`: E-posta, telefon ve iletişim bağlantıları.
- `seo`: Sayfa başlığı ve arama motoru açıklaması.

## Uygulamalar

`apps.json` içindeki `apps` dizisinde her uygulama bir nesnedir.

- `slug`: URL kimliği; mevcut uygulama sayfası klasörüyle eşleşir.
- `name`, `title`, `description`: Uygulama metinleri.
- `repo`: GitHub deposu, `owner/repository` biçiminde.
- `setup`, `portable`, `apk`: GitHub Release dosya adları.
- `icon`: Repodaki ikonun mutlak yolu.
- `shots`: Ekran görüntüsü listesi. Her öğe `[dosya adı, açıklama]` biçimindedir.
- `cardDescription`, `cardTags`: Ana sayfadaki ürün kartı metinleri.
- `order`: Küçük sayı önce gelecek şekilde kart sırası.
- `visible`: `false` ise ana sayfadaki ürün kartı gizlenir.

## Düzenleme

1. `/panel` sayfasından ilgili JSON dosyasını GitHub editöründe aç.
2. JSON sözdizimini koru: çift tırnak kullan, son elemandan sonra virgül koyma.
3. GitHub'da **Commit changes** ile kaydet.
4. GitHub Actions tamamlandığında site güncellenir.

İçerik değişiklikleri için JavaScript dosyalarını düzenlemek gerekmez. Görselleri `assets/images/` altına ekleyip JSON içindeki dosya yolunu güncelle.
