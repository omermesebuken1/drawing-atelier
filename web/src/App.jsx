import React from "react";
import data from "virtual:atelier-data";
import { AppShell } from "./components/AppShell.jsx";
import { parseRoute } from "./lib/navigation.js";
import { HomeView } from "./views/HomeView.jsx";
import { CurriculumView } from "./views/CurriculumView.jsx";
import { UnitView } from "./views/UnitView.jsx";
import { ReaderView } from "./views/ReaderView.jsx";
import { ArchiveView } from "./views/ArchiveView.jsx";
import { AiTutorView } from "./views/AiTutorView.jsx";

function pageTitle(route,unit,lesson){
  if(route.view==="home")return "Drawing Atelier";
  if(route.view==="curriculum")return "Müfredat — Drawing Atelier";
  if(route.view==="ai-tutor")return "AI öğretmeni — Drawing Atelier";
  if(route.view==="archive")return "Arşiv — Drawing Atelier";
  if(route.view==="lesson")return `${lesson?.code ?? "Ders"}: ${lesson?.title ?? unit.title} — Drawing Atelier`;
  return `${unit.title} — Drawing Atelier`;
}

export default function App(){
  const [route,setRoute]=React.useState(parseRoute);
  const [menuOpen,setMenuOpen]=React.useState(false);
  React.useEffect(()=>{const update=()=>{setRoute(parseRoute());window.scrollTo({top:0,behavior:"auto"});};window.addEventListener("hashchange",update);return()=>window.removeEventListener("hashchange",update);},[]);
  const unit=data.units.find(u=>u.id===route.unitId)??data.units[0];
  const lesson=unit.lessons.find(item=>item.id===route.lessonId)??unit.lessons[0];
  React.useEffect(()=>{document.title=pageTitle(route,unit,lesson);},[route,unit,lesson]);
  let view=<HomeView data={data}/>;
  if(route.view==="curriculum")view=<CurriculumView data={data}/>;
  if(route.view==="unit")view=<UnitView unit={unit} activeLessonId={data.learner?.current.active_unit_id===unit.id?data.learner.current.active_lesson_id:null}/>;
  if(route.view==="lesson")view=<ReaderView unit={unit} lesson={lesson} mode={data.mode}/>;
  if(route.view==="document"){
    const map={"videos":{markdown:unit.videos},"practice-bank":{markdown:unit.practiceBank},"synthesis":{markdown:unit.synthesis}};
    view=<ReaderView unit={unit} document={map[route.document]} mode={data.mode}/>;
  }
  if(route.view==="archive")view=<ArchiveView data={data}/>;
  if(route.view==="ai-tutor")view=<AiTutorView mode={data.mode}/>;
  return <AppShell route={route} data={data} menuOpen={menuOpen} setMenuOpen={setMenuOpen}>{view}</AppShell>;
}
