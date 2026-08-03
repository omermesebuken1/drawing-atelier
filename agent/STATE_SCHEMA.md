# Yerel Öğrenci Durum Sözleşmesi

`learner/`, `learner-template/` içinden üretilen ve Git tarafından bütünüyle yok sayılan özel çalışma alanıdır.

## `learner/state/current.json`

- `schema_version`: Şema sürümü.
- `locale`: Aktif kurs dili, v1 için `tr`.
- `status`: `new`, `active` veya `paused`.
- `active_unit_id`: `manifest.json` içindeki sabit ünite kimliği.
- `active_lesson_id`: Aktif ünite içindeki sabit ders kimliği.
- `active_assignment_id`: Atama yoksa `null`; dosya yolu değildir.
- `next_practice_number`: Bir sonraki sıralı teslim kimliği.
- `totals.practices` ve `totals.drawing_days`: Yardımcı kayıt; teknik seviye değildir.
- `last_log`: `learner/` köküne göre göreli log yolu veya `null`.

Review payload içindeki `next_unit_id` yalnız mevcut ünite veya manifestteki hemen sonraki ünite olabilir. Ünite değişimi yalnız `unit_synthesis` kaydından sonra yapılır; `next_lesson_id` hedef ünitenin ders sırasına göre doğrulanır.

## Beceri matrisi

Her eksen `not_observed`, `recognition`, `guided`, `independent` veya `transfer` durumundadır. `evidence` listesi yalnız log yolları ve kısa gözlenebilir kanıt taşır. Enerji, süre, hız veya sonuç güzelliği beceri durumunun yerine geçmez.

## Yazma sınırı

Ajanlar öğrenciye ait her şeyi yalnız `learner/` altına yazar. Kurs içeriği ve arayüz salt okunur kabul edilir. Şema uyumsuzsa otomatik ilerletme yapmak yerine doğrulama hatasını açıkça bildir.

## İşlem, yedek ve arayüz önbelleği

- `learner/backups/`: Her başarılı geri bildirim kaydından hemen önceki dört durum dosyasının kurtarma kopyası.
- `learner/.locks/`: Aynı öğrenci alanına eşzamanlı yazmayı engelleyen geçici kilitler.
- `learner/.transactions/`: Başarısız veya yarıda kalmış işlem kanıtları; incelemeden silinmez.
- `learner/.cache/web/`: Kişisel local web build çıktısı. Paylaşılmaz ve public `web/dist/` ile karıştırılmaz.

`npm run doctor`, durum JSON’larını, habit toplamlarını, manifest kimliklerini ve yarım işlem işaretlerini salt okunur biçimde denetler.
