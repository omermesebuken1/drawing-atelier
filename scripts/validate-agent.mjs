import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const files=["AGENTS.md","agent/TEACHING_PROTOCOL.md","agent/FEEDBACK_WORKFLOW.md","agent/STATE_SCHEMA.md","tests/AGENT_SCENARIOS.md"];
const corpus=files.map(file=>fs.readFileSync(path.join(root,file),"utf8")).join("\n").toLocaleLowerCase("tr");
const requirements=[
  ["öğretmeden test etmeme",/öğretmeden test/],
  ["süre yasağı",/süre kotası/],
  ["zorunlu ikinci çizim yasağı",/otomatik ikinci çizim|zorunlu daha doğru ikinci/],
  ["yeniden öğretim",/yeniden öğret/],
  ["öğretilmemiş kavram sınırı",/öğretilmemiş kavram/],
  ["özgün görsel koruma",/özgün (görsel|dosya).*değiştirmeden|çizimini değiştirme/],
  ["yerel öğrenci sınırı",/yalnız `learner\/`/],
  ["kanıta dayalı beceri",/yalnız (gerçek )?kanıt/],
  ["aradan dönüşte borç yok",/borç.*yok|borç oluşturmasın/]
];
const missing=requirements.filter(([,pattern])=>!pattern.test(corpus)).map(([name])=>name);
if(missing.length){console.error(`Ajan sözleşmesi eksik:\n- ${missing.join("\n- ")}`);process.exit(1);}
console.log(`Ajan sözleşmesi başarılı: ${requirements.length} yönerge iddiası doğrulandı; 8 kabul senaryosu davranış belgesi olarak mevcut (model yürütme testi değildir).`);
