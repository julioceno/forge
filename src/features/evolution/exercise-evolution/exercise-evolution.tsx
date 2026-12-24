import { Link } from 'react-router'
import { ChartCard } from '../../../components/forge/analytics/chart-card'
import { PersonalRecordCard } from '../../../components/forge/analytics/personal-record-card'
import { PeriodSelector } from '../../../components/forge/analytics/period-selector'
import { ProgressLineChart } from '../../../components/forge/analytics/progress-line-chart'
import { MetricCard } from '../../../components/forge/surfaces/metric-card'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { useExerciseEvolution } from './use-exercise-evolution'

const options = [{ value: 'load', label: 'Carga' }, { value: 'volume', label: 'Volume' }, { value: 'reps', label: 'Repetições' }]
const format = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
const date = (time: number) => new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' }).format(time)

export function ExerciseEvolution() {
  const { ready, exercise, metrics, records, indicator, setIndicator } = useExerciseEvolution()
  if (!ready) return <LoadingRows label="Carregando desempenho" />
  if (!exercise) return <p className="text-text-secondary">Exercício sem histórico.</p>
  const max = Math.max(0, ...metrics.map((item) => item.load))
  const latest = metrics.at(-1)
  const label = options.find((option) => option.value === indicator)?.label ?? 'Carga'
  const data = metrics.map((item) => ({ label: date(item.record.performedAt), value: item[indicator as 'load' | 'volume' | 'reps'] }))
  return (
    <div className="space-y-4 pb-4">
      <Link viewTransition to="/app/evolucao?aba=exercicios" className="text-sm text-primary">‹ Voltar</Link>
      <h1 className="text-2xl font-bold">{exercise.name}</h1>
      <p className="text-sm text-text-secondary">{exercise.muscle} · {exercise.equipment}</p>
      <div className="grid grid-cols-2 gap-2">
        <MetricCard compact icon={<span>kg</span>} label="Maior carga" value={format.format(max)} unit="kg" />
        <MetricCard compact icon={<span>✓</span>} label="Treinos realizados" value={metrics.length}
          detail={`${metrics.reduce((sum, item) => sum + item.sets, 0)} séries concluídas`} />
      </div>
      <PeriodSelector label="Indicador do exercício" options={options} value={indicator} onChange={setIndicator} />
      <ChartCard title={`Progressão de ${label.toLowerCase()}`} value={latest ? format.format(latest[indicator as 'load' | 'volume' | 'reps']) : 0}
        unit={indicator === 'reps' ? 'reps' : 'kg'}>
        <ProgressLineChart data={data} label={label} unit={indicator === 'reps' ? 'reps' : 'kg'} />
      </ChartCard>
      {records.length > 0 && <section className="space-y-2">
        <h2 className="text-sm font-semibold">Recorde pessoal</h2>
        <PersonalRecordCard exercise={records[0].kind} description={date(records[0].at)}
          value={`${format.format(records[0].value)} ${records[0].unit}`} />
      </section>}
      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Últimas execuções</h2>
        {metrics.toReversed().map((item) => (
          <Link viewTransition key={item.record.id} to={`/app/historico/${item.record.id}`}
            className="flex min-h-12 items-center justify-between rounded-control bg-surface px-3 text-sm">
            <span>{date(item.record.performedAt)}<small className="block text-text-secondary">{item.sets} séries · {item.reps} reps</small></span>
            <strong>{format.format(item.load)} kg ›</strong>
          </Link>
        ))}
      </section>
    </div>
  )
}
