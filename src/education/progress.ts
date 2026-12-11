import {create} from 'zustand'
import {lessons, levels, type Level} from './curriculum'

export const progressKey = 'stress-lab:aprendizaje:v1'
type Progress = {completed: string[]; scores: Partial<Record<Level, number>>}
const initial = (): Progress => ({completed: [], scores: {}})
export const examLength = 4

export function readProgress(value: string | null): Progress {
  const result = initial()
  try {
    const data = JSON.parse(value ?? 'null')
    if (data?.version !== 1) return result
    if (Array.isArray(data.completed)) {
      result.completed = lessons.filter(item => data.completed.includes(item.id)).map(item => item.id)
    }
    for (const level of levels) {
      const score = data.scores?.[level]
      if (Number.isInteger(score) && score >= 0 && score <= examLength) result.scores[level] = score
    }
  } catch { /* Un registro ilegible permite comenzar una nueva sesión. */ }
  return result
}
function load(): Progress {
  try { return readProgress(localStorage.getItem(progressKey)) } catch { return initial() }
}
function persist(progress: Progress) {
  try {
    localStorage.setItem(progressKey, JSON.stringify({version: 1, ...progress}))
    return false
  } catch { return true }
}

export const useLearning = create<Progress & {
  temporary: boolean
  complete: (id: string) => void
  score: (level: Level, points: number) => void
}>((set) => ({
  ...load(), temporary: false,
  complete: id => set(state => {
    if (!lessons.some(item => item.id === id) || state.completed.includes(id)) return state
    const completed = [...state.completed, id]
    return {completed, temporary: persist({completed, scores: state.scores})}
  }),
  score: (level, points) => set(state => {
    if (!Number.isInteger(points) || points < 0 || points > examLength) return state
    const scores = {...state.scores, [level]: Math.max(points, state.scores[level] ?? 0)}
    return {scores, temporary: persist({completed: state.completed, scores})}
  })
}))

export const useCompletedCount = () => useLearning(state => state.completed.length)
