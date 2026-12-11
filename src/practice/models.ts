/** Las unidades del reloj son segundos. No representan variables fisiológicas. */
export function breathPhase(elapsed: number, inhale: number, exhale: number) {
  const t = Math.max(0, elapsed) % (inhale + exhale)
  const expanding = t < inhale
  const fraction = expanding ? t / inhale : (t - inhale) / exhale
  const eased = (1 - Math.cos(Math.PI * fraction)) / 2
  return {
    expanding,
    level: expanding ? eased : 1 - eased,
    remaining: Math.ceil((expanding ? inhale : inhale + exhale) - t),
  }
}

export function clockMinutes(value: string): number | null {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null
  const [hours, minutes] = value.split(':').map(Number)
  return hours * 60 + minutes
}
export function clockLabel(minutes: number) {
  const wrapped = ((Math.round(minutes) % 1440) + 1440) % 1440
  return [Math.floor(wrapped / 60), wrapped % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
}
export function durationLabel(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return [hours ? hours + ' h' : '', rest || !hours ? rest + ' min' : '']
    .filter(Boolean)
    .join(' ')
}

/** Ventana de un día en un reloj civil ideal de 24 h, sin cambio de hora. */
export function sleepWindow(bed: string, rise: string, preparation: number) {
  const start = clockMinutes(bed)
  const end = clockMinutes(rise)
  if (
    start === null ||
    end === null ||
    start === end ||
    !Number.isFinite(preparation)
  )
    return null
  const length = (end - start + 1440) % 1440
  const prep = Math.max(0, Math.min(120, Math.round(preparation)))
  return {
    start,
    end,
    length,
    preparation: (start - prep + 1440) % 1440,
    nextDay: end < start,
  }
}
/** Segmentos para un reloj de 00:00 a 24:00, incluso al cruzar medianoche. */
export function segments(start: number, length: number) {
  if (length <= 0) return []
  const first = Math.min(1440 - start, length)
  const result = [{ start, length: first }]
  if (first < length) result.push({ start: 0, length: length - first })
  return result
}
