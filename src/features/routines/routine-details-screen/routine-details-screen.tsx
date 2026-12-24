import { ChevronLeft, Pencil } from 'lucide-react'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { EquipmentIcon } from '../../../components/forge/exercise/equipment-icon'
import { InterfaceState } from '../../../components/forge/interface/interface-state'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { Card } from '../../../components/forge/surfaces/card'
import { IconTile } from '../../../components/forge/surfaces/icon-tile'
import { StartWorkoutButton } from '../../workouts/start-workout-button/start-workout-button'
import { useRoutineDetails } from './use-routine-details'

export function RoutineDetailsScreen() {
  const { routine, status, retry, items, back, edit } = useRoutineDetails()

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <IconButton
          variant="ghost"
          className="-ml-2 text-text-primary"
          icon={<ChevronLeft aria-hidden="true" />}
          aria-label="Voltar para minhas fichas"
          onClick={back}
        />
        <h1 className="min-w-0 wrap-break-word text-2xl font-bold tracking-tight">{routine?.name ?? 'Ficha'}</h1>
        {routine && status === 'ready' && <IconButton variant="secondary" className="ml-auto" aria-label="Editar ficha"
          icon={<Pencil aria-hidden="true" />} onClick={edit} />}
      </div>
      {status === 'loading' ? <LoadingRows label="Carregando ficha" />
        : status === 'error' ? <InterfaceState variant="error" title="Não foi possível carregar a ficha"
          description="Tente novamente." action={{ label: 'Tentar novamente', onClick: retry }} />
          : routine ? <>
            {routine.description && <p className="text-sm whitespace-pre-wrap text-text-secondary">{routine.description}</p>}
            <ol className="grid gap-2" aria-label="Exercícios da ficha">
              {items.map(({ exercise, reps, ...item }, index) => (
                <li key={item.exerciseId}>
                  <Card className="flex items-start gap-3 p-3">
                    <span className="rounded-lg bg-border px-2 py-1 text-xs font-bold">{index + 1}</span>
                    {exercise && <IconTile accent><EquipmentIcon equipment={exercise.equipment} /></IconTile>}
                    <div className="min-w-0">
                      <p className="wrap-break-word font-bold">{exercise?.name ?? 'Exercício indisponível'}</p>
                      <p className="text-sm text-text-secondary">{item.sets} {item.sets === 1 ? 'série' : 'séries'} · {reps} reps
                        {item.weightKg !== undefined && ` · ${item.weightKg.toLocaleString('pt-BR')} kg`}
                        {item.restSeconds !== undefined && ` · ${item.restSeconds} s de descanso`}</p>
                    </div>
                  </Card>
                </li>
              ))}
            </ol>
            <StartWorkoutButton routine={routine} className="w-full" />
          </> : <InterfaceState variant="empty" title="Ficha não encontrada" description="Consulte as fichas disponíveis na lista."
            action={{ label: 'Voltar para minhas fichas', onClick: back }} />}
    </div>
  )
}
