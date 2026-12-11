import { BookOpen, FlaskConical, HardDrive, LifeBuoy } from 'lucide-react'
export default function Guide(){
 return <><h1>Guía de uso</h1><p className="intro">Cómo explorar el laboratorio y entender sus resultados.</p><div className="guide-grid">
 <article className="panel"><FlaskConical/><h2>Experimentar con modelos</h2><p>Elige un laboratorio, modifica una variable y observa qué cambia. Las curvas expresan unidades relativas de un escenario ficticio. Puedes repetir el escenario con los mismos ajustes.</p><a href="#/laboratorios">Abrir laboratorios →</a></article>
 <article className="panel"><BookOpen/><h2>Interpretar la evidencia</h2><p>Los atlas son ilustraciones anatómicas y las simulaciones simplifican mecanismos estudiados. Una hipótesis propone una explicación que aún debe contrastarse. La biblioteca reúne las fuentes para seguir investigando.</p><a href="#/biblioteca">Consultar biblioteca →</a></article>
 <article className="panel"><HardDrive/><h2>Tus datos en este dispositivo</h2><p>El diario es opcional. Los registros, las preferencias y el progreso se guardan en el navegador. Quien tenga acceso a este perfil puede consultarlos. En el diario puedes exportar una copia o borrar los registros. Borrar los datos del sitio también borra el progreso.</p><p>STRESS LAB funciona sin cuenta, cámara, micrófono ni sensores. GitHub Pages recibe las solicitudes de archivos necesarias para servir el sitio.</p><a href="#/diario">Abrir diario →</a></article>
 <article className="panel"><LifeBuoy/><h2>Cuándo buscar apoyo</h2><p>Los ejercicios son educativos y puedes omitirlos. Si el malestar persiste, afecta al descanso o dificulta tus actividades, un profesional de atención primaria o de salud mental puede ayudarte a valorar tu situación.</p></article>
 </div></>
}
