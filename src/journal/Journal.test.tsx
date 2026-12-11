import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import Journal from './Journal'
import { journalKey } from './model'
import { readJournal, useJournal } from './store'

afterEach(() => {
  cleanup()
  localStorage.clear()
  useJournal.setState({ entries: [], error: '' })
})

it('permite omitir campos y pide al menos una observación antes de guardar', async () => {
  render(<Journal />)
  fireEvent.click(screen.getByRole('button', { name: 'Guardar registro' }))
  expect(screen.getByRole('alert')).toHaveTextContent('al menos una observación')
  expect(localStorage.getItem(journalKey)).toBeNull()
  fireEvent.change(screen.getByLabelText('Notas privadas'), { target: { value: 'Descansé tras estudiar.' } })
  fireEvent.click(screen.getByRole('button', { name: 'Guardar registro' }))
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Registro guardado'))
  expect(readJournal(localStorage)[0]).toMatchObject({ notes: 'Descansé tras estudiar.', stress: null, sleep: null })
})

it('recupera el historial, alterna el período y pide confirmar la eliminación', async () => {
  render(<Journal />)
  fireEvent.change(screen.getByLabelText('Factores estresantes'), { target: { value: 'Exámenes' } })
  fireEvent.click(screen.getByRole('button', { name: 'Guardar registro' }))
  await waitFor(() => expect(readJournal(localStorage)).toHaveLength(1))
  cleanup()
  render(<Journal />)
  fireEvent.click(screen.getByRole('button', { name: '30 días' }))
  expect(screen.getByRole('button', { name: '30 días' })).toHaveAttribute('aria-pressed', 'true')
  const history = screen.getByRole('region', { name: 'Historial' })
  fireEvent.click(within(history).getByText(/de .* de \d{4}/))
  fireEvent.click(within(history).getByRole('button', { name: 'Eliminar registro' }))
  fireEvent.click(within(history).getByRole('button', { name: 'Conservar' }))
  expect(readJournal(localStorage)).toHaveLength(1)
  fireEvent.click(within(history).getByRole('button', { name: 'Eliminar registro' }))
  fireEvent.click(within(history).getByRole('button', { name: 'Sí, eliminar registro' }))
  await waitFor(() => expect(readJournal(localStorage)).toEqual([]))
})

it('permite recuperar el diario local cuando una copia almacenada se ha dañado', async () => {
  localStorage.setItem(journalKey, 'x')
  render(<Journal />)
  expect(screen.getByRole('alert')).toHaveTextContent('No se pudo leer')
  fireEvent.click(screen.getByText('Gestionar mi diario'))
  fireEvent.click(screen.getByRole('button', { name: 'Eliminar diario' }))
  expect(localStorage.getItem(journalKey)).toBe('x')
  fireEvent.click(screen.getByRole('button', { name: 'Sí, eliminar todo' }))
  await waitFor(() => expect(localStorage.getItem(journalKey)).toBeNull())
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('importa el archivo elegido, conserva las notas previas y rechaza una copia inválida', async () => {
  render(<Journal />)
  fireEvent.change(screen.getByLabelText('Notas privadas'), { target: { value: 'Registro previo.' } })
  fireEvent.click(screen.getByRole('button', { name: 'Guardar registro' }))
  await waitFor(() => expect(readJournal(localStorage)).toHaveLength(1))
  const entry = { ...readJournal(localStorage)[0], id: 'copia', notes: 'Registro importado.' }
  fireEvent.click(screen.getByText('Gestionar mi diario'))
  const input = screen.getByLabelText('Copia JSON del diario')
  function upload(raw: string) {
    const file = new File([raw], 'copia.json', { type: 'application/json' })
    Object.defineProperty(file, 'text', { value: async () => raw })
    fireEvent.change(input, { target: { files: [file] } })
  }
  upload(JSON.stringify({ format: 'stress-lab-diario', version: 1, entries: [entry] }))
  await waitFor(() => expect(readJournal(localStorage)).toHaveLength(2))
  upload('contenido inválido')
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('copia JSON válida'))
  expect(readJournal(localStorage).map(row => row.notes)).toEqual(['Registro previo.', 'Registro importado.'])
})
