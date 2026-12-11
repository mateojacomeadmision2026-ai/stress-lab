// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Practice from './Practice'
import {
  breathPhase,
  clockLabel,
  clockMinutes,
  durationLabel,
  segments,
  sleepWindow,
} from './models'
import { guides } from './guides'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('modelos de horario y guía visual', () => {
  it('calcula intervalos a través de medianoche y una preparación del día anterior', () => {
    expect(sleepWindow('23:00', '07:00', 30)).toEqual({
      start: 1380,
      end: 420,
      length: 480,
      preparation: 1350,
      nextDay: true,
    })
    expect(sleepWindow('00:10', '06:30', 30)?.preparation).toBe(1420)
    expect(segments(1380, 480)).toEqual([
      { start: 1380, length: 60 },
      { start: 0, length: 420 },
    ])
    expect(segments(40, 0)).toEqual([])
    expect(clockLabel(-1)).toBe('23:59')
    expect(durationLabel(35)).toBe('35 min')
  })
  it('detecta horas inválidas, entradas no finitas y ventanas ambiguas', () => {
    expect(clockMinutes('24:59')).toBeNull()
    expect(sleepWindow('10:00', '10:00', 30)).toBeNull()
    expect(sleepWindow('', '13:00', 30)).toBeNull()
    expect(sleepWindow('12:00', '13:00', NaN)).toBeNull()
  })
  it('alterna las fases sin retención y mantiene la expansión dentro del intervalo', () => {
    expect(breathPhase(0, 4, 5)).toEqual({
      expanding: true,
      level: 0,
      remaining: 4,
    })
    expect(breathPhase(4, 4, 5)).toEqual({
      expanding: false,
      level: 1,
      remaining: 5,
    })
    expect(breathPhase(9, 4, 5)).toEqual(breathPhase(0, 4, 5))
    for (let i = 0; i < 180; i++) {
      expect(breathPhase(i / 10, 3, 7).level).toBeGreaterThanOrEqual(0)
      expect(breathPhase(i / 10, 3, 7).level).toBeLessThanOrEqual(1)
    }
  })
})

describe('prácticas', () => {
  it('pausa y reanuda sin sumar el tiempo de la pausa', () => {
    vi.useFakeTimers({
      toFake: ['setInterval', 'clearInterval', 'performance'],
    })
    render(<Practice page="respiracion" />)
    fireEvent.click(screen.getByRole('button', { name: 'Comenzar' }))
    act(() => {
      vi.advanceTimersByTime(4200)
    })
    expect(screen.getByText('Espira')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Pausar' }))
    const remaining = screen.getByLabelText(/Tiempo restante/).textContent
    act(() => {
      vi.advanceTimersByTime(60000)
    })
    expect(screen.getByLabelText(/Tiempo restante/).textContent).toBe(remaining)
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Finalizar' }))
    expect(screen.getByText('Práctica finalizada')).toBeTruthy()
    expect(screen.getByRole('combobox', { name: 'Duración' })).toBeEnabled()
  })
  it('interrumpe la guía al ocultar la pestaña y exige reanudación expresa', () => {
    render(<Practice page="respiracion" />)
    fireEvent.click(screen.getByRole('button', { name: 'Comenzar' }))
    const visibility = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
    fireEvent(document, new Event('visibilitychange'))
    expect(screen.getByText('En pausa')).toBeTruthy()
    visibility.mockReturnValue(false)
    fireEvent(document, new Event('visibilitychange'))
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeTruthy()
    visibility.mockRestore()
  })
  it('termina al agotar la duración elegida', () => {
    vi.useFakeTimers({
      toFake: ['setInterval', 'clearInterval', 'performance'],
    })
    render(<Practice page="respiracion" />)
    fireEvent.change(screen.getByRole('combobox', { name: 'Duración' }), {
      target: { value: '1' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Comenzar' }))
    act(() => {
      vi.advanceTimersByTime(61000)
    })
    expect(screen.getByText('Práctica finalizada')).toBeTruthy()
    expect(screen.getByLabelText('Tiempo restante 0:00')).toBeTruthy()
  })
  it('muestra los efectos de cambiar el horario y las fases del sueño', () => {
    render(<Practice page="sueno" />)
    fireEvent.change(screen.getByLabelText(/^Acostarse$/), {
      target: { value: '01:00' },
    })
    expect(screen.getByText('6 h')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /N3 ·/ }))
    expect(screen.getByText(/Predomina la actividad lenta/)).toBeTruthy()
    fireEvent.change(screen.getByLabelText(/^Levantarse$/), {
      target: { value: '01:00' },
    })
    expect(screen.getByRole('status').textContent).toMatch(/diferentes/)
  })
  it('permite omitir cada guía y concluir o descartar las respuestas', () => {
    render(<Practice page="herramientas" />)
    for (const guide of guides) {
      fireEvent.click(
        screen.getByRole('button', { name: new RegExp(guide.title) }),
      )
      for (let i = 0; i < guide.steps.length; i++)
        fireEvent.click(screen.getByRole('button', { name: 'Omitir paso' }))
      expect(
        screen.getByRole('heading', { name: 'Práctica finalizada' }),
      ).toBeTruthy()
      fireEvent.click(
        screen.getByRole('button', { name: 'Volver a las herramientas' }),
      )
    }
    fireEvent.click(
      screen.getByRole('button', { name: /Organización de tareas/ }),
    )
    fireEvent.change(screen.getByLabelText('Tarea elegida (opcional)'), {
      target: { value: 'Leer capítulo' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: 'Salir de la práctica' }),
    )
    fireEvent.click(
      screen.getByRole('button', { name: /Organización de tareas/ }),
    )
    expect(screen.getByLabelText('Tarea elegida (opcional)')).toHaveValue('')
  })
})
