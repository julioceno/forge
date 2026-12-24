import { CalendarDays,House,Pencil } from 'lucide-react'
import { useParams,useSearchParams } from 'react-router'
import { FeedbackBanner } from '../../../components/forge/feedback/feedback-banner'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { useWorkout } from '../hooks/use-workout'
import { WorkoutLinkRow } from '../workout-link-row/workout-link-row'
import { WorkoutSummary } from '../workout-summary/workout-summary'

export function WorkoutHistoryDetails() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { ready, history } = useWorkout()
  const record = history.find((item) => item.id === id)
  if (!ready) return <LoadingRows label="Carregando treino" />
  if (!record) return <p>Treino indisponível.</p>
  return (
    <div className="grid gap-4">
      {params.has('salvo') && <FeedbackBanner variant="success" title="Treino salvo com sucesso" />}
      <WorkoutSummary {...record} />
      {record.notes && <p className="text-sm text-text-secondary">{record.notes}</p>}
      <nav aria-label="Ações do treino salvo" className="grid gap-2">
        <WorkoutLinkRow to="editar" title="Editar registros" icon={<Pencil aria-hidden="true" />} accent />
        <WorkoutLinkRow to="/app/historico" title="Voltar ao histórico" icon={<CalendarDays aria-hidden="true" />} />
        <WorkoutLinkRow to="/app" title="Voltar ao início" icon={<House aria-hidden="true" />} />
      </nav>
    </div>
  )
}

