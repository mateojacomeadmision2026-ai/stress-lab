import { useEffect, useRef, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  Coffee,
  Compass,
  Feather,
  ListChecks,
  MessagesSquare,
  Timer,
  Wind,
} from 'lucide-react'
import { guides } from './guides'
import { timeLeft, useClock } from './useClock'

const icons = [
  Activity,
  Feather,
  Compass,
  MessagesSquare,
  ListChecks,
  Coffee,
  Wind,
]

function BreakTimer() {
  const [minutes, setMinutes] = useState(2)
  const clock = useClock(minutes * 60)
  return (
    <div className="pr-break">
      <label className="pr-field">
        Duración de la pausa
        <select
          value={minutes}
          disabled={clock.status === 'running' || clock.status === 'paused'}
          onChange={(e) => setMinutes(Number(e.target.value))}
        >
          {[1, 2, 3, 5].map((n) => (
            <option key={n} value={n}>
              {n} min
            </option>
          ))}
        </select>
      </label>
      <span className="pr-count">
        <Timer size={16} /> {timeLeft(minutes * 60 - clock.elapsed)}
      </span>
      <button
        className="btn"
        onClick={clock.status === 'running' ? clock.pause : clock.run}
      >
        {clock.status === 'running'
          ? 'Pausar temporizador'
          : clock.status === 'paused'
            ? 'Reanudar temporizador'
            : 'Iniciar temporizador'}
      </button>
      {clock.status === 'finished' && (
        <span role="status">Tiempo completado.</span>
      )}
    </div>
  )
}

export default function Tools() {
  const [id, setId] = useState('')
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const guide = guides.find((g) => g.id === id)
  const done = guide && step === guide.steps.length
  const current = guide?.steps[step]
  const heading = useRef<HTMLHeadingElement>(null)
  const previous = useRef('')
  useEffect(() => {
    if (id) heading.current?.focus()
    else if (previous.current)
      document.getElementById('pr-' + previous.current)?.focus()
    previous.current = id
  }, [id, step])
  function open(value: string) {
    setId(value)
    setStep(0)
    setAnswers({})
  }
  function write(value: string) {
    setAnswers((t) => ({ ...t, [step]: value }))
  }
  return (
    <div className="pr-page">
      <h1>Herramientas de autorregulación</h1>
      {!guide ? (
        <>
          <p className="pr-intro">
            Elige una práctica para explorar la atención, organizar una tarea o
            preparar un descanso.
          </p>
          <div className="pr-tool-grid">
            <a className="panel pr-tool-card" href="#/respiracion">
              <Wind className="pr-icon" />
              <h2>Respiración pausada</h2>
              <p>
                Sigue un círculo que se expande y se contrae con el ritmo que
                elijas.
              </p>
              <span>
                Ir al laboratorio <ArrowRight size={16} />
              </span>
            </a>
            {guides.map((g, i) => {
              const Icon = icons[i]
              return (
                <button
                  className="panel pr-tool-card"
                  id={'pr-' + g.id}
                  key={g.id}
                  onClick={() => open(g.id)}
                >
                  <Icon className="pr-icon" />
                  <h2>{g.title}</h2>
                  <p>{g.description}</p>
                  <span>
                    Abrir práctica <ArrowRight size={16} />
                  </span>
                </button>
              )
            })}
          </div>
        </>
      ) : (
        <>
          <button className="btn" onClick={() => open('')}>
            <ArrowLeft size={16} />{' '}
            {done ? 'Volver a las herramientas' : 'Salir de la práctica'}
          </button>
          <div className="pr-columns">
            <section className="panel pr-details">
              <p className="pr-small-title">{guide.title}</p>
              <h2 ref={heading} tabIndex={-1}>
                {done ? 'Práctica finalizada' : current?.title}
              </h2>
              {current && (
                <>
                  <p>
                    Paso {step + 1} de {guide.steps.length}
                  </p>
                  <progress
                    aria-label="Progreso de la práctica"
                    max={guide.steps.length}
                    value={step + 1}
                  />
                  <p>{current.text}</p>
                  {current.choices && (
                    <div className="pr-choice-group">
                      {current.choices.map((c) => (
                        <button
                          key={c}
                          className="btn"
                          aria-pressed={answers[step] === c}
                          onClick={() => write(answers[step] === c ? '' : c)}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  )}
                  {current.prompt && (
                    <label className="pr-field">
                      {current.prompt}
                      <textarea
                        maxLength={500}
                        rows={3}
                        value={answers[step] ?? ''}
                        onChange={(e) => write(e.target.value)}
                      />
                    </label>
                  )}
                  {guide.id === 'descanso' && step === 1 && <BreakTimer />}
                  <div className="pr-actions">
                    {step > 0 && (
                      <button className="btn" onClick={() => setStep(step - 1)}>
                        Atrás
                      </button>
                    )}
                    <button
                      className="btn primary"
                      onClick={() => setStep(step + 1)}
                    >
                      {step === guide.steps.length - 1
                        ? 'Finalizar'
                        : 'Continuar'}{' '}
                      <ArrowRight size={16} />
                    </button>
                    <button
                      className="btn"
                      onClick={() => {
                        write('')
                        setStep(step + 1)
                      }}
                    >
                      Omitir paso
                    </button>
                  </div>
                </>
              )}
              {done && (
                <>
                  <p>Puedes volver a tu actividad cuando quieras.</p>
                  {Object.values(answers).some(Boolean) && (
                    <ul className="pr-summary">
                      {guide.steps.map(
                        (s, i) =>
                          answers[i] && (
                            <li key={s.title}>
                              <Check size={16} />
                              <div>
                                <strong>{s.title}</strong>
                                <p>{answers[i]}</p>
                              </div>
                            </li>
                          ),
                      )}
                    </ul>
                  )}
                  <button className="btn" onClick={() => open(guide.id)}>
                    Repetir práctica
                  </button>
                </>
              )}
            </section>
            <aside className="panel pr-details">
              <h2>Fundamento</h2>
              <p>{guide.basis}</p>
              <h3>Límites y adaptaciones</h3>
              <p>{guide.limit}</p>
              <p>
                Tus respuestas solo están disponibles durante esta práctica.
              </p>
            </aside>
          </div>
        </>
      )}
    </div>
  )
}
