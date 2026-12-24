import { ChevronDown, Dumbbell, Flame } from 'lucide-react'
import { useState } from 'react'
import { ConsistencyCalendar } from '../../../components/forge/progress/consistency-calendar'
import { ProgressChart } from '../../../components/forge/progress/progress-chart'
import { WeeklyGoal } from '../../../components/forge/progress/weekly-goal'
import { MetricCard } from '../../../components/forge/surfaces/metric-card'

const weights = [3000, 3300, 3780, 4230].map((value, index) => ({ label: `Sem ${index + 1}`, value }))
const volume = [60, 74, 89, 109].map((value, index) => ({ label: `Sem ${index + 1}`, value }))

export function Progress() {
  const [weeks, setWeeks] = useState(4)
  return (
    <div data-cy="progress-examples" className="grid gap-3 md:grid-cols-2">
      <div className="grid grid-cols-2 gap-2 md:col-span-2 md:gap-3">
        <MetricCard icon={<Dumbbell aria-hidden="true" />} label="Treinos no mês" value="12" detail={<span className="inline-block rounded-lg bg-primary-muted px-2 py-1 font-bold text-primary">+20%</span>} horizontal />
        <MetricCard icon={<Flame aria-hidden="true" />} label="Sequência atual" value="4 dias" detail="Melhor: 7 dias" horizontal />
      </div>
      <div className="md:col-span-2">
        <ProgressChart title="Progressão de carga" description="Carga total por treino (kg)" data={weights.slice(-weeks)} ticks={[2500, 3000, 3500, 4000, 4500]} unit="kg"
          control={<label className="relative">
            <span className="sr-only">Período da progressão de carga</span>
            <select value={weeks} onChange={(event) => setWeeks(Number(event.target.value))}
              className="tap-control min-h-11 appearance-none rounded-control border border-control-border bg-surface-elevated pr-9 pl-3 text-sm">
              <option value={4}>4 semanas</option><option value={2}>2 semanas</option>
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2" />
          </label>} />
      </div>
      <ProgressChart title="Volume semanal" description="Séries totais por semana" variant="bar" data={volume} ticks={[0, 20, 40, 60, 80, 100, 120]} unit="séries" />
      <ConsistencyCalendar year={2027} month={3} days={[2, 4, 5, 9, 11, 12, 16, 18, 20, 23, 25, 26, 30]} />
      <div className="md:col-span-2"><WeeklyGoal completed={2} target={3} /></div>
    </div>
  )
}
