import { BicepsFlexed, ChevronLeft, Dumbbell, Layers } from 'lucide-react'
import { useRef, useState, type SubmitEvent } from 'react'
import { useBeforeUnload, useBlocker, useLocation, useNavigate } from 'react-router'
import { Button } from '../../components/forge/actions/button'
import { IconButton } from '../../components/forge/actions/icon-button'
import { EquipmentIcon } from '../../components/forge/exercise/equipment-icon'
import { FeedbackBanner } from '../../components/forge/feedback/feedback-banner'
import { Input } from '../../components/forge/fields/input'
import { Card } from '../../components/forge/surfaces/card'
import { IconTile } from '../../components/forge/surfaces/icon-tile'
import { DuplicateExerciseError } from '../../storage/exercise-library'
import { DiscardExerciseDialog } from './discard-exercise-dialog'
import { useExerciseLibrary } from './exercise-library-layout'
import { ExerciseOptionSheet } from './exercise-option-sheet'
import { equipmentOptions, exerciseSchema, muscles, type ExerciseInput } from './exercise-schema'

type FormValues = { name: string; muscle: ExerciseInput['muscle'] | ''; equipment: ExerciseInput['equipment'] | '' }
const initial: FormValues = { name: '', muscle: '', equipment: '' }

export function ExerciseFormScreen() {
  const { create } = useExerciseLibrary()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState<FormValues>(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const busy = useRef(false)
  const committed = useRef(false)
  const dirty = values.name !== '' || values.muscle !== '' || values.equipment !== ''
  const parsed = exerciseSchema.safeParse(values)
  const blocker = useBlocker(({ currentLocation, nextLocation }) => (
    dirty && !committed.current && currentLocation.pathname !== nextLocation.pathname
  ))

  useBeforeUnload((event) => {
    if (dirty && !committed.current) {
      event.preventDefault()
      event.returnValue = true
    }
  })

  function closeForm() {
    if (location.state?.fromExerciseList) void navigate(-1)
    else void navigate('/app/exercicios', { replace: true })
  }

  function update(patch: Partial<FormValues>) {
    setError('')
    setValues((current) => ({ ...current, ...patch }))
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!parsed.success || busy.current) return
    busy.current = true
    setSaving(true)
    setError('')
    try {
      await create(parsed.data)
      committed.current = true
      closeForm()
    } catch (cause) {
      setError(cause instanceof DuplicateExerciseError
        ? 'Já existe um exercício com este nome, grupo muscular e equipamento.'
        : 'Não foi possível salvar agora. Seus dados continuam no formulário. Tente novamente.')
    } finally {
      busy.current = false
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex min-h-full flex-1 flex-col gap-5">
      <div>
        <div className="flex items-center gap-2">
          <IconButton variant="ghost" className="-ml-2 text-text-primary" icon={<ChevronLeft aria-hidden="true" />} aria-label="Voltar à biblioteca" onClick={closeForm} />
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Novo exercício</h1>
        </div>
        <p className="text-sm text-text-secondary">Cadastre um exercício personalizado.</p>
      </div>
      <Input label="Nome do exercício" name="exerciseName" placeholder="Ex.: Supino reto" autoComplete="off" required
        value={values.name} onChange={(event) => update({ name: event.target.value })} />
      <ExerciseOptionSheet label="Grupo muscular" value={values.muscle} options={muscles}
        renderIcon={() => <BicepsFlexed aria-hidden="true" />} onChange={(muscle) => update({ muscle })} />
      <ExerciseOptionSheet label="Equipamento" value={values.equipment} options={equipmentOptions}
        renderIcon={(option) => option ? <EquipmentIcon equipment={option} /> : <Dumbbell aria-hidden="true" />}
        onChange={(equipment) => update({ equipment })} />
      <Card className="flex items-center gap-3">
        <IconTile accent>{values.equipment ? <EquipmentIcon equipment={values.equipment} /> : <Layers aria-hidden="true" />}</IconTile>
        <div>
          <p className="font-bold">Ícone automático</p>
          <p className="mt-0.5 text-sm text-text-secondary">O ícone é definido pelo equipamento selecionado.</p>
        </div>
      </Card>
      <div className="sticky bottom-0 z-10 mt-auto space-y-2 bg-background pb-2 pt-2">
        {error && <FeedbackBanner variant="error" title="Exercício não salvo" description={error} />}
        <Button type="submit" className="w-full" disabled={!parsed.success} loading={saving} loadingLabel="Salvando exercício…">Salvar exercício</Button>
      </div>
      <DiscardExerciseDialog open={blocker.state === 'blocked'} saving={saving}
        onKeep={() => { if (blocker.state === 'blocked') blocker.reset() }}
        onDiscard={() => { if (blocker.state === 'blocked') blocker.proceed() }} />
    </form>
  )
}
