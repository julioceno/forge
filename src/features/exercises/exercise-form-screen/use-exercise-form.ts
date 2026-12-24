import { useAppNavigate } from '../../../app/use-app-navigate'
import { useRef, useState, type SubmitEvent } from 'react'
import { useBeforeUnload, useBlocker, useLocation } from 'react-router'
import { DuplicateExerciseError } from '../../../storage/exercise-library'
import { useExerciseLibrary } from '../hooks/use-exercise-library'
import { exerciseSchema, type ExerciseInput } from '../exercise-schema'

type FormValues = { name: string; muscle: ExerciseInput['muscle'] | ''; equipment: ExerciseInput['equipment'] | '' }
const initial: FormValues = { name: '', muscle: '', equipment: '' }

export function useExerciseForm() {
  const { create } = useExerciseLibrary()
  const navigate = useAppNavigate()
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

  const valid = parsed.success
  const discardOpen = blocker.state === 'blocked'

  function keepEditing() {
    if (blocker.state === 'blocked') blocker.reset()
  }

  function discardChanges() {
    if (blocker.state === 'blocked') blocker.proceed()
  }

  return {
    values, saving, error, valid, discardOpen, keepEditing, discardChanges, closeForm,
    update, submit,
  }
}
