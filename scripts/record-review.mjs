import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const args=process.argv.slice(2);
const payloadArg=args.indexOf("--payload");
const dryRun=args.includes("--dry-run");
if(payloadArg===-1||!args[payloadArg+1]){
  console.error("Kullanım: node scripts/record-review.mjs --payload learner/tmp/review.json [--dry-run]");
  process.exit(1);
}

const payloadPath=path.resolve(root,args[payloadArg+1]);
const payload=JSON.parse(fs.readFileSync(payloadPath,"utf8"));
const learnerRoot=path.join(root,"learner");
const currentPath=path.join(learnerRoot,"state","current.json");
const matrixPath=path.join(learnerRoot,"state","skill-matrix.json");
if(!fs.existsSync(currentPath))throw new Error("learner/ yok; önce node scripts/init-learner.mjs çalıştır.");

const manifest=JSON.parse(fs.readFileSync(path.join(root,"course","tr","manifest.json"),"utf8"));
const unitRef=manifest.units.find(unit=>unit.id===payload.unit_id);
if(!unitRef)throw new Error(`Bilinmeyen unit_id: ${payload.unit_id}`);
const unit=JSON.parse(fs.readFileSync(path.join(root,"course","tr",unitRef.path),"utf8"));
if(!unit.lesson_order.includes(payload.lesson_id))throw new Error(`Bilinmeyen lesson_id: ${payload.lesson_id}`);
if(!/^\d{4}-\d{2}-\d{2}$/.test(payload.date))throw new Error("date YYYY-MM-DD biçiminde olmalı.");
const workTypes=new Set(["lesson_exercise","reinforcement","application","unit_synthesis","play"]);
if(!workTypes.has(payload.work_type))throw new Error(`Geçersiz work_type: ${payload.work_type}`);
if(!Array.isArray(payload.observations)||payload.observations.length===0)throw new Error("En az bir gözlenebilir bulgu gerekli.");
if(!Array.isArray(payload.working_elements)||payload.working_elements.length>2)throw new Error("working_elements sıfır–iki giriş olmalı.");
if(payload.primary_gap&&!payload.reteaching)throw new Error("primary_gap varsa önce reteaching metni gerekli.");
if((payload.source_images??[]).some(file=>!fs.existsSync(path.resolve(file))))throw new Error("source_images içinde bulunamayan dosya var.");

const current=JSON.parse(fs.readFileSync(currentPath,"utf8"));
const matrix=JSON.parse(fs.readFileSync(matrixPath,"utf8"));
const number=current.next_practice_number;
const padded=String(number).padStart(3,"0");
const id=`practice-${padded}`;
const year=payload.date.slice(0,4);
const logRelative=path.join("logs",year,`${payload.date}-${id}.md`);
const logPath=path.join(learnerRoot,logRelative);
const submissionRelative=path.join("submissions",year,`${payload.date}-${id}`);
const submissionDir=path.join(learnerRoot,submissionRelative);
if(fs.existsSync(logPath))throw new Error(`Kayıt zaten var: ${logRelative}`);

if(payload.skill_update){
  const {axis,status}=payload.skill_update;
  if(!matrix.axes[axis])throw new Error(`Bilinmeyen skill axis: ${axis}`);
  if(!matrix.scale.includes(status))throw new Error(`Bilinmeyen skill status: ${status}`);
}

const imageTargets=(payload.source_images??[]).map((source,index)=>{
  const ext=path.extname(source);
  const base=path.basename(source,ext).replace(/[^a-zA-Z0-9._-]+/g,"-")||`submission-${index+1}`;
  return{source:path.resolve(source),target:path.join(submissionDir,`${base}${ext}`)};
});

