# İstemci Kurulumu

## Ortak başlangıç

1. Proje kökünü çalışma klasörü olarak aç.
2. `learner/` yoksa `node scripts/init-learner.mjs` çalıştır. Node.js yoksa `learner-template/` klasörünü dosya araçlarınla eksiksiz biçimde `learner/` olarak kopyala; var olan dosyaların üzerine yazma.
3. Profil boşsa yalnız şu bilgileri iste: hitap tercihi, çizimdeki kişisel amaç, erişilebilir araçlar ve özellikle kaçınılmasını istediği bir yaklaşım olup olmadığı.
4. Yanıtları `learner/PROFILE.md` içine yaz.
5. Unit 1 Lesson 1 sözleşmesiyle öğretime başla.

Profil sorularını bir sınav veya uzun onboarding formuna dönüştürme. Kullanıcı yanıt vermek istemezse varsayılan kalem ve kâğıtla derse başlayabilir.

## Arayüz

Kullanıcı “arayüzü aç” derse Node.js 20 veya üzerini doğrula, gerekirse `npm --prefix web ci` çalıştır, sonra `npm run dev:local` komutunu başlat. Public site kişisel veri göstermez; yerel mod yalnız bu cihazdaki `learner/` klasörünü okur. Yerel build çıktısı `learner/.cache/web/` altında kalır.

## İstemci farkları

- Codex: kök `AGENTS.md` ve `.agents/skills/drawing-tutor/SKILL.md`.
- Claude Code/Desktop: `CLAUDE.md` ve `.claude/skills/drawing-tutor/SKILL.md`.
- Cowork: proje yönergeleri otomatik görünmüyorsa başlangıç istemi `CLAUDE.md` ile bu dosyayı açıkça işaret eder.

Hiçbir istemcide ayrıca model API anahtarı, MCP sunucusu veya Drawing Atelier öğrenci hesabı gerekli değildir. Codex/Claude ile paylaşılan içerik seçilen sağlayıcının veri politikasına tabidir.
