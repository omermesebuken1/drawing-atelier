# İstemci Kurulumu

## Ortak başlangıç

1. Proje kökünü çalışma klasörü olarak aç.
2. `learner/` yoksa `node scripts/init-learner.mjs` çalıştır.
3. Profil boşsa yalnız şu bilgileri iste: hitap tercihi, çizimdeki kişisel amaç, erişilebilir araçlar ve özellikle kaçınılmasını istediği bir yaklaşım olup olmadığı.
4. Yanıtları `learner/PROFILE.md` içine yaz.
5. Unit 1 Lesson 1 sözleşmesiyle öğretime başla.

Profil sorularını bir sınav veya uzun onboarding formuna dönüştürme. Kullanıcı yanıt vermek istemezse varsayılan kalem ve kâğıtla derse başlayabilir.

## Arayüz

Kullanıcı “arayüzü aç” derse önce `npm install` ve `npm --prefix web install` gerekip gerekmediğini kontrol et, sonra `npm run dev:local` çalıştır. Public site kişisel veri göstermez; yerel mod yalnız bu cihazdaki `learner/` klasörünü okur.

## İstemci farkları

- Codex: kök `AGENTS.md` ve `.agents/skills/drawing-tutor/SKILL.md`.
- Claude Code/Desktop: `CLAUDE.md` ve `.claude/skills/drawing-tutor/SKILL.md`.
- Cowork: proje yönergeleri otomatik görünmüyorsa başlangıç istemi `CLAUDE.md` ile bu dosyayı açıkça işaret eder.

Hiçbir istemcide model API anahtarı, MCP sunucusu veya bulut öğrenci hesabı gerekli değildir.

