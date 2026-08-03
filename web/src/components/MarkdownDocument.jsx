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

function courseAssetSrc(source){
  const marker="assets/";
  const index=source.indexOf(marker);
  if(index<0)return source;
  return `${import.meta.env.BASE_URL}course-assets/${source.slice(index+marker.length)}`;
}

function studentFacingMarkdown(markdown){
  return markdown
    .replaceAll("**Çalışma türü:** lesson_exercise","**Çalışma türü:** Ders alıştırması")
    .replaceAll("**Çalışma türü:** reinforcement","**Çalışma türü:** Pekiştirme")
    .replaceAll("**Çalışma türü:** application","**Çalışma türü:** Uygulama")
    .replaceAll("**Çalışma türü:** unit_synthesis","**Çalışma türü:** Ünite sentezi")
    .replaceAll("**Çalışma türü:** play","**Çalışma türü:** Serbest oyun");
}

export function MarkdownDocument({markdown,unitId}){
  return <div className="markdown"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{
    a:({href="",children})=>{
      const resolved=localHref(href,unitId);
      const external=/^https?:\/\//.test(resolved);
      return <a href={resolved} target={external?"_blank":undefined} rel={external?"noreferrer":undefined}>{children}{external&&<span className="external-icon"><ExternalIcon/></span>}</a>;
    },
    img:({src="",alt=""})=>{
      const resolved=courseAssetSrc(src);
      return <a className="lesson-visual-link" href={resolved} target="_blank" rel="noreferrer" aria-label={`${alt} — görseli tam boy aç`}><img className="lesson-visual" src={resolved} alt={alt} loading="lazy" decoding="async"/></a>;
    },
    table:({children})=><div className="table-scroll"><table>{children}</table></div>
  }}>{studentFacingMarkdown(markdown)}</ReactMarkdown></div>;
}
