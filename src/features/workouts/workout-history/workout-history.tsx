import { useSearchParams } from 'react-router'
import { FeedbackBanner } from '../../../components/forge/feedback/feedback-banner'
import { ClipboardPenLine } from 'lucide-react'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { useWorkout } from '../hooks/use-workout'
import { WorkoutHistoryList } from '../workout-history-list/workout-history-list'
import { WorkoutLinkRow } from '../workout-link-row/workout-link-row'

export function WorkoutHistory() {
  const [params] = useSearchParams()
  const { history, ready } = useWorkout()
  return (
    <div className="grid gap-4 pb-4">
      {params.has('excluido') && <FeedbackBanner variant="success" title="Treino excluído com sucesso" />}
      <h1 className="text-2xl font-bold">Histórico de treinos</h1>
      <WorkoutLinkRow to="/app/historico/novo" title="Registrar treino manualmente" icon={<ClipboardPenLine aria-hidden="true" />} accent />
      {!ready ? <LoadingRows label="Carregando histórico" /> : (
        history.length === 0 ? <p className="text-text-secondary">Nenhum treino registrado.</p> : (
          <WorkoutHistoryList history={history} />
        )
      )}
    </div>
  )
}

