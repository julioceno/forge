import { Clock, Dumbbell, Layers, Trophy } from 'lucide-react'
import { ExercisePerformanceRow } from '../../../components/forge/analytics/exercise-performance-row'
import { MetricComparison } from '../../../components/forge/analytics/metric-comparison'
import { PersonalRecordCard } from '../../../components/forge/analytics/personal-record-card'
import { PreviousWorkoutSummary } from '../../../components/forge/analytics/previous-workout-summary'
import { MetricCard } from '../../../components/forge/surfaces/metric-card'
import { Example } from '../../layout/example'
import { Panel } from '../../layout/panel'

const exercises = [
  { exercise: 'Supino reto', description: 'Peitoral · 8 registros', value: '80 kg', comparison: '+5 kg' },
  { exercise: 'Remada curvada', description: 'Costas · 6 registros', value: '70 kg', comparison: '+10 kg' },
  { exercise: 'Agachamento livre', description: 'Quadríceps · 7 registros', value: '100 kg', comparison: '+15 kg' },
  { exercise: 'Tríceps pulley', description: 'Tríceps · 9 registros', value: '35 kg', comparison: '+5 kg' },
]

export function AnalyticsIndicators({ announce }: { announce: (message: string) => void }) {
  return (
    <Panel title="Grupo A — Indicadores e comparações" bare>
      <Example label="A01 — MetricCard">
        <div className="grid grid-cols-2 gap-2">
          <MetricCard compact icon={<Dumbbell aria-hidden="true" />} label="Treinos realizados" value={16}
            detail={<span className="text-primary">+4 em relação ao mês anterior</span>} />
          <MetricCard compact icon={<Clock aria-hidden="true" />} label="Tempo de treino" value="14h 32m" detail="Últimos 30 dias" />
          <MetricCard compact icon={<Layers aria-hidden="true" />} label="Séries realizadas" value={288} detail="Últimos 30 dias" />
          <MetricCard compact icon={<Trophy aria-hidden="true" />} label="Recordes pessoais" value={5} detail="Neste mês" />
          <MetricCard compact icon={<Dumbbell aria-hidden="true" />} label="Volume acumulado" value="123.456.789.012,50" unit="kg" />
        </div>
      </Example>
      <Example label="A02 — MetricComparison">
        <MetricComparison direction="up" tone="positive" value="+18%" description="Em relação ao mês anterior" />
        <MetricComparison direction="down" tone="negative" value="−12%" description="Em relação ao mês anterior" />
        <MetricComparison direction="unchanged" value="0%" description="Sem alteração no período" />
      </Example>
      <Example label="A03 — PersonalRecordCard">
        <PersonalRecordCard exercise="Supino reto" description="Novo recorde pessoal" value="80 kg" improvement="+5 kg" />
        <PersonalRecordCard exercise="Agachamento livre" description="Novo recorde pessoal" value="100 kg" improvement="+10 kg" />
        <PersonalRecordCard exercise="Remada curvada" description="Recorde de repetições" value="15 reps" improvement="+3 reps" />
      </Example>
      <Example label="A04 — ExercisePerformanceRow">
        {exercises.map((item) => <ExercisePerformanceRow key={item.exercise} {...item} onOpen={() => announce(item.exercise)} />)}
      </Example>
      <Example label="A05 — PreviousWorkoutSummary">
        <PreviousWorkoutSummary summary="75 kg · 10 repetições">
          <ol className="divide-y divide-border text-sm">
            <li className="py-2">Série 1 · 75 kg · 10 repetições</li>
            <li className="py-2">Série 2 · 75 kg · 8 repetições</li>
          </ol>
        </PreviousWorkoutSummary>
        <PreviousWorkoutSummary summary="Nenhum treino anterior" />
      </Example>
    </Panel>
  )
}
