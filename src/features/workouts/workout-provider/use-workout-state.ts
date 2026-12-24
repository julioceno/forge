import { useEffect, useRef, useState } from 'react'
import { readExercises } from '../../../storage/exercise-library'
import { readRoutines } from '../../../storage/routine-library'
import { deleteWorkoutRecord, readWorkoutData, writeSession, writeWorkoutRecord } from '../../../storage/workout-library'
import type { RegisteredExercise } from '../../exercises/exercise-schema'
import type { Routine } from '../../routines/routine-schema'
import { elapsedTime, makeWorkout, realizedRecord, type Session, type WorkoutRecord } from '../workout-model'

export function useWorkoutState() {
  const [session, setSession] = useState<Session>()
  const [history, setHistory] = useState<WorkoutRecord[]>([])
  const [exercises, setExercises] = useState<RegisteredExercise[]>([])
  const [routines, setRoutines] = useState<Routine[]>([])
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const current = useRef<Session>(undefined)
  const persisted = useRef<Session>(undefined)
  const queue = useRef(Promise.resolve())
  const locked = useRef(false)

  function replace(next?: Session) {
    current.current = next
    setSession(next)
  }

  async function refreshLibrary() {
    const [library, plans] = await Promise.all([readExercises(), readRoutines()])
    setExercises(library)
    setRoutines(plans)
    return library
  }

  async function initialize() {
    const [data] = await Promise.all([readWorkoutData(), refreshLibrary()])
    persisted.current = data.session
    replace(data.session)
    setHistory(data.history)
    setReady(true)
    setError('')
  }

  useEffect(() => {
    void initialize().catch(() => setError('Não foi possível abrir os treinos.'))
  }, [])

  function enqueue(action: () => Promise<void>) {
    const pending = queue.current.then(action)
    queue.current = pending.catch(() => {})
    return pending
  }

  function flush() {
    return enqueue(async () => {
      const next = current.current
      if (!next || next === persisted.current) return
      try {
        persisted.current = await writeSession(persisted.current, next)
        setError('')
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Alterações ainda em memória. Tente salvar novamente.')
        throw cause
      }
    })
  }

  function update(change: (value: Session) => Session) {
    if (locked.current || !current.current) return
    const value = current.current
    replace({ ...change(value), version: value.version + 1 })
    void flush().catch(() => {})
  }

  async function exclusive<T>(action: () => Promise<T>) {
    if (locked.current || !ready) return
    locked.current = true
    setBusy(true)
    setError('')
    try {
      return await action()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível salvar. Tente novamente.')
    } finally {
      locked.current = false
      setBusy(false)
    }
  }

  function start(routine: Routine) {
    return exclusive(async () => {
      if (current.current) return current.current
      const library = await refreshLibrary()
      const now = Date.now()
      const next: Session = {
        ...makeWorkout(library, routine), performedAt: now, runningSince: now, elapsed: 0, phase: 'active', version: 1,
      }
      try {
        persisted.current = await writeSession(undefined, next)
      } catch (cause) {
        const data = await readWorkoutData()
        if (!data.session) throw cause
        persisted.current = data.session
      }
      replace(persisted.current)
      return persisted.current
    })
  }

  function close(save: boolean) {
    return exclusive(async () => {
      if (!current.current) return
      const value = current.current
      const record = save ? realizedRecord({
        id: value.id,
        routineId: value.routineId,
        name: value.name,
        performedAt: value.performedAt,
        duration: value.durationOverride ?? elapsedTime(value),
        origin: 'session',
        exercises: value.exercises,
      }) : undefined

      await enqueue(async () => {
        await writeSession(persisted.current, undefined, record)
        persisted.current = undefined
        replace(undefined)
        if (record) setHistory((items) => [record, ...items])
      })
      return record?.id ?? true
    })
  }

  function saveRecord(draft: WorkoutRecord, editing: boolean) {
    return exclusive(async () => {
      const record = realizedRecord(draft)
      await writeWorkoutRecord(record, editing)
      setHistory((items) => [record, ...items.filter(({ id }) => id !== record.id)])
      return record.id
    })
  }

  async function removeRecord(id: string) {
    await deleteWorkoutRecord(id)
    setHistory((items) => items.filter((item) => item.id !== id))
  }

  function retry() {
    void (ready ? flush() : initialize()).catch(() => setError('Não foi possível salvar ou recuperar o treino.'))
  }

  return { session, history, exercises, routines, ready, busy, error, start, close, update, saveRecord, removeRecord, retry, refreshLibrary }
}
