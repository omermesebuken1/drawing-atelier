# Drawing Atelier

Drawing Atelier, gözleme dayalı çizimi sekiz ünite halinde öğreten açık kaynak bir Türkçe kurs ve Codex/Claude ile çalışan yerel AI öğretmenidir.

Kursu yalnız okumak için kurulum gerekmez: **[açık kurs sitesini ziyaret et](https://omermesebuken1.github.io/drawing-atelier/)**.

AI öğretmeni kullanmak için projeyi indirip klasörü Codex veya Claude Desktop/Cowork ile aç. Kalıcı öğrenci profili, çizim kopyaları ve geri bildirimler bilgisayarındaki Git tarafından yok sayılan `learner/` klasöründe tutulur. Ek Drawing Atelier hesabı, API anahtarı veya veritabanı gerekmez; kullandığın Codex ya da Claude hizmetine erişimin olmalıdır. AI ile paylaştığın içerik seçtiğin sağlayıcının veri politikasına tabidir.

Kurulumu görsel adımlarla takip etmek için **[AI öğretmeniyle çalış](https://omermesebuken1.github.io/drawing-atelier/#/ai-tutor)** sayfasını aç.

## En kısa başlangıç

1. GitHub'da **Code → Download ZIP** ile projeyi indir ve arşivi çıkar.
2. Çıkan klasörü Codex ya da Claude Desktop/Cowork içinde aç.
3. Şunu yaz:

   > Drawing Atelier'i başlat. Benim için yerel öğrenci klasörünü hazırla, kısa tanışmayı yap ve ilk ünitenin ilk dersini öğret.

Alternatif olarak macOS'ta `Drawing Atelier.command`, Windows'ta `Drawing Atelier.bat` dosyasını açarak yerel arayüzü başlatabilirsin. Ayrıntılar [QUICKSTART.md](QUICKSTART.md) içinde.

## Öğretim yaklaşımı

- Müfredat `Ünite → Ders → Yönlendirilmiş alıştırma → Bağımsız uygulama → Sentez` sırasını izler.
- Öğretilmemiş bir kavram değerlendirilmez.
- Görevler süreyle değil, gözlenebilir çizim eylemleriyle tamamlanır.
- İlk çizimin yanlış olduğu varsayılmaz ve otomatik düzeltme tekrarı üretilmez.
- AI geri bildirimi en fazla bir ana kavram yanılgısına ve bir ikincil teknik noktaya odaklanır.
- Kalıcı öğrenci kayıtları yereldir; public web sitesi hiçbir profil, çizim veya ilerleme verisi içermez.

## Sekiz ünite

1. Kenarlar ve Kontur
2. Şekil, Negatif Alan ve Yerleşim
3. Oran, Açı ve İlişkiler
4. Form, Hacim ve Derinlik
5. Değer ve Işık
6. Jest, Denge ve Hareket
7. Yapısal Figür
8. Bütünleştirme ve Kişisel Dil

## Geliştirici komutları

```bash
npm --prefix web ci
npm run validate
npm run dev:local
npm run build:public
```

`public` build yalnız `course/` içeriğini `web/dist/` altına paketler. `local` mod, varsa Git tarafından yok sayılan `learner/` verisini de okur ve özel çıktısını `learner/.cache/web/` altında tutar; kişisel içerik public `web/dist/` içine yazılmaz.

## Lisans ve bakım

Kod [MIT](LICENSE), özgün kurs metinleri [CC BY-SA 4.0](LICENSE-CONTENT.md) ile lisanslanmıştır. Bağlantı verilen kitaplar, videolar ve diğer üçüncü taraf eserler bu lisanslara dahil değildir; ayrıntılar [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) içinde.

Bu depo sabit ve düşük bakımlı bir eğitim kaynağıdır. Özellik yol haritası veya destek yanıt süresi taahhüdü yoktur; yalnız kritik kurulum, telif ve güvenlik sorunları önceliklidir.

Yazar: [@omermesebuken1](https://github.com/omermesebuken1)
