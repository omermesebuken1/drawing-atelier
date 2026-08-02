import React from "react";

const Icon=({children,size=24})=><svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{children}</svg>;
export const HomeIcon=()=> <Icon><path d="m3 11 9-8 9 8"/><path d="M5 10v11h14V10M9 21v-7h6v7"/></Icon>;
export const BookIcon=()=> <Icon><path d="M4 4.5A3.5 3.5 0 0 1 7.5 1H11v18H7.5A3.5 3.5 0 0 0 4 22.5z"/><path d="M20 4.5A3.5 3.5 0 0 0 16.5 1H13v18h3.5a3.5 3.5 0 0 1 3.5 3.5z"/></Icon>;
export const UnitIcon=()=> <Icon><rect x="4" y="2" width="16" height="20" rx="1.5"/><path d="M8 7h8M8 11h8M8 15h5"/></Icon>;
export const ArchiveIcon=()=> <Icon><path d="M3 5h18v4H3zM5 9v12h14V9M9 13h6"/></Icon>;
export const MenuIcon=()=> <Icon><path d="M4 6h16M4 12h16M4 18h16"/></Icon>;
export const ArrowIcon=()=> <Icon><path d="M5 12h14M14 7l5 5-5 5"/></Icon>;
export const ExternalIcon=()=> <Icon size={18}><path d="M14 3h7v7M10 14 21 3"/><path d="M21 14v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h6"/></Icon>;
export const PlayIcon=()=> <Icon><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/></Icon>;
export const StarIcon=()=> <Icon><path d="m12 3 2.6 5.3 5.9.9-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.9z"/></Icon>;