const log=`# Practice ${padded} — Geri Bildirim\n\n- **Ünite / ders:** ${payload.unit_id} / ${payload.lesson_id}\n- **Çalışma türü:** ${payload.work_type}\n- **Özgün görev:** ${payload.assignment_path??"Ajanın sohbet içinde verdiği ders sözleşmesi"}\n- **Teslim dosyaları:** ${imageTargets.length?imageTargets.map(item=>path.relative(learnerRoot,item.target)).join(", "):"Görsel dosya kopyalanmadı"}\n- **Değerlendirilen kavram:** Aktif dersin tek öğrenme hedefi\n- **Değerlendirilmeyen alanlar:** Öğretilmemiş kavramlar, hız, süre ve sonuç estetiği\n\n## Gözlenebilir bulgular\n\n${payload.observations.map(item=>`- ${item}`).join("\n")}\n\n## Çalışan unsurlar\n\n${payload.working_elements.length?payload.working_elements.map((item,index)=>`${index+1}. ${item}`).join("\n"):"Bu teslimde kanıtlanan ayrı bir çalışan unsur kaydedilmedi."}\n\n## Ana kavram ayrımı\n\n${payload.primary_gap??"Hedef karşılandı; zorunlu düzeltme tekrarı yok."}\n\n## Yeniden öğretim\n\n${payload.reteaching??"Gerekmedi."}\n\n## İkincil teknik nokta\n\n${payload.secondary_point??"Yok."}\n\n## Kanıt ve ilerleme\n\n- **Beceri matrisi:** ${payload.skill_update?`${payload.skill_update.axis} → ${payload.skill_update.status}`:"Değişiklik yok"}\n- **Sonraki adım:** ${payload.next_step}\n`;

if(dryRun){
  console.log(JSON.stringify({practice_id:id,log:logRelative,submission_directory:submissionRelative,image_count:imageTargets.length,next_lesson_id:payload.next_lesson_id??payload.lesson_id},null,2));
  process.exit(0);
}

fs.mkdirSync(submissionDir,{recursive:true});
for(const item of imageTargets){
  let target=item.target;
  let suffix=2;
  while(fs.existsSync(target)){target=path.join(path.dirname(item.target),`${path.basename(item.target,path.extname(item.target))}-${suffix}${path.extname(item.target)}`);suffix+=1;}
  fs.copyFileSync(item.source,target,fs.constants.COPYFILE_EXCL);
}
fs.mkdirSync(path.dirname(logPath),{recursive:true});
fs.writeFileSync(logPath,log,{flag:"wx"});

const habitPath=path.join(learnerRoot,"state","habit.csv");
fs.appendFileSync(habitPath,`${payload.date},${id},${payload.work_type},${payload.unit_id},${payload.lesson_id},true\n`);
const uniqueDays=new Set(fs.readFileSync(habitPath,"utf8").trim().split("\n").slice(1).map(row=>row.split(",")[0]).filter(Boolean));
current.status="active";
current.active_unit_id=payload.unit_id;
current.active_lesson_id=payload.next_lesson_id??payload.lesson_id;
current.active_assignment_id=null;
current.next_practice_number=number+1;
current.totals.practices=number;
current.totals.drawing_days=uniqueDays.size;
current.last_log=logRelative;

if(payload.skill_update){
  const entry=matrix.axes[payload.skill_update.axis];
  entry.status=payload.skill_update.status;
  entry.evidence.push({log:logRelative,note:payload.skill_update.note});
}

const atomicJson=(file,value)=>{const temp=`${file}.tmp`;fs.writeFileSync(temp,JSON.stringify(value,null,2)+"\n");fs.renameSync(temp,file);};
atomicJson(currentPath,current);
atomicJson(matrixPath,matrix);
fs.writeFileSync(path.join(learnerRoot,"state","CURRENT.md"),`# Güncel Durum\n\n- **Durum:** Aktif\n- **Aktif ünite:** ${current.active_unit_id}\n- **Aktif ders:** ${current.active_lesson_id}\n- **Son teslim:** Practice ${padded}\n- **Son kayıt:** ${logRelative}\n- **Sonraki adım:** ${payload.next_step}\n\nTeknik durum yalnız gözlenebilir kanıtla güncellenmiştir; süre veya hız kullanılmamıştır.\n`);
console.log(`Practice ${padded} yerel olarak kaydedildi: ${logRelative}`);

