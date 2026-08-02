import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ignored = new Set([".git","node_modules","dist","learner","tmp"]);
const allowedExtensions = new Set([".md",".json",".js",".mjs",".jsx",".css",".html",".yml",".yaml",".txt",".csv",".command",".bat",""]);
const findings = [];
const forbiddenText = [
  ["absolute user path", /\/Users\//g],
  ["private account path", /dellymac/gi],
  ["known private practice", /Practice\s+009/gi],
  ["known private date", /2026-08-02/g],
  ["private workspace reference", /Drawing Atelier\/source\/books/gi]
];

function walk(dir) {
  for (const entry of fs.readdirSync(dir,{withFileTypes:true})) {
    if (ignored.has(entry.name)) continue;
    const absolute=path.join(dir,entry.name);
    const relative=path.relative(root,absolute);
    if (entry.isDirectory()) { walk(absolute); continue; }
    if (relative === "scripts/privacy-check.mjs") continue;
    const ext=path.extname(entry.name).toLowerCase();
    if (ext === ".pdf") findings.push(`${relative}: PDF dosyası public depoya alınamaz.`);
    if (/\.(png|jpe?g|webp|gif|tiff?)$/i.test(entry.name) && !relative.startsWith("web/public/original-assets/")) findings.push(`${relative}: lisans kaydı olmayan raster dosya.`);
    if (!allowedExtensions.has(ext)) continue;
    const text=fs.readFileSync(absolute,"utf8");
    for (const [label,pattern] of forbiddenText) if (pattern.test(text)) findings.push(`${relative}: ${label}`);
  }
}

walk(root);
if (fs.existsSync(path.join(root,"learner"))) console.log("Not: yerel learner/ mevcut fakat .gitignore kapsamında; içeriği taranmadı.");

if (findings.length) {
  console.error(`Gizlilik denetimi başarısız (${findings.length}):\n- ${findings.join("\n- ")}`);
  process.exit(1);
}
console.log("Gizlilik denetimi başarılı: kişisel yol, bilinen özel kayıt, PDF veya lisanssız raster bulunmadı.");
