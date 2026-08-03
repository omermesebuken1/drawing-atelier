import React from "react";
import { ArchiveIcon, BookIcon, HomeIcon, MenuIcon, UnitIcon } from "../icons.jsx";
import { href } from "../lib/navigation.js";

const items=(local,activeUnit)=>[
  {id:"home",label:local?"Bugün":"Başlangıç",path:"/",icon:HomeIcon},
  {id:"curriculum",label:"Müfredat",path:"/curriculum",icon:BookIcon},
  {id:"unit",label:"Üniteler",path:`/unit/${activeUnit}`,icon:UnitIcon},
  {id:"ai-tutor",label:"AI öğretmeni",path:"/ai-tutor",icon:BookIcon},
  ...(local?[{id:"archive",label:"Arşiv",path:"/archive",icon:ArchiveIcon}]:[])
];

function isActive(id,route){
  if(id==="home")return route.view==="home";
  if(id==="unit")return ["unit","lesson","document"].includes(route.view);
  return route.view===id;
}

export function AppShell({children,route,data,menuOpen,setMenuOpen}){
  const activeUnit=data.learner?.current.active_unit_id??data.manifest.unit_order[0];
  const nav=items(data.mode==="local",activeUnit);
  const bottomNav=data.mode==="local"?nav.filter(item=>["home","curriculum","unit","archive"].includes(item.id)):nav;
  const menuButton=React.useRef(null);
  const sidebar=React.useRef(null);
  const [compact,setCompact]=React.useState(()=>window.matchMedia("(max-width: 1024px)").matches);

  React.useEffect(()=>{
    const media=window.matchMedia("(max-width: 1024px)");
    const update=()=>setCompact(media.matches);
    media.addEventListener("change",update);
    return()=>media.removeEventListener("change",update);
  },[]);

  React.useEffect(()=>{
    if(!compact||!menuOpen)return undefined;
    const panel=sidebar.current;
    const focusable=()=>[...panel.querySelectorAll("a[href],button:not([disabled])")];
    focusable()[0]?.focus();
    const previousOverflow=document.body.style.overflow;
    document.body.style.overflow="hidden";
    const onKeyDown=(event)=>{
      if(event.key==="Escape"){
        setMenuOpen(false);
        requestAnimationFrame(()=>menuButton.current?.focus());
        return;
      }
      if(event.key!=="Tab")return;
      const elements=focusable();
      if(!elements.length)return;
      const first=elements[0];
      const last=elements.at(-1);
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    };
    document.addEventListener("keydown",onKeyDown);
    return()=>{
      document.removeEventListener("keydown",onKeyDown);
      document.body.style.overflow=previousOverflow;
    };
  },[compact,menuOpen,setMenuOpen]);

  const closeMenu=()=>{
    setMenuOpen(false);
    if(compact)requestAnimationFrame(()=>document.getElementById("main-content")?.focus());
  };
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Derse geç</a>
    <header className="mobile-header"><a className="brand-button" href={href("/")} onClick={closeMenu}>Drawing<br/>Atelier</a><button ref={menuButton} className="icon-button" aria-label={menuOpen?"Menüyü kapat":"Menüyü aç"} aria-expanded={menuOpen} aria-controls="primary-sidebar" onClick={()=>setMenuOpen(value=>!value)}><MenuIcon/></button></header>
    <aside ref={sidebar} id="primary-sidebar" className={`sidebar ${menuOpen?"open":""}`} aria-label="Ana menü" aria-hidden={compact&&!menuOpen?"true":undefined} inert={compact&&!menuOpen?true:undefined}>
      <a className="brand-button desktop-brand" href={href("/")} onClick={closeMenu}>Drawing<br/>Atelier</a>
      <nav>{nav.map(({id,label,path,icon:NavIcon})=>{const active=isActive(id,route);return <a key={id} className={active?"active":undefined} aria-current={active?"page":undefined} href={href(path)} onClick={closeMenu}><NavIcon/><span>{label}</span></a>;})}</nav>
      <div className="privacy-note">{data.mode==="local"?"Yerel öğrenci modu":"Açık kurs"}<small>{data.mode==="local"?"Kayıtlar bu cihazda":"Kişisel ilerleme içermez"}</small></div>
    </aside>
    {menuOpen&&compact?<button className="menu-scrim" aria-label="Menüyü kapat" onClick={()=>{setMenuOpen(false);menuButton.current?.focus();}}/>:null}
    <main id="main-content" tabIndex="-1">{children}</main>
    <nav className={`bottom-nav items-${bottomNav.length}`} aria-label="Hızlı gezinme">{bottomNav.map(({id,label,path,icon:NavIcon})=>{const active=isActive(id,route);return <a key={id} className={active?"active":undefined} aria-current={active?"page":undefined} href={href(path)}><NavIcon/><span>{label}</span></a>;})}</nav>
  </div>;
}
