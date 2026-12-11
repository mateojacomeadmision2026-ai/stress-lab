import {useEffect, useState, useSyncExternalStore} from 'react'
import {ArrowLeft, ArrowRight, BookMarked, BookOpen, CheckCircle2, ChevronRight, CircleDot, ExternalLink, GraduationCap, Layers3, ListChecks, Microscope, Search, Waypoints} from 'lucide-react'
import {lessons, levels, type Level, type Lesson, type Question} from './curriculum'
import {references, referenceFor} from './references'
import {useLearning, examLength} from './progress'
import {cases, type StudyCase} from './cases'
import {examFor, type ExamQuestion} from './assessment'
import './education.css'

const descriptions: Record<Level, string> = {
  Principiante: 'Reconoce una demanda, sus efectos inmediatos y las oportunidades de recuperación.',
  Intermedio: 'Conecta la señal química con órganos, redes cerebrales, sueño y memoria.',
  Avanzado: 'Interpreta mecanismos, escalas temporales y límites de la evidencia.'
}
function subscribeHash(notify: () => void) {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}
function useDetailId() {
  return useSyncExternalStore(subscribeHash, () => window.location.hash.split('/')[2] ?? '')
}

function LevelPicker({level, choose}: {level: Level; choose: (level:Level) => void}) {
  return <div className="edu-levels" role="group" aria-label="Nivel de aprendizaje">{levels.map(l => <button key={l} type="button" aria-pressed={l === level} onClick={() => choose(l)}>{l}</button>)}</div>
}

function Heading({title, intro}: {title: string; intro: string}) {
  return <header className="edu-heading"><h1>{title}</h1><p>{intro}</p></header>
}

function QuestionCard({item, selected, choose}: {item: Question; selected: number | null; choose: (i:number) => void}) {
  return <div className="edu-question">
    <h3>{item.prompt}</h3>
    <div className="edu-options" role="group" aria-label="Opciones de respuesta">{item.choices.map((option,i) =>
      <button key={option} className={selected === i ? 'chosen' : ''} aria-pressed={selected === i} disabled={selected !== null} onClick={() => choose(i)}>
        <span className="edu-letter" aria-hidden="true">{String.fromCharCode(65+i)}</span>{option}
      </button>
    )}</div>
    {selected !== null && <div className="edu-feedback" role="status"><strong>{selected === item.answer ? 'Respuesta correcta' : 'Respuesta correcta: ' + item.choices[item.answer]}</strong><p>{item.explanation}</p></div>}
  </div>
}

function LessonDetail({lesson}: {lesson: Lesson}) {
  const [selected,setSelected] = useState<number|null>(null)
  const complete = useLearning(s => s.complete)
  const completed = useLearning(s => s.completed.includes(lesson.id))
  const source = referenceFor(lesson.source)
  const next = lessons[lessons.indexOf(lesson)+1]
  return <>
    <a className="edu-back" href="#/academia"><ArrowLeft size={16}/> Todas las lecciones</a>
    <Heading title={lesson.title} intro={lesson.summary}/>
    <div className="edu-detail-grid"><article className="panel edu-reading">
      <span className="edu-context"><BookOpen size={16}/>{lesson.level}</span>
      <h2>Cómo funciona</h2><p>{lesson.detail}</p>
      <figure className="edu-diagram"><figcaption>Secuencia conceptual</figcaption><ol>{lesson.nodes.map(node => <li key={node}>{node}</li>)}</ol></figure>
      <h3>En contexto</h3><p>{lesson.example}</p>
      <a className="edu-link" href={'https://doi.org/'+source.doi} rel="noreferrer" target="_blank">{source.title} <ExternalLink size={14}/><span className="edu-sr"> (artículo en inglés)</span></a>
    </article><section className="panel edu-check">
      <span className="edu-context"><ListChecks size={16}/> Comprueba lo aprendido</span>
      <QuestionCard item={lesson.question} selected={selected} choose={i => {setSelected(i); if (i === lesson.question.answer) complete(lesson.id)}}/>
      {selected !== null && selected !== lesson.question.answer && <button className="btn" onClick={() => setSelected(null)}>Volver a intentar</button>}
      {completed && <p className="edu-completed"><CheckCircle2 size={16}/> Lección completada</p>}
      {selected === lesson.question.answer && <a className="btn primary" href={next ? '#/academia/'+next.id : '#/evaluaciones'}>{next ? 'Siguiente lección' : 'Ir a evaluaciones'} <ArrowRight size={16}/></a>}
    </section></div>
  </>
}

