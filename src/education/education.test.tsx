import {cleanup, fireEvent, render, screen, within} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it} from 'vitest'
import Education from './Education'
import {lessons, levels} from './curriculum'
import {references} from './references'
import {cases} from './cases'
import {examFor} from './assessment'
import {examLength, progressKey, readProgress, useLearning} from './progress'

beforeEach(() => {
  localStorage.clear()
  history.replaceState(null,'','#/academia')
  useLearning.setState({completed:[], scores:{}, temporary:false})
})
afterEach(cleanup)
describe('Material didáctico', () => {
  it('mantiene referencias, casos y evaluaciones vinculados con contenidos reales', () => {
    expect(lessons).toHaveLength(18)
    expect(new Set(lessons.map(l=>l.id)).size).toBe(lessons.length)
    for (const lesson of lessons) {
      expect(references.some(r=>r.id === lesson.source)).toBe(true)
      expect(lesson.question.choices[lesson.question.answer]).toBeTruthy()
    }
    for (const item of cases) expect(lessons.some(l=>l.id === item.lesson)).toBe(true)
    for (const level of levels) expect(examFor(level)).toHaveLength(examLength)
  })
  it('descarta claves dañadas y conserva solo niveles y lecciones válidos', () => {
    expect(readProgress('{').completed).toEqual([])
    expect(readProgress(JSON.stringify({version:1, completed:['cortisol','cortisol','?'], scores:{Avanzado:12,Intermedio:3}}))).toEqual({completed:['cortisol'],scores:{Intermedio:3}})
  })
  it('permite elegir nivel y abrir una lección con enlaces nativos', () => {
    render(<Education page="academia"/>)
    fireEvent.click(screen.getByRole('button',{name:'Avanzado'}))
    expect(screen.getByRole('link',{name:/Receptores glucocorticoides/})).toHaveAttribute('href','#/academia/receptores')
  })
  it('explica los errores y guarda una lección solo tras acertar', () => {
    history.replaceState(null,'','#/academia/estres')
    render(<Education page="academia"/>)
    fireEvent.click(screen.getByRole('button',{name:/La alarma determina/}))
    expect(screen.getByRole('status')).toHaveTextContent('Respuesta correcta:')
    expect(useLearning.getState().completed).toEqual([])
    fireEvent.click(screen.getByRole('button',{name:'Volver a intentar'}))
    fireEvent.click(screen.getByRole('button',{name:/La experiencia modifica/}))
    expect(readProgress(localStorage.getItem(progressKey)).completed).toEqual(['estres'])
    expect(screen.getByRole('link',{name:'Siguiente lección'})).toHaveAttribute('href','#/academia/agudo')
  })
  it('permite comparar estrategias y explorar los factores del mismo caso', () => {
    history.replaceState(null,'','#/casos/examenes')
    render(<Education page="casos"/>)
    fireEvent.click(screen.getByRole('button',{name:'Espacio compartido'}))
    expect(screen.getByText(/estudiar depende del horario/)).toBeVisible()
    for (const [label,outcome] of cases[0].strategies) {
      fireEvent.click(screen.getByRole('button',{name:label}))
      expect(screen.getByRole('status')).toHaveTextContent(outcome)
    }
  })
  it('muestra una alternativa tabular a la gráfica y guarda la puntuación', () => {
    render(<Education page="evaluaciones"/>)
    fireEvent.click(screen.getByRole('button',{name:'Comenzar nivel intermedio'}))
    for (const [index,q] of examFor('Intermedio').entries()) {
      if(q.graph) expect(screen.getByRole('table',{name:'Valores de la gráfica'})).toBeVisible()
      const options = within(screen.getByRole('group',{name:'Opciones de respuesta'})).getAllByRole('button')
      fireEvent.click(options[q.answer])
      expect(screen.getByRole('status')).toHaveTextContent(q.explanation)
      fireEvent.click(screen.getByRole('button',{name:index === 3 ? 'Ver resultado':'Siguiente pregunta'}))
    }
    expect(screen.getByText('Has acertado 4 de 4 preguntas.')).toBeVisible()
    expect(readProgress(localStorage.getItem(progressKey)).scores.Intermedio).toBe(4)
  })
  it('encuentra una fuente por autor y ofrece una salida cuando no hay resultados', () => {
    render(<Education page="biblioteca"/>)
    const field = screen.getByRole('searchbox')
    fireEvent.change(field,{target:{value:'mcewen'}})
    expect(screen.getByRole('status')).toHaveTextContent('1 publicación')
    fireEvent.change(field,{target:{value:'zzzz'}})
    expect(screen.getByRole('status')).toHaveTextContent('0 publicaciones')
  })
})
