import { afterEach, describe, expect, it, vi } from 'vitest'
import { blankDraft, decodeBackup, encodeBackup, journalKey, maxText, mergeEntries, summarize, type Entry } from './model'
import { readJournal, writeChanges } from './store'

const entry: Entry = { ...blankDraft(), id: 'primero', date: '2024-03-31', notes: 'Paseo al aire libre.', stress: 0, sleep: 8 }
const copyWith = (entries: unknown[]) => JSON.stringify({ format: 'stress-lab-diario', version: 1, entries })
afterEach(() => { vi.restoreAllMocks(); localStorage.clear() })

describe('Copias del diario', () => {
  it('conserva campos opcionales, ceros y texto al exportar e importar', () => {
    expect(decodeBackup(encodeBackup([entry]))).toEqual([entry])
    expect(decodeBackup(encodeBackup([]))).toEqual([])
  })
  it.each([
    { date: '2024-02-30' }, { date: '2023-02-29' }, { date: 'ayer' }, { id: '' }, { stress: -1 },
    { sleep: 11 }, { sleep: 5.5 }, { sleep: '8' }, { mood: null }, { mood: 'otro valor' },
    { factors: new Array(maxText + 2).join('a') }, { notes: ['texto'] }, { strategies: 1 },
    { ...blankDraft() },
  ])('rechaza por completo una copia con un campo inválido', fields => {
    expect(() => decodeBackup(copyWith([entry, { ...entry, ...fields }]))).toThrow()
  })
  it('valida formato y versión antes de importar', () => {
    for (const raw of ['[]', 'undefined', 'null', '{}', '{"version":2,"format":"stress-lab-diario","entries":[]}']) {
      expect(() => decodeBackup(raw)).toThrow()
    }
  })
  it('la importación es idempotente y rechaza datos contradictorios', () => {
    expect(mergeEntries([entry], [entry])).toEqual([entry])
    expect(() => mergeEntries([entry], [{ ...entry, notes: 'distinta' }])).toThrow(/identificador/)
  })
})

describe('Persistencia y tendencias', () => {
  it('relee el almacenamiento compartido antes de incorporar otro registro', () => {
    writeChanges(localStorage, () => [entry])
    const other = { ...entry, id: 'segundo', notes: 'otra pestaña' }
    writeChanges(localStorage, current => mergeEntries(current, [other]))
    expect(readJournal(localStorage)).toEqual([entry, other])
  })
  it('preserva los datos originales al fallar la importación o escritura', () => {
    writeChanges(localStorage, () => [entry])
    expect(() => writeChanges(localStorage, current => mergeEntries(current, [{ ...entry, sleep: 4 }]))).toThrow()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('QuotaExceededError') })
    expect(() => writeChanges(localStorage, () => [])).toThrow()
    expect(readJournal(localStorage)).toEqual([entry])
  })
  it('protege una copia dañada frente a escrituras posteriores', () => {
    localStorage.setItem(journalKey, 'registro dañado')
    expect(() => writeChanges(localStorage, () => [entry])).toThrow()
    expect(localStorage.getItem(journalKey)).toBe('registro dañado')
  })
  it('calcula la media por fecha de los datos disponibles sin rellenar ausencias', () => {
    const rows = [entry, { ...entry, id: 'otro', stress: 3, sleep: null }, { ...entry, date: '2024-04-02' }]
    const week = summarize(rows, 7, '2024-04-01')
    expect(week[0].date).toBe('2024-03-26')
    expect(week[5]).toEqual({ date: '2024-03-31', count: 2, stress: 1.5, sleep: 8 })
    expect(week[6]).toEqual({ date: '2024-04-01', count: 0, stress: null, sleep: null })
    const month = summarize(rows, 30, '2024-03-01')
    expect(month[0].date).toBe('2024-02-01')
    expect(month[28].date).toBe('2024-02-29')
  })
})
