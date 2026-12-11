/** Modelo didáctico de señales adimensionales. Véanse las ecuaciones en docs/modelos.md. */
export type Settings = {
  intensity: number
  duration: number
  repeats: number
  recovery: number
  sleep: number
  support: number
  coping: number
  startHour: number
  feedback: number
  clearance: number
}

export const initialSettings: Settings = {
  intensity: 70, duration: 20, repeats: 1, recovery: 60,
  sleep: 60, support: 50, coping: 50, startHour: 8, feedback: 1, clearance: 18,
}

export const limits: Record<keyof Settings, readonly [number, number]> = {
  intensity: [0, 100], duration: [5, 60], repeats: [1, 5], recovery: [5, 120],
  sleep: [0, 100], support: [0, 100], coping: [0, 100], startHour: [0, 23],
  feedback: [0, 2], clearance: [8, 40],
}

export function normalize(input: Partial<Settings>): Settings {
  const result = { ...initialSettings }
  for (const key of Object.keys(limits) as (keyof Settings)[]) {
    const raw = input[key]
    if (typeof raw !== 'number' || !Number.isFinite(raw)) continue
    const [min, max] = limits[key]
    const bounded = Math.min(max, Math.max(min, raw))
    result[key] = key === 'feedback' ? bounded : Math.round(bounded)
  }
  return result
}

export type Sample = {
  minute: number
  stimulus: number
  activation: number
  crh: number
  acth: number
  cortisol: number
}

export function baseline(minute: number, hour: number) {
  return 0.22 + 0.13 * Math.cos(2 * Math.PI * (hour + minute / 60 - 8) / 24)
}

export function stimulusAt(minute: number, p: Settings) {
  const cycle = p.duration + p.recovery
  return minute >= 0 && minute < cycle * p.repeats && minute % cycle < p.duration
    ? p.intensity / 100 : 0
}

export function horizon(p: Settings) {
  return p.repeats * (p.duration + p.recovery)
}

const limitUnit = (x: number) => Math.max(0, Math.min(1, x))

/**
 * One-minute explicit updates from the previous state. A shared two-day history
 * establishes a periodic baseline. No wall clock, random term or sensor input.
 * Output at minute t is the state before exposure over [t, t+1).
 */
export function simulate(input: Partial<Settings>, displayUntil?: number): Sample[] {
  const p = normalize(input)
  const end = displayUntil !== undefined && Number.isFinite(displayUntil)
    ? Math.round(Math.min(1440, Math.max(0, displayUntil))) : horizon(p)
  const driveFactor = 1 - (0.16 * p.sleep + 0.12 * p.support + 0.12 * p.coping) / 100
  const points: Sample[] = []
  let activation = 0
  let crh = 0.22
  let acth = 0.22
  let cortisol = 0.22
  for (let t = -2880; t <= end; t++) {
    const stimulus = stimulusAt(t, p)
    if (t >= 0) {
      points.push({ minute: t, stimulus, activation, crh, acth, cortisol })
    }
    const target = limitUnit((baseline(t, p.startHour) + 0.88 * activation) / (1 + p.feedback * cortisol))
    const nextCrh = crh + (target - crh) / 4
    const nextActh = acth + (crh - acth) / 7
    cortisol += (acth - cortisol) / p.clearance
    activation += (stimulus * driveFactor - activation) / (stimulus > 0 ? 3 : 9)
    crh = nextCrh
    acth = nextActh
  }
  return points
}

export const asRelative = (value: number) => (value * 100).toLocaleString('es', { maximumFractionDigits: 1 })
