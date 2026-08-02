import React from "react";
import { MarkdownDocument } from "../components/MarkdownDocument.jsx";

export function ArchiveView({data}){
  const [selected,setSelected]=React.useState(data.learner?.archive?.[0]??null);
  const archive=data.learner?.archive??[];
  return <div className="page archive-page"><header className="editorial-header"><h1>Arşiv</h1><p className="subtitle">Yerel teslim ve geri bildirim kayıtları</p></header>{archive.length===0?<div className="empty-state"><h2>Henüz kayıt yok</h2><p>İlk teslim incelendiğinde geri bildirim yalnız bu cihazdaki <code>learner/logs/</code> klasörüne yazılacak.</p></div>:<div className="archive-layout"><ol>{archive.map(item=><li key={item.path}><button className={selected?.path===item.path?"active":""} onClick={()=>setSelected(item)}>{item.title}</button></li>)}</ol><article>{selected&&<MarkdownDocument markdown={selected.markdown}/>}</article></div>}</div>;
}

