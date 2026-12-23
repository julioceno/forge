import { useEffect, useState } from 'react'
import { ClipboardPenLine, Play } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Button } from '../../components/forge/actions/button'
import { HomeScreen } from '../home/home-screen'
import { StartWorkoutButton } from './start-workout-button'
import { workoutProgress } from './workout-progress'
import { useWorkout } from './workout-provider'

function useWorkoutHome() {
  const { routines, history, refreshLibrary, ready } = useWorkout()
  const navigate = useNavigate()
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    if (!ready || loaded) return
    setLoaded(true)
    void refreshLibrary().catch(() => {})
  }, [loaded, ready, refreshLibrary])

  return {
    routine: routines[0],
    progress: workoutProgress(history),
    openManual: () => void navigate('/app/historico/novo'),
  }
}

export function WorkoutHome() {
  const { routine, progress, openManual } = useWorkoutHome()
  const buttonClass = 'gap-1 px-1 text-[11px] leading-none whitespace-nowrap [&_svg]:size-3.5 min-[350px]:px-1.5 min-[350px]:text-xs min-[350px]:[&_svg]:size-4 min-[480px]:gap-2 min-[480px]:px-3 min-[480px]:text-sm min-[480px]:[&_svg]:size-5'

  return (
    <HomeScreen
      workout={routine && { name: routine.name, exerciseCount: routine.exercises.length }}
      progress={progress}
      workoutAction={
        <div className="grid grid-cols-[minmax(min-content,1fr)_minmax(min-content,1fr)] gap-2 max-[349px]:-mx-2">
          {routine ? (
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
      }
    />
  )
}
