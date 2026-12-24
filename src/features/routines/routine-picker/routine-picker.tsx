import { Check, Dumbbell, Square } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '../../../components/forge/actions/button'
import { EquipmentIcon } from '../../../components/forge/exercise/equipment-icon'
import { InterfaceState } from '../../../components/forge/interface/interface-state'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { IconTile } from '../../../components/forge/surfaces/icon-tile'
import { ExerciseSearch } from '../../exercises/exercise-search/exercise-search'
import { useRoutinePicker } from './use-routine-picker'

export function RoutinePicker({ existing, onAdd }: { existing: ReadonlySet<string>; onAdd: (ids: string[]) => void }) {
  const {
    status, retry, query, group, setQuery, setGroup, selected, items, hasExercises,
    clearFilters, toggle,
  } = useRoutinePicker(existing)

  return <>
    <div className="space-y-3">
      <ExerciseSearch query={query} group={group} onQuery={setQuery} onGroup={setGroup} />
    </div>
    {status === 'loading' ? <LoadingRows label="Carregando exercícios" />
      : status === 'error' ? <InterfaceState variant="error" title="Não foi possível carregar os exercícios"
        description="Tente abrir a biblioteca novamente." action={{ label: 'Tentar novamente', onClick: retry }} />
      : !hasExercises ? <div className="space-y-3">
        <InterfaceState
          variant="empty"
          title="Nenhum exercício cadastrado"
          description="Cadastre um exercício na biblioteca para montar sua ficha."
        />
        <Link viewTransition
          className="tap-control inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary"
          to="/app/exercicios"
        >
          <Dumbbell aria-hidden="true" size={18} /> Ir à biblioteca
        </Link>
      </div>
      : items.length === 0 ? <InterfaceState variant="empty" title="Nenhum exercício encontrado" description="Tente outra busca ou limpe os filtros."
        action={{ label: 'Limpar filtros', onClick: clearFilters }} />
      : <ul className="grid gap-2">
        {items.map(({ exercise, added, checked }) => (
          <li key={exercise.id}>
            <Button
              variant="secondary"
              aria-pressed={checked}
              disabled={added}
              className="w-full justify-start px-3 py-2 text-left whitespace-normal aria-pressed:border-primary aria-pressed:bg-primary-muted"
              onClick={() => toggle(exercise.id)}
            >
              <IconTile><EquipmentIcon equipment={exercise.equipment} /></IconTile>
              <span className="min-w-0 flex-1 wrap-anywhere">
                <span className="block font-bold">{exercise.name}</span>
                <span className="block text-xs font-normal text-text-secondary">{exercise.muscle} · {exercise.equipment}{added && ' · Na ficha'}</span>
              </span>
              {checked ? <Check aria-hidden="true" className="rounded bg-primary p-0.5 text-text-on-primary" />
                : <Square aria-hidden="true" className="text-text-secondary" />}
            </Button>
          </li>
        ))}
      </ul>}
    <div className="sticky bottom-0 z-10 mt-auto bg-background py-2">
      <Button
        className="w-full"
        disabled={status !== 'ready' || selected.length === 0}
        onClick={() => onAdd(selected)}
      >
        Adicionar selecionados ({selected.length})
      </Button>
    </div>
  </>
}
