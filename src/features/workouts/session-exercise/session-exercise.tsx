import { ChevronRight, CircleCheck } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { EquipmentIcon } from '../../../components/forge/exercise/equipment-icon'
import { IconTile } from '../../../components/forge/surfaces/icon-tile'
import { completed } from '../workout-model'
import { WorkoutExerciseActions } from '../workout-exercise-actions/workout-exercise-actions'
import { WorkoutSetEditor } from '../workout-set-editor/workout-set-editor'
import type { useSessionScreen } from '../hooks/use-session-screen'

type Screen = ReturnType<typeof useSessionScreen>

export function SessionExercise({ state }: { state: Screen }) {
  const { exercise, next, previous, open, overview, remove, replace, change } = state
  if (!exercise) return null
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <IconTile><EquipmentIcon equipment={exercise.equipment} /></IconTile>
        <div>
          <h1 className="text-2xl font-bold">{exercise.name}</h1>
          <p className="text-sm text-text-secondary">{exercise.muscle} · {exercise.equipment}</p>
        </div>
      </div>
      {!exercise.skipped && completed(exercise) && (
        <p role="status" className="flex items-center gap-2 rounded-control bg-primary-muted p-3 text-primary motion-safe:animate-in motion-safe:fade-in">
          <CircleCheck size={20} aria-hidden="true" /> Exercício concluído
        </p>
      )}
      <WorkoutSetEditor key={exercise.id} exercise={exercise} onChange={change} />
      <WorkoutExerciseActions exercise={exercise} onChange={change} canSkip onRemove={() => remove(exercise.id)}
        onReplace={(item) => replace(exercise.id, item)} />
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" disabled={!previous} onClick={() => previous && open(previous)}>Anterior</Button>
        <Button variant="secondary" disabled={!next} icon={<ChevronRight aria-hidden="true" />}
          onClick={() => next && open(next)}>Próximo exercício</Button>
      </div>
      <Button variant="ghost" onClick={overview}>Visão geral</Button>
    </div>
  )
}

