import { Dumbbell } from 'lucide-react'
import { ListRow } from '../surfaces/list-row'
import type { Equipment } from './equipment-icon'

export type Exercise = {
  id: string
  name: string
  muscle: string
  equipment: Equipment
}

export function ExerciseRow({ exercise, onOpen, inset }: {
  exercise: Exercise; onOpen: (exercise: Exercise) => void; inset?: boolean
}) {
  return <ListRow title={exercise.name} description={`${exercise.muscle} · ${exercise.equipment}`} icon={<Dumbbell aria-hidden="true" />}
    inset={inset} onClick={() => onOpen(exercise)} />
}
