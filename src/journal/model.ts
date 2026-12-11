export const journalKey = 'stress-lab.diario.v1'
export const moods = ['En calma', 'Con alegría', 'Con energía', 'Con inquietud', 'Con tristeza', 'Con irritación', 'Con cansancio', 'Con emociones mixtas'] as const
export const maxEntries = 1200
export const maxText = 1200
export const maxBackupBytes = 8 * 1024 * 1024

export interface Entry {
  id: string
  date: string
  mood: string
  stress: number | null
  sleep: number | null
  factors: string
  strategies: string
  notes: string
}

export type Draft = Omit<Entry, 'id'>

export function todayKey(now = new Date()) {
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-')
}

export function blankDraft(): Draft {
  return { date: todayKey(), mood: '', stress: null, sleep: null, factors: '', strategies: '', notes: '' }
}

function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(value)) return false
  const timestamp = Date.parse(value + 'T12:00:00Z')
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value
}

function isRating(value: unknown): value is number | null {
  return value === null || (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 10)
}

function validText(value: unknown): value is string {
  return typeof value === 'string' && value.length <= maxText
}

export function hasObservation(entry: Draft) {
  return Boolean(entry.mood || entry.stress !== null || entry.sleep !== null || entry.factors.trim() || entry.strategies.trim() || entry.notes.trim())
}

function readEntry(input: unknown): Entry {
  if (!input || typeof input !== 'object') throw new Error('Hay un registro vacío en el archivo.')
  const { id, date, mood, stress, sleep, factors, strategies, notes } = input as Record<string, unknown>
  if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(id) || !isDate(date) || typeof mood !== 'string'
    || (mood !== '' && !moods.some(item => item === mood)) || !isRating(stress) || !isRating(sleep)
    || !validText(factors) || !validText(strategies) || !validText(notes)) {
    throw new Error('Hay un registro con campos, fechas o puntuaciones no válidos.')
  }
  const entry = { id, date, mood, stress, sleep, factors, strategies, notes }
  if (!hasObservation(entry)) throw new Error('Añade al menos una observación.')
  return entry
}

function uniqueById(entries: Entry[]) {
  const byId = new Map<string, Entry>()
  for (const entry of entries) {
    const existing = byId.get(entry.id)
    if (existing && JSON.stringify(existing) !== JSON.stringify(entry)) {
      throw new Error('Dos registros tienen el mismo identificador y datos distintos. Revisa la copia antes de importarla.')
    }
    byId.set(entry.id, entry)
  }
  if (byId.size > maxEntries) throw new Error('El diario admite hasta ' + maxEntries + ' registros. Exporta una copia antes de liberar espacio.')
  return Array.from(byId.values())
}

export function mergeEntries(current: Entry[], incoming: Entry[]) {
  return uniqueById([...current, ...incoming].map(readEntry))
}

export function encodeBackup(entries: Entry[]) {
  const raw = JSON.stringify({ format: 'stress-lab-diario', version: 1, entries })
  if (new Blob([raw]).size > maxBackupBytes) throw new Error('El diario supera los 8 MB. Exporta una copia antes de liberar espacio.')
  return raw
}

export function decodeBackup(raw: string): Entry[] {
  if (new Blob([raw]).size > maxBackupBytes) throw new Error('El archivo supera el límite de 8 MB.')
  let data
  try { data = JSON.parse(raw) } catch { throw new Error('El archivo debe ser una copia JSON válida del diario.') }
  if (data?.format !== 'stress-lab-diario' || data.version !== 1 || !Array.isArray(data.entries) || data.entries.length > maxEntries) {
    throw new Error('El formato, la versión o el número de registros de la copia no es compatible.')
  }
  return uniqueById(data.entries.map(readEntry))
}

export function displayDate(day: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) {
  return new Intl.DateTimeFormat('es', { ...options, timeZone: 'UTC' }).format(new Date(day + 'T12:00:00Z'))
}

export interface DaySummary { date: string; stress: number | null; sleep: number | null; count: number }

export function summarize(entries: Entry[], days: 7 | 30, end = todayKey()): DaySummary[] {
  const groups = new Map<string, Entry[]>()
  for (const entry of entries) {
    const group = groups.get(entry.date) ?? []
    group.push(entry)
    groups.set(entry.date, group)
  }
  const last = Date.parse(end + 'T12:00:00Z')
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(last - (days - 1 - index) * 86400000).toISOString().slice(0, 10)
    const rows = groups.get(date) ?? []
    const average = (key: 'sleep' | 'stress') => {
      const values = rows.map(row => row[key]).filter((n): n is number => n !== null)
      return values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length * 10) / 10 : null
    }
    return { date, count: rows.length, stress: average('stress'), sleep: average('sleep') }
  })
}
