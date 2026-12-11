import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, it, expect, vi } from 'vitest'
import Simulation from './Simulation'

// jsdom does not perform layout. Give ResponsiveContainer a measurable viewport
// so these integration tests exercise the actual Recharts paths.
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    () => new DOMRect(0, 0, 520, 240),
  )
})
afterEach(() => { vi.restoreAllMocks() })

it('actualiza el escenario, permite comparar al mismo horizonte y restablece el estado', () => {
  render(<Simulation page="simulador" />)
  const repeats = screen.getByRole('slider', { name: /Número de exposiciones/ })
  fireEvent.click(screen.getByRole('button', { name: 'Repetido' }))
  expect(repeats).toHaveValue('3')
  const readout = screen.getByRole('slider', { name: /Leer valores/ })
  expect(readout).toHaveAttribute('max', '240')
  fireEvent.click(screen.getByRole('button', { name: 'Agudo' }))
  expect(readout).toHaveAttribute('max', '80')
  fireEvent.click(screen.getByRole('checkbox', { name: /Comparar con tres/ }))
  expect(readout).toHaveAttribute('max', '240')
  fireEvent.change(readout, { target: { value: '238' } })
  expect(readout).toHaveValue('238')
  fireEvent.click(screen.getByRole('button', { name: 'Restablecer parámetros' }))
  expect(readout).toHaveValue('20')
  expect(screen.getByRole('checkbox')).not.toBeChecked()
})

it('explica cada etapa y permite explorar el ritmo circadiano mediante teclado o tacto', () => {
  render(<Simulation page="hha" />)
  fireEvent.click(screen.getByRole('button', { name: /Retroalimentación negativa/ }))
  expect(screen.getByText(/El cortisol modula el hipotálamo/)).toBeVisible()
  fireEvent.change(screen.getByRole('slider', { name: /Hora inicial/ }), { target: { value: '20' } })
  expect(screen.getByRole('img', {name: /Cortisol relativo modelado a las 20 h/})).toBeInTheDocument()
})
