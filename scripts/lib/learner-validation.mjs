import fs from "node:fs";
import path from "node:path";

export const WORK_TYPES = new Set(["lesson_exercise", "reinforcement", "application", "unit_synthesis", "play"]);
export const SKILL_SCALE = ["not_observed", "recognition", "guided", "independent", "transfer"];
const CURRENT_STATUSES = new Set(["new", "active", "paused"]);

function isObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isInteger(value, minimum = 0) {
  return Number.isInteger(value) && value >= minimum;
}

export function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "")) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function isSafeRelative(value) {
  if (typeof value !== "string" || !value || value.includes("\0") || /[\r\n]/.test(value)) return false;
  const normalized = value.replaceAll("\\", "/");
  return !path.isAbsolute(value) && normalized !== ".." && !normalized.startsWith("../") && !normalized.includes("/../");
}

export function loadCourseIndex(courseRoot) {
  const manifest = JSON.parse(fs.readFileSync(path.join(courseRoot, "manifest.json"), "utf8"));
  const units = new Map();
  for (const reference of manifest.units ?? []) {
    const unit = JSON.parse(fs.readFileSync(path.join(courseRoot, reference.path), "utf8"));
    units.set(reference.id, { reference, unit });
  }
  return { manifest, units };
}

export function validateCurrent(current, course) {
  const errors = [];
  if (!isObject(current)) return ["current.json bir nesne olmalı."];
  if (current.schema_version !== 1) errors.push("current.schema_version 1 olmalı.");
  if (current.locale !== "tr") errors.push("current.locale tr olmalı.");
  if (!CURRENT_STATUSES.has(current.status)) errors.push("current.status new, active veya paused olmalı.");
  const unitEntry = course.units.get(current.active_unit_id);
  if (!unitEntry) errors.push(`current.active_unit_id manifest içinde değil: ${current.active_unit_id}`);
  else if (!unitEntry.unit.lesson_order.includes(current.active_lesson_id)) errors.push(`current.active_lesson_id aktif ünitede değil: ${current.active_lesson_id}`);
  if (current.active_assignment_id !== null && (typeof current.active_assignment_id !== "string" || !/^[a-z0-9-]+$/.test(current.active_assignment_id))) {
    errors.push("current.active_assignment_id null veya sabit bir kimlik olmalı; dosya yolu olamaz.");
  }
  if (!isInteger(current.next_practice_number, 1)) errors.push("current.next_practice_number pozitif tam sayı olmalı.");
  if (!isObject(current.totals)) errors.push("current.totals nesnesi gerekli.");
  else {
    if (!isInteger(current.totals.practices)) errors.push("current.totals.practices negatif olmayan tam sayı olmalı.");
    if (!isInteger(current.totals.drawing_days)) errors.push("current.totals.drawing_days negatif olmayan tam sayı olmalı.");
    if (isInteger(current.next_practice_number, 1) && isInteger(current.totals.practices) && current.totals.practices !== current.next_practice_number - 1) {
      errors.push("current.totals.practices, next_practice_number - 1 ile eşleşmeli.");
    }
    if (isInteger(current.totals.practices) && isInteger(current.totals.drawing_days) && current.totals.drawing_days > current.totals.practices) {
      errors.push("current.totals.drawing_days practice sayısını aşamaz.");
    }
  }
  if (current.last_log !== null && (!isSafeRelative(current.last_log) || !/^logs\/\d{4}\/\d{4}-\d{2}-\d{2}-practice-\d{3,}\.md$/.test(current.last_log.replaceAll("\\", "/")))) {
    errors.push("current.last_log güvenli ve beklenen göreli log yolu olmalı.");
  }
  return errors;
}

export function validateSkillMatrix(matrix) {
  const errors = [];
  if (!isObject(matrix)) return ["skill-matrix.json bir nesne olmalı."];
  if (matrix.schema_version !== 1) errors.push("skill-matrix.schema_version 1 olmalı.");
  if (!Array.isArray(matrix.scale) || matrix.scale.join("|") !== SKILL_SCALE.join("|")) errors.push("skill-matrix.scale beklenen beş aşamayla eşleşmeli.");
  if (!isObject(matrix.axes) || Object.keys(matrix.axes).length === 0) return [...errors, "skill-matrix.axes boş olmayan bir nesne olmalı."];
  for (const [axis, entry] of Object.entries(matrix.axes)) {
    if (!/^[a-z0-9_]+$/.test(axis)) errors.push(`Geçersiz beceri ekseni: ${axis}`);
    if (!isObject(entry) || !SKILL_SCALE.includes(entry.status)) {
      errors.push(`${axis}: geçersiz beceri durumu.`);
      continue;
    }
    if (!Array.isArray(entry.evidence)) {
      errors.push(`${axis}: evidence bir liste olmalı.`);
      continue;
    }
    for (const evidence of entry.evidence) {
      if (!isObject(evidence) || !isSafeRelative(evidence.log) || typeof evidence.note !== "string" || !evidence.note.trim()) {
        errors.push(`${axis}: her kanıt güvenli log yolu ve boş olmayan not taşımalı.`);
      }
    }
  }
  return errors;
}

