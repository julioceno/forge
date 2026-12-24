import { useAppNavigate } from '../../../app/use-app-navigate'
import type { Routine } from '../../routines/routine-schema'
import { freezeSession } from '../workout-model'
import { useWorkout } from '../hooks/use-workout'

export function useWorkoutLaunch(routine: Routine) {
  const { session, start, close, update, ready, busy } = useWorkout()
  const navigate = useAppNavigate()

  async function launch() {
    if (await start(routine)) void navigate('/app/treino')
  }

  function finishCurrent() {
    update((value) => value.phase === 'review' ? value : freezeSession(value, 'review'))
    void navigate('/app/treino')
  }

  async function replace() {
    if (await close(false)) await launch()
  }

  return { session, launch, finishCurrent, replace, ready, busy }
}
