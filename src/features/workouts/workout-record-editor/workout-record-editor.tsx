import { useParams } from 'react-router'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { useWorkout } from '../hooks/use-workout'
import { RecordEditor } from '../record-editor/record-editor'

export function WorkoutRecordEditor() {
  const { id } = useParams()
  const { history, ready } = useWorkout()
  const record = history.find((item) => item.id === id)
  if (!ready) return <LoadingRows label="Carregando registro" />
  if (id && !record) return <p>Treino indisponível.</p>
  return <RecordEditor key={id ?? 'manual'} record={record} />
}
