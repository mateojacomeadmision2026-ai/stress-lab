# Motor del simulador y del eje HHA

Ambos laboratorios usan la misma función pura, `simulate`, definida en `src/simulation/model.ts`. Dados los mismos parámetros producen la misma trayectoria. Todos los datos provienen de una simulación ficticia. El diario y el motor son independientes.

## Fundamento fisiológico

Ante un desafío, redes de valoración y de control autonómico influyen sobre la respuesta hipotalámica. La CRH del hipotálamo llega a la hipófisis anterior por el sistema porta, la ACTH se libera a la circulación y la corteza suprarrenal produce cortisol. La retroalimentación de los glucocorticoides incluye múltiples lugares y escalas temporales. La actividad basal varía con el ritmo circadiano y presenta pulsos ultradianos. [Herman et al., *Regulation of the Hypothalamic-Pituitary-Adrenocortical Stress Response* (2016)](https://doi.org/10.1002/cphy.c150015). [Lightman, Birnie y Conway-Campbell, *Dynamics of ACTH and Cortisol Secretion and Implications for Disease* (2020)](https://doi.org/10.1210/endrev/bnaa002).

## Simplificación elegida

El paso de integración es un minuto. Las variables de estado adimensionales son activación agregada A, señal de CRH H, señal de ACTH P y señal de cortisol C. La interfaz multiplica las magnitudes por 100. Las cifras y los pesos se escogieron para ilustrar retardos y recuperación. No son estimaciones de concentraciones, porcentajes de cambio clínico ni coeficientes obtenidos de personas. La cinética omite pulsos ultradianos, adaptación crónica, vías inmunes y variación individual.

Un estímulo rectangular u(t) tiene amplitud intensidad / 100 durante cada exposición. Para duración d y descanso r, las exposiciones comienzan en m(d+r), con m entero desde 0 hasta repeticiones − 1, y terminan d minutos después. El instante final de cada intervalo queda fuera de la exposición. El horizonte habitual incluye el descanso posterior a la última exposición. Al comparar, ambos escenarios comparten el horizonte del más largo y las condiciones restantes.

Sueño previo S, apoyo social L y recursos de afrontamiento R toman valores entre 0 y 100. El factor ilustrativo es f = 1 − (0,16 S + 0,12 L + 0,12 R) / 100. Ajustar estas variables permite explorar sensibilidad a la entrada. Sus pesos no cuantifican beneficios reales.

El impulso circadiano es b(t) = 0,22 + 0,13 cos[2π(hora inicial + t/60 − 8)/24]. Su fase de máximo representa un horario diurno idealizado. La señal de cortisol se retrasa con respecto a ese impulso.

Para cada minuto t, las cuatro ecuaciones usan los valores del inicio del paso.

```text
A(t+1) = A(t) + [u(t) f − A(t)] / τA
objetivo(t) = limitar_a_[0,1] [(b(t) + 0,88 A(t)) / (1 + g C(t))]
H(t+1) = H(t) + [objetivo(t) − H(t)] / 4
P(t+1) = P(t) + [H(t) − P(t)] / 7
C(t+1) = C(t) + [P(t) − C(t)] / τC
```

Para A, τA es 3 minutos mientras u > 0 y 9 minutos durante el reposo. La ganancia de retroalimentación g varía de 0 a 2. La constante τC varía de 8 a 40 minutos. El freno conjunto del eje actúa sobre el objetivo de CRH en la ecuación. Cada estado se aproxima a su entrada con una fracción acotada por paso.

Al comenzar la integración, A = 0 y H = P = C = 0,22. Antes de devolver la primera muestra se integran 2880 minutos de historia circadiana sin exposición. Así se reduce el efecto de la inicialización. El gráfico diario aplica las mismas ecuaciones con intensidad 0 y muestra una muestra por hora.

## Entradas y comprobaciones

| Parámetro | Intervalo admitido |
| --- | --- |
| Intensidad, sueño previo, apoyo y afrontamiento | 0–100 unidades relativas |
| Duración | 5–60 minutos |
| Exposiciones | 1–5 |
| Descanso entre exposiciones y después de la última | 5–120 minutos |
| Hora inicial | 0–23 |
| Ganancia de retroalimentación | 0–2 |
| Constante temporal del cortisol | 8–40 minutos |

El motor sustituye parámetros ausentes o no finitos por sus valores iniciales, acota entradas y redondea a enteros salvo la ganancia de retroalimentación. Los tests comprueban los límites, el orden temporal de la cascada, la periodicidad, la comparación al mismo tiempo, el reposo posterior y la reproducibilidad.
