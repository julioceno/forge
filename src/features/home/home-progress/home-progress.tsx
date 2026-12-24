import { CalendarDays, Flame } from 'lucide-react'
import { Card } from '../../../components/forge/surfaces/card'

export type HomeProgressData = {
  monthlyWorkouts: number
  streakDays: number
  monthlyChange?: string
}

export function HomeProgress({ data }: { data: HomeProgressData }) {
  return (
    <Card className="px-3 py-4 sm:px-4">
      <dl className="grid grid-cols-2 divide-x divide-border">
        <div className="flex min-w-0 items-center gap-2 pr-2 sm:gap-3">
          <CalendarDays aria-hidden="true" className="size-6 shrink-0 text-text-secondary sm:size-7" />
          <div className="min-w-0">
            <dt className="text-xs text-text-secondary sm:text-sm">Treinos no mês</dt>
            <dd className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xl leading-tight font-bold sm:text-2xl">
              {data.monthlyWorkouts}
              {data.monthlyChange && <span className="rounded-md bg-primary-muted px-1.5 py-0.5 text-xs font-semibold text-primary">{data.monthlyChange}</span>}
            </dd>
          </div>
        </div>
        <div className="flex min-w-0 items-center gap-2 pl-2 sm:gap-3 sm:pl-4">
          <Flame aria-hidden="true" className="size-6 shrink-0 text-primary sm:size-7" />
          <div className="min-w-0">
            <dt className="text-xs text-text-secondary sm:text-sm">Sequência atual</dt>
            <dd className="mt-0.5 text-xl leading-tight font-bold sm:text-2xl">{data.streakDays} {data.streakDays === 1 ? 'dia' : 'dias'}</dd>
          </div>
        </div>
      </dl>
    </Card>
  )
}