export function validateHabit(habitText, course) {
  const errors = [];
  const lines = habitText.trimEnd().split(/\r?\n/);
  const expectedHeader = "date,practice_id,work_type,unit_id,lesson_id,completed";
  if (lines[0] !== expectedHeader) errors.push("habit.csv başlığı beklenen şemayla eşleşmiyor.");
  const practiceIds = new Set();
  for (const [offset, line] of lines.slice(1).entries()) {
    if (!line.trim()) continue;
    const row = line.split(",");
    const lineNumber = offset + 2;
    if (row.length !== 6) {
      errors.push(`habit.csv satır ${lineNumber}: altı alan gerekli.`);
      continue;
    }
    const [date, practiceId, workType, unitId, lessonId, completed] = row;
    if (!isRealDate(date)) errors.push(`habit.csv satır ${lineNumber}: geçersiz tarih.`);
    if (!/^practice-\d{3,}$/.test(practiceId)) errors.push(`habit.csv satır ${lineNumber}: geçersiz practice_id.`);
    if (practiceIds.has(practiceId)) errors.push(`habit.csv satır ${lineNumber}: yinelenen practice_id.`);
    practiceIds.add(practiceId);
    if (!WORK_TYPES.has(workType)) errors.push(`habit.csv satır ${lineNumber}: geçersiz work_type.`);
    const unitEntry = course.units.get(unitId);
    if (!unitEntry) errors.push(`habit.csv satır ${lineNumber}: bilinmeyen unit_id.`);
    else if (!unitEntry.unit.lesson_order.includes(lessonId)) errors.push(`habit.csv satır ${lineNumber}: ders üniteyle eşleşmiyor.`);
    if (!new Set(["true", "false"]).has(completed)) errors.push(`habit.csv satır ${lineNumber}: completed true/false olmalı.`);
  }
  return { errors, rows: lines.slice(1).filter(Boolean) };
}

export function validateLearnerObjects({ current, matrix, habitText, course }) {
  const errors = [...validateCurrent(current, course), ...validateSkillMatrix(matrix)];
  const habit = validateHabit(habitText, course);
  errors.push(...habit.errors);
  if (isObject(current?.totals)) {
    const uniqueDays = new Set(habit.rows.map((row) => row.split(",")[0]));
    if (current.totals.practices !== habit.rows.length) errors.push("current.totals.practices habit.csv satır sayısıyla eşleşmiyor.");
    if (current.totals.drawing_days !== uniqueDays.size) errors.push("current.totals.drawing_days benzersiz habit.csv tarihleriyle eşleşmiyor.");
  }
  return errors;
}

export function validateLearnerWorkspace(learnerRoot, courseRoot) {
  const course = loadCourseIndex(courseRoot);
  const required = ["state/current.json", "state/skill-matrix.json", "state/habit.csv", "state/CURRENT.md"];
  const missing = required.filter((relative) => !fs.existsSync(path.join(learnerRoot, relative)));
  if (missing.length) return missing.map((relative) => `${relative} eksik.`);
  let current;
  let matrix;
  try {
    current = JSON.parse(fs.readFileSync(path.join(learnerRoot, "state", "current.json"), "utf8"));
  } catch (error) {
    return [`state/current.json geçerli JSON değil: ${error.message}`];
  }
  try {
    matrix = JSON.parse(fs.readFileSync(path.join(learnerRoot, "state", "skill-matrix.json"), "utf8"));
  } catch (error) {
    return [`state/skill-matrix.json geçerli JSON değil: ${error.message}`];
  }
  const habitText = fs.readFileSync(path.join(learnerRoot, "state", "habit.csv"), "utf8");
  const errors = validateLearnerObjects({ current, matrix, habitText, course });
  if (current?.last_log && !fs.existsSync(path.join(learnerRoot, current.last_log))) errors.push(`current.last_log bulunamadı: ${current.last_log}`);
  return errors;
}

