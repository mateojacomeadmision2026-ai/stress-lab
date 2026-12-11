import { describe, expect, it } from 'vitest'
import { baseline, horizon, initialSettings as p, normalize, simulate, stimulusAt, type Sample } from './model'

describe('motor fisiológico conceptual', () => {
  it('reproduce exactamente los resultados sin modificar los parámetros', () => {
    const settings = Object.freeze({ ...p })
    expect(simulate(settings)).toEqual(simulate(settings))
    expect(settings).toEqual(p)
  })

  it('normaliza los valores inválidos, distingue el cero del valor ausente y respeta la ganancia fraccional', () => {
    expect(normalize({ duration: NaN, startHour: Infinity, recovery: -80, feedback: 1.33, support: 0, repeats: 3.7, intensity: 500 }))
      .toMatchObject({ duration: p.duration, startHour: p.startHour, recovery: 5, feedback: 1.33, support: 0, repeats: 4, intensity: 100 })
    expect(simulate({}, -3)).toHaveLength(1)
    expect(simulate({}, 5000)).toHaveLength(1441)
    expect(simulate({}, NaN)).toHaveLength(horizon(p) + 1)
  })

  it('aplica pulsos semiabiertos y el descanso final', () => {
    const settings = { ...p, intensity: 60, repeats: 2, duration: 10, recovery: 5 }
    expect([-1,0,9,10,14,15,24,25,30,45].map(t => stimulusAt(t, settings))).toEqual([0,.6,.6,0,0,.6,.6,0,0,0])
    expect(simulate(settings)).toHaveLength(31)
  })

  it('mantiene las magnitudes finitas y acotadas en extremos', () => {
    for (const max of [false, true]) {
      const params = Object.fromEntries(Object.keys(p).map(k => [k, max ? 1e9 : -1e9]))
      const values = simulate(params)
      expect(values.length).toBeLessThanOrEqual(901)
      expect(values.every(({minute: _, ...state}) =>
        Object.values(state).every(v => Number.isFinite(v) && v >= 0 && v <= 1))).toBe(true)
    }
  })

  it('muestra una cascada retardada y recuperación después de un pulso', () => {
    const settings = { ...p, duration: 15, recovery: 120 }
    const samples = simulate(settings)
    const baselineRun = simulate({ ...settings, intensity: 0 })
    // Isolate the response to the pulse from the slow circadian background.
    const peakOf = (signal: Exclude<keyof Sample,'minute'|'stimulus'>) => {
      const delta = samples.map((s, i) => s[signal] - baselineRun[i][signal])
      return delta.indexOf(Math.max(...delta))
    }
    expect(peakOf('activation')).toBeLessThan(peakOf('crh'))
    expect(peakOf('crh')).toBeLessThan(peakOf('acth'))
    expect(peakOf('acth')).toBeLessThan(peakOf('cortisol'))
    const last = samples.length - 1
    expect(samples[last].activation).toBeLessThan(.001)
    expect(Math.abs(samples[last].cortisol - baselineRun[last].cortisol)).toBeLessThan(.01)
  })

  it('compara exposiciones desde una historia común y permite activación residual', () => {
    const settings = { ...p, duration: 15, recovery: 5 }
    const repeated = simulate({ ...settings, repeats: 3 })
    const acute = simulate(settings, repeated.length - 1)
    expect(repeated.slice(0,20)).toEqual(acute.slice(0,20))
    expect(repeated[20].activation).toBeGreaterThan(0)
    expect(repeated[25].activation).toBeGreaterThan(acute[25].activation)
  })

  it('responde a los controles de contexto y de retroalimentación', () => {
    for (const key of ['sleep','support','coping'] as const) {
      expect(simulate({ [key]: 100 })[15].activation).toBeLessThan(simulate({ [key]: 0 })[15].activation)
    }
    expect(simulate({ feedback: 2 })[35].cortisol).toBeLessThan(simulate({ feedback: 0 })[35].cortisol)
  })

  it('respeta la periodicidad basal y la hora inicial', () => {
    expect(baseline(0, 8)).toBeCloseTo(baseline(1440, 8), 10)
    expect(baseline(0, 8)).toBeGreaterThan(baseline(0, 20))
    const day = simulate({ intensity: 0, startHour: 0 }, 1440)
    expect(day[0].cortisol).toBeCloseTo(day[1440].cortisol, 8)
    expect(day[480].cortisol).toBeCloseTo(simulate({ intensity: 0, startHour: 8 })[0].cortisol, 8)
    expect(day.every(point => point.activation === 0)).toBe(true)
  })
})
