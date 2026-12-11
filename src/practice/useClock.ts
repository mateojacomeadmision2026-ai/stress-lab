import { useCallback, useEffect, useRef, useState } from 'react'

type Status = 'ready' | 'running' | 'paused' | 'finished'
/** Monotonic elapsed time survives delayed renders. Hidden pages pause immediately. */
export function useClock(seconds: number) {
  const [status, setStatus] = useState<Status>('ready')
  const [elapsed, setElapsed] = useState(0)
  const started = useRef<number | null>(null)
  const offset = useRef(0)
  useEffect(() => {
    started.current = null
    offset.current = 0
    setElapsed(0)
    setStatus('ready')
  }, [seconds])
  const read = useCallback(
    () =>
      Math.min(
        seconds,
        offset.current +
          (started.current === null
            ? 0
            : (performance.now() - started.current) / 1000),
      ),
    [seconds],
  )
  const pause = useCallback(() => {
    if (started.current === null) return
    offset.current = read()
    started.current = null
    setElapsed(offset.current)
    setStatus(offset.current >= seconds ? 'finished' : 'paused')
  }, [read, seconds])
  function run() {
    if (started.current !== null) return
    if (status === 'finished') offset.current = 0
    started.current = performance.now()
    setElapsed(offset.current)
    setStatus('running')
  }
  function finish() {
    offset.current = read()
    started.current = null
    setElapsed(offset.current)
    setStatus('finished')
  }
  useEffect(() => {
    if (status !== 'running') return
    function tick() {
      const value = read()
      setElapsed(value)
      if (value >= seconds) pause()
    }
    function visibility() {
      if (document.hidden) pause()
    }
    const id = window.setInterval(tick, 80)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [status, read, seconds, pause])
  return { elapsed, status, run, pause, finish }
}
export function timeLeft(seconds: number) {
  const s = Math.max(0, Math.ceil(seconds))
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
}
