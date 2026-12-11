import { useId, useMemo, useState } from 'react'
import { Area, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Activity, ChevronDown, FlaskConical, RotateCcw } from 'lucide-react'
import { asRelative, horizon, initialSettings, limits, simulate, type Sample, type Settings } from './model'
import './simulation.css'

const colors = { activation: '#df7429', cortisol: '#9966dc', crh: '#2e9caa', acth: '#4f78d4', comparison: '#4a9e73' }
type Signal = keyof typeof colors
const names: Record<Signal, string> = {
  activation: 'Activación', cortisol: 'Cortisol', crh: 'CRH', acth: 'ACTH', comparison: 'Activación de referencia',
}

const stages = [
  ['Activación hipotalámica', 'Señales de valoración del contexto llegan al hipotálamo a través de varias redes. La activación simulada representa esa entrada de forma agregada.', 'activation'],
  ['Liberación de CRH', 'Neuronas del núcleo paraventricular liberan hormona liberadora de corticotropina (CRH) hacia el sistema porta hipofisario.', 'crh'],
  ['Secreción de ACTH', 'La CRH estimula a las células corticotropas de la hipófisis anterior. Estas liberan hormona adrenocorticotropa (ACTH) a la circulación.', 'acth'],
  ['Producción de cortisol', 'La ACTH estimula la corteza suprarrenal. En la gráfica, la señal de cortisol crece con un retraso respecto a las señales anteriores.', 'cortisol'],
  ['Retroalimentación negativa', 'El cortisol modula el hipotálamo y la hipófisis. El modelo reúne estos efectos en un freno sobre la entrada de CRH. Ajusta su intensidad y compara las curvas.', 'crh'],
  ['Recuperación', 'Al cesar el estímulo, las señales se acercan gradualmente al patrón basal de esa hora. Cada etapa tiene su propia escala temporal.', 'cortisol'],
] as const

type Field = { key: keyof Settings; label: string; unit?: string; step?: number }
const exposure: Field[] = [
  { key: 'intensity', label: 'Intensidad del estímulo', unit: '/100' },
  { key: 'duration', label: 'Duración de cada estímulo', unit: 'min' },
]
const context: Field[] = [
  { key: 'repeats', label: 'Número de exposiciones' },
  { key: 'recovery', label: 'Descanso tras cada exposición', unit: 'min' },
  { key: 'sleep', label: 'Descanso previo simulado', unit: '/100' },
  { key: 'support', label: 'Apoyo social simulado', unit: '/100' },
  { key: 'coping', label: 'Recursos de afrontamiento', unit: '/100' },
]
const endocrine: Field[] = [
  { key: 'startHour', label: 'Hora inicial del escenario', unit: 'h' },
  { key: 'feedback', label: 'Fuerza de retroalimentación', step: 0.1 },
  { key: 'clearance', label: 'Constante temporal del cortisol', unit: 'min' },
]
function Slider({ field, settings, update }: { field: Field; settings: Settings; update: (key: keyof Settings, value: number) => void }) {
  const id = useId()
  const [min, max] = limits[field.key]
  const val = settings[field.key]
  return <div className="sim-slider">
    <label htmlFor={id}><span>{field.label}</span><strong>{val.toLocaleString('es')} {field.unit}</strong></label>
    <input id={id} type="range" min={min} max={max} step={field.step ?? 1} value={val}
      onChange={e => update(field.key, e.currentTarget.valueAsNumber)} />
  </div>
}

const hhaSignals: Signal[] = ['crh', 'acth', 'cortisol']
const stressSignals: Signal[] = ['activation', 'cortisol']

