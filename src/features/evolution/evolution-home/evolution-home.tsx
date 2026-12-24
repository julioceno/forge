import { useAppNavigate } from '../../../app/use-app-navigate'
import { muscles } from '../../exercises/exercise-schema'
import { WeeklyGoalCard } from '../../../components/forge/analytics/weekly-goal-card'
import { CalendarDays, Clock, Dumbbell, Layers, Trophy, Weight } from 'lucide-react'
import { Link } from 'react-router'
import { AnalyticsEmptyState } from '../../../components/forge/analytics/analytics-empty-state'
import { AnalyticsNavigationRow } from '../../../components/forge/analytics/analytics-navigation-row'
import { ChartCard } from '../../../components/forge/analytics/chart-card'
import { ExercisePerformanceRow } from '../../../components/forge/analytics/exercise-performance-row'
import { PeriodSelector } from '../../../components/forge/analytics/period-selector'
import { VerticalBarChart } from '../../../components/forge/analytics/vertical-bar-chart'
import { WeeklyActivity } from '../../../components/forge/analytics/weekly-activity'
import { MetricCard } from '../../../components/forge/surfaces/metric-card'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { WorkoutHistoryList } from '../../workouts/workout-history-list/workout-history-list'
import { exerciseSessions, exerciseMetrics } from '../model/analytics'
import { useEvolutionHome } from './use-evolution-home'

const tabs = [{ value: 'visao', label: 'Visão geral' }, { value: 'exercicios', label: 'Exercícios' }, { value: 'historico', label: 'Histórico' }]
const periods = [{ value: '7', label: '7 dias' }, { value: '30', label: '30 dias' }, { value: '90', label: '90 dias' }]
const names = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo']
const format = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

export function EvolutionHome() {
  const state = useEvolutionHome()
  const navigate = useAppNavigate()
  const { history, ready, tab, period, stats, metrics, records, weeks, changeTab, changePeriod, query, setQuery, muscle, setMuscle, weeklyTarget } = state
  const now = new Date()
  const days = names.map((name, index) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) + index)
    return { name, label: name[0], active: stats.days.has([date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')) }
  })
  const exerciseIds = [...new Set(history.flatMap((record) => record.exercises.map((exercise) => exercise.exerciseId)))]
  return (
    <div className="space-y-4 pb-4">
      <h1 className="text-2xl font-bold">Evolução</h1>
      <PeriodSelector label="Áreas da evolução" options={tabs} value={tab} onChange={changeTab} />
      {!ready ? <LoadingRows label="Carregando evolução" /> : tab === 'historico' ? (
        <section key="historico" className="forge-local-enter space-y-3">
          <Link viewTransition className="text-sm font-semibold text-primary" to="/app/historico/novo">Registrar treino manualmente</Link>
          {history.length ? <WorkoutHistoryList history={history} /> : <AnalyticsEmptyState title="Nenhum treino registrado" description="Seus treinos concluídos aparecerão aqui." />}
        </section>
      ) : tab === 'exercicios' ? (
        <section key="exercicios" className="forge-local-enter space-y-2">
          <input type="search" aria-label="Pesquisar exercícios" placeholder="Pesquisar exercícios"
            value={query} onChange={(event) => setQuery(event.target.value)}
            className="min-h-12 w-full rounded-control bg-surface px-3 text-sm" />
          <select aria-label="Grupo muscular" value={muscle} onChange={(event) => setMuscle(event.target.value)}
            className="min-h-12 w-full rounded-control bg-surface px-3 text-sm">
            <option>Todos</option>{muscles.map((name) => <option key={name}>{name}</option>)}
          </select>
          {exerciseIds.length ? exerciseIds.map((id) => {
            const sessions = exerciseSessions(history, id)
            const latest = sessions.at(-1)
            if (!latest || (muscle !== 'Todos' && latest.exercise.muscle !== muscle) || !latest.exercise.name.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR'))) return null
            const max = Math.max(...sessions.map(({ exercise }) => exerciseMetrics(exercise).load))
            return <ExercisePerformanceRow key={id} exercise={latest.exercise.name} description={`${latest.exercise.muscle} · ${sessions.length} registros`}
              equipment={latest.exercise.equipment} value={`${format.format(max)} kg`}
              onOpen={() => navigate(`/app/evolucao/exercicio/${id}`)} />
          }) : <AnalyticsEmptyState title="Sua evolução começa aqui" description="Conclua séries para acompanhar o desempenho de cada exercício." />}
        </section>
      ) : (
        <section key="visao" className="forge-local-enter space-y-4">
          <Link viewTransition to="/app/evolucao/constancia" className="block rounded-panel bg-surface p-3">
            <p className="text-lg font-bold text-primary">{stats.current} {stats.current === 1 ? 'semana' : 'semanas'}</p>
            <p className="text-xs text-text-secondary">Treinando consecutivamente</p>
          </Link>
          <WeeklyActivity total={stats.thisWeek} days={days} />
          {weeklyTarget && <Link viewTransition to="/app/evolucao/constancia" className="block"><WeeklyGoalCard completed={stats.thisWeek} target={weeklyTarget} /></Link>}
          <h2 className="text-sm font-semibold">Desempenho</h2>
          <PeriodSelector label="Período do desempenho" options={periods} value={String(period)} onChange={changePeriod} />
          <div className="grid grid-cols-2 gap-1.5">
            <MetricCard compact icon={<Dumbbell />} label="Treinos" value={metrics.workouts} />
            <MetricCard compact icon={<Clock />} label="Tempo de treino" value={`${Math.floor(metrics.duration / 3600000)}h ${Math.floor(metrics.duration / 60000) % 60}m`} />
            <MetricCard compact icon={<Layers />} label="Séries realizadas" value={metrics.sets} />
            <MetricCard compact icon={<Trophy />} label="Recordes pessoais" value={records.length} />
          </div>
          <ChartCard title="Volume de treino" value={format.format(metrics.volume)} unit="kg">
            {metrics.workouts ? <VerticalBarChart data={weeks} label="Volume de treino" unit="kg" />
              : <AnalyticsEmptyState title="Sem dados neste período" description="Conclua um treino para acompanhar seu volume." />}
          </ChartCard>
          <h2 className="text-sm font-semibold">Explore seus resultados</h2>
          <AnalyticsNavigationRow href="/app/evolucao/recordes" title="Recordes pessoais" description="Suas melhores marcas" icon={<Trophy />} />
          <AnalyticsNavigationRow href="/app/evolucao/distribuicao" title="Distribuição muscular" description="Séries por grupo muscular" icon={<Dumbbell />} />
          <AnalyticsNavigationRow href="/app/evolucao/constancia" title="Constância" description="Histórico de frequência" icon={<CalendarDays />} />
          <AnalyticsNavigationRow href="/app/evolucao/peso" title="Peso corporal" description="Histórico de medições" icon={<Weight />} />
        </section>
      )}
    </div>
  )
}
