import React from "react";
import { ArrowIcon, StarIcon } from "../icons.jsx";
import { href } from "../lib/navigation.js";

export function UnitSpine({unit,activeLessonId,activeLabel="Açık ders",ariaCurrent=true}){
  const [expanded,setExpanded]=React.useState(false);
  React.useEffect(()=>setExpanded(false),[unit.id,activeLessonId]);
  const activeIndex=Math.max(0,unit.lessons.findIndex(lesson=>lesson.id===activeLessonId));
  const activeLesson=unit.lessons[activeIndex]??unit.lessons[0];
  const listId=`${unit.id}-lesson-list`;
  return <nav className="unit-spine-shell" aria-label={`${unit.title} dersleri`}>
    <button className="unit-spine-toggle" type="button" aria-expanded={expanded} aria-controls={listId} onClick={()=>setExpanded(value=>!value)}><span><small>Ders {activeIndex+1}/{unit.lessons.length}</small><strong>{activeLesson.code} · {activeLesson.title}</strong></span><ArrowIcon/></button>
    <div id={listId} className={`unit-spine-list ${expanded?"expanded":""}`}>
      {unit.lessons.map((lesson)=>{const active=lesson.id===activeLessonId;return <a key={lesson.id} className={active?"active":undefined} aria-current={active&&ariaCurrent?"page":undefined} href={href(`/unit/${unit.id}/lesson/${lesson.id}`)}><span className="spine-dot" aria-hidden="true"/><span><strong>{lesson.code}</strong> {lesson.title}{active?<small>{activeLabel}</small>:null}</span></a>;})}
      <a href={href(`/unit/${unit.id}/synthesis`)}><span className="spine-star" aria-hidden="true"><StarIcon/></span><span><strong>Ünite sentezi</strong></span></a>
    </div>
  </nav>;
}
