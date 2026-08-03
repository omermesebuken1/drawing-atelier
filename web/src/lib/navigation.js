export function parseRoute(){
  const raw=window.location.hash.replace(/^#\/?/,"");
  const parts=raw.split("/").filter(Boolean);
  if(!parts.length)return{view:"home"};
  if(parts[0]==="curriculum")return{view:"curriculum"};
  if(parts[0]==="archive")return{view:"archive"};
  if(parts[0]==="ai-tutor")return{view:"ai-tutor"};
  if(parts[0]==="unit"&&parts[1]){
    if(parts[2]==="lesson"&&parts[3])return{view:"lesson",unitId:parts[1],lessonId:parts[3]};
    if(["videos","practice-bank","synthesis"].includes(parts[2]))return{view:"document",unitId:parts[1],document:parts[2]};
    return{view:"unit",unitId:parts[1]};
  }
  return{view:"home"};
}
export function go(path){window.location.hash=path.startsWith("#")?path:`#${path}`;}
export function href(path){return path.startsWith("#")?path:`#${path}`;}
