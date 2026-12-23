import { Dumbbell, Layers, RefreshCw } from 'lucide-react'
import { Card } from '../surfaces/card'
import { IconTile } from '../surfaces/icon-tile'
import type { Exercise } from './exercise-row'

export function ExerciseCard({ exercise, sets, reps }: { exercise: Exercise; sets: number; reps: string }) {
  return (
    <Card className="space-y-3 border-control-border">
      <div className="flex items-center gap-3">
        <IconTile className="size-13"><Dumbbell aria-hidden="true" /></IconTile>
        <div className="min-w-0">
          <p className="text-lg font-bold">{exercise.name}</p>
          <p className="text-sm text-text-secondary">{exercise.muscle} · {exercise.equipment}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3 text-sm font-semibold">
        <span className="inline-flex items-center gap-2"><Layers aria-hidden="true" size={19} />{sets} séries</span>
        <span className="inline-flex items-center gap-2 border-l border-control-border pl-3"><RefreshCw aria-hidden="true" size={19} />{reps} reps</span>
      </div>
    </Card>
  )
}
