import { useState } from 'react'
import { BedDouble, Clock3, Moon, Sunrise } from 'lucide-react'
import { clockLabel, durationLabel, segments, sleepWindow } from './models'

const activities = [
  'Bajar la luz',
  'Preparar el día siguiente',
  'Lectura tranquila',
]
const stages = [
  [
    'N1',
    'Transición',
    'Al inicio del sueño disminuye la respuesta al entorno y resulta fácil despertarse.',
  ],
  [
    'N2',
    'Sueño establecido',
    'Aparecen husos de sueño y complejos K en el electroencefalograma.',
  ],
  [
    'N3',
    'Ondas lentas',
    'Predomina la actividad lenta y sincronizada. Esta fase suele ocupar más tiempo al comienzo de la noche.',
  ],
  [
    'REM',
    'Movimientos oculares rápidos',
    'La actividad cerebral es heterogénea y disminuye el tono de muchos músculos. Los episodios suelen alargarse hacia el final de la noche.',
  ],
]
const topics = [
  [
    'Ritmo circadiano',
    'El reloj del núcleo supraquiasmático organiza ritmos cercanos a 24 horas. La luz, especialmente según el momento de exposición, ayuda a ajustar su fase. El reloj y la presión de sueño acumulada durante la vigilia influyen conjuntamente en la somnolencia.',
  ],
  [
    'Emoción y recuperación',
    'El sueño participa en la regulación emocional y en la consolidación de recuerdos. Tras una noche corta puede costar más sostener la atención. El efecto depende de la persona y del contexto.',
  ],
  [
    'Estrés e insomnio',
    'La preocupación y la activación pueden dificultar el descanso. A su vez, una mala noche puede asociarse con mayor reactividad al día siguiente. Un horario por sí solo no permite establecer la causa. Si la dificultad persiste o afecta tu vida diaria, un profesional sanitario puede ayudarte a evaluarla.',
  ],
  [
    'Hábitos y rutinas',
    'Un horario de levantarse relativamente regular y una transición tranquila pueden facilitar el descanso. La luz diurna y un ambiente nocturno cómodo son señales de contexto. Los turnos de trabajo, los cuidados y la salud pueden condicionar lo que es viable.',
  ],
]
export default function Sleep() {
  const [bed, setBed] = useState('23:00')
  const [rise, setRise] = useState('07:00')
  const [prep, setPrep] = useState(30)
  const [routine, setRoutine] = useState([activities[0], activities[2]])
  const [stage, setStage] = useState(0)
  const schedule = sleepWindow(bed, rise, prep)
  return (
    <div className="pr-page">
      <h1>Laboratorio de sueño</h1>
      <p className="pr-intro">
        Explora cómo encaja una rutina de descanso en un día ficticio de 24
        horas.
      </p>
      <div className="pr-columns">
        <section className="panel pr-details">
          <h2>
            <Moon size={21} /> Horario simulado
          </h2>
          {schedule ? (
            <>
              <div className="pr-metric">
                <strong>{durationLabel(schedule.length)}</strong>
                <span>de tiempo previsto en cama</span>
              </div>
              <div className="pr-day-track" aria-hidden="true">
                {segments(schedule.preparation, prep).map((s) => (
                  <i
                    className="pr-prep"
                    key={'p' + s.start}
                    style={{
                      left: s.start / 14.4 + '%',
                      width: s.length / 14.4 + '%',
                    }}
                  />
                ))}
                {segments(schedule.start, schedule.length).map((s) => (
                  <i
                    className="pr-bed"
                    key={s.start}
                    style={{
                      left: s.start / 14.4 + '%',
                      width: s.length / 14.4 + '%',
                    }}
                  />
                ))}
              </div>
              <div className="pr-ticks" aria-hidden="true">
                {['00', '06', '12', '18', '24'].map((t) => (
                  <span key={t}>{t} h</span>
                ))}
              </div>
              {prep + schedule.length > 1440 && (
                <p role="status">
                  La preparación se superpone con el descanso del día anterior
                  si repites este horario.
                </p>
              )}
              <ol className="pr-itinerary">
                {prep > 0 &&
                  routine.map((activity, i) => (
                    <li key={activity}>
                      <Clock3 size={16} />
                      <strong>
                        {clockLabel(
                          schedule.preparation + (prep * i) / routine.length,
                        )}
                      </strong>{' '}
                      {activity}
                    </li>
                  ))}
                <li>
                  <BedDouble size={16} />
                  <strong>{bed}</strong> Acostarse
                </li>
                <li>
                  <Sunrise size={16} />
                  <strong>{rise}</strong> Levantarse{' '}
                  {schedule.nextDay && '(día siguiente)'}
                </li>
              </ol>
              <p>
                La franja violeta muestra el intervalo en cama. El tramo cian
                representa la preparación. El sueño real puede ocupar solo una
                parte del intervalo.
              </p>
            </>
          ) : (
            <p role="status">
              Elige dos horas válidas y diferentes para representar la ventana
              de descanso.
            </p>
          )}
        </section>
        <section className="panel pr-details">
          <h2>Diseña la rutina</h2>
          <div className="pr-pair">
            <label className="pr-field">
              Acostarse
              <input
                type="time"
                value={bed}
                onChange={(e) => setBed(e.target.value)}
              />
            </label>
            <label className="pr-field">
              Levantarse
              <input
                type="time"
                value={rise}
                onChange={(e) => setRise(e.target.value)}
              />
            </label>
          </div>
          <label className="pr-control">
            Preparación previa <strong>{prep} min</strong>
            <input
              type="range"
              min="0"
              max="90"
              step="5"
              value={prep}
              onChange={(e) => setPrep(Number(e.target.value))}
            />
          </label>
          <fieldset disabled={prep === 0}>
            <legend>Actividades de preparación</legend>
            {activities.map((activity) => (
              <label className="pr-check" key={activity}>
                {activity}
                <input
                  type="checkbox"
                  checked={routine.includes(activity)}
                  onChange={(e) =>
                    setRoutine(
                      e.target.checked
                        ? [...routine, activity]
                        : routine.filter((a) => a !== activity),
                    )
                  }
                />
              </label>
            ))}
          </fieldset>
        </section>
      </div>
      <section className="panel pr-details">
        <h2>Arquitectura del sueño</h2>
        <p>
          Las fases NREM y REM reaparecen a lo largo del descanso. Su orden y
          duración varían y pueden incluir despertares.
        </p>
        <div className="pr-choice-group" aria-label="Fases del sueño">
          {stages.map(([id, title], i) => (
            <button
              className="btn"
              key={id}
              aria-pressed={i === stage}
              onClick={() => setStage(i)}
            >
              {id} · {title}
            </button>
          ))}
        </div>
        <p aria-live="polite">{stages[stage][2]}</p>
      </section>
      <div className="pr-reading">
        {topics.map(([title, body]) => (
          <details className="panel pr-note" key={title}>
            <summary>{title}</summary>
            <p>{body}</p>
          </details>
        ))}
      </div>
    </div>
  )
}
