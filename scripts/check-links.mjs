import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const files=[];
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else if(e.name.endsWith(".md"))files.push(p);}}
walk(path.join(root,"course"));
const urls=new Set();
for(const file of files){const text=fs.readFileSync(file,"utf8");for(const match of text.matchAll(/https?:\/\/[^\s)]+/g))urls.add(match[0].replace(/[.,;:]$/,""));}
const failures=[];
for(const url of urls){
  try {
    const response=await fetch(url,{method:"GET",redirect:"follow",headers:{"user-agent":"drawing-atelier-link-check/1.0"},signal:AbortSignal.timeout(20000)});
    if(response.status>=400) failures.push(`${response.status} ${url}`);
    else console.log(`${response.status} ${url}`);
  } catch(error){failures.push(`${url} — ${error.message}`);}
}
if(failures.length){console.error(`Bağlantı denetimi başarısız:\n- ${failures.join("\n- ")}`);process.exit(1);}
console.log(`Bağlantı denetimi başarılı: ${urls.size} dış kaynak.`);

