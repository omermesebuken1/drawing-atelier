import React from "react";
import data from "virtual:atelier-data";
import { AppShell } from "./components/AppShell.jsx";
import { parseRoute } from "./lib/navigation.js";
import { HomeView } from "./views/HomeView.jsx";
import { CurriculumView } from "./views/CurriculumView.jsx";
import { UnitView } from "./views/UnitView.jsx";
import { ReaderView } from "./views/ReaderView.jsx";
import { ArchiveView } from "./views/ArchiveView.jsx";

export default function App(){
  const [route,setRoute]=React.useState(parseRoute);
  const [menuOpen,setMenuOpen]=React.useState(false);
  React.useEffect(()=>{const update=()=>{setRoute(parseRoute());window.scrollTo({top:0,behavior:"auto"});};window.addEventListener("hashchange",update);return()=>window.removeEventListener("hashchange",update);},[]);
  const unit=data.units.find(u=>u.id===route.unitId)??data.units[0];
  let view=<HomeView data={data}/>;
  if(route.view==="curriculum")view=<CurriculumView data={data}/>;
  if(route.view==="unit")view=<UnitView unit={unit} activeLessonId={data.learner?.current.active_unit_id===unit.id?data.learner.current.active_lesson_id:null}/>;
  if(route.view==="lesson")view=<ReaderView unit={unit} lesson={unit.lessons.find(l=>l.id===route.lessonId)??unit.lessons[0]}/>;
  if(route.view==="document"){
    const map={"videos":{markdown:unit.videos},"practice-bank":{markdown:unit.practiceBank},"synthesis":{markdown:unit.synthesis}};
    view=<ReaderView unit={unit} document={map[route.document]}/>;
  }
  if(route.view==="archive")view=<ArchiveView data={data}/>;
  return <AppShell route={route} data={data} menuOpen={menuOpen} setMenuOpen={setMenuOpen}>{view}</AppShell>;
}

