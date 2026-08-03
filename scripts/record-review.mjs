import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  loadCourseIndex,
  validateLearnerObjects,
  validateReviewPayload
} from "./lib/learner-validation.mjs";

const scriptRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const valueAfter = (flag) => {
  const index = args.indexOf(flag);
  return index >= 0 ? args[index + 1] : undefined;
};
const root = valueAfter("--root") ? path.resolve(valueAfter("--root")) : scriptRoot;
const payloadValue = valueAfter("--payload");
const dryRun = args.includes("--dry-run");

if (!payloadValue) {
  console.error("Kullanım: node scripts/record-review.mjs --payload learner/tmp/review.json [--dry-run] [--root /path]");
  process.exit(1);
}

const learnerRoot = path.join(root, "learner");
const courseRoot = path.join(root, "course", "tr");
const currentPath = path.join(learnerRoot, "state", "current.json");
const matrixPath = path.join(learnerRoot, "state", "skill-matrix.json");
const habitPath = path.join(learnerRoot, "state", "habit.csv");
const currentSummaryPath = path.join(learnerRoot, "state", "CURRENT.md");
const allowedImageExtensions = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".tif", ".tiff", ".heic", ".heif"]);

if (!fs.existsSync(currentPath)) throw new Error("learner/ yok; önce node scripts/init-learner.mjs çalıştır.");
const payloadPath = path.isAbsolute(payloadValue) ? payloadValue : path.resolve(root, payloadValue);
const payload = JSON.parse(fs.readFileSync(payloadPath, "utf8"));
const course = loadCourseIndex(courseRoot);

function readState() {
  return {
    current: JSON.parse(fs.readFileSync(currentPath, "utf8")),
    matrix: JSON.parse(fs.readFileSync(matrixPath, "utf8")),
    habitText: fs.readFileSync(habitPath, "utf8")
  };
}

function failValidation(errors) {
  if (errors.length) throw new Error(`Kayıt doğrulaması başarısız:\n- ${errors.join("\n- ")}`);
}

function sha256(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function atomicReplace(file, content) {
  const temp = `${file}.tmp-${process.pid}-${crypto.randomUUID()}`;
  fs.writeFileSync(temp, content, { flag: "wx" });
  fs.renameSync(temp, file);
}

function acquireLock() {
  const parent = path.join(learnerRoot, ".locks");
  const lock = path.join(parent, "record-review.lock");
  fs.mkdirSync(parent, { recursive: true });
  try {
    fs.mkdirSync(lock);
    fs.writeFileSync(path.join(lock, "owner.json"), `${JSON.stringify({ pid: process.pid, created_at: new Date().toISOString(), payload: path.relative(root, payloadPath) }, null, 2)}\n`);
    return lock;
  } catch (error) {
    if (error.code === "EEXIST") throw new Error("Başka bir geri bildirim kaydı sürüyor veya önceki işlem kilit bıraktı. `npm run doctor` ile durumu kontrol et.");
    throw error;
  }
}

const initial = readState();
failValidation(validateLearnerObjects({ ...initial, course }));
failValidation(validateReviewPayload(payload, { course, matrix: initial.matrix, current: initial.current }));

for (const source of payload.source_images ?? []) {
  const resolved = path.resolve(source);
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) throw new Error(`source_images içinde bulunamayan dosya var: ${source}`);
  if (!allowedImageExtensions.has(path.extname(resolved).toLowerCase())) throw new Error(`Desteklenmeyen teslim görseli: ${source}`);
  if (fs.statSync(resolved).size > 50 * 1024 * 1024) throw new Error(`Teslim görseli 50 MB sınırını aşıyor: ${source}`);
}

const number = initial.current.next_practice_number;
const padded = String(number).padStart(3, "0");
const practiceId = `practice-${padded}`;
const year = payload.date.slice(0, 4);
const logRelative = path.posix.join("logs", year, `${payload.date}-${practiceId}.md`);
const logPath = path.join(learnerRoot, ...logRelative.split("/"));
const submissionRelative = path.posix.join("submissions", year, `${payload.date}-${practiceId}`);
const submissionDir = path.join(learnerRoot, ...submissionRelative.split("/"));
if (fs.existsSync(logPath) || fs.existsSync(submissionDir)) throw new Error(`Practice hedefi zaten var: ${practiceId}`);

