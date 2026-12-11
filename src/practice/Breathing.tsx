import { useEffect, useRef, useState } from 'react'
import { CircleStop, Headphones, Pause, Play, Wind } from 'lucide-react'
import { breathPhase } from './models'
import { timeLeft, useClock } from './useClock'

export default function Breathing() {
  const [inhale, setInhale] = useState(4)
  const [exhale, setExhale] = useState(5)
  const [minutes, setMinutes] = useState(2)
  const [sound, setSound] = useState(false)
  const [soundError, setSoundError] = useState('')
  const audio = useRef<AudioContext | null>(null)
  const clock = useClock(minutes * 60)
  const phase = breathPhase(clock.elapsed, inhale, exhale)
  const active = clock.status === 'running' || clock.status === 'paused'
  const running = clock.status === 'running'
  const phaseName = phase.expanding ? 'Inspira' : 'Espira'

  async function enableAudio() {
    try {
      const Constructor =
        window.AudioContext ??
        (window as Window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      if (!Constructor) throw new Error()
      audio.current ??= new Constructor()
      await audio.current.resume()
      setSoundError('')
    } catch {
      setSound(false)
      setSoundError(
        'El sonido no está disponible en este navegador. Puedes seguir el círculo.',
      )
    }
  }

  useEffect(
    () => () => {
      if (audio.current) void audio.current.close().catch(() => {})
    },
    [],
  )
  useEffect(() => {
    const ctx = audio.current
    if (!sound || !running || !ctx) return
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.frequency.value = phase.expanding ? 392 : 294
    const t = ctx.currentTime
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.055, t + 0.045)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42)
    oscillator.connect(gain)
    gain.connect(ctx.destination)
    oscillator.start(t)
    oscillator.stop(t + 0.44)
    return () => {
      oscillator.disconnect()
      gain.disconnect()
    }
  }, [sound, running, phase.expanding])

  const cue = running
    ? phaseName
    : {
        ready: 'A tu ritmo',
        paused: 'En pausa',
        finished: 'Práctica finalizada',
        running: '',
      }[clock.status]
  return (
    <div className="pr-page">
      <h1>Laboratorio de respiración</h1>
      <p className="pr-intro">
        Sigue el movimiento del círculo con una respiración suave. Elige un
        ritmo que te resulte cómodo.
      </p>
      <div className="pr-columns">
        <section
          className="panel pr-breath-stage"
          aria-label="Guía de respiración"
        >
          <div className="pr-stage-head">
            <span>
              <Wind size={18} /> Respiración pausada
            </span>
            <span
              className="pr-time"
              aria-label={
                'Tiempo restante ' + timeLeft(minutes * 60 - clock.elapsed)
              }
            >
              {timeLeft(minutes * 60 - clock.elapsed)}
            </span>
          </div>
          <div className="pr-orbit">
            <div className="pr-orbit-ring pr-ring-outer" />
            <div className="pr-orbit-ring pr-ring-inner" />
            <div
              className="pr-orb"
              style={{
                transform:
                  'scale(' + (0.74 + (active ? phase.level : 0.5) * 0.24) + ')',
              }}
            />
            <div className="pr-orbit-text">
              <strong aria-live="polite">{cue}</strong>
              {active && <span>{phase.remaining} s</span>}
            </div>
          </div>
          <div className="pr-actions">
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                if (running) clock.pause()
                else {
                  if (sound) void enableAudio()
                  clock.run()
                }
              }}
            >
              {running ? <Pause size={17} /> : <Play size={17} />}{' '}
              {running
                ? 'Pausar'
                : clock.status === 'paused'
                  ? 'Continuar'
                  : clock.status === 'finished'
                    ? 'Volver a empezar'
                    : 'Comenzar'}
            </button>
            {active && (
              <button type="button" className="btn" onClick={clock.finish}>
                <CircleStop size={17} /> Finalizar
              </button>
            )}
          </div>
        </section>
        <section className="panel pr-details">
          <h2>Configura tu práctica</h2>
          <fieldset disabled={active}>
            <legend className="pr-visually-hidden">Ritmo y duración</legend>
            <label className="pr-control">
              Inspiración <strong>{inhale} s</strong>
              <input
                type="range"
                min="3"
                max="6"
                value={inhale}
                onChange={(e) => setInhale(Number(e.target.value))}
              />
            </label>
            <label className="pr-control">
              Espiración <strong>{exhale} s</strong>
              <input
                type="range"
                min="3"
                max="7"
                value={exhale}
                onChange={(e) => setExhale(Number(e.target.value))}
              />
            </label>
            <label className="pr-field">
              Duración
              <select
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
              >
                {[1, 2, 3, 5, 10].map((n) => (
                  <option value={n} key={n}>
                    {n} min
                  </option>
                ))}
              </select>
            </label>
          </fieldset>
          <label className="pr-check">
            <Headphones size={18} /> Señales sonoras
            <input
              type="checkbox"
              checked={sound}
              onChange={(e) => {
                setSound(e.target.checked)
                if (e.target.checked) void enableAudio()
              }}
            />
          </label>
          {soundError && <p role="status">{soundError}</p>}
          <p>
            Deja que el aire entre y salga sin forzar ni retenerlo. Si aparece
            mareo o incomodidad, detente y vuelve a tu respiración habitual.
          </p>
        </section>
      </div>
      <details className="panel pr-note">
        <summary>Fundamento y límites</summary>
        <p>
          Prestar atención al ciclo respiratorio ofrece un foco sencillo y puede
          ayudar a modular la activación percibida. El círculo indica un ritmo
          elegido. Cada persona responde de manera distinta y puedes omitir la
          práctica.
        </p>
      </details>
    </div>
  )
}
