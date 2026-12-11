import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, BookOpen, ChevronRight, CircleHelp, HardDrive, Menu, Moon, Sun, X } from 'lucide-react'
import { MotionConfig, motion } from 'motion/react'
import Dashboard,{Catalogue} from './ui/Dashboard'
import { BrandIcon, names, navigation } from './ui/routes'
import { usePreferences } from './ui/preferences'
import Guide from './ui/Guide'
const Neuro=lazy(()=>import('./neuro'))
const Simulation=lazy(()=>import('./simulation/Simulation'))
const Education=lazy(()=>import('./education/Education'))
const Practice=lazy(()=>import('./practice/Practice'))
const Journal=lazy(()=>import('./journal/Journal'))

function Page({id}:{id:string}){
  if(id==='inicio')return <Dashboard/>
  if(id==='laboratorios')return <Catalogue/>
  if(['cerebro','cuerpo','autonomo'].includes(id))return <Neuro page={id}/>
  if(['hha','simulador'].includes(id))return <Simulation page={id}/>
  if(['academia','casos','evaluaciones','biblioteca'].includes(id))return <Education page={id}/>
  if(['respiracion','sueno','herramientas'].includes(id))return <Practice page={id}/>
  if(id==='diario')return <Journal/>
  if(id==='guia')return <Guide/>
  return <><h1>Página desconocida</h1><a className="btn" href="#/inicio">Volver al panel <ArrowRight size={16}/></a></>
}

const getRoute=()=>window.location.hash.replace(/^#\/?/,'').split('/')[0]||'inicio'
export default function App(){
 const [page,setPage]=useState(getRoute),[menu,setMenu]=useState(false)
 const {theme,setTheme}=usePreferences()
 const main=useRef<HTMLElement>(null),menuButton=useRef<HTMLButtonElement>(null),drawer=useRef<HTMLElement>(null)
 useLayoutEffect(()=>{document.documentElement.dataset.theme=theme},[theme])
 useEffect(()=>{
  const update=()=>{setPage(getRoute());setMenu(false);if(!window.location.hash.split('/')[2]){window.scrollTo(0,0);main.current?.focus({preventScroll:true})}}
  window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update)
 },[])
 useEffect(()=>{document.title=(names[page]??'Página desconocida')+' · STRESS LAB'},[page])
 useEffect(()=>{
  if(!menu)return
  const close=()=>{setMenu(false);menuButton.current?.focus()}
  const media=window.matchMedia('(min-width: 901px)')
  const resize=()=>{if(media.matches)setMenu(false)}
  drawer.current?.querySelector<HTMLButtonElement>('.close-menu')?.focus()
  const keydown=(e:KeyboardEvent)=>{
   if(e.key==='Escape')close()
   if(e.key!=='Tab')return
   const links=drawer.current?.querySelectorAll<HTMLElement>('a,button')
   if(!links?.length)return
   const first=links[0],last=links[links.length-1]
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
   if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  }
  document.body.classList.add('drawer-open')
  document.addEventListener('keydown',keydown);media.addEventListener('change',resize)
  return()=>{document.body.classList.remove('drawer-open');document.removeEventListener('keydown',keydown);media.removeEventListener('change',resize)}
 },[menu])
 const closeMenu=()=>{setMenu(false);menuButton.current?.focus()}
 return <MotionConfig reducedMotion="user"><a className="skip-link" href="#contenido" onClick={e=>{e.preventDefault();main.current?.focus()}}>Saltar al contenido</a>
 <div className="app-shell">
 {menu&&<div className="drawer-shade" onClick={closeMenu}/>}
 <aside ref={drawer} className={'sidebar'+(menu?' open':'')} id="menu-principal" role={menu?'dialog':undefined} aria-modal={menu||undefined} aria-label="Menú principal">
 <div className="brand-row"><a className="brand" href="#/inicio" onClick={()=>setMenu(false)}><span className="brand-icon"><BrandIcon size={26} strokeWidth={2.3}/></span><span>STRESS <strong>LAB</strong></span></a><button className="close-menu" aria-label="Cerrar menú" onClick={closeMenu}><X/></button></div>
 <nav aria-label="Navegación principal">{navigation.map(g=><div className="nav-set" key={g.title}><p>{g.title}</p>{g.items.map(i=><a key={i.id} href={'#/'+i.id} onClick={()=>setMenu(false)} aria-current={page===i.id?'page':undefined} className={page===i.id?'selected':''}><i.icon size={17} strokeWidth={1.65}/><span>{i.title}</span>{page===i.id&&<i/>}</a>)}</div>)}</nav>
 <div className="sidebar-bottom"><div className="theme-switch" aria-label="Apariencia">{([{id:'light',title:'Claro',icon:Sun},{id:'dark',title:'Oscuro',icon:Moon}] as const).map(t=><button key={t.id} aria-pressed={theme===t.id} onClick={()=>setTheme(t.id)}><t.icon size={14}/>{t.title}</button>)}</div><div className="storage"><HardDrive size={14}/> Almacenamiento local</div></div></aside>
 <div className="workspace"><header className="topbar"><button className="menu-toggle icon-button" ref={menuButton} aria-label="Abrir menú" aria-expanded={menu} aria-controls="menu-principal" onClick={()=>setMenu(true)}><Menu size={21}/></button><div className="crumb"><span>Espacio de trabajo</span><ChevronRight size={13}/><b>{names[page]??'Página'}</b></div><a href="#/guia" className="guide-link" aria-label="Guía de uso"><CircleHelp size={16}/><span>Guía de uso</span></a></header>
 <main id="contenido" tabIndex={-1} ref={main} className="main"><motion.div key={page} initial={false} animate={{opacity:1}}><Suspense fallback={<p role="status" className="loading">Abriendo laboratorio…</p>}><Page id={page}/></Suspense></motion.div></main>
 <footer className="shell-footer"><BookOpen size={13}/> STRESS LAB <span>·</span> Ciencia y educación <a href="#/guia">Privacidad y límites</a></footer></div></div></MotionConfig>
}
