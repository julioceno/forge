import { ActivityHeatmap } from '../../../../components/forge/analytics/activity-heatmap/activity-heatmap'
import { ChartCard } from '../../../../components/forge/analytics/chart-card'
import { StreakCard } from '../../../../components/forge/analytics/streak-card'
import { WeeklyActivity } from '../../../../components/forge/analytics/weekly-activity'
import { WeeklyGoalCard } from '../../../../components/forge/analytics/weekly-goal-card'
import { Example } from '../../../layout/example'
import { Panel } from '../../../layout/panel'
import { activityPeriods, weekdays } from '../activity-demo-data'
import { useActivityDemo } from './use-activity-demo'

export function AnalyticsConsistency({ announce }: { announce: (message: string) => void }) {
  const { period, day, changePeriod, openWorkouts } = useActivityDemo()
  const days = weekdays.map((name, index) => ({ name, label: name[0], active: index < 4 }))
  return (
    <Panel title="Grupo C — Constância e metas" bare>
      <Example label="C01 — WeeklyActivity">
        <WeeklyActivity total={4} days={days} />
        <WeeklyActivity total={0} days={days.map((entry) => ({ ...entry, active: false }))} />
      </Example>
      <Example label="C02 — ActivityHeatmap">
        <ActivityHeatmap periods={activityPeriods} value={period} onChange={changePeriod} onOpenWorkouts={openWorkouts} />
        {day && <ChartCard title="Treinos da data selecionada"
          description={new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(day.date))}>
          <ul className="space-y-1 text-sm">
            {day.workouts >= 1 && <li>Treino A · Peito e tríceps</li>}
            {day.workouts >= 2 && <li>Treino B · Costas e bíceps</li>}
          </ul>
        </ChartCard>}
      </Example>
      <Example label="C03 — StreakCard"><StreakCard current={4} longest={8} /></Example>
      <Example label="C04 — WeeklyGoalCard">
        <WeeklyGoalCard completed={4} target={5} />
        <WeeklyGoalCard completed={5} target={5} />
        <WeeklyGoalCard completed={0} onConfigure={() => announce('Definir meta semanal')} />
      </Example>
    </Panel>
  )
}
