import { Clock, Dumbbell, Play } from 'lucide-react'
import type { ReactNode } from 'react'
import dumbbell from '../../../assets/home/workout-dumbbell.webp'
import { Button } from '../../../components/forge/actions/button'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { Card } from '../../../components/forge/surfaces/card'

export type TodayWorkout = {
  name: string
  exerciseCount: number
  durationMinutes?: number
}

export function TodayWorkoutCard({ workout, action }: { workout?: TodayWorkout; action?: ReactNode }) {
  return (
    <Card className="relative isolate overflow-hidden rounded-[1.25rem] border-forest-dark/65 bg-background p-4 sm:p-5">
      <img src={dumbbell} alt="" draggable={false} fetchPriority="high"
        className="tap-control pointer-events-none absolute inset-0 -z-20 size-full object-cover object-[center_58%]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-r from-background/95 via-background/65 to-background/10" />
      <p className="text-sm text-text-secondary sm:text-base">Treino de hoje</p>
      <h2 className="mt-2 text-2xl leading-tight font-bold sm:text-3xl">{workout?.name ?? 'Nenhuma ficha disponível'}</h2>
      {workout ? (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          {workout.durationMinutes !== undefined && <span className="flex items-center gap-1.5"><Clock className="size-4 text-text-secondary" aria-hidden="true" />~ {workout.durationMinutes} min</span>}
          <span className="flex items-center gap-1.5"><Dumbbell className="size-4 text-text-secondary" aria-hidden="true" />{workout.exerciseCount} {workout.exerciseCount === 1 ? 'exercício' : 'exercícios'}</span>
        </div>
      ) : <p className="mt-2 max-w-56 text-sm text-text-secondary">Uma ficha cadastrada aparecerá aqui para você iniciar o treino.</p>}
      <div className="mt-6">
        {action ?? (workout ? (
          <BottomSheet title={workout.name}
            trigger={<Button className="w-full" icon={<Play fill="currentColor" aria-hidden="true" />}>Iniciar treino</Button>}>
            <p className="text-sm text-text-secondary">Esta ficha faz parte da prévia da tela. Aqui você pode conferir os dados do treino.</p>
            <p className="mt-3 font-semibold">{workout.exerciseCount} {workout.exerciseCount === 1 ? 'exercício' : 'exercícios'}{workout.durationMinutes !== undefined && ` · ~ ${workout.durationMinutes} min`}</p>
          </BottomSheet>
        ) : <Button variant="secondary" disabled className="w-full" icon={<Play aria-hidden="true" />}>Iniciar treino</Button>)}
      </div>
    </Card>
  )
}