function Study({ hha }: { hha: boolean }) {
  const [settings, setSettings] = useState({ ...initialSettings })
  const [compare, setCompare] = useState(false)
  const [stage, setStage] = useState(0)
  const [cursor, setCursor] = useState(20)
  const alternative = settings.repeats === 1 ? 3 : 1
  const data = useMemo(() => {
    const reference = { ...settings, repeats: alternative }
    const end = compare ? Math.max(horizon(settings), horizon(reference)) : horizon(settings)
    const trajectory = simulate(settings, end)
    const other = compare ? simulate(reference, end) : undefined
    return trajectory.map((s, i) => ({
      minute: s.minute, stimulus: s.stimulus * 100, activation: s.activation * 100,
      crh: s.crh * 100, acth: s.acth * 100, cortisol: s.cortisol * 100,
      comparison: other ? other[i].activation * 100 : 0,
    }))
  }, [settings, alternative, compare])
  const selected = data[Math.min(cursor, data.length - 1)]
  const signals = hha ? hhaSignals : compare ? [...stressSignals, 'comparison' as Signal] : stressSignals
  const fields = hha ? [...exposure, ...endocrine] : [...exposure, ...context]
  function update(key: keyof Settings, value: number) {
    setSettings(prev => ({ ...prev, [key]: value }))
  }
  const comparisonName = alternative === 1 ? 'Activación · 1 exposición' : 'Activación · 3 exposiciones'
  const signalName = (s: Signal) => s === 'comparison' ? comparisonName : names[s]

  return <article className={`sim-study ${hha ? 'sim-hha' : ''}`}>
    <header className="sim-heading">
      <div className="sim-kicker"><FlaskConical size={16} /> Laboratorio de {hha ? 'endocrinología' : 'fisiología'}</div>
      <h1>{hha ? 'Eje HHA' : 'Simulador de estrés'}</h1>
      <p>{hha ? 'Sigue la señal del hipotálamo a las suprarrenales y explora cómo el cortisol regula el circuito.' : 'Construye un escenario ficticio y observa qué cambia cuando un estímulo se repite o da paso al descanso.'}</p>
    </header>
    <div className="sim-layout">
      <section className="sim-card sim-controls">
        <header className="sim-card-header"><h2>Parámetros</h2><button type="button" className="sim-icon" title="Restablecer parámetros" aria-label="Restablecer parámetros" onClick={() => {setSettings({ ...initialSettings }); setCompare(false); setCursor(20); setStage(0)}}><RotateCcw size={16} /></button></header>
        {!hha && <div className="sim-presets" aria-label="Tipo de exposición">
          <button type="button" aria-pressed={settings.repeats === 1} onClick={() => update('repeats', 1)}>Agudo</button>
          <button type="button" aria-pressed={settings.repeats > 1} onClick={() => update('repeats', 3)}>Repetido</button>
        </div>}
        {fields.map(field => <Slider key={field.key} field={field} settings={settings} update={update} />)}
      </section>
      <div className="sim-main">
        <section className="sim-card sim-plot">
          <div className="sim-card-header"><h2>Respuesta temporal</h2><Activity aria-hidden="true" size={20} /></div>
          <p>Señales relativas de 0 a 100. La franja sombreada indica exposición al estímulo.</p>
          <div className="sim-legend">{signals.map(s => <span key={s}><i style={{ borderColor: colors[s], borderTopStyle: s === 'comparison' || s === 'acth' ? 'dashed' : 'solid' }} />{signalName(s)}</span>)}</div>
          <div className="sim-chart" role="img" aria-label="Gráfico temporal del modelo. Los valores de cada minuto están disponibles en el lector bajo la gráfica.">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <ComposedChart data={data} margin={{ left: 0, right: 12, top: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--line, #d8e0ee)" strokeDasharray="3 5" />
                <XAxis type="number" dataKey="minute" domain={[0, data.length - 1]} tickCount={5} tickFormatter={t => String(Math.round(t))} tickLine={false} axisLine={false} stroke="var(--muted)" fontSize={11} />
                <YAxis domain={[0,100]} ticks={[0,25,50,75,100]} tickLine={false} axisLine={false} width={34} stroke="var(--muted)" fontSize={11} />
                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 10, color: 'var(--text)' }} labelFormatter={v => `Minuto ${v}`} formatter={v => Number(v).toLocaleString('es', { maximumFractionDigits: 1 })} />
                <Area type="stepAfter" dataKey="stimulus" name="Estímulo" stroke="none" fill="#dc9f5d" fillOpacity={0.13} isAnimationActive={false} />
                {signals.map(s => <Line key={s} type="linear" dataKey={s} name={signalName(s)} dot={false} stroke={colors[s]}
                  strokeWidth={hha && s === stages[stage][2] ? 3.5 : 2.4} strokeDasharray={s === 'acth' || s === 'comparison' ? '5 3' : undefined} isAnimationActive={false} />)}
                <ReferenceLine x={selected.minute} stroke="var(--muted)" strokeDasharray="2 3" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="sim-axis">Tiempo del escenario (min)</div>
          <div className="sim-reader">
            <label className="sim-read-label">Leer valores en el minuto <strong>{selected.minute}</strong>
              <input type="range" min={0} max={data.length - 1} value={selected.minute} onChange={e => setCursor(e.currentTarget.valueAsNumber)} />
            </label>
            <dl>{signals.map(s => <div key={s}><dt>{signalName(s)}</dt><dd>{asRelative(selected[s] / 100)}</dd></div>)}</dl>
          </div>
          {!hha && <label className="sim-compare"><input type="checkbox" checked={compare} onChange={e => setCompare(e.currentTarget.checked)} /> Comparar con {alternative === 1 ? 'una exposición' : 'tres exposiciones'} bajo las mismas condiciones</label>}
        </section>
        <details className="sim-card sim-details"><summary>Cómo interpretar el modelo <ChevronDown size={17} /></summary>
          <p>Las señales representan magnitudes relativas dentro de un modelo determinista. Puedes repetir exactamente un escenario con los mismos parámetros. El modelo carece de calibración clínica y sus unidades son arbitrarias.</p>
          <p>{hha ? 'Cada minuto, la CRH se aproxima a una entrada circadiana y de activación modulada por el cortisol. Después, la ACTH sigue a la CRH y el cortisol sigue a la ACTH. Una constante temporal mayor hace más lentos tanto el ascenso como el descenso.' : 'Cada exposición aplica un pulso de intensidad constante. El descanso previo, el apoyo y el afrontamiento atenúan la entrada según pesos ilustrativos. Durante el intervalo entre pulsos puede persistir activación residual. El modelo omite adaptación a largo plazo y diferencias individuales.'}</p>
          <a href="https://doi.org/10.1002/cphy.c150015" target="_blank" rel="noreferrer">Herman et al. (2016) · Regulación del eje HHA</a>
        </details>
      </div>
    </div>
    {hha && <><section className="sim-card sim-stages">
      <h2>Recorrido de la señal</h2>
      <div className="sim-stage-list">{stages.map(([title], i) => <button type="button" key={title} aria-pressed={stage === i} onClick={() => setStage(i)}>{i + 1}. {title}</button>)}</div>
      <p aria-live="polite">{stages[stage][1]}</p>
    </section><Circadian settings={settings} /></>}
  </article>
}

