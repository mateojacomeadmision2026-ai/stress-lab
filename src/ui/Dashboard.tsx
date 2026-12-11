import { useState } from 'react'
import { ArrowRight, ArrowUpRight, BookOpen, Box, ChevronRight, Crosshair, NotebookPen, Search } from 'lucide-react'
import { labs } from './routes'
import Figure from './Figures'
import {useCompletedCount} from '../education/progress'
export function LabCards({items=labs}:{items?:typeof labs}){
  return <div className="lab-cards">{items.map(l=><a className={'lab-card '+l.color} key={l.id} href={'#/'+l.id}>
    <div className="card-picture">
      <span className="fig-name"><span className="fig-dot"/> {l.group}</span>
      {l.id==='cerebro'?<img src={import.meta.env.BASE_URL+'figuras/corteza.webp'} alt="" className="mini-cortex"/>:
       ['hha','simulador','respiracion','herramientas'].includes(l.id)?<Figure kind={l.id}/>:<l.icon className="card-specimen" strokeWidth={1}/>}
      <span className="plate-corner" aria-hidden="true">+</span>
    </div><div className="card-body"><div className="card-title"><h3>{l.title}</h3><ArrowUpRight size={17}/></div><p>{l.desc}</p></div></a>)}</div>
}
export function Catalogue(){
  const [filter,setFilter]=useState('Todos'),[search,setSearch]=useState('')
  const items=labs.filter(l=>(filter==='Todos'||l.category===filter)&&l.title.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es').trim()))
  return <><h1>Laboratorios</h1><p className="intro">Elige una experiencia para investigar, comparar o practicar.</p><div className="catalog-controls"><div className="filters">{['Todos','Anatomía','Fisiología','Bienestar'].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</div><label className="search"><Search size={16}/><input aria-label="Buscar laboratorio" value={search} placeholder="Buscar laboratorio" onChange={e=>setSearch(e.target.value)}/></label></div><LabCards items={items}/>{items.length===0&&<p role="status">Ningún laboratorio coincide con la búsqueda.</p>}</>
}
export default function Dashboard(){
  const count=useCompletedCount()
  return <div className="dashboard"><header className="page-intro"><h1>Panel general</h1><p className="intro">Explora la ciencia del estrés, desde el cerebro hasta la vida cotidiana.</p></header>
    <section className="brain-feature" aria-labelledby="brain-title">
      <div className="plot-field" aria-hidden="true"><div className="orbit-line"/><img src={import.meta.env.BASE_URL+'figuras/corteza.webp'} alt="" fetchPriority="high"/><span className="target-line">CORTEZA</span><span className="plot-label"><Crosshair size={12}/> VISTA CORTICAL</span></div>
      <div className="hero-copy"><span className="hero-kicker"><Box size={15}/> Atlas interactivo</span><h2 id="brain-title">Atlas cerebral 3D</h2><p>Explora siete estructuras cerebrales y descubre cómo participan en la respuesta al estrés.</p><a className="hero-action" href="#/cerebro">Explorar el atlas <ArrowRight size={16}/></a></div>
    </section>
    <section><div className="section-row"><h2>Laboratorios interactivos</h2><a href="#/laboratorios">Ver todos <ArrowRight size={15}/></a></div><LabCards items={labs.slice(0,3)}/></section>
    <section><div className="section-row"><h2>Tu espacio personal</h2></div><div className="personal-cards"><a href="#/academia"><span className="personal-icon"><BookOpen/></span><div><h3>Academia del estrés</h3><p>{count} de 18 lecciones completadas</p><div className="progress-track"><i style={{width:count/18*100+'%'}}/></div></div><ChevronRight size={18}/></a><a href="#/diario"><span className="personal-icon green"><NotebookPen/></span><div><h3>Diario de bienestar</h3><p>Registra cómo te sientes y explora tus patrones.</p></div><ChevronRight size={18}/></a></div></section>
  </div>
}
