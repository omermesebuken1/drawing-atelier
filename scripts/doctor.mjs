import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateLearnerWorkspace } from "./lib/learner-validation.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const learnerRoot = path.join(root, "learner");
const courseRoot = path.join(root, "course", "tr");

if (!fs.existsSync(learnerRoot)) {
  console.error("learner/ bulunamadı. Önce `npm run init:learner` çalıştır.");
  process.exit(1);
}

const errors = validateLearnerWorkspace(learnerRoot, courseRoot);
const listDirectories = (relative) => {
  const directory = path.join(learnerRoot, relative);
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => path.posix.join(relative, entry.name));
};
const locks = listDirectories(".locks");
const transactions = listDirectories(".transactions");
const backups = listDirectories("backups");

if (locks.length) errors.push(`Kalan işlem kilidi: ${locks.join(", ")}`);
if (transactions.length) errors.push(`İncelenmesi gereken yarım işlem: ${transactions.join(", ")}`);

if (errors.length) {
  console.error(`Drawing Atelier doctor başarısız (${errors.length}):\n- ${errors.join("\n- ")}`);
  console.error("Kilit veya yarım işlem varsa içeriği incelemeden silme; backups/ altındaki son sağlam durum korunur.");
  process.exit(1);
}

console.log(`Drawing Atelier doctor başarılı: durum şeması, ders kimlikleri ve habit tutarlı; ${backups.length} işlem öncesi yedek var.`);
