import { ClipboardPenLine, Dumbbell, Play } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { useWorkout } from '../hooks/use-workout'
import { HomeScreen } from '../../home/home-screen/home-screen'
import { StartWorkoutButton } from '../start-workout-button/start-workout-button'
import { useWorkoutHome } from './use-workout-home'

export function WorkoutHome() {
  const { routine, progress, openManual, session, busy, ready, continueWorkout, startFreeWorkout } = useWorkoutHome()
  const workout = session ?? routine
  const { history } = useWorkout()
  const buttonClass = 'gap-1 px-1 text-[11px] leading-none whitespace-nowrap [&_svg]:size-3.5 min-[350px]:px-1.5 min-[350px]:text-xs min-[350px]:[&_svg]:size-4 min-[480px]:gap-2 min-[480px]:px-3 min-[480px]:text-sm min-[480px]:[&_svg]:size-5'

  return (
    <HomeScreen
      workout={workout && { name: workout.name, exerciseCount: workout.exercises.length }}
      progress={progress}
      history={history}
      workoutAction={
        <div className="grid gap-2">
          <div className="grid grid-cols-[minmax(min-content,1fr)_minmax(min-content,1fr)] gap-2 max-[349px]:-mx-2">
            {session ? (
              <Button className={buttonClass} loading={busy} icon={<Play aria-hidden="true" />} onClick={continueWorkout}>
                {session.phase === 'paused' ? 'Retomar treino' : 'Continuar treino'}
              </Button>
            ) : routine ? (
              <StartWorkoutButton className={buttonClass} routine={routine} />
            ) : (
              <Button className={buttonClass} disabled icon={<Play aria-hidden="true" />}>Iniciar treino</Button>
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
          {!session && (
            <Button variant={routine ? 'secondary' : 'primary'} icon={<Dumbbell aria-hidden="true" />}
              disabled={!ready} loading={busy} onClick={() => void startFreeWorkout()}>
              Treino livre
            </Button>
          )}
        </div>
      }
    />
  )
}
