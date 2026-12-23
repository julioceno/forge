import { Plus, Search } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Button } from '../../components/forge/actions/button'
import { EquipmentIcon } from '../../components/forge/exercise/equipment-icon'
import { FeedbackBanner } from '../../components/forge/feedback/feedback-banner'
import { Input } from '../../components/forge/fields/input'
import { InterfaceState } from '../../components/forge/interface/interface-state'
import { LoadingRows } from '../../components/forge/interface/loading-rows'
import { FilterChip } from '../../components/forge/selection/filter-chip'
import { Card } from '../../components/forge/surfaces/card'
import { ListRow } from '../../components/forge/surfaces/list-row'
import { useExerciseLibrary } from './exercise-library-layout'
import { muscles, normalizeExerciseName } from './exercise-schema'

const legs = ['Quadríceps', 'Posteriores de coxa', 'Glúteos', 'Panturrilhas']
const groups = [
  { value: '', label: 'Todos' },
  { value: 'Peitoral', label: 'Peito' },
  { value: 'Costas', label: 'Costas' },
  { value: 'Pernas', label: 'Pernas' },
  { value: 'Ombros', label: 'Ombros' },
  ...muscles.filter((muscle) => !['Peitoral', 'Costas', 'Ombros'].includes(muscle)).map((muscle) => ({
    value: muscle, label: muscle,
  })),
]

export function ExerciseLibraryScreen() {
  const { exercises, status, retry, savedId, dismissSaved } = useExerciseLibrary()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const handledSave = useRef<string | undefined>(undefined)
  const query = params.get('q') ?? ''
  const group = groups.find((option) => option.value === params.get('grupo'))?.value ?? ''
  const normalized = normalizeExerciseName(query)
  const shown = exercises.filter((exercise) =>
    normalizeExerciseName(exercise.name).includes(normalized)
    && (!group || (group === 'Pernas' ? legs.includes(exercise.muscle) : exercise.muscle === group)),
  )

  useEffect(() => {
    if (!savedId || handledSave.current === savedId) return
    handledSave.current = savedId
    setParams({}, { replace: true })
    document.getElementById('conteudo-app')?.scrollTo({ top: 0 })
  }, [savedId, setParams])

  function filter(name: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }

  function openExercise(path: string) {
    dismissSaved()
    void navigate(path, { state: { fromExerciseList: true } })
  }

  return (
    <div className="flex flex-1 flex-col gap-5">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Exercícios</h1>
        <p className="mt-1.5 text-sm text-text-secondary">Biblioteca de exercícios da Forge.</p>
      </div>
      {savedId && <FeedbackBanner variant="success" title="Exercício salvo com sucesso" onClose={dismissSaved} />}
      <Input label="Buscar exercício" hideLabel kind="search" placeholder="Buscar exercício" value={query}
        onChange={(event) => filter('q', event.target.value)} />
      <div role="group" aria-label="Filtrar por grupo muscular" className="flex gap-2 overflow-x-auto overscroll-x-contain py-1.5 [scrollbar-width:thin] [scrollbar-color:var(--color-border)_transparent]">
        {groups.map(({ value, label }) => (
          <FilterChip key={label} selected={group === value} className="shrink-0 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-text-on-primary"
            onClick={() => filter('grupo', value)}>{label}</FilterChip>
        ))}
      </div>
      <section aria-labelledby="exercises-title" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
          <h2 id="exercises-title" className="text-lg font-bold">Exercícios cadastrados</h2>
          {status === 'ready' && <output className="text-sm text-text-secondary">{shown.length} {shown.length === 1 ? 'exercício' : 'exercícios'}</output>}
        </div>
        {status === 'loading' ? <LoadingRows label="Carregando exercícios" />
          : status === 'error' ? <InterfaceState variant="error" title="Não foi possível abrir a biblioteca" description="Tente carregar os exercícios novamente."
            action={{ label: 'Tentar novamente', onClick: retry }} />
          : exercises.length === 0 ? <InterfaceState variant="empty" title="Nenhum exercício cadastrado" description="Adicione seu primeiro exercício para começar." />
          : shown.length === 0 ? <Card className="space-y-2 text-center">
            <Search className="mx-auto size-7 text-text-secondary" aria-hidden="true" />
            <p className="font-bold">Nenhum exercício encontrado</p>
            <p className="text-sm text-text-secondary">Tente outra busca ou limpe os filtros.</p>
            <Button variant="ghost" onClick={() => setParams({}, { replace: true })}>Limpar filtros</Button>
          </Card>
          : <ul className="grid gap-2">
            {shown.map((exercise) => <li key={exercise.id}>
              <ListRow title={exercise.name} description={`${exercise.muscle} · ${exercise.equipment}`}
                icon={<EquipmentIcon equipment={exercise.equipment} />} onClick={() => openExercise(exercise.id)} />
            </li>)}
          </ul>}
      </section>
      <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-10 mt-auto bg-background py-2">
        <Button className="w-full" icon={<Plus aria-hidden="true" />} onClick={() => openExercise('novo')}>Adicionar novo exercício</Button>
      </div>
    </div>
  )
}
