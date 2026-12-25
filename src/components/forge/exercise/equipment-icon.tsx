import { CircleDot, Dumbbell } from 'lucide-react'
import type { ExerciseInput } from '../../../features/exercises/exercise-schema'

export type Equipment = ExerciseInput['equipment'] | 'Cabo'

const equipmentIcons: Record<Exclude<Equipment, 'Halteres' | 'Outros'>, string> = {
  'Barra': 'barra',
  'Máquina': 'maquina',
  'Polia': 'polia',
  'Cabo': 'polia',
  'Banco': 'banco',
  'Kettlebell': 'kettlebell',
  'Elástico': 'elastico',
  'Peso corporal': 'peso-corporal',
  'Smith': 'smith',
  'Barra fixa': 'barra-fixa',
  'Anilhas': 'anilhas',
  'Roda abdominal': 'roda-abdominal',
  'Step / caixa': 'step-caixa',
  'Leg press': 'leg-press',
  'Cadeira extensora / flexora': 'cadeira-extensora-flexora',
  'Banco Scott': 'banco-scott',
  'Hack squat': 'hack-squat',
  'Cadeira abdutora / adutora': 'cadeira-abdutora-adutora',
  'Voador': 'voador',
  'Mesa flexora': 'mesa-flexora',
  'Máquina de panturrilha': 'maquina-panturrilha',
}

export function EquipmentIcon({ equipment, className }: { equipment: Equipment; className?: string }) {
  if (equipment === 'Halteres') return <Dumbbell aria-hidden="true" className={className} />
  if (equipment === 'Outros' || !Object.hasOwn(equipmentIcons, equipment)) {
    return <CircleDot aria-hidden="true" className={className} />
  }

  const icon = equipmentIcons[equipment as keyof typeof equipmentIcons]
  return (
    <svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <use href={`${import.meta.env.BASE_URL}icons/equipment/${icon}.svg`} />
    </svg>
  )
}
