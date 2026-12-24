import { Button } from '../../../components/forge/actions/button'
import { ConfirmationDialog } from '../../../components/forge/feedback/confirmation-dialog'
import { CalendarDays,House,Pencil } from 'lucide-react'
import { FeedbackBanner } from '../../../components/forge/feedback/feedback-banner'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { WorkoutLinkRow } from '../workout-link-row/workout-link-row'
import { WorkoutSummary } from '../workout-summary/workout-summary'

import { useWorkoutHistoryDetails } from './use-workout-history-details'

export function WorkoutHistoryDetails() {
  const { ready, record, saved, deleteRecord } = useWorkoutHistoryDetails()
  if (!ready) return <LoadingRows label="Carregando treino" />
  if (!record) return <p>Treino indisponível.</p>
  return (
    <div className="grid gap-4">
      {saved && <FeedbackBanner variant="success" title="Treino salvo com sucesso" />}
      <WorkoutSummary {...record} />
      {record.notes && <p className="text-sm text-text-secondary">{record.notes}</p>}
      <nav aria-label="Ações do treino salvo" className="grid gap-2">
        <WorkoutLinkRow to="editar" title="Editar registros" icon={<Pencil aria-hidden="true" />} accent />
        <WorkoutLinkRow to="/app/historico" title="Voltar ao histórico" icon={<CalendarDays aria-hidden="true" />} />
        <WorkoutLinkRow to="/app" title="Voltar ao início" icon={<House aria-hidden="true" />} />
        <ConfirmationDialog title="Excluir treino?" description="Este treino será removido do histórico."
          destructive confirmLabel="Excluir" trigger={<Button variant="destructive">Excluir treino</Button>}
          onConfirm={deleteRecord} />
      </nav>
    </div>
  )
}

