export interface Step {
  title: string
  text: string
  choices?: string[]
  prompt?: string
}
interface Guide {
  id: string
  title: string
  description: string
  basis: string
  limit: string
  steps: Step[]
}
export const guides: Guide[] = [
  {
    id: 'muscular',
    title: 'Relajación muscular',
    description: 'Observa y afloja la tensión en zonas concretas del cuerpo.',
    basis:
      'Alternar atención y soltura puede ayudar a distinguir cambios en la tensión muscular percibida.',
    limit:
      'Si un movimiento duele, omítelo. También puedes imaginarlo sin mover el cuerpo.',
    steps: [
      {
        title: 'Elige una zona',
        text: 'Busca un apoyo cómodo. Elige dónde te apetece centrar la atención.',
        choices: ['Hombros', 'Manos', 'Mandíbula'],
      },
      {
        title: 'Suelta suavemente',
        text: 'Percibe el apoyo de esa zona. Al espirar de forma natural, permite que los músculos se aflojen un poco. Evita apretar los dientes o hacer fuerza.',
      },
      {
        title: 'Observa el contraste',
        text: 'Compara la sensación con el inicio. Cualquier respuesta es válida.',
        choices: ['Más suelta', 'Similar', 'Otra sensación'],
      },
    ],
  },
  {
    id: 'atencion',
    title: 'Atención plena',
    description: 'Practica volver a un punto de atención sin juzgarte.',
    basis:
      'La atención focalizada entrena el acto de reconocer una distracción y reorientarse hacia una experiencia presente.',
    limit:
      'Centrarse en sensaciones internas puede resultar incómodo. Puedes mantener los ojos abiertos y observar un objeto.',
    steps: [
      {
        title: 'Elige un punto de atención',
        text: 'Mantén una postura cómoda y elige una experiencia presente.',
        choices: ['Un sonido', 'Un objeto cercano', 'El contacto con la silla'],
      },
      {
        title: 'Observa un detalle',
        text: 'Dedica unos instantes a percibir un cambio o un detalle pequeño en tu punto de atención.',
      },
      {
        title: 'Vuelve con suavidad',
        text: 'Si tu atención se desplazó, reconoce lo ocurrido y vuelve una vez. Puedes cerrar aquí la práctica.',
      },
    ],
  },
  {
    id: 'orientacion',
    title: 'Orientación al entorno',
    description: 'Explora señales de tu entorno inmediato a tu ritmo.',
    basis:
      'Dirigir deliberadamente la atención hacia estímulos externos puede ayudar a situarse en el presente.',
    limit:
      'Adapta los sentidos que utilizas a tus capacidades y al entorno donde estás.',
    steps: [
      {
        title: 'Explora el lugar',
        text: 'Busca algo a tu alrededor que te resulte neutral o agradable.',
        choices: ['Una forma', 'Un color', 'Un sonido'],
      },
      {
        title: 'Nombra una cualidad',
        text: 'Describe mentalmente un detalle concreto de lo que has encontrado.',
        prompt: 'Un detalle que has percibido (opcional)',
      },
      {
        title: 'Encuentra un apoyo',
        text: 'Si te resulta cómodo, percibe un apoyo físico como el suelo o la silla antes de volver a tu actividad.',
      },
    ],
  },
  {
    id: 'emociones',
    title: 'Pensamientos y emociones',
    description:
      'Distingue una situación, su interpretación y cómo te sientes.',
    basis:
      'Nombrar por separado un hecho, una interpretación y una emoción facilita examinar su relación.',
    limit:
      'Hay experiencias que cuestan poner en palabras. Puedes usar un ejemplo ficticio u omitir cualquier paso.',
    steps: [
      {
        title: 'Describe la situación',
        text: 'Piensa en una situación cotidiana y describe algo que se pudiera observar.',
        prompt: 'Hecho observado (opcional)',
      },
      {
        title: 'Reconoce el pensamiento',
        text: 'Identifica una frase que haya aparecido en tu mente acerca de ese hecho.',
        prompt: 'Pensamiento (opcional)',
      },
      {
        title: 'Pon nombre a la emoción',
        text: 'Elige la palabra que más se aproxime, si alguna te sirve.',
        choices: [
          'Inquietud',
          'Tristeza',
          'Enfado',
          'Alegría',
          'Calma',
          'Otra',
        ],
      },
    ],
  },
  {
    id: 'tareas',
    title: 'Organización de tareas',
    description: 'Convierte una tarea amplia en un primer paso manejable.',
    basis:
      'Concretar qué hacer y en qué momento ayuda a reducir la ambigüedad y a iniciar una actividad.',
    limit:
      'La planificación tiene límites cuando los recursos son insuficientes. Pedir apoyo o ajustar la carga también son opciones.',
    steps: [
      {
        title: 'Escoge una tarea',
        text: 'Concéntrate en una sola tarea pendiente.',
        prompt: 'Tarea elegida (opcional)',
      },
      {
        title: 'Define el primer paso',
        text: 'Piensa en una acción pequeña y observable que te acerque a ella.',
        prompt: 'Primera acción (opcional)',
      },
      {
        title: 'Elige el momento',
        text: 'Decide cuándo sería viable intentarlo.',
        choices: [
          'Al terminar esta práctica',
          'Después de un descanso',
          'En otro momento',
        ],
      },
    ],
  },
  {
    id: 'descanso',
    title: 'Descanso de estudio',
    description:
      'Haz una pausa breve y planifica una vuelta amable al estudio.',
    basis:
      'Interrumpir una actividad sostenida ofrece una oportunidad de cambiar de postura y redirigir la atención.',
    limit:
      'La duración de una pausa útil depende de la tarea, del contexto y de tus preferencias.',
    steps: [
      {
        title: 'Elige una pausa',
        text: 'Aparta la mirada de la tarea. Elige una actividad para estos minutos.',
        choices: [
          'Moverme con suavidad',
          'Mirar a lo lejos',
          'Descansar sentado',
        ],
      },
      {
        title: 'Toma tu descanso',
        text: 'Puedes iniciar el temporizador opcional o avanzar cuando prefieras.',
      },
      {
        title: 'Prepara el regreso',
        text: 'Identifica por dónde retomarás el estudio cuando quieras volver.',
        prompt: 'Próximo paso (opcional)',
      },
    ],
  },
  {
    id: 'recuperacion',
    title: 'Rutina de recuperación',
    description: 'Diseña una transición entre una exigencia y el descanso.',
    basis:
      'Una rutina previsible permite reservar tiempo para necesidades físicas, sociales y de descanso.',
    limit:
      'Las oportunidades de recuperación dependen también de las demandas y del acceso a apoyo.',
    steps: [
      {
        title: 'Reconoce una necesidad',
        text: '¿A qué te gustaría dedicar atención después de una actividad exigente?',
        choices: ['Descanso físico', 'Contacto social', 'Tiempo tranquilo'],
      },
      {
        title: 'Elige una acción posible',
        text: 'Busca una acción sencilla y realista para tu contexto.',
        prompt: 'Mi acción (opcional)',
      },
      {
        title: 'Ubícala en tu día',
        text: 'Relaciona esa acción con un momento concreto.',
        choices: [
          'Al cerrar el ordenador',
          'Al llegar a casa',
          'Después de comer',
          'En otra transición',
        ],
      },
    ],
  },
]
