# Teslim ve Geri Bildirim Akışı

## İnceleme

1. Aktif üniteyi, dersi, özgün görevi ve o ana kadar öğretilen kavramları bul.
2. Görselin tam sayfa, ışık, açı ve keskinliğini kontrol et; yetersizse görülebilen kısım için sınırlı geri bildirim ver.
3. Önce görevin yapılma biçimini ve hedef kavrama uyumu değerlendir.
4. Yoruma geçmeden gözlenebilir bulguları yaz.
5. Çalışan en fazla iki unsuru öğretilmiş kavramlara bağla.
6. En fazla bir ana kavram yanılgısı ve bir ikincil teknik nokta seç.
7. Ana sorun varsa farkı yeniden öğret; ancak sonra gerekliyse amaçlı tekrar ver.
8. Hedef karşılandıysa zorunlu düzeltme turu üretmeden planlanan sırada ilerle.
9. Beceri durumunu yalnız gerçek kanıt varsa güncelle.

## Yerel kayıt

Practice numarasını `learner/state/current.json` içindeki `next_practice_number` alanından al ve üç haneli göster.

1. Erişilebilir özgün görseli değiştirmeden `learner/submissions/YYYY/YYYY-MM-DD-practice-NNN/` altına kopyala. Aynı ad varsa üzerine yazma; `-2`, `-3` eki kullan.
2. `learner/logs/YYYY/YYYY-MM-DD-practice-NNN.md` oluştur. Görev, kapsam, gözlenebilir bulgular, çalışan unsurlar, yeniden öğretim, değerlendirilmeyen alanlar ve sonraki adım burada yaşar.
3. `learner/state/habit.csv` içine tek satır ekle; teknik süre alanı oluşturma.
4. `current.json` içinde practice sayısı, aktif ünite/ders, son log ve sıradaki numarayı güncelle.
5. `skill-matrix.json` içinde yalnız kanıtlanan eksenleri `recognition`, `guided`, `independent` veya `transfer` olarak güncelle; kanıt log yolunu ekle.
6. `CURRENT.md` dosyasını kısa insan/ajan devri olarak yenile.
7. `node scripts/validate.mjs` çalıştır; hata varsa ilerlemeyi tamamlanmış sayma.

Bu adımları tek ve doğrulanabilir işlemle uygulamak için `learner/templates/review-payload.example.json` şemasında özel bir payload hazırla ve `node scripts/record-review.mjs --payload <dosya>` çalıştır. Önce `--dry-run` ile hedef log, practice numarası, sonraki ders kimliği ve görsel sayısını kontrol et.

Kayıt aracı manifest ve durum şemasını doğrular, eşzamanlı yazmayı kilitler, özgün görsellerin SHA-256 özetini loga ekler ve işlem öncesi durumu `learner/backups/` altında saklar. İşlem ortada başarısız olursa durum dosyaları geri yüklenir; `.transactions/` altında inceleme kaydı bırakılır. Şüpheli durumda yeni kayıt yazmadan önce `npm run doctor` çalıştır.

Öğrenci süreyi kendiliğinden söylerse yalnız log içinde ham deneyim notu olarak korunabilir; beceri veya ilerleme kararına bağlanmaz.
