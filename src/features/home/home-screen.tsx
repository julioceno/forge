import { ChartNoAxesColumnIncreasing, Dumbbell } from 'lucide-react'
import { Button } from '../../components/forge/actions/button'
import { BottomSheet } from '../../components/forge/overlays/bottom-sheet'
import { ListRow } from '../../components/forge/surfaces/list-row'
import { HomeProgress, type HomeProgressData } from './home-progress'
import { TodayWorkoutCard, type TodayWorkout } from './today-workout-card'

type HomeProps = {
  name?: string
  workout?: TodayWorkout
  progress?: HomeProgressData
  preview?: boolean
}

const emptyProgress = { monthlyWorkouts: 0, streakDays: 0 }

function greeting(hour: number) {
  if (hour >= 5 && hour < 12) return 'Bom dia'
  if (hour >= 12 && hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

export function HomeScreen({ name, workout, progress = emptyProgress, preview }: HomeProps) {
  return (
    <div className="space-y-7 sm:space-y-9">
      <div>
        {preview && <p className="mb-2 text-xs font-semibold text-text-secondary">Prévia com dados de exemplo</p>}
        <h1 className="text-[1.625rem] leading-tight font-bold tracking-tight sm:text-3xl">
          {greeting(new Date().getHours())}{name && <>, <span className="text-primary">{name}</span></>}
        </h1>
        <p className="mt-1.5 text-sm text-text-secondary sm:text-base">Pronto para o treino de hoje?</p>
      </div>
      <TodayWorkoutCard workout={workout} />
      <section id="progresso" aria-labelledby="progresso-titulo" className="scroll-mt-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 id="progresso-titulo" className="text-xl font-bold tracking-tight sm:text-2xl">Seu progresso</h2>
          <BottomSheet title="Seu progresso" trigger={<Button variant="ghost" className="px-1 font-semibold">Ver tudo</Button>}>
            <HomeProgress data={progress} />
            <p className="mt-3 text-sm text-text-secondary">
              {preview ? 'As métricas exibidas são exemplos.' : 'Seu histórico aparecerá aqui após o primeiro treino concluído.'}
            </p>
          </BottomSheet>
        </div>
        <HomeProgress data={progress} />
      </section>
      <section id="treinos" aria-labelledby="treinos-titulo" className="scroll-mt-3 space-y-3">
        <h2 id="treinos-titulo" className="text-xl font-bold tracking-tight sm:text-2xl">Treinos</h2>
        <ListRow title="Meus treinos" description={workout ? 'Gerencie seus treinos' : 'Nenhuma ficha cadastrada'}
          className="min-h-17" icon={<Dumbbell className="text-primary" aria-hidden="true" />}
          wrapAction={(trigger) => (
            <BottomSheet title="Meus treinos" trigger={trigger}>
              {workout ? <p className="text-sm"><strong>{workout.name}</strong> · {workout.exerciseCount} exercícios</p>
                : <p className="text-sm text-text-secondary">Suas fichas aparecerão aqui quando forem cadastradas.</p>}
            </BottomSheet>
          )} />
        <ListRow title="Evolução" description="Acompanhe seu progresso" href="#progresso"
          className="min-h-17" icon={<ChartNoAxesColumnIncreasing className="text-primary" aria-hidden="true" />} />
      </section>
    </div>
  )
}
