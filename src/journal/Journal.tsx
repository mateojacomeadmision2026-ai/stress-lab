import { useEffect, useRef, useState, type FormEvent } from 'react'
import { BookOpen, Check, ChevronDown, Download, Feather, FolderOpen, LockKeyhole, Plus, Trash2, Upload } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { blankDraft, decodeBackup, displayDate, encodeBackup, hasObservation, journalKey, maxBackupBytes, maxText, mergeEntries, moods, summarize, todayKey, type DaySummary, type Draft, type Entry } from './model'
import { changeJournal, clearJournal, refresh, useJournal } from './store'
import './journal.css'

function Rating({ name, legend, ends, value, onChange }: { name: string; legend: string; ends: string; value: number | null; onChange: (n: number | null) => void }) {
  return <label className="journal-field">{legend}
    <small>{ends}</small>
    <select name={name} value={value ?? ''} onChange={e => onChange(e.target.value === '' ? null : Number(e.target.value))}>
      <option value="">Sin registrar</option>
      {Array.from({ length: 11 }, (_, n) => <option key={n} value={n}>{n}</option>)}
    </select>
  </label>
}

function EntryForm({ onSave }: { onSave: (draft: Draft) => Promise<boolean> }) {
  const [draft, setDraft] = useState(blankDraft)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submitting = useRef(false)
  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft(previous => ({ ...previous, [key]: value }))
    setError('')
  }
  async function submit(e: FormEvent) {
    e.preventDefault()
    if (submitting.current) return
    if (!hasObservation(draft)) { setError('Elige al menos una observación o escribe una nota para guardar tu registro.'); return }
    submitting.current = true
    setBusy(true)
    try {
      if (await onSave(draft)) setDraft(blankDraft())
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }
  return <form onSubmit={submit} className="journal-form">
    <div className="journal-two">
      <label className="journal-field">Fecha del registro<input name="date" type="date" value={draft.date} max={todayKey()} required onChange={e => update('date', e.target.value)} /></label>
      <label className="journal-field">¿Cómo te sientes?<select name="mood" value={draft.mood} onChange={e => update('mood', e.target.value)}>
        <option value="">Sin registrar</option>{moods.map(mood => <option key={mood}>{mood}</option>)}
      </select></label>
    </div>
    <div className="journal-two">
      <Rating name="stress" legend="Estrés percibido" ends="0 · Ninguno a 10 · Muy intenso" value={draft.stress} onChange={n => update('stress', n)} />
      <Rating name="sleep" legend="Calidad del sueño" ends="0 · Muy baja a 10 · Muy alta" value={draft.sleep} onChange={n => update('sleep', n)} />
    </div>
    <div className="journal-two">
      <label className="journal-field">Factores estresantes<input name="factors" placeholder="¿Qué influyó en tu día?" maxLength={maxText} value={draft.factors} onChange={e => update('factors', e.target.value)} /></label>
      <label className="journal-field">Estrategias utilizadas<input name="strategies" placeholder="¿Qué hiciste al respecto?" maxLength={maxText} value={draft.strategies} onChange={e => update('strategies', e.target.value)} /></label>
    </div>
    <label className="journal-field">Notas privadas<textarea name="notes" rows={3} placeholder="Un detalle que quieras recordar…" maxLength={maxText} value={draft.notes} onChange={e => update('notes', e.target.value)} /></label>
    {error && <p role="alert" className="journal-error">{error}</p>}
    <button className="btn primary journal-button" type="submit" disabled={busy}><Plus size={16} /> Guardar registro</button>
  </form>
}

