import { Component, lazy, Suspense, useCallback, useState, type ReactNode } from 'react'
import { Box, Check, Layers, Maximize2, Minus, Plus, RotateCcw, RotateCw, ScanLine } from 'lucide-react'
import { BodyDiagram, BrainDiagram } from './Figures'
import { organs, phaseNames, regions, targets, type BrainId, type Phase } from './data'
import './neuro.css'

const BrainScene = lazy(()=>import('./BrainScene'))

function canRender3D() {
  const connection = (navigator as Navigator & {connection?:{saveData?:boolean}}).connection
  if (connection?.saveData || typeof WebGL2RenderingContext === 'undefined') return false
  try {
    const context = document.createElement('canvas').getContext('webgl2',{powerPreference:'low-power'})
    const available = Boolean(context)
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return available
  } catch { return false }
}

class GraphicsBoundary extends Component<{onLost:()=>void; children:ReactNode},{failed:boolean}> {
  state = {failed:false}
  static getDerivedStateFromError(){ return {failed:true} }
  componentDidCatch(){this.props.onLost()}
  render(){return this.state.failed?null:this.props.children}
}

function Selector<T extends string>({items, selected, onSelect, label}:{items:ReadonlyArray<{id:T; name:string; color:string}>;selected:T;onSelect:(value:T)=>void;label:string}){
  return <div className="neuro-selector" role="group" aria-label={label}>{items.map(item=>
    <button key={item.id} type="button" className="neuro-choice" aria-pressed={selected===item.id} onClick={()=>onSelect(item.id)}>
      <span className="neuro-swatch" style={{background:item.color}}/>{item.name}{selected===item.id && <Check size={15} aria-hidden="true"/>}
    </button>)}</div>
}

function StageCaption({title, children}:{title:string;children:ReactNode}) {
  return <div className="neuro-caption"><span><i/>{title}</span><small>{children}</small></div>
}
function Fact({title,children}:{title:string;children:ReactNode}) {
  return <div className="neuro-fact"><h3>{title}</h3><p>{children}</p></div>
}
function Brain(){
  const [initial3D] = useState(canRender3D)
  const [is3D,set3D] = useState(initial3D)
  const [failed,setFailed] = useState(false)
  const [id,select] = useState<BrainId>('amigdala')
  const [isolated,isolate] = useState(false)
  const [zoom,setZoom] = useState(1)
  const [angle,setAngle] = useState(0)
  const [viewKey,resetView] = useState(0)
  const region = regions.find(r=>r.id===id)!
  const onLost = useCallback(()=>{setFailed(true);set3D(false)},[])
  const reset = () => {setAngle(0);setZoom(1);resetView(k=>k+1)}
  const pick = (next:BrainId) => {select(next);setZoom(1)}
  return <section className="neuro-page">
    <header><h1>Atlas cerebral</h1><p>Explora siete estructuras y sus conexiones en la respuesta al estrés.</p></header>
    <div className="neuro-layout">
      <div className="neuro-visual panel">
        <div className="neuro-bar"><h2><Layers size={19}/> Visor anatómico</h2><div className="neuro-segment" role="group" aria-label="Modo de visualización">
          <button type="button" aria-pressed={!is3D} onClick={()=>{set3D(false);reset()}}>2D</button>
          <button type="button" aria-pressed={is3D} disabled={failed} onClick={()=>{if(canRender3D()){set3D(true);reset()} else onLost()}}>3D</button>
        </div></div>
        <div className="neuro-stage">
          <StageCaption title={region.name}>{isolated?'Estructura aislada':'Encéfalo humano'}</StageCaption>
          {is3D ? <GraphicsBoundary onLost={onLost}>
            <Suspense fallback={<div className="neuro-loading" role="status">Cargando superficie cortical…</div>}>
              <BrainScene key={viewKey} selected={id} isolated={isolated} onSelect={pick} zoom={zoom} angle={angle} onLost={onLost}/>
            </Suspense>
          </GraphicsBoundary> : <BrainDiagram selected={id} isolated={isolated} zoom={zoom} onSelect={pick}/>}
          <div className="neuro-stage-note">{is3D?'Arrastra para girar · Pellizca para acercar':'Vista lateral · Proyección esquemática'}</div>
        </div>
        <div className="neuro-controls" aria-label="Controles del visor">
          <button type="button" className="btn" aria-pressed={isolated} onClick={()=>{isolate(!isolated);setZoom(1)}}><Maximize2 size={16}/>{isolated?'Ver conjunto':'Aislar'}</button>
          <div><button type="button" aria-label="Alejar" disabled={zoom<=0.75} onClick={()=>setZoom(n=>Math.max(.75,n-.25))}><Minus size={17}/></button>
          <button type="button" aria-label="Acercar" disabled={zoom>=2} onClick={()=>setZoom(n=>Math.min(2,n+.25))}><Plus size={17}/></button>
          {is3D && <button type="button" aria-label="Girar 30 grados" onClick={()=>setAngle(n=>n+30)}><RotateCw size={16}/></button>}
          <button type="button" aria-label="Restablecer vista" onClick={reset}><RotateCcw size={16}/></button></div>
        </div>
        {failed && <p role="status" className="neuro-small">La vista 2D está activa. El dispositivo no pudo dibujar la escena WebGL.</p>}
        <div className="neuro-picker"><h3>Estructuras</h3><Selector items={regions} selected={id} onSelect={pick} label="Estructuras cerebrales"/></div>
      </div>
      <article className="neuro-detail panel" aria-live="polite">
        <div className="neuro-symbol"><Box size={24}/></div><h2>{region.name}</h2>
        <Fact title="Localización">{region.location}</Fact><Fact title="Función">{region.function}</Fact><Fact title="Conexiones">{region.connection}</Fact>
      </article>
    </div>
    <details className="neuro-source"><summary>Cómo interpretar el atlas</summary><p>La superficie 3D procede de la plantilla cortical fsaverage5 distribuida por Nilearn. El territorio prefrontal está delimitado de forma aproximada. Los volúmenes profundos y la lámina 2D son ilustraciones conceptuales. Al aislar una estructura bilateral en 3D se amplía un lado para facilitar su exploración.</p><p>Las emociones complejas implican múltiples redes. Consulta la <a href="#/biblioteca">biblioteca científica</a>.</p></details>
  </section>
}

