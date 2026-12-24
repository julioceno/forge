import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { workoutProgress } from '../workout-progress'
import { resumeSession } from '../workout-model'
import { useWorkout } from '../hooks/use-workout'

export function useWorkoutHome() {
  const { routines, history, refreshLibrary, ready, session, busy, update } = useWorkout()
  const navigate = useNavigate()
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    if (!ready || loaded) return
    setLoaded(true)
    void refreshLibrary().catch(() => {})
  }, [loaded, ready, refreshLibrary])

  function continueWorkout() {
    if (!session) return
    if (session.phase === 'paused') update(resumeSession)
    const selected = session.phase !== 'review' ? session.selected : undefined
    void navigate(selected ? `/app/treino/${selected}` : '/app/treino')
  }

  return {
    session,
    busy,
    continueWorkout,
    routine: routines[0],
    progress: workoutProgress(history),
    openManual: () => void navigate('/app/historico/novo'),
  }
}

