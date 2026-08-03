import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const scriptRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rootArg = process.argv.indexOf("--root");
const root = rootArg >= 0 && process.argv[rootArg + 1]
  ? path.resolve(process.argv[rootArg + 1])
  : scriptRoot;
const findings = [];
const skippedDirectories = new Set([".git", "node_modules", ".vite", "tmp"]);
const rasterExtensions = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".tif", ".tiff"]);
const forbiddenText = [
  ["absolute macOS user path", /\/Users\//g],
  ["absolute Windows user path", /[A-Z]:\\Users\\/gi],
  ["private account path", /dellymac/gi],
  ["private workspace reference", /Drawing Atelier\/source\/books/gi]
];

function git(args) {
  return spawnSync("git", ["-C", root, ...args], { encoding: "buffer" });
}

function isGitRepository() {
  const result = git(["rev-parse", "--is-inside-work-tree"]);
  return result.status === 0 && result.stdout.toString("utf8").trim() === "true";
}

function filesystemFiles() {
  const files = [];
  const walk = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (skippedDirectories.has(entry.name)) continue;
      const absolute = path.join(directory, entry.name);
      const relative = path.relative(root, absolute).split(path.sep).join("/");
      if (relative === "learner" || relative.startsWith("learner/")) continue;
      if (entry.isDirectory()) walk(absolute);
      else if (entry.isFile()) files.push(relative);
    }
  };
  walk(root);
  return files;
}

function repositoryFiles() {
  if (!isGitRepository()) return { files: filesystemFiles(), tracked: new Set(), git: false };
  const trackedResult = git(["ls-files", "-z", "--cached"]);
  const visibleResult = git(["ls-files", "-z", "--others", "--exclude-standard"]);
  if (trackedResult.status !== 0 || visibleResult.status !== 0) {
    throw new Error("Git index dosyaları okunamadı; gizlilik denetimi güvenli biçimde tamamlanamadı.");
  }
  const split = (buffer) => buffer.toString("utf8").split("\0").filter(Boolean);
  const tracked = new Set(split(trackedResult.stdout));
  return { files: [...new Set([...tracked, ...split(visibleResult.stdout)])], tracked, git: true };
}

function loadAssetAllowlist() {
  const manifestPath = path.join(root, "course", "tr", "assets", "manifest.json");
  if (!fs.existsSync(manifestPath)) return new Map();
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  } catch (error) {
    findings.push(`course/tr/assets/manifest.json: geçerli JSON değil (${error.message}).`);
    return new Map();
  }
  if (manifest.license !== "CC-BY-SA-4.0" || manifest.author !== "omermesebuken1") {
    findings.push("course/tr/assets/manifest.json: lisans veya yazar kaydı beklenen değerle eşleşmiyor.");
  }
  const allowed = new Map();
  for (const asset of manifest.assets ?? []) {
    if (!asset.path || !asset.sha256 || !asset.lesson) {
      findings.push("course/tr/assets/manifest.json: eksik asset kaydı.");
      continue;
    }
    const relative = `course/tr/assets/${asset.path}`.replaceAll("\\", "/");
    if (relative.includes("../")) {
      findings.push(`${relative}: asset yolu assets klasörü dışına çıkamaz.`);
      continue;
    }
    if (allowed.has(relative)) findings.push(`${relative}: manifestte yinelenen asset kaydı.`);
    allowed.set(relative, asset.sha256.toLowerCase());
  }
  return allowed;
}

function isBinary(buffer) {
  if (buffer.includes(0)) return true;
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(buffer);
    return false;
  } catch {
    return true;
  }
}

function sha256(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

const { files, tracked, git: gitAvailable } = repositoryFiles();
const assetAllowlist = loadAssetAllowlist();

for (const relative of files.sort()) {
  const absolute = path.join(root, relative);
  if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) continue;
  const normalized = relative.split(path.sep).join("/");
  const isTracked = tracked.has(normalized);

  if (isTracked && (normalized === "learner" || normalized.startsWith("learner/"))) {
    findings.push(`${normalized}: Git indexinde kişisel learner/ dosyası izleniyor.`);
  }
  if (isTracked && (normalized === "web/dist" || normalized.startsWith("web/dist/"))) {
    findings.push(`${normalized}: derlenmiş dist çıktısı Git indexinde izlenemez.`);
  }
  if (isTracked && /(^|\/)\.env(?:\.|$)/.test(normalized)) {
    findings.push(`${normalized}: ortam/gizli değer dosyası Git indexinde izlenemez.`);
  }
  if (isTracked && /(^|\/)(submissions|logs|assignments)\//.test(normalized) && !normalized.startsWith("learner-template/")) {
    findings.push(`${normalized}: gerçek teslim, log veya assignment dosyası public depoda izlenemez.`);
  }
  if (normalized === "scripts/privacy-check.mjs") continue;

  const extension = path.extname(normalized).toLowerCase();
  const buffer = fs.readFileSync(absolute);
  if (extension === ".pdf") {
    findings.push(`${normalized}: PDF dosyası public depoya alınamaz.`);
    continue;
  }
  if (rasterExtensions.has(extension)) {
    const expected = assetAllowlist.get(normalized);
    if (!expected) findings.push(`${normalized}: lisans manifestinde kayıtlı olmayan raster dosya.`);
    else if (sha256(buffer) !== expected) findings.push(`${normalized}: SHA-256 özeti asset manifestiyle eşleşmiyor.`);
    continue;
  }
  if (isBinary(buffer)) {
    findings.push(`${normalized}: izin listesinde olmayan ikili dosya.`);
    continue;
  }

  const text = buffer.toString("utf8");
  for (const [label, pattern] of forbiddenText) {
    pattern.lastIndex = 0;
    if (pattern.test(text)) findings.push(`${normalized}: ${label}`);
  }
}

for (const relative of assetAllowlist.keys()) {
  if (!files.includes(relative)) findings.push(`${relative}: asset manifestinde kayıtlı fakat dosya bulunamadı.`);
}

if (findings.length) {
  console.error(`Gizlilik denetimi başarısız (${findings.length}):\n- ${findings.join("\n- ")}`);
  process.exit(1);
}

const source = gitAvailable ? "Git indexi ve yayın adayı çalışma ağacı" : "ZIP/klasör içeriği";
console.log(`Gizlilik denetimi başarılı: ${source}; ${files.length} dosya ve ${assetAllowlist.size} lisanslı görsel fail-closed tarandı.`);