if (dryRun) {
  console.log(JSON.stringify({
    practice_id: practiceId,
    log: logRelative,
    submission_directory: submissionRelative,
    image_count: (payload.source_images ?? []).length,
    next_unit_id: payload.next_unit_id ?? payload.unit_id,
    next_lesson_id: payload.next_lesson_id ?? payload.lesson_id,
    validation: "passed"
  }, null, 2));
  process.exit(0);
}

const lockPath = acquireLock();
const transactionId = `${payload.date}-${practiceId}-${process.pid}`;
const transactionRoot = path.join(learnerRoot, ".transactions", transactionId);
const stagedSubmission = path.join(transactionRoot, "submission");
const stagedLog = path.join(transactionRoot, "review.md");
const backupDir = path.join(learnerRoot, "backups", `${payload.date}-${practiceId}-before`);
let committedSubmission = false;
let committedLog = false;
let success = false;

try {
  const state = readState();
  failValidation(validateLearnerObjects({ ...state, course }));
  if (state.current.next_practice_number !== number) throw new Error("Practice numarası işlem sırasında değişti; kayıt güvenli biçimde durduruldu.");
  failValidation(validateReviewPayload(payload, { course, matrix: state.matrix, current: state.current }));

  fs.mkdirSync(stagedSubmission, { recursive: true });
  const names = new Set();
  const imageTargets = (payload.source_images ?? []).map((source, index) => {
    const resolved = path.resolve(source);
    const extension = path.extname(resolved).toLowerCase();
    const rawBase = path.basename(resolved, path.extname(resolved)).replace(/[^a-zA-Z0-9._-]+/g, "-") || `submission-${index + 1}`;
    let filename = `${rawBase}${extension}`;
    let suffix = 2;
    while (names.has(filename)) filename = `${rawBase}-${suffix++}${extension}`;
    names.add(filename);
    const staged = path.join(stagedSubmission, filename);
    fs.copyFileSync(resolved, staged, fs.constants.COPYFILE_EXCL);
    return {
      filename,
      staged,
      relative: path.posix.join(submissionRelative, filename),
      sha256: sha256(staged)
    };
  });

  const log = `# Practice ${padded} — Geri Bildirim\n\n- **Ünite / ders:** ${payload.unit_id} / ${payload.lesson_id}\n- **Çalışma türü:** ${payload.work_type}\n- **Özgün görev:** ${payload.assignment_path ?? "Ajanın sohbet içinde verdiği ders sözleşmesi"}\n- **Teslim dosyaları:** ${imageTargets.length ? imageTargets.map((item) => item.relative).join(", ") : "Görsel dosya kopyalanmadı"}\n- **Dosya özetleri:** ${imageTargets.length ? imageTargets.map((item) => `${item.filename}: ${item.sha256}`).join("; ") : "Yok"}\n- **Değerlendirilen kavram:** Aktif dersin tek öğrenme hedefi\n- **Değerlendirilmeyen alanlar:** Öğretilmemiş kavramlar, hız, süre ve sonuç estetiği\n\n## Gözlenebilir bulgular\n\n${payload.observations.map((item) => `- ${item}`).join("\n")}\n\n## Çalışan unsurlar\n\n${payload.working_elements.length ? payload.working_elements.map((item, index) => `${index + 1}. ${item}`).join("\n") : "Bu teslimde kanıtlanan ayrı bir çalışan unsur kaydedilmedi."}\n\n## Ana kavram ayrımı\n\n${payload.primary_gap ?? "Hedef karşılandı; zorunlu düzeltme tekrarı yok."}\n\n## Yeniden öğretim\n\n${payload.reteaching ?? "Gerekmedi."}\n\n## İkincil teknik nokta\n\n${payload.secondary_point ?? "Yok."}\n\n## Kanıt ve ilerleme\n\n- **Beceri matrisi:** ${payload.skill_update ? `${payload.skill_update.axis} → ${payload.skill_update.status}` : "Değişiklik yok"}\n- **Sonraki adım:** ${payload.next_step}\n`;
  fs.writeFileSync(stagedLog, log, { flag: "wx" });

  const habitText = `${state.habitText.trimEnd()}\n${payload.date},${practiceId},${payload.work_type},${payload.unit_id},${payload.lesson_id},true\n`;
  const uniqueDays = new Set(habitText.trim().split(/\r?\n/).slice(1).map((row) => row.split(",")[0]).filter(Boolean));
  const current = structuredClone(state.current);
  current.status = "active";
  current.active_unit_id = payload.next_unit_id ?? payload.unit_id;
  current.active_lesson_id = payload.next_lesson_id ?? payload.lesson_id;
  current.active_assignment_id = null;
  current.next_practice_number = number + 1;
  current.totals.practices = number;
  current.totals.drawing_days = uniqueDays.size;
  current.last_log = logRelative;

  const matrix = structuredClone(state.matrix);
  if (payload.skill_update) {
    const entry = matrix.axes[payload.skill_update.axis];
    entry.status = payload.skill_update.status;
    entry.evidence.push({ log: logRelative, note: payload.skill_update.note });
  }

  failValidation(validateLearnerObjects({ current, matrix, habitText, course }));
  const currentSummary = `# Güncel Durum\n\n- **Durum:** Aktif\n- **Aktif ünite:** ${current.active_unit_id}\n- **Aktif ders:** ${current.active_lesson_id}\n- **Son teslim:** Practice ${padded}\n- **Son kayıt:** ${logRelative}\n- **Sonraki adım:** ${payload.next_step}\n\nTeknik durum yalnız gözlenebilir kanıtla güncellenmiştir; süre veya hız kullanılmamıştır.\n`;

  if (fs.existsSync(backupDir)) throw new Error(`Yedek hedefi zaten var: ${path.relative(learnerRoot, backupDir)}`);
  fs.mkdirSync(backupDir, { recursive: true });
  for (const file of [currentPath, matrixPath, habitPath, currentSummaryPath]) fs.copyFileSync(file, path.join(backupDir, path.basename(file)));
  fs.writeFileSync(path.join(backupDir, "manifest.json"), `${JSON.stringify({ schema_version: 1, created_at: new Date().toISOString(), before_practice: practiceId, files: ["current.json", "skill-matrix.json", "habit.csv", "CURRENT.md"] }, null, 2)}\n`);

  fs.mkdirSync(path.dirname(submissionDir), { recursive: true });
  fs.renameSync(stagedSubmission, submissionDir);
  committedSubmission = true;
  fs.mkdirSync(path.dirname(logPath), { recursive: true });
  fs.renameSync(stagedLog, logPath);
  committedLog = true;
  atomicReplace(habitPath, habitText);
  atomicReplace(currentPath, `${JSON.stringify(current, null, 2)}\n`);
  atomicReplace(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`);
  atomicReplace(currentSummaryPath, currentSummary);
  success = true;
  fs.rmSync(transactionRoot, { recursive: true, force: true });
  console.log(`Practice ${padded} yerel olarak kaydedildi: ${logRelative}`);
  console.log(`İşlem öncesi yedek: ${path.relative(learnerRoot, backupDir)}`);
} catch (error) {
  if (fs.existsSync(backupDir)) {
    for (const [backupName, target] of [["current.json", currentPath], ["skill-matrix.json", matrixPath], ["habit.csv", habitPath], ["CURRENT.md", currentSummaryPath]]) {
      const backup = path.join(backupDir, backupName);
      if (fs.existsSync(backup)) atomicReplace(target, fs.readFileSync(backup));
    }
  }
  if (committedLog && fs.existsSync(logPath)) fs.rmSync(logPath);
  if (committedSubmission && fs.existsSync(submissionDir)) fs.rmSync(submissionDir, { recursive: true, force: true });
  fs.mkdirSync(transactionRoot, { recursive: true });
  fs.writeFileSync(path.join(transactionRoot, "FAILED.txt"), `${new Date().toISOString()}\n${error.stack ?? error.message}\n`);
  throw error;
} finally {
  if (success && fs.existsSync(transactionRoot)) fs.rmSync(transactionRoot, { recursive: true, force: true });
  fs.rmSync(lockPath, { recursive: true, force: true });
}
