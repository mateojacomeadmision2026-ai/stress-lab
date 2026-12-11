import { Activity, AudioWaveform, BookOpen, BrainCircuit, ClipboardCheck, FlaskConical, HeartPulse, Layers3, LibraryBig, ListChecks, Moon, NotebookPen, Orbit, PanelTop, PersonStanding, Sprout, Wind } from 'lucide-react'

export const navigation = [
  {title:'Explorar', items:[{id:'inicio',title:'Panel general',icon:PanelTop},{id:'laboratorios',title:'Laboratorios',icon:FlaskConical},{id:'cerebro',title:'Atlas cerebral',icon:BrainCircuit},{id:'cuerpo',title:'Atlas corporal',icon:PersonStanding}]},
  {title:'Aprender', items:[{id:'academia',title:'Academia',icon:BookOpen},{id:'casos',title:'Casos interactivos',icon:Layers3},{id:'evaluaciones',title:'Evaluaciones',icon:ClipboardCheck},{id:'biblioteca',title:'Biblioteca',icon:LibraryBig}]},
  {title:'Bienestar', items:[{id:'diario',title:'Diario personal',icon:NotebookPen},{id:'herramientas',title:'Autorregulación',icon:Sprout}]}
]
export const labs = [
  {id:'simulador', title:'Simulador de estrés',group:'Simulación', category:'Fisiología',desc:'Modifica un estresor y compara las curvas de activación y recuperación.',color:'amber',icon:Activity},
  {id:'hha',title:'Eje HHA',group:'Endocrinología',category:'Fisiología',desc:'Sigue la cascada hormonal desde el hipotálamo hasta el cortisol.',color:'violet',icon:Orbit},
  {id:'respiracion',title:'Respiración guiada',group:'Autorregulación',category:'Bienestar',desc:'Explora un ritmo cómodo con una guía visual de inspiración y espiración.',color:'teal',icon:Wind},
  {id:'cerebro',title:'Atlas cerebral 3D',group:'Neuroanatomía',category:'Anatomía',desc:'Explora siete estructuras relacionadas con la respuesta al estrés.',color:'blue',icon:BrainCircuit},
  {id:'autonomo',title:'Sistema nervioso autónomo',group:'Fisiología',category:'Fisiología',desc:'Compara respuestas autónomas en seis órganos y tejidos.',color:'amber',icon:HeartPulse},
  {id:'cuerpo',title:'Atlas corporal',group:'Anatomía',category:'Anatomía',desc:'Localiza los sistemas que intervienen en la respuesta corporal.',color:'blue',icon:PersonStanding},
  {id:'sueno',title:'Laboratorio de sueño',group:'Cronobiología',category:'Bienestar',desc:'Experimenta con horarios, ritmos circadianos y rutinas de descanso.',color:'violet',icon:Moon},
  {id:'herramientas',title:'Autorregulación',group:'Práctica guiada',category:'Bienestar',desc:'Practica la orientación al entorno y organiza pausas de recuperación.',color:'teal',icon:ListChecks}
]
export const names:Record<string,string> = Object.fromEntries([...labs,...navigation.flatMap(g=>g.items),{id:'guia',title:'Guía de uso'}].map(i=>[i.id,i.title]))
export const BrandIcon=AudioWaveform
