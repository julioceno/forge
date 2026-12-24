import { InterfaceState } from '../../../components/forge/interface/interface-state'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { RoutineEditorScreen } from '../routine-editor-screen/routine-editor-screen'
import { useEditRoutineScreen } from './use-edit-routine-screen'

export function EditRoutineScreen() {
  const { status, retry, routine, back } = useEditRoutineScreen()

  if (status === 'loading') return <LoadingRows label="Carregando ficha" />
  if (status === 'error') return <InterfaceState variant="error" title="Não foi possível carregar a ficha"
    description="Tente novamente." action={{ label: 'Tentar novamente', onClick: retry }} />
  if (!routine) return <InterfaceState variant="empty" title="Ficha não encontrada" description="Consulte as fichas disponíveis na lista."
    action={{ label: 'Voltar para minhas fichas', onClick: back }} />

  return <RoutineEditorScreen key={routine.id} routine={routine} />
}
