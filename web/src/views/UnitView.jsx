import React from "react";
import { ArrowIcon } from "../icons.jsx";
import { go } from "../lib/navigation.js";
import { MarkdownDocument } from "../components/MarkdownDocument.jsx";
import { UnitSpine } from "../components/UnitSpine.jsx";
import { ResourceRail } from "../components/ResourceRail.jsx";

export function UnitView({unit,activeLessonId}){
  return <div className="page reader-layout"><aside className="reader-spine"><button className="back-link" onClick={()=>go("/curriculum")}>Müfredata dön</button><UnitSpine unit={unit} activeLessonId={activeLessonId}/></aside><article><header className="editorial-header compact"><p className="unit-number">{unit.id.replace("unit-","Ünite ")}</p><h1>{unit.title}</h1><p className="subtitle">{unit.subtitle}</p><button className="primary" onClick={()=>go(`/unit/${unit.id}/lesson/${unit.lesson_order[0]}`)}>İlk dersi aç<ArrowIcon/></button></header><MarkdownDocument markdown={unit.overview.replace(/^#\s+.+\n+/,"")} unitId={unit.id}/></article><ResourceRail unit={unit}/></div>;
}
