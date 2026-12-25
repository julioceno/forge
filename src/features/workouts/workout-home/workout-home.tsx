import { ClipboardPenLine, Dumbbell, Play } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { HomeScreen } from '../../home/home-screen/home-screen'
import { WorkoutRoutineSheet } from './workout-routine-sheet'
import { useWorkoutHome } from './use-workout-home'

export function WorkoutHome() {
  const {
    routines, progress, history, workout, hasRoutines, openManual, session, busy, ready,
    continueWorkout, startWorkout, startFreeWorkout, createRoutine,
  } = useWorkoutHome()
  const buttonClass = 'gap-1 px-1 text-[11px] leading-none whitespace-nowrap [&_svg]:size-3.5 min-[350px]:px-1.5 min-[350px]:text-xs min-[350px]:[&_svg]:size-4 min-[480px]:gap-2 min-[480px]:px-3 min-[480px]:text-sm min-[480px]:[&_svg]:size-5'

  return (
    <HomeScreen
      workout={workout}
      hasRoutines={hasRoutines}
      progress={progress}
      history={history}
      freeWorkoutAction={!session && (
        <Button variant="ghost" className="min-h-11 gap-1.5 px-2 font-semibold whitespace-nowrap [&_svg]:size-4"
          icon={<Dumbbell aria-hidden="true" />} disabled={!ready} loading={busy} onClick={startFreeWorkout}>
          Treino livre
        </Button>
      )}
      workoutAction={
        <div className="grid grid-cols-[minmax(min-content,1fr)_minmax(min-content,1fr)] gap-2 max-[349px]:-mx-2">
          {session ? (
            <Button className={buttonClass} loading={busy} icon={<Play aria-hidden="true" />} onClick={continueWorkout}>
              {session.phase === 'paused' ? 'Retomar treino' : 'Continuar treino'}
            </Button>
          ) : (
            <WorkoutRoutineSheet
              routines={routines}
              ready={ready}
              busy={busy}
              className={buttonClass}
              onStart={startWorkout}
              onCreate={createRoutine}
            />
          )}
          <Button
            className={buttonClass}
            variant="secondary"
            icon={<ClipboardPenLine aria-hidden="true" />}
            aria-label="Registrar treino manualmente"
            onClick={openManual}
          >
            Registrar manual
          </Button>
        </div>
      }
    />
  )
}
