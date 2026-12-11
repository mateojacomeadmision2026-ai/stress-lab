type Factor = [string, string]
type Strategy = [string, string]
export type StudyCase = {
  id: string; title: string; area: string; scene: string; factors: Factor[]; strategies: Strategy[]; reflection: string; lesson: string
}
export const cases: StudyCase[] = [
  {id:'examenes', title:'Una semana de exámenes', area:'Estudio', scene:'Julia tiene dos exámenes el viernes. Sale tarde de clase, comparte el escritorio en casa y todavía no sabe qué temas priorizar.',
    factors:[['Incertidumbre','La falta de prioridades mantiene varias demandas abiertas.'],['Espacio compartido','La posibilidad de estudiar depende del horario de otra persona.'],['Tiempo de descanso','Alargar la jornada recorta la oportunidad de dormir.']],
    strategies:[['Acordar bloques con una compañera','Dos bloques delimitados y una lista común reducen la incertidumbre del plan. El tiempo disponible sigue dependiendo del espacio.'],['Revisar todo hasta tarde','La simulación añade un bloque de repaso y acorta la oportunidad de descansar. Recordar más al día siguiente depende de otros factores.']],
    reflection:'¿Qué cambia si Julia conoce el temario con una semana de antelación?', lesson:'estresores'},
  {id:'competicion', title:'Antes de la competición', area:'Deporte', scene:'Leo espera el inicio de una carrera. Nota latidos rápidos, ha calentado y escucha a la gente cerca de la salida.',
    factors:[['Calentamiento','El esfuerzo previo también influye en el ritmo cardíaco.'],['Expectativas','Una competición puede interpretarse como reto y como amenaza.'],['Entorno','El ruido compite por los recursos de atención.']],
    strategies:[['Seguir una rutina conocida','En este escenario, una secuencia familiar acota las decisiones antes de salir. El ejercicio mantiene parte de la activación.'],['Buscar el resultado de todos los rivales','La atención de Leo se reparte entre información nueva y sus preparativos, aumentando la incertidumbre en este escenario.']],
    reflection:'¿Qué datos faltarían para explicar un único cambio de pulso?',lesson:'agudo'},
  {id:'trabajo',title:'Una carga laboral creciente',area:'Trabajo',scene:'Ariel recibe tareas de dos equipos con plazos simultáneos. Lleva varias semanas resolviendo urgencias.',
    factors:[['Frecuencia','Cada nueva urgencia puede interrumpir la pausa anterior.'],['Control','Ariel necesita saber quién puede cambiar las fechas.'],['Apoyo','Un equipo puede compartir recursos o asumir tareas.']],
    strategies:[['Negociar prioridades y fechas','En el caso, el equipo mueve una entrega y asigna otra tarea a una segunda persona. Baja la simultaneidad de demandas.'],['Hacer una pausa breve','La pausa abre un intervalo de recuperación. Los dos plazos vuelven a coincidir al retomar el trabajo.']],
    reflection:'¿Qué parte de la situación requiere cambiar la organización del trabajo?',lesson:'alostasis'},
  {id:'descanso',title:'Al llegar la noche',area:'Sueño',scene:'Noa trabaja con horarios variables. Esta semana llega a la cama pensando en pendientes y le cuesta conciliar el sueño.',
    factors:[['Horario variable','El reloj biológico y la oportunidad de dormir pueden quedar desalineados.'],['Pendientes','Repasar tareas prolonga la atención dedicada al trabajo.'],['Entorno nocturno','Luz, ruido y temperatura influyen en la comodidad.']],
    strategies:[['Anotar una tarea para mañana','El escenario reserva un momento previo para ordenar pendientes. Dormirse después sigue siendo variable.'],['Coordinar un horario más estable','El turno acordado vuelve más regular la oportunidad de dormir. El reloj y la rutina pueden necesitar tiempo para ajustarse.']],
    reflection:'¿Cómo diferenciarías oportunidad de dormir, tiempo dormido y descanso percibido?',lesson:'sueno'},
  {id:'sobresalto',title:'Un frenazo inesperado',area:'Evento puntual',scene:'Durante un trayecto, el autobús frena de repente. Sam se sujeta y después comprueba que el vehículo está detenido.',
    factors:[['Sorpresa','El frenazo era difícil de anticipar.'],['Seguridad','Comprobar el entorno aporta información nueva sobre el riesgo actual.'],['Tiempo','Los cambios nerviosos y hormonales siguen ritmos distintos.']],
    strategies:[['Comprobar la situación con el conductor','La información aclara una parte de la incertidumbre. La recuperación corporal sigue un curso gradual.'],['Orientarse al entorno desde el asiento','Identificar el asiento y el suelo redirige la atención a señales presentes. El modelo conserva incertidumbre sobre el motivo del frenazo.']],
    reflection:'¿Por qué puede continuar la activación una vez que termina el evento?',lesson:'fisiologia'},
  {id:'repeticion',title:'Interrupciones repetidas',area:'Exposición repetida',scene:'Rocío intenta terminar un informe mientras recibe avisos a intervalos cortos. Cada uno requiere revisar una tarea distinta.',
    factors:[['Intervalo','Los avisos llegan antes de completar el bloque de trabajo.'],['Previsibilidad','Desconocer la próxima interrupción cambia la distribución de la atención.'],['Capacidad de elección','Algunos avisos se pueden agrupar y otros son urgentes.']],
    strategies:[['Agrupar los avisos aplazables','El escenario espacia parte de las demandas y deja un bloque continuo. Las alertas urgentes pueden seguir apareciendo.'],['Responder a cada aviso al instante','En el modelo queda una secuencia de demandas breves con intervalos pequeños, que limita la recuperación entre ellas.']],
    reflection:'¿Cómo cambiaría el patrón si dos avisos idénticos estuvieran separados por una hora?',lesson:'cronico'},
]
