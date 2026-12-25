import { InterfaceState } from '../../../components/forge/interface/interface-state'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { ExerciseFormScreen } from '../exercise-form-screen/exercise-form-screen'
import { useEditExerciseScreen } from './use-edit-exercise-screen'

export function EditExerciseScreen() {
  const { exercise, status, retry, back } = useEditExerciseScreen()

  if (status === 'loading') return <LoadingRows label="Carregando exercício" />
  if (status === 'error') return <InterfaceState variant="error" title="Não foi possível carregar o exercício"
    description="Tente novamente." action={{ label: 'Tentar novamente', onClick: retry }} />
  if (!exercise) return <InterfaceState variant="empty" title="Exercício não encontrado" description="Consulte os exercícios disponíveis na biblioteca."
    action={{ label: 'Voltar à biblioteca', onClick: back }} />

  return <ExerciseFormScreen key={exercise.id} exercise={exercise} />
}
