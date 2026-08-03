# Hızlı Başlangıç

## Yalnız kursu okumak

[Drawing Atelier web sitesini](https://omermesebuken1.github.io/drawing-atelier/) aç. Müfredat, bütün dersler, video seçkileri, practice bankaları ve ünite sentezleri doğrudan tarayıcıda okunabilir.

## Codex ile AI öğretmeni

1. Bu depoyu ZIP olarak indirip çıkar.
2. Codex masaüstü uygulamasında **Open folder** ile çıkarılan klasörü aç.
3. Sohbete şunu yaz:

   > Drawing Atelier'i başlat. Yerel öğrenci klasörünü hazırla; yalnız gerekli tanışma sorularını sor ve Unit 1 Lesson 1'i öğret.

Codex kökteki `AGENTS.md` ile `.agents/skills/drawing-tutor/SKILL.md` yönergelerini kullanır. İlk çalıştırmada `learner-template/` içinden özel `learner/` klasörü oluşturulur.

Node.js kurulu değilse bu AI öğretmeni için engel değildir: ajan `learner-template/` klasörünü kendi dosya araçlarıyla `learner/` olarak kopyalar. Node.js yalnız isteğe bağlı yerel web arayüzü ve yardımcı doğrulama komutları için gerekir.

## Claude Desktop / Cowork ile AI öğretmeni

1. İndirilen klasörü Claude Desktop veya Cowork çalışma klasörü olarak bağla.
2. Sohbete aynı başlangıç istemini yaz:

   > Drawing Atelier'i başlat. Yerel öğrenci klasörünü hazırla; yalnız gerekli tanışma sorularını sor ve Unit 1 Lesson 1'i öğret. Önce CLAUDE.md ve agent/TEACHING_PROTOCOL.md dosyalarını uygula.

Claude Code `CLAUDE.md` ve `.claude/skills/` içeriğini kullanabilir. Cowork sürümleri proje yönergelerini farklı biçimde yükleyebildiği için istemde dosyalar ayrıca belirtilir.

## Yerel web arayüzü

AI öğretmeni ile web arayüzü ayrı görevler görür: ajan öğretir ve kayıt tutar; arayüz dersleri ve yerel kayıtları salt okunur gösterir.

### macOS

`Drawing Atelier.command` dosyasına çift tıkla. macOS ilk açılışta izin isterse dosyaya sağ tıklayıp **Open/Aç** seç.

### Windows

`Drawing Atelier.bat` dosyasına çift tıkla.

Başlatıcı Node.js 20 veya üzerini bulamazsa anlaşılır bir hata verir. AI öğretmeni yerel web arayüzü olmadan çalışmaya devam eder; yalnız arayüzü açmak için güncel Node.js gerekir.

## Gizlilik

- Kişisel veriler yalnız `learner/` altında tutulur.
- `learner/` `.gitignore` içindedir.
- Kitap PDF'lerini veya özel referanslarını projeye eklemek istersen `learner/library/` altında tut.
- `course/` ve public site kişisel ilerleme verisi içermez.
- Çizim geri bildiriminde özgün görsel değiştirilmez; ayrı kopya ancak açık istekle oluşturulur.
- Drawing Atelier’in kendi sunucusu veya telemetrisi yoktur. Bununla birlikte Codex/Claude sohbetine verdiğin metin ve görseller seçtiğin AI sağlayıcısı tarafından işlenir; sağlayıcının gizlilik ve veri kullanımı ayarlarını ayrıca kontrol et.