function validText(value, { required = false, maximum = 4000 } = {}) {
  if (value === null || value === undefined) return !required;
  return typeof value === "string" && !value.includes("\0") && value.length <= maximum && (!required || Boolean(value.trim()));
}

export function validateReviewPayload(payload, { course, matrix, current }) {
  const errors = [];
  if (!isObject(payload)) return ["Review payload bir nesne olmalı."];
  if (!isRealDate(payload.date)) errors.push("date gerçek bir YYYY-MM-DD tarihi olmalı.");
  if (!WORK_TYPES.has(payload.work_type)) errors.push(`Geçersiz work_type: ${payload.work_type}`);
  const unitEntry = course.units.get(payload.unit_id);
  if (!unitEntry) errors.push(`Bilinmeyen unit_id: ${payload.unit_id}`);
  else if (!unitEntry.unit.lesson_order.includes(payload.lesson_id)) errors.push(`Bilinmeyen lesson_id: ${payload.lesson_id}`);
  if (current && (payload.unit_id !== current.active_unit_id || payload.lesson_id !== current.active_lesson_id)) {
    errors.push("Review payload aktif ünite ve dersle eşleşmeli.");
  }
  const nextUnitId = payload.next_unit_id ?? payload.unit_id;
  const nextUnitEntry = course.units.get(nextUnitId);
  if (!nextUnitEntry) errors.push(`Bilinmeyen next_unit_id: ${nextUnitId}`);
  else {
    const nextLessonId = payload.next_lesson_id ?? (nextUnitId === payload.unit_id ? payload.lesson_id : null);
    if (!nextLessonId || !nextUnitEntry.unit.lesson_order.includes(nextLessonId)) errors.push(`next_lesson_id hedef ünitede değil: ${payload.next_lesson_id}`);
  }
  if (nextUnitId !== payload.unit_id) {
    const currentIndex = course.manifest.unit_order.indexOf(payload.unit_id);
    if (course.manifest.unit_order[currentIndex + 1] !== nextUnitId) errors.push("next_unit_id yalnız sıradaki ünite olabilir.");
    if (payload.work_type !== "unit_synthesis") errors.push("Başka üniteye geçiş yalnız unit_synthesis kaydından sonra yapılabilir.");
  }
  if (!Array.isArray(payload.observations) || payload.observations.length === 0 || payload.observations.length > 12 || payload.observations.some((item) => !validText(item, { required: true, maximum: 1000 }))) {
    errors.push("observations bir–on iki boş olmayan kısa bulgu içermeli.");
  }
  if (!Array.isArray(payload.working_elements) || payload.working_elements.length > 2 || payload.working_elements.some((item) => !validText(item, { required: true, maximum: 1000 }))) {
    errors.push("working_elements sıfır–iki kısa giriş içermeli.");
  }
  for (const key of ["primary_gap", "secondary_point", "reteaching"]) {
    if (!validText(payload[key], { maximum: 4000 })) errors.push(`${key} geçerli kısa metin veya null olmalı.`);
  }
  if (payload.primary_gap && !validText(payload.reteaching, { required: true })) errors.push("primary_gap varsa önce reteaching metni gerekli.");
  if (!validText(payload.next_step, { required: true, maximum: 2000 })) errors.push("next_step boş olmayan kısa metin olmalı.");
  if (payload.assignment_path !== undefined && payload.assignment_path !== null && !isSafeRelative(payload.assignment_path)) errors.push("assignment_path güvenli göreli yol olmalı.");
  if (!Array.isArray(payload.source_images ?? []) || (payload.source_images ?? []).length > 12) errors.push("source_images en fazla on iki dosya içeren liste olmalı.");
  if (payload.skill_update !== null && payload.skill_update !== undefined) {
    const update = payload.skill_update;
    const entry = matrix?.axes?.[update.axis];
    if (!entry) errors.push(`Bilinmeyen skill axis: ${update.axis}`);
    if (!SKILL_SCALE.includes(update.status)) errors.push(`Bilinmeyen skill status: ${update.status}`);
    if (!validText(update.note, { required: true, maximum: 1000 })) errors.push("skill_update.note boş olmayan kanıt metni olmalı.");
    if (entry && SKILL_SCALE.includes(update.status)) {
      const before = SKILL_SCALE.indexOf(entry.status);
      const after = SKILL_SCALE.indexOf(update.status);
      if (after < before) errors.push("Beceri durumu otomatik olarak geriye alınamaz.");
      if (after - before > 1) errors.push("Beceri durumu tek bir kayıtta birden fazla aşama atlayamaz.");
    }
  }
  return errors;
}
