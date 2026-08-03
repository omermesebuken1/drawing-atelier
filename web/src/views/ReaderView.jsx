import React from "react";
import { ArrowIcon } from "../icons.jsx";
import { MarkdownDocument } from "../components/MarkdownDocument.jsx";
import { ResourceRail } from "../components/ResourceRail.jsx";
import { UnitSpine } from "../components/UnitSpine.jsx";
import { href } from "../lib/navigation.js";

function LessonActions({unit,lesson,mode}){
  const index=unit.lessons.findIndex(item=>item.id===lesson.id);
  const previous=unit.lessons[index-1];
  const next=unit.lessons[index+1];
  const nextHref=next?`/unit/${unit.id}/lesson/${next.id}`:`/unit/${unit.id}/synthesis`;
  return <nav className="lesson-actions" aria-label="Ders adımları"><div><p>Dersi uyguladıktan sonra</p><h2>{mode==="local"?"Çizimini öğretmenine gönder":"Geri bildirim veya sonraki adımı seç"}</h2><a className="text-link" href={href("/ai-tutor")}>AI öğretmeniyle nasıl çalışılır?</a></div><div className="lesson-action-links">{previous?<a className="secondary" href={href(`/unit/${unit.id}/lesson/${previous.id}`)}>Önceki ders</a>:null}<a className="primary" href={href(nextHref)}>{next?"Sonraki ders":"Ünite sentezi"}<ArrowIcon/></a></div></nav>;
}

export function ReaderView({unit,lesson,document,mode}){
  const markdown=lesson?.markdown??document?.markdown??unit.overview;
  return <div className="page reader-layout"><aside className="reader-spine"><a className="back-link" href={href(`/unit/${unit.id}`)}>Üniteye genel bakış</a><UnitSpine unit={unit} activeLessonId={lesson?.id} activeLabel="Açık ders"/></aside><article className="document-reader"><MarkdownDocument markdown={markdown} unitId={unit.id}/>{lesson?<LessonActions unit={unit} lesson={lesson} mode={mode}/>:null}</article><ResourceRail unit={unit}/></div>;
}
