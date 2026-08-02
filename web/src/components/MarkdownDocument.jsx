import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ExternalIcon } from "../icons.jsx";

function localHref(href,unitId){
  if(!unitId)return href;
  const lesson=href.match(/(?:^|\/)lessons\/(lesson-\d+)\.md$/)?.[1];
  if(lesson)return `#/unit/${unitId}/lesson/${lesson}`;
  if(/(?:^|\/)VIDEOS\.md$/.test(href))return `#/unit/${unitId}/videos`;
  if(/(?:^|\/)PRACTICE_BANK\.md$/.test(href))return `#/unit/${unitId}/practice-bank`;
  if(/(?:^|\/)UNIT_SYNTHESIS\.md$/.test(href))return `#/unit/${unitId}/synthesis`;
  if(href.includes("references/")){
    const filename=href.split("/").pop();
    return `https://github.com/omermesebuken1/drawing-atelier/blob/main/course/tr/references/${filename}`;
  }
  return href;
}

export function MarkdownDocument({markdown,unitId}){
  return <div className="markdown"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{
    a:({href="",children})=>{
      const resolved=localHref(href,unitId);
      const external=/^https?:\/\//.test(resolved);
      return <a href={resolved} target={external?"_blank":undefined} rel={external?"noreferrer":undefined}>{children}{external&&<span className="external-icon"><ExternalIcon/></span>}</a>;
    },
    table:({children})=><div className="table-scroll"><table>{children}</table></div>
  }}>{markdown}</ReactMarkdown></div>;
}
