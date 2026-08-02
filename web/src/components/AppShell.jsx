import React from "react";
import { ArchiveIcon, BookIcon, HomeIcon, MenuIcon, UnitIcon } from "../icons.jsx";
import { go } from "../lib/navigation.js";

const items=(local,activeUnit)=>[
  {id:"home",label:local?"Bugün":"Başlangıç",path:"/",icon:HomeIcon},
  {id:"curriculum",label:"Müfredat",path:"/curriculum",icon:BookIcon},
  {id:"unit",label:"Üniteler",path:`/unit/${activeUnit}`,icon:UnitIcon},
  ...(local?[{id:"archive",label:"Arşiv",path:"/archive",icon:ArchiveIcon}]:[])
];

export function AppShell({children,route,data,menuOpen,setMenuOpen}){
  const activeUnit=data.learner?.current.active_unit_id??data.manifest.unit_order[0];
  const nav=items(data.mode==="local",activeUnit);
  const navigate=(path)=>{go(path);setMenuOpen(false);};
  return <div className="app-shell">
    <header className="mobile-header"><button className="brand-button" onClick={()=>navigate("/")}>Drawing<br/>Atelier</button><button className="icon-button" aria-label="Menüyü aç" aria-expanded={menuOpen} onClick={()=>setMenuOpen(v=>!v)}><MenuIcon/></button></header>
    <aside className={`sidebar ${menuOpen?"open":""}`}>
      <button className="brand-button desktop-brand" onClick={()=>navigate("/")}>Drawing<br/>Atelier</button>
      <nav>{nav.map(({id,label,path,icon:NavIcon})=><button key={id} className={route.view===id||id==="unit"&&["unit","lesson","document"].includes(route.view)?"active":""} onClick={()=>navigate(path)}><NavIcon/><span>{label}</span></button>)}</nav>
      <div className="privacy-note">{data.mode==="local"?"Yerel öğrenci modu":"Açık kurs"}<small>{data.mode==="local"?"Veriler bu cihazda":"Kişisel veri içermez"}</small></div>
    </aside>
    {menuOpen&&<button className="menu-scrim" aria-label="Menüyü kapat" onClick={()=>setMenuOpen(false)}/>}
    <main>{children}</main>
    <nav className="bottom-nav">{nav.slice(0,3).map(({id,label,path,icon:NavIcon})=><button key={id} className={route.view===id||id==="unit"&&["unit","lesson","document"].includes(route.view)?"active":""} onClick={()=>navigate(path)}><NavIcon/><span>{label}</span></button>)}</nav>
  </div>;
}

