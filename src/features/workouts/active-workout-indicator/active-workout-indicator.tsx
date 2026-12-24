import { Pause, Timer } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { clockText, useClock } from '../hooks/use-clock'
import { elapsedTime } from '../workout-model'
import { useWorkout } from '../hooks/use-workout'

export function ActiveWorkoutIndicator() {
  const { session } = useWorkout()
  const { pathname } = useLocation()
  const now = useClock(session?.phase === 'active')
  if (!session) return null
  const path = session.phase === 'active' && session.selected ? `/app/treino/${session.selected}` : '/app/treino'
  const Icon = session.phase === 'active' ? Timer : Pause
  return (
    <Link viewTransition={pathname !== path} to={path} aria-label={session.phase === 'active' ? 'Voltar ao treino em andamento' : 'Voltar ao treino pausado'}
      className="tap-control absolute inset-y-0 left-1/2 my-auto flex h-11 min-w-28 -translate-x-1/2 items-center justify-center gap-2 rounded-full bg-primary-muted px-3 font-semibold tabular-nums">
      <Icon className="size-4 text-primary" aria-hidden="true" />
      {clockText(elapsedTime(session, now))}
    </Link>
  )
}
