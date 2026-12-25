import { ChartNoAxesColumnIncreasing, Dumbbell } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '../../../components/forge/actions/button'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { ListRow } from '../../../components/forge/surfaces/list-row'
import { WeeklyActivity } from '../../../components/forge/analytics/weekly-activity'
import { personalRecords, weeklyStats, localDay } from '../../evolution/model/analytics'
import type { WorkoutRecord } from '../../workouts/workout-model'
import { HomeProgress, type HomeProgressData } from '../home-progress/home-progress'
import { TodayWorkoutCard, type TodayWorkout } from '../today-workout-card/today-workout-card'

type HomeProps = {
  name?: string
  workout?: TodayWorkout
  hasRoutines?: boolean
  workoutAction?: ReactNode
  freeWorkoutAction?: ReactNode
  progress?: HomeProgressData
  preview?: boolean
  history?: WorkoutRecord[]
}

const emptyProgress = { monthlyWorkouts: 0, streakDays: 0 }

function greeting(hour: number) {
  if (hour >= 5 && hour < 12) return 'Bom dia'
  if (hour >= 12 && hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

export function HomeScreen({ name, workout, hasRoutines = Boolean(workout), workoutAction, freeWorkoutAction, progress = emptyProgress, preview, history }: HomeProps) {
  const stats = history ? weeklyStats(history) : undefined
  const latestRecord = history ? personalRecords(history)[0] : undefined
  const now = new Date()
  const days = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'].map((name, index) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7 + index)
    return { name, label: name[0], active: stats?.days.has(localDay(day.getTime())) ?? false }
  })
  return (
    <div className="space-y-7 sm:space-y-9">
      <div>
        {preview && <p className="mb-2 text-xs font-semibold text-text-secondary">Prévia com dados de exemplo</p>}
        <h1 className="text-[1.625rem] leading-tight font-bold tracking-tight sm:text-3xl">
          {greeting(new Date().getHours())}{name && <>, <span className="text-primary">{name}</span></>}
        </h1>
        <p className="mt-1.5 text-sm text-text-secondary sm:text-base">Pronto para o treino de hoje?</p>
      </div>
      <TodayWorkoutCard workout={workout} action={workoutAction} />
      <section id="progresso" aria-labelledby="progresso-titulo" className="scroll-mt-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 id="progresso-titulo" className="text-xl font-bold tracking-tight sm:text-2xl">Seu progresso</h2>
          {preview ? (
            <BottomSheet title="Seu progresso" trigger={<Button variant="ghost" className="px-1 font-semibold">Ver tudo</Button>}>
              <HomeProgress data={progress} />
              <p className="mt-3 text-sm text-text-secondary">As métricas exibidas são exemplos.</p>
            </BottomSheet>
          ) : (
            <Link viewTransition to="/app/evolucao" className="tap-control inline-flex min-h-11 items-center rounded-control px-2 text-sm font-semibold text-primary active:bg-primary-muted">
              Ver evolução
            </Link>
          )}
        </div>
        <HomeProgress data={progress} />
        {stats && <Link viewTransition to="/app/evolucao/constancia" className="block"><WeeklyActivity total={stats.thisWeek} days={days} /></Link>}
        {stats && stats.current > 0 && <p className="text-xs text-text-secondary">{stats.current} semanas de constância</p>}
        {latestRecord && <Link viewTransition to={`/app/evolucao/exercicio/${latestRecord.exerciseId}`}
          className="block text-xs text-primary">Último recorde · {latestRecord.name} · {latestRecord.kind}</Link>}
      </section>
      <section id="treinos" aria-labelledby="treinos-titulo" className="scroll-mt-3 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="treinos-titulo" className="text-xl font-bold tracking-tight sm:text-2xl">Treinos</h2>
          {freeWorkoutAction}
        </div>
        <ListRow title="Meus treinos" description={hasRoutines ? 'Gerencie seus treinos' : 'Nenhuma ficha cadastrada'}
          className="min-h-17" icon={<Dumbbell className="text-primary" aria-hidden="true" />}
          {...(preview ? {
            wrapAction: (trigger: ReactElement) => (
              <BottomSheet title="Meus treinos" trigger={trigger}>
                {workout ? <p className="text-sm"><strong>{workout.name}</strong> · {workout.exerciseCount} {workout.exerciseCount === 1 ? 'exercício' : 'exercícios'}</p>
                  : <p className="text-sm text-text-secondary">Suas fichas aparecerão aqui quando forem cadastradas.</p>}
              </BottomSheet>
            ),
          } : { href: '/app/exercicios' })} />
        <ListRow title="Evolução" description="Acompanhe seu progresso" href={preview ? '#progresso' : '/app/evolucao'}
          className="min-h-17" icon={<ChartNoAxesColumnIncreasing className="text-primary" aria-hidden="true" />} />
      </section>
    </div>
  )
}