function TrendChart({ data }: { data: DaySummary[] }) {
  const observed = data.filter(day => day.stress !== null || day.sleep !== null)
  if (!observed.length) return <div className="journal-empty"><BookOpen size={26} aria-hidden/><p>Cuando registres una puntuación de estrés o sueño dentro de este período, aparecerá aquí.</p></div>
  return <>
    <div className="journal-legend"><span>Estrés percibido</span><span>Calidad del sueño</span></div>
    <div className="journal-chart" aria-label="Gráfica de medias diarias de estrés y sueño. Los valores también están en la tabla.">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 12, right: 18, bottom: 4, left: 0 }}>
          <CartesianGrid stroke="var(--line)" vertical={false} strokeDasharray="3 5" />
          <XAxis dataKey="date" tickFormatter={date => displayDate(String(date))} tick={{ fill: 'var(--muted)', fontSize: 11 }} minTickGap={25} tickMargin={8} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} width={28} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={{ background: 'var(--surface)', color: 'var(--text)', borderColor: 'var(--line)', borderRadius: 12 }} labelFormatter={label => displayDate(String(label))} />
          <Line dataKey="stress" name="Estrés percibido" stroke="var(--journal-orange)" strokeWidth={2.5} dot={{ r: 3 }} isAnimationActive={false} />
          <Line dataKey="sleep" name="Calidad del sueño" stroke="var(--journal-blue)" strokeWidth={2.5} strokeDasharray="6 3" dot={{ r: 3 }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
    <details className="journal-table"><summary>Consultar valores por fecha</summary>
      <table><caption>Medias diarias de las puntuaciones registradas</caption><thead><tr><th>Fecha</th><th>Estrés</th><th>Sueño</th></tr></thead>
        <tbody>{observed.map(day => <tr key={day.date}><th scope="row">{displayDate(day.date)}</th><td>{day.stress ?? 'Sin dato'}</td><td>{day.sleep ?? 'Sin dato'}</td></tr>)}</tbody>
      </table>
    </details>
  </>
}

function Trends({ entries }: { entries: Entry[] }) {
  const [days, setDays] = useState<7 | 30>(7)
  const data = summarize(entries, days)
  return <section className="panel journal-panel" aria-labelledby="trend-heading">
    <div className="journal-heading"><div><h2 id="trend-heading">Tus tendencias</h2><p>{displayDate(data[0].date)} – {displayDate(data[data.length - 1].date)}</p></div>
      <div className="journal-range" aria-label="Período de tendencias" role="group">{([7, 30] as const).map(n => <button key={n} aria-pressed={days === n} onClick={() => setDays(n)}>{n} días</button>)}</div></div>
    <TrendChart data={data} />
    <p className="journal-help">Cada punto resume tus puntuaciones de ese día, en una escala de 0 a 10. Los espacios indican días sin puntuación. Estas descripciones reflejan tu percepción personal.</p>
  </section>
}

const noteFields = [['factors', 'Factores estresantes'], ['strategies', 'Estrategias utilizadas'], ['notes', 'Notas privadas']] as const

function History({ entries, remove }: { entries: Entry[]; remove: (entry: Entry) => Promise<boolean> }) {
  const [limit, setLimit] = useState(5)
  const [pending, setPending] = useState('')
  const sorted = [...entries].reverse().sort((a, b) => b.date.localeCompare(a.date))
  return <section className="panel journal-panel" aria-labelledby="history-heading">
    <h2 id="history-heading">Historial</h2>
    {!entries.length && <p>Tu primer registro aparecerá aquí.</p>}
    {sorted.slice(0, limit).map(entry => <details className="journal-entry" key={entry.id}><summary>
      <span><strong>{displayDate(entry.date, { day: 'numeric', month: 'long', year: 'numeric' })}</strong>{entry.mood && <small>{entry.mood}</small>}</span><ChevronDown size={16} aria-hidden />
    </summary>
      <dl>{entry.stress !== null && <><dt>Estrés percibido</dt><dd>{entry.stress}/10</dd></>}
        {entry.sleep !== null && <><dt>Calidad del sueño</dt><dd>{entry.sleep}/10</dd></>}
        {noteFields.map(([field, label]) => entry[field] && <div key={field}><dt>{label}</dt><dd>{entry[field]}</dd></div>)}</dl>
      {pending === entry.id ? <div className="journal-confirm"><p>¿Eliminar este registro de tu dispositivo?</p>
        <button className="btn" onClick={() => setPending('')}>Conservar</button>
        <button className="btn journal-danger" onClick={async () => { if (await remove(entry)) setPending('') }}>Sí, eliminar registro</button>
      </div> : <button className="journal-link journal-danger" onClick={() => setPending(entry.id)}><Trash2 size={14}/> Eliminar registro</button>}
    </details>)}
    {entries.length > limit && <button className="btn" onClick={() => setLimit(limit + 5)}>Ver más registros</button>}
  </section>
}