function Circadian({ settings }: { settings: Settings }) {
  const { feedback, clearance, startHour } = settings
  const profile = useMemo(() => simulate({ intensity: 0, startHour: 0, feedback, clearance }, 1440)
    .filter((p: Sample) => p.minute % 60 === 0)
    .map(p => ({ hour: p.minute / 60, cortisol: p.cortisol * 100 })), [feedback, clearance])
  return <section className="sim-card sim-rhythm">
    <h2>Un día de señal basal</h2><p>Incluso sin un estresor añadido, el impulso circadiano del modelo varía a lo largo de 24 horas. Su fase representa un horario diurno idealizado.</p>
    <div className="sim-chart-small" role="img" aria-label={`Cortisol relativo modelado a las ${startHour} h: ${asRelative(profile[startHour].cortisol / 100)} unidades.`}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <ComposedChart data={profile} margin={{ left: 0, right: 16, top: 8, bottom: 0 }}>
          <XAxis dataKey="hour" type="number" domain={[0,24]} ticks={[0,4,8,12,16,20,24]} tickFormatter={h => `${h} h`} axisLine={false} tickLine={false} stroke="var(--muted)" fontSize={11} />
          <YAxis domain={[0,40]} width={34} ticks={[0,20,40]} stroke="var(--muted)" axisLine={false} tickLine={false} fontSize={11} />
          <Area dataKey="cortisol" stroke={colors.cortisol} fill={colors.cortisol} fillOpacity={0.13} strokeWidth={2.5} isAnimationActive={false} />
          <ReferenceLine x={startHour} stroke="var(--muted)" strokeDasharray="3 3" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
    <p>Hora inicial seleccionada · {startHour} h · {asRelative(profile[startHour].cortisol / 100)} unidades relativas de cortisol basal.</p>
  </section>
}

export default function Simulation({ page }: { page: string }) {
  return <Study key={page} hha={page === 'hha'} />
}