function Body({autonomic}:{autonomic:boolean}){
  const [id,setId]=useState('corazon')
  const [phase,setPhase]=useState<Phase>('activacion')
  const items=autonomic?targets:organs
  const info=items.find(s=>s.id===id) ?? items[0]
  const target=targets.find(t=>t.id===id) ?? targets[0]
  const organ=organs.find(o=>o.id===id) ?? organs[0]
  return <section className="neuro-page"><header><h1>{autonomic?'Sistema nervioso autónomo':'Atlas corporal'}</h1>
    <p>{autonomic?'Compara la regulación de cada órgano durante el reposo, la activación y la recuperación.':'Recorre los sistemas que participan en una respuesta de estrés.'}</p></header>
    <div className="neuro-layout"><div className="neuro-visual panel"><div className="neuro-bar"><h2><ScanLine size={19}/> Mapa corporal</h2></div>
      <div className="neuro-stage neuro-body-stage"><StageCaption title={info.name}>Vista anterior</StageCaption>
        <BodyDiagram items={items} selected={id} onSelect={setId}/>
        <div className="neuro-stage-note">Ilustración anatómica conceptual</div></div>
      <div className="neuro-picker"><h3>Órganos y tejidos</h3><Selector items={items} selected={id} onSelect={setId} label="Órganos y tejidos"/></div></div>
      <article className="neuro-detail panel"><div className="neuro-symbol"><Layers size={24}/></div><h2>{info.name}</h2>
        {autonomic?<><h3>Estado del sistema</h3><div className="neuro-phases" role="group" aria-label="Estado del sistema">
          {(Object.keys(phaseNames) as Phase[]).map(p=><button key={p} type="button" aria-pressed={p===phase} onClick={()=>setPhase(p)}>{phaseNames[p]}</button>)}</div>
          <div aria-live="polite"><Fact title={`Durante la ${phase==='basal'?'fase de reposo':phaseNames[phase].toLowerCase()}`}>{target.states[phase]}</Fact><Fact title="Mecanismo">{target.mechanisms}</Fact></div>
          <p className="neuro-note">Las ramas simpática y parasimpática pueden actuar de forma independiente o simultánea. La combinación depende del tejido y de la tarea.</p>
        </>:<div aria-live="polite"><Fact title="Participación en la respuesta">{organ.role}</Fact><Fact title="Alcance de la evidencia">{organ.evidence}</Fact></div>}
      </article></div>
  </section>
}
export default function Neuro({page}:{page:string}) {
  if(page==='cerebro') return <Brain/>
  return <Body key={page} autonomic={page==='autonomo'}/>
}
