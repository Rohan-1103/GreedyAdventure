'use client';

import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';

export function Navigation({logoUrl}:{logoUrl:string}){
 const [open,setOpen]=useState(false);
 const header=useRef<HTMLElement>(null);
 const toggle=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  if(!open)return;
  const dismiss=(event:PointerEvent)=>{if(!header.current?.contains(event.target as Node))setOpen(false);};
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){setOpen(false);toggle.current?.focus();}};
  const desktop=window.matchMedia('(min-width: 601px)');
  const resize=()=>{if(desktop.matches)setOpen(false);};
  document.addEventListener('pointerdown',dismiss);
  document.addEventListener('keydown',escape);
  desktop.addEventListener('change',resize);
  return()=>{document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',escape);desktop.removeEventListener('change',resize);};
 },[open]);
 return <header className="nav" ref={header}>
  <Link className="brand" href="/" aria-label="Greedy Adventures home"><img src={logoUrl} alt="Greedy Adventures" width="78" height="36" /></Link>
  <nav id="primary-navigation" className={open?'is-open':undefined} aria-label="Primary">
   <a href="#destinations" onClick={()=>setOpen(false)}>Destinations</a>
   <a href="#learn" onClick={()=>setOpen(false)}>Learn</a>
   <a href="#blog" onClick={()=>setOpen(false)}>Blog</a>
  </nav>
  <div className="nav-actions">
   <button className="nav-toggle" type="button" ref={toggle} aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open} aria-controls="primary-navigation" onClick={()=>setOpen(!open)}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">{open?<path d="m6 6 12 12M6 18 18 6"/>:<path d="M5 7h14M5 12h14M5 17h14"/>}</svg>
   </button>
   <a className="btn btn-white contact" href="#contact" onClick={()=>setOpen(false)}>Contact us <span aria-hidden="true">↗</span></a>
  </div>
 </header>;
}
