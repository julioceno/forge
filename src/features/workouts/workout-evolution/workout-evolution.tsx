import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { Card } from '../../../components/forge/surfaces/card'
import { HomeProgress } from '../../home/home-progress/home-progress'
import { WorkoutHistoryList } from '../workout-history-list/workout-history-list'
import { workoutProgress } from '../workout-progress'
import { useWorkout } from '../hooks/use-workout'

export function WorkoutEvolution() {
  const { history, ready } = useWorkout()

  return (
    <div className="space-y-6 pb-4">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Evolução</h1>
      {ready ? <HomeProgress data={workoutProgress(history)} /> : <LoadingRows label="Carregando evolução" />}
      <section aria-labelledby="evolution-history-title" className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 id="evolution-history-title" className="text-lg font-bold">Treinos recentes</h2>
          <Link viewTransition
            to="/app/historico"
            className="tap-control inline-flex min-h-11 shrink-0 items-center gap-1 rounded-control px-2 text-sm font-semibold text-primary active:bg-primary-muted"
          >
            Ver histórico <ChevronRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        {ready && (history.length > 0 ? (
          <WorkoutHistoryList history={history} limit={3} />
        ) : (
          <Card><p className="text-sm text-text-secondary">Seus treinos concluídos aparecerão aqui.</p></Card>
        ))}
      </section>
    </div>
  )
}
