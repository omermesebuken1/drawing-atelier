import React from "react";
import { StarIcon } from "../icons.jsx";
import { go } from "../lib/navigation.js";

export function UnitSpine({unit,activeLessonId}){
  return <div className="unit-spine" aria-label={`${unit.title} dersleri`}>
    {unit.lessons.map((lesson)=><button key={lesson.id} className={lesson.id===activeLessonId?"active":""} onClick={()=>go(`/unit/${unit.id}/lesson/${lesson.id}`)}><span className="spine-dot"/><span><strong>{lesson.code}</strong> {lesson.title}{lesson.id===activeLessonId&&<small>Aktif ders</small>}</span></button>)}
    <button onClick={()=>go(`/unit/${unit.id}/synthesis`)}><span className="spine-star"><StarIcon/></span><span><strong>Ünite sentezi</strong></span></button>
  </div>;
}

