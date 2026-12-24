import { Trophy } from 'lucide-react'
import { Link } from 'react-router'
import { AnalyticsEmptyState } from '../../../components/forge/analytics/analytics-empty-state'
import { PersonalRecordCard } from '../../../components/forge/analytics/personal-record-card'
import { Card } from '../../../components/forge/surfaces/card'
import { useWorkout } from '../../workouts/hooks/use-workout'
import { personalRecords } from '../model/analytics'

const format = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
export function PersonalRecords() {
  const { history } = useWorkout()
  const records = personalRecords(history)
  return <div className="space-y-3 pb-4">
    <Link viewTransition to="/app/evolucao" className="text-sm text-primary">‹ Voltar</Link>
    <h1 className="text-xl font-bold">Recordes pessoais</h1>
    <Card className="border-0"><Trophy className="size-5 text-primary" /><p className="text-3xl font-bold">{records.length}</p><p className="text-xs text-text-secondary">Recordes conquistados</p></Card>
    {records.length ? records.map((record, index) => (
      <Link viewTransition key={`${record.recordId}-${record.kind}-${index}`} to={`/app/evolucao/exercicio/${record.exerciseId}`} className="block">
        <PersonalRecordCard exercise={record.name} description={`${new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' }).format(record.at)} · ${record.kind}`}
          value={`${format.format(record.value)} ${record.unit}`} improvement={record.improvement ? `+${format.format(record.improvement)} ${record.unit}` : undefined} />
      </Link>
    )) : <AnalyticsEmptyState title="Sua evolução começa aqui" description="Conclua treinos para conquistar seus primeiros recordes." />}
  </div>
}
