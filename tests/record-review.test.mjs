import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { validateLearnerWorkspace } from "../scripts/lib/learner-validation.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const recorder = path.join(projectRoot, "scripts", "record-review.mjs");

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "atelier-record-"));
  fs.cpSync(path.join(projectRoot, "course"), path.join(root, "course"), { recursive: true });
  fs.cpSync(path.join(projectRoot, "learner-template"), path.join(root, "learner"), { recursive: true });
  fs.mkdirSync(path.join(root, "learner", "tmp"), { recursive: true });
  const drawing = path.join(root, "drawing.jpg");
  fs.writeFileSync(drawing, Buffer.from("original-image-fixture"));
  const payload = {
    date: "2026-08-03",
    work_type: "lesson_exercise",
    unit_id: "unit-01",
    lesson_id: "lesson-01",
    source_images: [drawing],
    assignment_path: "assignments/practice-001.md",
    observations: ["Üç kenar fragmanı görünür biçimde ayrılmış."],
    working_elements: ["Kenarın iki tarafı adlandırılmış."],
    primary_gap: null,
    secondary_point: null,
    reteaching: null,
    next_step: "Aynı ayrımı yeni bir nesneye aktar.",
    next_unit_id: "unit-01",
    next_lesson_id: "lesson-02",
    skill_update: null
  };
  const payloadPath = path.join(root, "learner", "tmp", "review.json");
  fs.writeFileSync(payloadPath, `${JSON.stringify(payload, null, 2)}\n`);
  return { root, drawing, payload, payloadPath };
}

function record(root, payloadPath, extra = []) {
  return spawnSync(process.execPath, [recorder, "--root", root, "--payload", payloadPath, ...extra], { cwd: root, encoding: "utf8" });
}

test("review kaydını özgün görsel, log, durum ve yedekle tek işlemde tamamlar", () => {
  const { root, drawing, payloadPath } = fixture();
  try {
    const result = record(root, payloadPath);
    assert.equal(result.status, 0, result.stderr);
    const learner = path.join(root, "learner");
    const current = JSON.parse(fs.readFileSync(path.join(learner, "state", "current.json"), "utf8"));
    assert.equal(current.next_practice_number, 2);
    assert.equal(current.totals.practices, 1);
    assert.equal(current.active_lesson_id, "lesson-02");
    assert.ok(fs.existsSync(path.join(learner, current.last_log)));
    const copied = path.join(learner, "submissions", "2026", "2026-08-03-practice-001", "drawing.jpg");
    assert.deepEqual(fs.readFileSync(copied), fs.readFileSync(drawing));
    assert.ok(fs.existsSync(path.join(learner, "backups", "2026-08-03-practice-001-before", "manifest.json")));
    assert.deepEqual(validateLearnerWorkspace(learner, path.join(root, "course", "tr")), []);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("manifestte olmayan next_lesson_id değerini yazmadan reddeder", () => {
  const { root, payload, payloadPath } = fixture();
  try {
    payload.next_lesson_id = "lesson-99";
    fs.writeFileSync(payloadPath, `${JSON.stringify(payload, null, 2)}\n`);
    const result = record(root, payloadPath, ["--dry-run"]);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /next_lesson_id hedef ünitede değil/);
    const current = JSON.parse(fs.readFileSync(path.join(root, "learner", "state", "current.json"), "utf8"));
    assert.equal(current.next_practice_number, 1);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("mevcut kayıt kilidinde eşzamanlı yazmayı durdurur", () => {
  const { root, payloadPath } = fixture();
  try {
    fs.mkdirSync(path.join(root, "learner", ".locks", "record-review.lock"), { recursive: true });
    const result = record(root, payloadPath);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Başka bir geri bildirim kaydı sürüyor/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("ünite sentezinden yalnız sıradaki ünitenin ilk dersine geçer", () => {
  const { root, payload, payloadPath } = fixture();
  try {
    const currentPath = path.join(root, "learner", "state", "current.json");
    const current = JSON.parse(fs.readFileSync(currentPath, "utf8"));
    current.active_lesson_id = "lesson-05";
    fs.writeFileSync(currentPath, `${JSON.stringify(current, null, 2)}\n`);
    payload.work_type = "unit_synthesis";
    payload.lesson_id = "lesson-05";
    payload.next_unit_id = "unit-02";
    payload.next_lesson_id = "lesson-01";
    fs.writeFileSync(payloadPath, `${JSON.stringify(payload, null, 2)}\n`);
    const result = record(root, payloadPath);
    assert.equal(result.status, 0, result.stderr);
    const updated = JSON.parse(fs.readFileSync(currentPath, "utf8"));
    assert.equal(updated.active_unit_id, "unit-02");
    assert.equal(updated.active_lesson_id, "lesson-01");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
