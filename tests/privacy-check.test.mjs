import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const checker = path.join(projectRoot, "scripts", "privacy-check.mjs");

function git(root, args) {
  const result = spawnSync("git", ["-C", root, ...args], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
}

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "atelier-privacy-"));
  git(root, ["init", "--quiet"]);
  fs.writeFileSync(path.join(root, ".gitignore"), "learner/\n");
  fs.writeFileSync(path.join(root, "README.md"), "Public fixture\n");
  git(root, ["add", ".gitignore", "README.md"]);
  return root;
}

function run(root) {
  return spawnSync(process.execPath, [checker, "--root", root], { encoding: "utf8" });
}

test("zorla Git indexine eklenen learner dosyasını reddeder", () => {
  const root = fixture();
  try {
    fs.mkdirSync(path.join(root, "learner"));
    fs.writeFileSync(path.join(root, "learner", "PROFILE.md"), "private\n");
    git(root, ["add", "-f", "learner/PROFILE.md"]);
    const result = run(root);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Git indexinde kişisel learner\/ dosyası/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("izin listesinde olmayan ikili dosyayı reddeder", () => {
  const root = fixture();
  try {
    fs.writeFileSync(path.join(root, "unknown.bin"), Buffer.from([0, 1, 2, 3, 255]));
    git(root, ["add", "unknown.bin"]);
    const result = run(root);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /izin listesinde olmayan ikili dosya/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
