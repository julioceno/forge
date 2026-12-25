import { useAppNavigate } from '../../../app/use-app-navigate'
import { useEffect, useState } from 'react'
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

  async function startFreeWorkout() {
    if (await start()) void navigate('/app/treino')
  }

  return {
    ready,
    startFreeWorkout,
    session,
    busy,
    continueWorkout,
    routine: routines[0],
    progress: workoutProgress(history),
    openManual: () => void navigate('/app/historico/novo'),
  }
}

