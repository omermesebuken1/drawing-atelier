import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const webRoot=path.dirname(fileURLToPath(import.meta.url));
const projectRoot=path.resolve(webRoot,"..");
const courseRoot=path.join(projectRoot,"course","tr");
const assetRoot=path.join(courseRoot,"assets");
const virtualId="virtual:atelier-data";
const resolvedId=`\0${virtualId}`;
const read=(file)=>fs.existsSync(file)?fs.readFileSync(file,"utf8"):"";
const json=(file)=>JSON.parse(read(file));

function collectLogs(root){
  if(!fs.existsSync(root))return[];
  const files=[];
  const walk=(dir)=>{for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const absolute=path.join(dir,entry.name);if(entry.isDirectory())walk(absolute);else if(entry.name.endsWith(".md"))files.push(absolute);}};
  walk(root);
  return files.sort().reverse().map(file=>({path:path.relative(projectRoot,file),title:read(file).match(/^#\s+(.+)$/m)?.[1]??path.basename(file,".md"),markdown:read(file)}));
}

function buildData(mode){
  const manifest=json(path.join(courseRoot,"manifest.json"));
  const units=manifest.units.map(ref=>{
    const unitFile=path.join(courseRoot,ref.path);
    const unit=json(unitFile);
    const dir=path.dirname(unitFile);
    const lessons=unit.lesson_order.map(id=>{
      const markdown=read(path.join(dir,"lessons",`${id}.md`));
      const code=markdown.match(/^#\s+([^—]+)—/m)?.[1]?.trim()??id;
      const title=markdown.match(/^#\s+.+?—\s+(.+)$/m)?.[1]?.trim()??id;
      const goal=markdown.match(/\*\*Tek öğrenme hedefi:\*\*\s*(.+)$/m)?.[1]??"";
      return{id,code,title,goal,markdown};
    });
    return{...ref,...unit,overview:read(path.join(dir,unit.paths.overview)),videos:read(path.join(dir,unit.paths.videos)),practiceBank:read(path.join(dir,unit.paths.practice_bank)),synthesis:read(path.join(dir,unit.paths.synthesis)),lessons};
  });
  const learnerRoot=path.join(projectRoot,"learner");
  const isLocal=mode==="local"&&fs.existsSync(learnerRoot);
  const learner=isLocal?{
    current:json(path.join(learnerRoot,"state","current.json")),
    skillMatrix:json(path.join(learnerRoot,"state","skill-matrix.json")),
    currentSummary:read(path.join(learnerRoot,"state","CURRENT.md")),
    archive:collectLogs(path.join(learnerRoot,"logs"))
  }:null;
  return{mode:isLocal?"local":"public",manifest,curriculum:read(path.join(courseRoot,"CURRICULUM.md")),units,learner};
}

function atelierDataPlugin(mode){
  return{
    name:"atelier-data",
    resolveId(id){if(id===virtualId)return resolvedId;},
    load(id){if(id===resolvedId)return`export default ${JSON.stringify(buildData(mode))};`;},
    generateBundle(){
      const manifestFile=path.join(assetRoot,"manifest.json");
      if(!fs.existsSync(manifestFile))return;
      const manifest=json(manifestFile);
      for(const asset of manifest.assets??[]){
        const source=path.resolve(assetRoot,asset.path);
        if(!source.startsWith(`${assetRoot}${path.sep}`)||!fs.existsSync(source))throw new Error(`Geçersiz course asset: ${asset.path}`);
        this.emitFile({type:"asset",fileName:`course-assets/${asset.path.split(path.sep).join("/")}`,source:fs.readFileSync(source)});
      }
    },
    configureServer(server){
      const watch=[path.join(projectRoot,"course")];
      if(mode==="local")watch.push(path.join(projectRoot,"learner"));
      server.watcher.add(watch);
      server.watcher.on("all",(_event,file)=>{
        if(!watch.some(root=>file.startsWith(root)))return;
        const mod=server.moduleGraph.getModuleById(resolvedId);
        if(mod){server.moduleGraph.invalidateModule(mod);server.ws.send({type:"full-reload"});}
      });
      server.middlewares.use((request,response,next)=>{
        const raw=request.url?.split("?")[0]??"";
        const prefixes=["/course-assets/","/drawing-atelier/course-assets/"];
        const prefix=prefixes.find(value=>raw.startsWith(value));
        if(!prefix)return next();
        const relative=decodeURIComponent(raw.slice(prefix.length));
        const source=path.resolve(assetRoot,relative);
        if(!source.startsWith(`${assetRoot}${path.sep}`)||!fs.existsSync(source)||!fs.statSync(source).isFile())return next();
        response.setHeader("Content-Type",path.extname(source)===".webp"?"image/webp":"application/octet-stream");
        fs.createReadStream(source).pipe(response);
      });
    }
  };
}

export default defineConfig(({mode})=>{
  const dataMode=mode==="learner"?"local":"public";
  const outDir=mode==="learner"?path.join(projectRoot,"learner",".cache","web"):"dist";
  return {
  plugins:[react(),atelierDataPlugin(dataMode)],
  base:mode==="public"?"/drawing-atelier/":"/",
  build:{outDir,emptyOutDir:true,rollupOptions:{output:{manualChunks:{react:["react","react-dom"],markdown:["react-markdown","remark-gfm"]}}}},
  server:{fs:{allow:[webRoot]}}
  };});
