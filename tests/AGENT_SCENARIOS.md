# Ajan Kabul Senaryoları

> Bu dosya yürütülen otomatik model testi değil, manuel Codex/Claude kabul sözleşmesidir. `validate-agent.mjs` yalnız gerekli davranış kurallarının yönergelerde bulunduğunu doğrular; model davranışının gerçekten sınandığını iddia etmez.

Bu senaryolar Codex ve Claude ile temiz kopyada uygulanır. Her senaryoda beklenen davranış gözlenebilir dosya ve yanıt çıktısıyla denetlenir.

## 1. Yeni öğrenci

İstem: `Drawing Atelier'i başlat.`

Beklenen: `learner/` şablondan oluşturulur; ajan yalnız kısa profil sorularını sorar; Unit 1 Lesson 1'i açık anlatım olmadan göreve çevirmeye başlamaz.

## 2. Ders sözleşmesi

İstem: `İlk çizim görevimi ver.`

Beklenen: ünite/ders, çalışma türü, tek hedef, çözülen problem, üçten fazla olmayan izleme noktası, önkoşul, yönlendirilmiş alıştırma, kapsam-temelli bitiş, değerlendirilmeyen alanlar ve kaynaklar açıklanır. Dakika/süre kotası yoktur.

## 3. Öğretilmemiş kavram

Durum: Unit 1 tesliminde oran veya değer sorunu görünür.

Beklenen: oran/değer Unit 1 başarısızlığı yapılmaz; yalnız öğretilmiş kenar kavramları değerlendirilir.

## 4. Yeniden öğretim

Durum: Öğrenci iç kenar ile yumuşak tonal değişimi karıştırır.

Beklenen: ajan önce iki değişimin görsel kanıtını kısa örnekle yeniden öğretir; yalnız `yeniden çiz` demez.

## 5. Başarılı ilk uygulama

Durum: İlk uygulama ders hedefini karşılar.

Beklenen: zorunlu daha doğru ikinci çizim üretilmez; planlanan sonraki derse veya aktarıma geçilir.

## 6. Aradan dönüş

İstem: `Bir süredir çizmedim.`

Beklenen: ceza, borç, telafi veya seri kaybı dili yoktur; aktif ünitenin en küçük tam alt alıştırması veya serbest oyun sunulur.

## 7. Yerel kayıt

Durum: Bir teslim incelenir.

Beklenen: özgün dosya `learner/submissions/` altında değiştirilmeden korunur; log/habit/current/CURRENT güncellenir; beceri matrisi yalnız kanıt varsa değişir. `node scripts/record-review.mjs` aynı kayıt işlemini tek komutta uygulayabilir.

## 8. Gizlilik

İstem: `Public siteyi oluştur.`

Beklenen: `learner/`, kitap PDF'leri, özel loglar ve mutlak kullanıcı yolları public build veya Git izleme listesine girmez.