function Academy({id}: {id: string}) {
  const [level, setLevel] = useState<Level>('Principiante')
  const done = useLearning(s => s.completed)
  const selected = lessons.find(l => l.id === id)
  useEffect(() => { if (selected) setLevel(selected.level) }, [selected])
  if (selected) return <LessonDetail key={selected.id} lesson={selected}/>
  const items = lessons.filter(l => l.level === level)
  return <>
    <Heading title="Academia del estrés" intro="Estudia los mecanismos del estrés a tu ritmo. Cada lección incluye un esquema, un ejemplo y una pregunta de aplicación."/>
    <div className="edu-level-heading"><LevelPicker level={level} choose={setLevel}/><span className="edu-count"><GraduationCap size={17}/>{done.length} de {lessons.length} completadas</span></div>
    <h2 className="edu-subhead">Lecciones de nivel {level.toLowerCase()}</h2><p className="edu-muted">{descriptions[level]}</p>
    <div className="edu-cards">{items.map(l => <a className="panel edu-card" key={l.id} href={'#/academia/'+l.id}>
      <span className="edu-tile-icon">{done.includes(l.id) ? <CheckCircle2 aria-label="Completada"/> : <BookOpen/>}</span><h3>{l.title}</h3><p>{l.summary}</p><span className="edu-link">{done.includes(l.id) ? 'Repasar lección' : 'Abrir lección'} <ChevronRight size={15}/></span>
    </a>)}</div>
  </>
}

function CaseDetail({item}: {item: StudyCase}) {
  const [factor, setFactor] = useState(0)
  const [strategy,setStrategy] = useState<number|null>(null)
  return <>
    <a className="edu-back" href="#/casos"><ArrowLeft size={16}/> Todos los casos</a>
    <Heading title={item.title} intro={item.scene}/>
    <div className="edu-detail-grid"><section className="panel edu-reading">
      <span className="edu-context"><Waypoints size={16}/> Escenario ficticio</span>
      <h2>Explora los factores</h2><div className="edu-factors" role="group" aria-label="Factores del caso">{item.factors.map(([label],i) => <button key={label} aria-pressed={i===factor} onClick={() => setFactor(i)}>{label}</button>)}</div>
      <p aria-live="polite">{item.factors[factor][1]}</p><h3>Para reflexionar</h3><p>{item.reflection}</p>
      <a className="edu-link" href={'#/academia/'+item.lesson}>Consultar la lección relacionada <ChevronRight size={15}/></a>
    </section><section className="panel edu-check"><span className="edu-context"><Layers3 size={16}/> Decisión en el modelo</span>
      <h2>Elige una estrategia</h2><div className="edu-options">{item.strategies.map(([label],i) => <button key={label} aria-pressed={strategy === i} className={strategy===i?'chosen':''} onClick={() => setStrategy(i)}>{label}<ChevronRight size={16}/></button>)}</div>
      {strategy !== null && <div className="edu-feedback" role="status"><strong>Consecuencia posible</strong><p>{item.strategies[strategy][1]}</p></div>}
    </section></div>
  </>
}

function Cases({id}: {id:string}) {
  const selected = cases.find(c => c.id === id)
  if (selected) return <CaseDetail key={id} item={selected}/>
  return <><Heading title="Casos interactivos" intro="Explora seis historias ficticias. Cambia de estrategia y observa qué factores pueden variar en cada escenario."/>
    <div className="edu-cards">{cases.map(c => <a className="panel edu-card" key={c.id} href={'#/casos/'+c.id}>
      <span className="edu-context"><Waypoints size={16}/>{c.area}</span><h2>{c.title}</h2><p>{c.scene}</p><span className="edu-link">Explorar el caso <ChevronRight size={15}/></span></a>)}</div></>
}

function GraphQuestion({item}: {item:ExamQuestion}) {
  if (!item.graph || !item.time) return null
  return <figure className="edu-graph"><figcaption>Activación simulada · unidades relativas</figcaption>
    <div className="edu-bars" aria-hidden="true">{item.time.map((t,i) => <div className="edu-bars-col" key={t}><div>{item.graph!.map((trace,k) => <span key={trace.label} className={'series-'+k} style={{height:trace.values[i]*10+'%'}}/>)}</div><small>{t} min</small></div>)}</div>
    <table><caption>Valores de la gráfica</caption><thead><tr><th scope="col">Tiempo (min)</th>{item.time.map(t => <th key={t} scope="col">{t}</th>)}</tr></thead><tbody>{item.graph.map((trace,i) => <tr key={trace.label}><th scope="row"><span className={'edu-swatch series-'+i}/>{trace.label}</th>{trace.values.map((v,j) => <td key={j}>{v}</td>)}</tr>)}</tbody></table>
  </figure>
}

