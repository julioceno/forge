import { useState } from 'react'
import { Link } from 'react-router'
import { AnalyticsEmptyState } from '../../../components/forge/analytics/analytics-empty-state'
import { ChartCard } from '../../../components/forge/analytics/chart-card'
import { HorizontalBarChart } from '../../../components/forge/analytics/horizontal-bar-chart/horizontal-bar-chart'
import { PeriodSelector } from '../../../components/forge/analytics/period-selector'
import { useWorkout } from '../../workouts/hooks/use-workout'
import { muscleDistribution, periodHistory } from '../model/analytics'

const options = [{ value: '7', label: '7 dias' }, { value: '30', label: '30 dias' }, { value: '90', label: '90 dias' }]
export function MuscleDistribution() {
  const { history } = useWorkout()
  const [period, setPeriod] = useState('30')
  const data = muscleDistribution(periodHistory(history, Number(period)))
  return <div className="space-y-4 pb-4">
    <Link viewTransition to="/app/evolucao" className="text-sm text-primary">‹ Voltar</Link>
    <h1 className="text-xl font-bold">Distribuição muscular</h1>
    <PeriodSelector label="Período da distribuição" options={options} value={period} onChange={setPeriod} />
    <ChartCard title="Total de séries concluídas" value={data.reduce((sum, item) => sum + item.value, 0)}>
      {data.length ? <HorizontalBarChart data={data} label="Distribuição muscular" unit="séries" />
        : <AnalyticsEmptyState title="Sem séries neste período" description="Conclua séries para ver a distribuição muscular." />}
    </ChartCard>
    <p className="text-xs text-text-secondary">Distribuição baseada no grupo muscular principal dos exercícios realizados.</p>
  </div>
}
