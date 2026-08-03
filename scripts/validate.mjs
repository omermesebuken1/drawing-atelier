import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateLearnerWorkspace } from "./lib/learner-validation.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const courseRoot = path.join(root, "course", "tr");
const errors = [];
const requiredLessonHeadings = [
  "## Ders sözleşmesi",
  "## Bakılacak görsel ipuçları",
  "## Açık anlatım",
  "## Karar sırası",
  "## Gösterim desteği",
  "## Yönlendirilmiş alıştırma",
  "## Bitiş koşulu",
  "## Kaynaklar"
];

const readJson = (file) => {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (error) { errors.push(`${path.relative(root,file)} geçerli JSON değil: ${error.message}`); return null; }
};

const manifest = readJson(path.join(courseRoot, "manifest.json"));
if (!manifest) process.exit(1);
if (manifest.schema_version !== 1) errors.push("manifest schema_version 1 olmalı.");
if (manifest.locale !== "tr") errors.push("v1 manifest locale tr olmalı.");
if (manifest.units?.length !== 8 || manifest.unit_order?.length !== 8) errors.push("Müfredat tam sekiz ünite içermeli.");

const seenUnitIds = new Set();
const seenLessonIds = new Set();
const visualGuideUnits = new Set(["unit-04", "unit-07"]);
for (const unitRef of manifest.units ?? []) {
  if (seenUnitIds.has(unitRef.id)) errors.push(`Tekrarlanan ünite kimliği: ${unitRef.id}`);
  seenUnitIds.add(unitRef.id);
  const unitJsonPath = path.join(courseRoot, unitRef.path);
  const unit = readJson(unitJsonPath);
  if (!unit) continue;
  const dir = path.dirname(unitJsonPath);
  for (const required of ["UNIT.md","VIDEOS.md","PRACTICE_BANK.md","UNIT_SYNTHESIS.md"]) {
    if (!fs.existsSync(path.join(dir,required))) errors.push(`${unit.id}: ${required} eksik.`);
  }
  if (!Array.isArray(unit.lesson_order) || unit.lesson_order.length < 5) errors.push(`${unit.id}: en az beş ders gerekli.`);
  for (const lessonId of unit.lesson_order ?? []) {
    const stable = `${unit.id}/${lessonId}`;
    if (seenLessonIds.has(stable)) errors.push(`Tekrarlanan ders kimliği: ${stable}`);
    seenLessonIds.add(stable);
    const file = path.join(dir,"lessons",`${lessonId}.md`);
    if (!fs.existsSync(file)) { errors.push(`${stable}: ders dosyası eksik.`); continue; }
    const text = fs.readFileSync(file,"utf8");
    for (const heading of requiredLessonHeadings) if (!text.includes(heading)) errors.push(`${stable}: '${heading}' eksik.`);
    if ((text.match(/\*\*Tek öğrenme hedefi:\*\*/g) ?? []).length !== 1) errors.push(`${stable}: tam bir tek öğrenme hedefi olmalı.`);
    if (/\b\d+\s*(dakika|dk\.?|saat)\b/iu.test(text)) errors.push(`${stable}: süre kotası içeren ifade bulundu.`);
    if (/ilk çizim\s*(yanlış|hatalı)|zorunlu ikinci (çizim|deneme)/iu.test(text)) errors.push(`${stable}: zorunlu hata/tekrar varsayımı bulundu.`);
    if (visualGuideUnits.has(unit.id)) {
      const expectedAsset = `../../../assets/visual-guides/${unit.id}-${lessonId}.webp`;
      if (!text.includes(expectedAsset)) errors.push(`${stable}: özgün görsel gösterim eksik (${expectedAsset}).`);
    }
  }
  const videos = fs.readFileSync(path.join(dir,"VIDEOS.md"),"utf8");
  for (const match of videos.matchAll(/^##\s+U\d+\.L\d+/gm)) {
    const section = videos.slice(match.index, videos.indexOf("\n## ", match.index + 4) === -1 ? videos.length : videos.indexOf("\n## ", match.index + 4));
    for (const field of ["**Rol:**","**Eğitmen/kurum:**","**Doğrudan bağlantı:**","**Neden izle:**","**İzlerken bak:**","**Dil/altyazı:**","**Kapsam sınırı:**"]) {
      if (!section.includes(field)) errors.push(`${unit.id}/VIDEOS.md: '${field}' eksik.`);
    }
  }
}

const assetManifest = readJson(path.join(courseRoot, "assets", "manifest.json"));
for (const asset of assetManifest?.assets ?? []) {
  const file = path.join(courseRoot, "assets", asset.path);
  if (!fs.existsSync(file)) errors.push(`Asset manifest dosyası bulunamadı: ${asset.path}`);
  if (!/^unit-\d{2}\/lesson-\d{2}$/.test(asset.lesson ?? "")) errors.push(`Asset ders eşlemesi geçersiz: ${asset.lesson}`);
}

for (const learnerDirectory of ["learner-template", "learner"]) {
  const learnerRoot = path.join(root, learnerDirectory);
  if (!fs.existsSync(learnerRoot)) continue;
  for (const error of validateLearnerWorkspace(learnerRoot, courseRoot)) errors.push(`${learnerDirectory}: ${error}`);
}

if (errors.length) {
  console.error(`Doğrulama başarısız (${errors.length}):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}

console.log(`Doğrulama başarılı: ${manifest.units.length} ünite, ${seenLessonIds.size} ders, tam ders/video sözleşmeleri.`);
