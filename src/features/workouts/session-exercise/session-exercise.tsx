import { ChevronRight, CircleCheck } from 'lucide-react'
import { Link } from 'react-router'
import { PreviousWorkoutSummary } from '../../../components/forge/analytics/previous-workout-summary'
import { useWorkout } from '../hooks/use-workout'
import { validHistory } from '../../evolution/model/analytics'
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
  const { history } = useWorkout()
  if (!exercise) return null
  const previousWorkout = validHistory(history).toReversed().find((record) =>
    record.exercises.some((item) => item.exerciseId === exercise.exerciseId))
  const previousExercise = previousWorkout?.exercises.find((item) => item.exerciseId === exercise.exerciseId)
  const previousSets = previousExercise?.sets.filter((set) => set.done) ?? []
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
        <p role="status" className="flex items-center gap-2 rounded-control bg-primary-muted p-3 text-primary forge-local-enter">
          <CircleCheck className="forge-check-pop" size={20} aria-hidden="true" /> Exercício concluído
        </p>
      )}
      {previousSets.length > 0 && <PreviousWorkoutSummary summary={`${previousSets[0].weightKg === undefined ? 'Sem carga' : `${previousSets[0].weightKg} kg`} · ${previousSets[0].reps} repetições`}>
        <div className="space-y-2">
          {previousSets.map((set, index) => <p key={set.id} className="text-sm">
            Série {index + 1} · {set.weightKg === undefined ? 'Sem carga' : `${set.weightKg} kg`} · {set.reps} repetições
          </p>)}
          <Link viewTransition to={`/app/evolucao/exercicio/${exercise.exerciseId}`} className="inline-flex min-h-11 items-center text-sm text-primary">
            Ver evolução completa
          </Link>
        </div>
      </PreviousWorkoutSummary>}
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