export default function Journal() {
  const { entries, error } = useJournal()
  const [feedback, setFeedback] = useState({ text: '', failed: false })
  const [confirmClear, setConfirmClear] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  useEffect(() => {
    refresh()
    function sync(e: StorageEvent) { if (e.key === null || e.key === journalKey) refresh() }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  async function run(action: () => void | Promise<void>, message: string) {
    try {
      await action()
      setFeedback({ text: message, failed: false })
      return true
    } catch (issue) {
      const text = issue instanceof Error && !(issue instanceof DOMException) ? issue.message : 'No se pudo completar la operación. Comprueba el espacio disponible y los permisos del navegador.'
      setFeedback({ text, failed: true })
      return false
    }
  }
  function save(draft: Draft) {
    return run(async () => {
      const entry = { ...draft, id: Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16).padStart(8, '0')).join('') }
      await changeJournal(current => mergeEntries(current, [entry]))
    }, 'Registro guardado en este navegador.')
  }
  async function importFile(selected: File) {
    await run(async () => {
      if (selected.size > maxBackupBytes) throw new Error('El archivo supera el límite de 8 MB.')
      const incoming = decodeBackup(await selected.text())
      await changeJournal(current => mergeEntries(current, incoming))
    }, 'Copia importada. Cada registro aparece una sola vez en el historial.')
  }
  function exportFile() {
    void run(() => {
      const url = URL.createObjectURL(new Blob([encodeBackup(entries)], { type: 'application/json' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'stress-lab-diario-' + todayKey() + '.json'
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
    }, 'Copia preparada para descargar.')
  }
  return <div className="journal-page">
    <header><h1>Diario de bienestar</h1><p>Observa cómo te sientes y qué recursos utilizas a lo largo del tiempo.</p></header>
    <div className="journal-layout"><div className="journal-stack">
      <section className="panel journal-panel"><div className="journal-heading"><div><h2>Nuevo registro</h2><p>Elige qué quieres recordar de este día.</p></div><Feather size={22} aria-hidden /></div>
        <EntryForm onSave={save}/>
      </section>
      <History entries={entries} remove={entry => run(() => changeJournal(current => current.filter(item => item.id !== entry.id)), 'Registro eliminado.')} />
    </div><div className="journal-stack">
      <Trends entries={entries} />
      <section className="panel journal-panel journal-privacy"><LockKeyhole size={19} aria-hidden/><h2>Privacidad del diario</h2>
        <p>Los registros se guardan en este navegador. Quien tenga acceso al mismo perfil puede leerlos. Al borrar los datos del sitio también se borra el diario.</p>
        <details><summary>Gestionar mi diario</summary><p>La copia JSON contiene tus notas en texto legible. Al importar, se añaden los registros nuevos y se conservan los anteriores.</p>
          <div className="journal-management"><button className="btn" onClick={exportFile} disabled={!entries.length || Boolean(error)}><Download size={16}/>Exportar copia</button>
            <button className="btn" onClick={() => file.current?.click()}><Upload size={16}/>Importar copia</button></div>
          <input hidden type="file" ref={file} aria-label="Copia JSON del diario" accept=".json,application/json" onChange={e => { const selected = e.currentTarget.files?.[0]; e.currentTarget.value = ''; if (selected) void importFile(selected) }}/>
          {confirmClear ? <div className="journal-confirm"><p>¿Eliminar todos los registros de este navegador? Para recuperarlos necesitarás una copia exportada.</p>
            <button className="btn" onClick={() => setConfirmClear(false)}>Conservar diario</button>
            <button className="btn journal-danger" onClick={async () => { if (await run(clearJournal, 'Diario eliminado de este navegador.')) setConfirmClear(false) }}>Sí, eliminar todo</button></div> :
            <button className="journal-link journal-danger" disabled={!entries.length && !error} onClick={() => setConfirmClear(true)}><Trash2 size={14}/> Eliminar diario</button>}
        </details>
      </section>
    </div></div>
    {error && <div className="journal-error" role="alert">{error} <button className="btn" onClick={refresh}><FolderOpen size={14}/>Reintentar</button></div>}
    <div className={'journal-feedback' + (feedback.failed ? ' journal-error' : '')} role="status" aria-live="polite" aria-atomic="true">{feedback.text && <>{!feedback.failed && <Check size={16} aria-hidden/>}{feedback.text}<button aria-label="Cerrar mensaje del diario" onClick={() => setFeedback({ text: '', failed: false })}>×</button></>}</div>
  </div>
}
