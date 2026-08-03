import React from "react";
import { ArrowIcon } from "../icons.jsx";
import { href } from "../lib/navigation.js";
import { UnitSpine } from "../components/UnitSpine.jsx";
import { ResourceRail } from "../components/ResourceRail.jsx";

export function HomeView({data}){
  const current=data.learner?.current;
  const unit=data.units.find(u=>u.id===(current?.active_unit_id??data.manifest.unit_order[0]))??data.units[0];
  const lesson=unit.lessons.find(l=>l.id===(current?.active_lesson_id??unit.lesson_order[0]))??unit.lessons[0];
  return <div className="page home-page">
    <header className="editorial-header"><p className="unit-number">{unit.id.replace("unit-","Ünite ")}</p><h1>{unit.title}</h1><p className="subtitle">{unit.subtitle}</p><div className="header-actions"><a className="primary" href={href(`/unit/${unit.id}/lesson/${lesson.id}`)}>{data.mode==="local"?"Derse devam et":"İlk dersi aç"}<ArrowIcon/></a><a className="secondary" href={href(`/unit/${unit.id}`)}>Ünitenin tamamını gör</a><a className="text-link header-link" href={href("/ai-tutor")}>AI öğretmeniyle çalış</a></div></header>
    <div className="home-grid"><section><h2>Ünite yolu</h2><UnitSpine unit={unit} activeLessonId={lesson.id} activeLabel={data.mode==="local"?"Aktif ders":"Başlangıç"} ariaCurrent={false}/></section><section className="lesson-focus"><p className="ink-label">{data.mode==="local"?"Bugün öğretilecek kavram":"Başlangıç dersi"}</p><h2>{lesson.title}</h2><p>{lesson.goal}</p><div className="focus-rule"/><h3>Bu kurs nasıl çalışır?</h3><p>Ders önce kavramı açıklar, sonra karar sırasını gösterir. Alıştırma süreyle değil, gözlenebilir çizim eylemleriyle tamamlanır.</p><a className="lesson-ai-link" href={href("/ai-tutor")}>Çizimini AI öğretmeniyle incele <ArrowIcon/></a></section><ResourceRail unit={unit}/></div>
  </div>;
}
