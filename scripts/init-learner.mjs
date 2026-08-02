import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const template = path.join(root, "learner-template");
const learner = path.join(root, "learner");

if (!fs.existsSync(template)) {
  console.error("learner-template/ bulunamadı; paket eksik olabilir.");
  process.exit(1);
}

if (fs.existsSync(learner)) {
  console.log("learner/ zaten var; hiçbir dosyanın üzerine yazılmadı.");
  process.exit(0);
}

fs.cpSync(template, learner, { recursive: true, errorOnExist: true });
console.log("Yerel learner/ çalışma alanı oluşturuldu. Bu klasör Git tarafından yok sayılır.");

