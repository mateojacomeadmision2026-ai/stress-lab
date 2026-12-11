export type Reference = { id: string; title: string; citation: string; doi: string; topic: string; note: string }

export const references: Reference[] = [
  { id: 'mcewen', title: 'Fisiología del estrés y adaptación', citation: 'McEwen BS (2007). Physiology and Neurobiology of Stress and Adaptation: Central Role of the Brain. Physiological Reviews.', doi: '10.1152/physrev.00041.2006', topic: 'Fisiología', note: 'Revisión sobre alostasis, adaptación, efectos multisistémicos y papel coordinador del cerebro.' },
  { id: 'dekloet', title: 'Receptores y adaptación al estrés', citation: 'de Kloet ER, Joëls M, Holsboer F (2005). Stress and the brain: from adaptation to disease. Nature Reviews Neuroscience.', doi: '10.1038/nrn1683', topic: 'Endocrinología', note: 'Explica cómo la señal de los corticosteroides depende del receptor, del tiempo y del entorno celular.' },
  { id: 'arnsten', title: 'La corteza prefrontal bajo demanda', citation: 'Arnsten AFT (2009). Stress signalling pathways that impair prefrontal cortex structure and function. Nature Reviews Neuroscience.', doi: '10.1038/nrn2648', topic: 'Neurociencia', note: 'Describe vías de señalización y sus efectos sobre funciones prefrontales, con resultados de distintos modelos experimentales.' },
  { id: 'irwin', title: 'Sueño, regulación y salud', citation: 'Irwin MR (2015). Why Sleep Is Important for Health: A Psychoneuroimmunology Perspective. Annual Review of Psychology.', doi: '10.1146/annurev-psych-010213-115205', topic: 'Sueño', note: 'Integra investigación sobre el sueño y las interacciones entre procesos psicológicos, nerviosos e inmunitarios.' },
  { id: 'berntson', title: 'Patrones de actividad autónoma', citation: 'Berntson GG, Cacioppo JT, Quigley KS (1994). Autonomic space and psychophysiological response. Psychophysiology.', doi: '10.1111/j.1469-8986.1994.tb01024.x', topic: 'Fisiología', note: 'Presenta un marco para describir la regulación independiente o conjunta de las ramas simpática y parasimpática.' },
  { id: 'herman', title: 'Regulación del eje HHA', citation: 'Herman JP y colaboradores (2016). Regulation of the Hypothalamic-Pituitary-Adrenocortical Stress Response. Comprehensive Physiology.', doi: '10.1002/cphy.c150015', topic: 'Endocrinología', note: 'Revisa las vías de activación, la retroalimentación y la integración contextual de la respuesta endocrina.' },
  { id: 'segerstrom', title: 'Estrés psicológico y sistema inmunitario', citation: 'Segerstrom SC, Miller GE (2004). Psychological Stress and the Human Immune System: A Meta-Analytic Study of 30 Years of Inquiry. Psychological Bulletin.', doi: '10.1037/0033-2909.130.4.601', topic: 'Inmunología', note: 'Metaanálisis que examina la relación entre distintos estresores y múltiples indicadores inmunitarios humanos.' },
]

export function referenceFor(id: string) {
  const source = references.find(reference => reference.id === id)
  if (!source) throw new Error('Referencia bibliográfica desconocida')
  return source
}
