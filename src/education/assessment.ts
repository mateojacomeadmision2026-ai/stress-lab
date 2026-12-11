import {lessons, type Level, type Question} from './curriculum'

export type Trace = {label: string; values: number[]}
export type ExamQuestion = Question & {graph?: Trace[]; time?: string[]}

const graphItems: Record<Level, ExamQuestion> = {
  Principiante: {
    prompt: 'El estresor termina en el minuto 5. ¿Qué ocurre con la activación después?',
    graph: [{label:'Activación', values:[1, 8, 5, 2]}], time:['0','5','10','15'],
    choices: ['Sube durante todo el intervalo.', 'Desciende gradualmente.', 'Regresa a cero en el minuto 5.'], answer:1,
    explanation:'La altura baja de 8 a 5 y después a 2 unidades relativas. Esta secuencia representa una recuperación gradual en el ejemplo.'
  },
  Intermedio: {
    prompt:'¿Qué diferencia observas en el minuto 20 de estos dos escenarios?',
    graph:[{label:'Episodio único',values:[1,8,3,1]},{label:'Con repetición',values:[1,8,7,3]}], time:['0','10','20','30'],
    choices:['La repetición tiene menor activación.', 'Las dos curvas coinciden en ese minuto.', 'La activación es mayor en el escenario repetido.'], answer:2,
    explanation:'El escenario repetido alcanza 7 unidades frente a 3 en el episodio único. La comparación solo describe estas dos trayectorias simuladas.'
  },
  Avanzado:{
    prompt:'¿Qué interpretación respeta la escala de estas señales del eje HHA?',
    graph:[{label:'ACTH',values:[2,8,5,2]},{label:'Cortisol',values:[2,4,8,4]}], time:['0','10','20','30'],
    choices:['El máximo de cortisol aparece después del máximo de ACTH.', 'El cortisol sanguíneo es exactamente 8 µg/dL.', 'Las dos hormonas alcanzan el máximo al mismo tiempo.'], answer:0,
    explanation:'La ACTH llega al máximo en el minuto 10 y el cortisol en el 20. Las unidades relativas permiten comparar el momento de los picos. Convertirlas en concentraciones clínicas requeriría un modelo calibrado.'
  }
}

const selection: Record<Level,string[]> = {Principiante:['estres','fisiologia','cronico'],Intermedio:['memoria','catecolaminas','autonomia'],Avanzado:['eje','retroalimentacion','neuroinmune']}
export function examFor(level: Level): ExamQuestion[] {
  return [...selection[level].map(id => lessons.find(item => item.id === id)!.question),graphItems[level]]
}
