import { ChartNoAxesCombined } from 'lucide-react'
import { ChartCard } from '../../../../components/forge/analytics/chart-card'
import { HorizontalBarChart } from '../../../../components/forge/analytics/horizontal-bar-chart/horizontal-bar-chart'
import { PeriodSelector } from '../../../../components/forge/analytics/period-selector'
import { ProgressLineChart } from '../../../../components/forge/analytics/progress-line-chart'
import { VerticalBarChart } from '../../../../components/forge/analytics/vertical-bar-chart'
import { Example } from '../../../layout/example'
import { Panel } from '../../../layout/panel'
import { useAnalyticsChartDemo } from './use-analytics-chart-demo'

const periods = [
  { value: '7', label: '7 dias' }, { value: '30', label: '30 dias' },
  { value: '90', label: '90 dias' }, { value: 'all', label: 'Tudo' },
]
const load = [
  { label: '24 nov', value: 40 }, { label: '29 nov', value: 50 }, { label: '3 dez', value: 50 },
  { label: '8 dez', value: 60 }, { label: '13 dez', value: 70 }, { label: '19 dez', value: 70 }, { label: '24 dez', value: 80 },
]
const volume = [9, 13, 11, 19].map((value, index) => ({ label: `Sem ${index + 1}`, value }))
const distribution = [
  { label: 'Peitoral', value: 16 }, { label: 'Costas', value: 12 }, { label: 'Quadríceps', value: 8 },
  { label: 'Ombros', value: 6 }, { label: 'Bíceps', value: 4 },
]
const tooltipData = [
  { label: '24 nov', value: 40 }, { label: '1 dez', value: 50 }, { label: '8 dez', value: 60 },
  { label: '15 dez', value: 70 }, { label: '24 dez', value: 80 },
]
const dates = ['24/11', '01/12', '08/12', '15/12', '24/12'].map((label, index) => ({ value: String(index), label }))

export function AnalyticsCharts() {
  const { period, setPeriod, point, setPoint } = useAnalyticsChartDemo()
  const periodLabel = periods.find(({ value }) => value === period)?.label
  const data = period === '7' ? load.slice(-2) : load
  return (
    <Panel title="Grupo B — Gráficos" bare>
      <Example label="B01 — ChartCard">
        <ChartCard title="Título do gráfico" value={80} unit="kg" description="Informação complementar opcional" filter="30 dias">
          <div className="grid min-h-28 content-center justify-items-center rounded-xl bg-surface-elevated text-xs text-text-secondary">
            <ChartNoAxesCombined aria-hidden="true" className="size-6 text-text-muted" />
            Área de renderização do gráfico
          </div>
        </ChartCard>
      </Example>
      <Example label="B02 — ProgressLineChart">
        <ChartCard title="Progressão de carga" value={data.at(-1)?.value} unit="kg" filter={periodLabel}>
          <ProgressLineChart key={period} label="Progressão de carga" data={data} unit="kg" />
        </ChartCard>
        <ChartCard title="Um único registro" value={40} unit="kg">
          <ProgressLineChart label="Progressão com um registro" data={load.slice(0, 1)} unit="kg" />
        </ChartCard>
      </Example>
      <Example label="B03 — VerticalBarChart">
        <ChartCard title="Volume semanal"><VerticalBarChart label="Volume semanal" data={volume} unit="séries" /></ChartCard>
      </Example>
      <Example label="B04 — HorizontalBarChart">
        <ChartCard title="Distribuição muscular"><HorizontalBarChart label="Séries por grupo muscular" data={distribution} unit="séries" /></ChartCard>
      </Example>
      <Example label="B05 — ChartTooltip">
        <ChartCard title="Progressão de carga">
          <ProgressLineChart key={point} label="Progressão de carga com detalhes" data={tooltipData} unit="kg" initialIndex={Number(point)} />
          <PeriodSelector label="Data do tooltip" options={dates} value={point} onChange={setPoint} />
        </ChartCard>
      </Example>
      <Example label="B06 — PeriodSelector">
        <PeriodSelector label="Período de análise" options={periods} value={period} onChange={setPeriod} />
      </Example>
    </Panel>
  )
}
