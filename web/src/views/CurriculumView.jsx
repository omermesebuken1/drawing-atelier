import React from "react";
import { ArrowIcon } from "../icons.jsx";
import { href } from "../lib/navigation.js";

export function CurriculumView({data}){
  return <div className="page curriculum-page"><header className="editorial-header"><h1>Müfredat</h1><p className="subtitle">Görmekten seçmeye, yapıdan kişisel dile</p></header><ol className="curriculum-list">{data.units.map((unit,index)=><li key={unit.id}><a href={href(`/unit/${unit.id}`)}><span className="curriculum-number">{String(index+1).padStart(2,"0")}</span><span className="curriculum-copy"><strong>{unit.title}</strong><em>{unit.subtitle}</em><small>{unit.lessons.length} ders · alıştırma bankası · sentez</small></span><ArrowIcon/></a></li>)}</ol></div>;
}