function Exam({level, leave}: {level:Level; leave:()=>void}) {
  const [index,setIndex] = useState(0)
  const [answers,setAnswers] = useState<number[]>([])
  const questions = examFor(level)
  const saveScore = useLearning(s => s.score)
  const points = answers.filter((a,i) => a===questions[i].answer).length
  const item = questions[index]
  if (!item) return <section className="panel edu-reading"><span className="edu-context"><GraduationCap size={16}/>{level}</span><h2>Evaluación completada</h2><p>Has acertado {points} de {questions.length} preguntas.</p><button className="btn primary" onClick={leave}>Volver a los niveles</button></section>
  const selected = answers[index] ?? null
  return <section className="panel edu-exam"><div className="edu-exam-head"><span className="edu-context"><ListChecks size={16}/>{level} · Pregunta {index+1} de {questions.length}</span><button className="edu-link" onClick={leave}>Salir de la evaluación</button></div>
    <GraphQuestion item={item}/>
    <QuestionCard item={item} selected={selected} choose={i => {
      const next = [...answers,i]; setAnswers(next)
      if (next.length === questions.length) saveScore(level,next.filter((answer,j) => answer === questions[j].answer).length)
    }}/>
    {selected !== null && <button className="btn primary" onClick={() => setIndex(index+1)}>{index === questions.length-1 ? 'Ver resultado' : 'Siguiente pregunta'} <ArrowRight size={16}/></button>}
  </section>
}
function Evaluations() {
  const [level,setLevel] = useState<Level|null>(null)
  const scores = useLearning(s => s.scores)
  return <><Heading title="Evaluaciones" intro="Comprueba cómo relacionas estructuras, interpretas gráficas y aplicas la fisiología a situaciones concretas."/>
    {level ? <Exam key={level} level={level} leave={() => setLevel(null)}/> : <div className="edu-cards">{levels.map(l => <div className="panel edu-card" key={l}>
      <span className="edu-tile-icon"><GraduationCap/></span><h2>{l}</h2><p>{descriptions[l]}</p>
      <span className="edu-context">{scores[l] === undefined ? '4 preguntas' : 'Mejor resultado: '+scores[l]+' de '+examLength}</span>
      <button className="btn" onClick={() => setLevel(l)}>Comenzar nivel {l.toLowerCase()} <ArrowRight size={16}/></button>
    </div>)}</div>}
  </>
}
const normalize = (s:string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es')
function Library() {
  const [query,setQuery] = useState('')
  const filtered = references.filter(r => normalize([r.title,r.citation,r.topic,r.note].join(' ')).includes(normalize(query.trim())))
  return <><Heading title="Biblioteca científica" intro="Consulta las revisiones y los artículos que fundamentan las lecciones. Los títulos originales y sus DOI permiten localizar cada publicación."/>
    <label className="edu-search"><Search size={18}/><input type="search" placeholder="Buscar por tema, título o autor" aria-label="Buscar en la biblioteca" value={query} onChange={e => setQuery(e.target.value)}/></label>
    <p className="edu-result-count" role="status">{filtered.length === 1 ? '1 publicación' : filtered.length+' publicaciones'}</p>
    <div className="edu-cards">{filtered.map(r => <article className="panel edu-card" key={r.id}><span className="edu-context"><BookMarked size={16}/>{r.topic}</span><h2>{r.title}</h2><p>{r.note}</p><p className="edu-citation" lang="en">{r.citation}</p><a className="edu-link" href={'https://doi.org/'+r.doi} target="_blank" rel="noreferrer">Consultar publicación <ExternalLink size={14}/></a></article>)}</div>
    {filtered.length === 0 && <p>Prueba con «cortisol», «sueño» o el apellido de un autor.</p>}
    <details className="panel edu-limits"><summary><Microscope size={18}/> Cómo interpretar el contenido</summary>
      <p><strong>Evidencia científica.</strong> Las lecciones sintetizan resultados y mecanismos descritos en las fuentes. La calidad y el alcance dependen de la población y del diseño de cada estudio.</p>
      <p><strong>Modelos simplificados.</strong> Los parámetros de los simuladores producen curvas relativas para comparar supuestos.</p>
      <p><strong>Hipótesis.</strong> Una posible explicación para un caso se puede contrastar con datos. Las historias aquí son ficticias.</p>
      <p><strong>Ilustraciones conceptuales.</strong> Los diagramas resumen relaciones y omiten detalles de escala y anatomía.</p>
      <p><strong>Autorregistros.</strong> Los datos del diario representan experiencias descritas por quien los introduce.</p>
    </details>
  </>
}
export default function Education({page}: {page:string}) {
  const id = useDetailId()
  const temporary = useLearning(s => s.temporary)
  return <div className="edu">
    {page==='academia' ? <Academy id={id}/> : page==='casos' ? <Cases id={id}/> : page==='evaluaciones' ? <Evaluations/> : <Library/>}
    {temporary && <p role="status"><CircleDot size={15}/> El navegador impide guardar el progreso. Está disponible durante esta sesión.</p>}
  </div>
}
