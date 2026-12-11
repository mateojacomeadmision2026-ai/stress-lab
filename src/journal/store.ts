import { create } from 'zustand'
import { decodeBackup, encodeBackup, journalKey, type Entry } from './model'

export interface JournalState { entries: Entry[]; error: string }

export function readJournal(storage: Storage): Entry[] {
  const raw = storage.getItem(journalKey)
  return raw === null ? [] : decodeBackup(raw)
}

export function writeChanges(storage: Storage, change: (entries: Entry[]) => Entry[]) {
  const entries = change(readJournal(storage))
  storage.setItem(journalKey, encodeBackup(entries))
  return entries
}

export const useJournal = create<JournalState>(() => ({ entries: [], error: '' }))

export function refresh() {
  try { useJournal.setState({ entries: readJournal(window.localStorage), error: '' }) }
  catch { useJournal.setState({ entries: [], error: 'No se pudo leer el diario local. Puedes reintentar o borrar sus datos desde «Gestionar mi diario».' }) }
}

async function withJournalLock<T>(operation: () => T): Promise<T> {
  if (navigator.locks) return navigator.locks.request(journalKey, operation)
  return operation()
}

export async function changeJournal(change: (entries: Entry[]) => Entry[]) {
  await withJournalLock(() => {
    const entries = writeChanges(window.localStorage, change)
    useJournal.setState({ entries, error: '' })
  })
}

export async function clearJournal() {
  await withJournalLock(() => {
    window.localStorage.removeItem(journalKey)
    useJournal.setState({ entries: [], error: '' })
  })
}
