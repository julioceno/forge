import { useAppNavigate } from '../../../app/use-app-navigate'
import { useRef, useState } from 'react'
import { useBeforeUnload, useBlocker } from 'react-router'
import type { RegisteredExercise } from '../../exercises/exercise-schema'
import { makeWorkout, moveExercise, snapshotExercise, updateExercise, workoutTotals, type WorkoutExercise, type WorkoutRecord } from '../workout-model'
import { useWorkout } from '../hooks/use-workout'

export function useWorkoutRecordEditor(record?: WorkoutRecord) {
  const { saveRecord, routines, busy, refreshLibrary } = useWorkout()
  const navigate = useAppNavigate()
  const committed = useRef(false)
  const initial = useRef({ date: localDate(record?.performedAt ?? Date.now()), clock: record && !record.dateOnly ? localTime(record.performedAt) : '', duration: record?.duration === undefined ? '' : String(record.duration / 60000) })
  const [draft, setDraft] = useState<WorkoutRecord>(() => record ?? { ...makeWorkout([]), origin: 'manual', dateOnly: true })
  const [selected, setSelected] = useState<string>()
  const [clock, setClock] = useState(() => record && !record.dateOnly ? localTime(record.performedAt) : '')
  const [duration, setDuration] = useState(record?.duration === undefined ? '' : String(record.duration / 60000))
  const [date, setDate] = useState(() => localDate(draft.performedAt))
  const [error, setError] = useState('')
  const dirty = draft !== record && (Boolean(record) || Boolean(draft.name || draft.exercises.length || draft.notes))
    || date !== initial.current.date || clock !== initial.current.clock || duration !== initial.current.duration
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    dirty && !committed.current && currentLocation.pathname !== nextLocation.pathname)
  useBeforeUnload((event) => {
    if (dirty && !committed.current) {
      event.preventDefault()
      event.returnValue = true
    }
  })
  const exercise = draft.exercises.find(({ id }) => id === selected)

  function patch(values: Partial<WorkoutRecord>) {
    setDraft((value) => ({ ...value, ...values }))
  }

  async function useRoutine(id: string) {
    const routine = routines.find((item) => item.id === id)
    if (!routine) return
    try {
      const updatedLibrary = await refreshLibrary()
      const template = makeWorkout(updatedLibrary, routine)
      patch({ routineId: template.routineId, name: template.name, exercises: template.exercises })
      setSelected(undefined)
      setError('')
    } catch {
      setError('Não foi possível usar a ficha selecionada.')
    }
  }

  function add(item: RegisteredExercise) {
    const next = snapshotExercise(item)
    setDraft((value) => ({ ...value, exercises: [...value.exercises, next] }))
    setSelected(next.id)
  }

  function change(item: WorkoutExercise) {
    setDraft((value) => updateExercise(value, item.id, () => item))
  }

  function remove(id: string) {
    setDraft((value) => ({ ...value, exercises: value.exercises.filter((item) => item.id !== id) }))
    setSelected(undefined)
  }

  function replace(id: string, item: RegisteredExercise) {
    const replacement = snapshotExercise(item)
    setDraft((value) => updateExercise(value, id, () => ({ ...replacement, id })))
  }

  async function submit() {
    const performedAt = new Date(`${date}T${clock || '12:00'}`).getTime()
    const minutes = Number(duration.replace(',', '.'))
    if (!Number.isFinite(performedAt) || !Number.isFinite(minutes) || minutes < 0) {
      setError('Confira a data, o horário e a duração do treino.')
      return
    }
    const id = await saveRecord({
      ...draft, performedAt, dateOnly: !clock, duration: duration.trim() === '' ? undefined : Math.round(minutes * 60000),
    }, Boolean(record))
    if (id) committed.current = true
    if (id) void navigate(`/app/historico/${id}?salvo=1`, { replace: true })
  }

  return {
    draft, exercise, routines, discardOpen: blocker.state === 'blocked',
    keepEditing: () => { if (blocker.state === 'blocked') blocker.reset() },
    discardChanges: () => { if (blocker.state === 'blocked') blocker.proceed() },
    close: () => void navigate(record ? `/app/historico/${record.id}` : '/app/historico'), busy, clock, date, duration, error, patch, setSelected, setDate, setClock, setDuration,
    useRoutine, add, change, remove, replace, submit,
    canSave: Boolean(draft.name.trim() && workoutTotals(draft.exercises).sets && date),
    move: (from: number, to: number) => setDraft((value) => moveExercise(value, from, to)),
  }
}

function localDate(time: number) {
  const date = new Date(time)
  const pad = (number: number) => String(number).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function localTime(time: number) {
  const date = new Date(time)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}
