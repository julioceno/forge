import { useAppNavigate } from '../../../app/use-app-navigate'
import { useEffect, useState } from 'react'
import type { Routine } from '../../routines/routine-schema'
import { workoutProgress } from '../workout-progress'
import { resumeSession } from '../workout-model'
import { useWorkout } from '../hooks/use-workout'

export function useWorkoutHome() {
  const { routines, history, refreshLibrary, ready, session, busy, update, start } = useWorkout()
  const navigate = useAppNavigate()
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    if (!ready || loaded) return
    setLoaded(true)
    void refreshLibrary().catch(() => {})
  }, [loaded, ready, refreshLibrary])

  function continueWorkout() {
    if (!session) return
    if (session.phase === 'paused') update(resumeSession)
    void navigate('/app/treino')
  }

  async function startWorkout(routine?: Routine) {
    if (await start(routine)) void navigate('/app/treino')
  }

  return {
    ready,
    history,
    hasRoutines: routines.length > 0,
    workout: session && { name: session.name, exerciseCount: session.exercises.length },
    startWorkout,
    startFreeWorkout: () => startWorkout(),
    createRoutine: () => void navigate('/app/fichas/nova'),
    session,
    busy,
    continueWorkout,
    routines,
    progress: workoutProgress(history),
    openManual: () => void navigate('/app/historico/novo'),
  }
}

