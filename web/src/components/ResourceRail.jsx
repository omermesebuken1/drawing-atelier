import React from "react";
import { BookIcon, PlayIcon, StarIcon } from "../icons.jsx";
import { go } from "../lib/navigation.js";

export function ResourceRail({unit}){
  const links=[
    {label:"Video kitaplığı",detail:"Derslere eşlenmiş gösterimler",path:"videos",icon:PlayIcon},
    {label:"Practice bankası",detail:"İsteğe bağlı pekiştirme",path:"practice-bank",icon:BookIcon},
    {label:"Ünite sentezi",detail:"Yeni konuya aktarım",path:"synthesis",icon:StarIcon}
  ];
  return <aside className="resource-rail"><h2>Ünite kaynakları</h2>{links.map(({label,detail,path,icon:RailIcon})=><button key={path} onClick={()=>go(`/unit/${unit.id}/${path}`)}><RailIcon/><span><strong>{label}</strong><small>{detail}</small></span></button>)}</aside>;
}

