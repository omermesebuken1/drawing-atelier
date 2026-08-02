import React from "react";
import { MarkdownDocument } from "../components/MarkdownDocument.jsx";
import { ResourceRail } from "../components/ResourceRail.jsx";
import { UnitSpine } from "../components/UnitSpine.jsx";
import { go } from "../lib/navigation.js";

export function ReaderView({unit,lesson,document}){
  const markdown=lesson?.markdown??document?.markdown??unit.overview;
  return <div className="page reader-layout"><aside className="reader-spine"><button className="back-link" onClick={()=>go(`/unit/${unit.id}`)}>Üniteye genel bakış</button><UnitSpine unit={unit} activeLessonId={lesson?.id}/></aside><article className="document-reader"><MarkdownDocument markdown={markdown} unitId={unit.id}/></article><ResourceRail unit={unit}/></div>;
}
