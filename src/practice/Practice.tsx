import Breathing from './Breathing'
import Sleep from './Sleep'
import Tools from './Tools'
import './practice.css'

export default function Practice({ page }: { page: string }) {
  if (page === 'respiracion') return <Breathing />
  if (page === 'sueno') return <Sleep />
  return <Tools />
}
