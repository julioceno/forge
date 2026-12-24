import { useAppNavigate } from '../../../app/use-app-navigate'
import { useParams, useSearchParams } from 'react-router'
import { useWorkout } from '../hooks/use-workout'

export function useWorkoutHistoryDetails() {
  const navigate = useAppNavigate()
  const { id } = useParams()
  const [params] = useSearchParams()
  const { ready, history, removeRecord } = useWorkout()
  const record = history.find((item) => item.id === id)

  async function deleteRecord() {
    if (!record) return
    await removeRecord(record.id)
    void navigate('/app/historico?excluido=1', { replace: true })
  }

  return { ready, record, saved: params.has('salvo'), deleteRecord }
}
