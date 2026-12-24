import { ChevronLeft } from 'lucide-react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { EquipmentIcon } from '../../../components/forge/exercise/equipment-icon'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { InterfaceState } from '../../../components/forge/interface/interface-state'
import { Card } from '../../../components/forge/surfaces/card'
import { IconTile } from '../../../components/forge/surfaces/icon-tile'
import { useExerciseLibrary } from '../hooks/use-exercise-library'

export function ExerciseDetailsScreen() {
  const { exerciseId } = useParams()
  const { exercises, status, retry } = useExerciseLibrary()
  const navigate = useNavigate()
  const location = useLocation()
  const exercise = exercises.find((item) => item.id === exerciseId)
  function back() {
    if (location.state?.fromExerciseList) void navigate(-1)
    else void navigate('/app/exercicios', { replace: true })
  }
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <IconButton variant="ghost" className="-ml-2 text-text-primary" icon={<ChevronLeft aria-hidden="true" />} aria-label="Voltar à biblioteca" onClick={back} />
        <h1 className="text-2xl font-bold tracking-tight">{exercise?.name ?? 'Exercício'}</h1>
      </div>
      {exercise ? <Card className="flex items-start gap-3">
        <IconTile accent><EquipmentIcon equipment={exercise.equipment} /></IconTile>
        <dl className="grid grid-cols-2 gap-4">
          <div><dt className="text-sm text-text-secondary">Grupo muscular</dt><dd className="font-semibold">{exercise.muscle}</dd></div>
          <div><dt className="text-sm text-text-secondary">Equipamento</dt><dd className="font-semibold">{exercise.equipment}</dd></div>
        </dl>
      </Card> : status === 'loading' ? <LoadingRows label="Carregando exercício" />
        : status === 'error' ? <InterfaceState variant="error" title="Não foi possível carregar o exercício"
          description="Tente novamente." action={{ label: 'Tentar novamente', onClick: retry }} />
          : <InterfaceState variant="empty" title="Exercício não encontrado" description="Consulte os exercícios disponíveis na biblioteca."
            action={{ label: 'Voltar à biblioteca', onClick: back }} />}
    </div>
  )
}
