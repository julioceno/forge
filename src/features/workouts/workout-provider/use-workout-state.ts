import { useEffect, useRef, useState } from 'react'
import { deleteWorkoutRecord, readWorkoutData, writeSession, writeWorkoutRecord } from '../../../storage/workout-library'
import { useWorkoutLibrary } from './use-workout-library'
import { readWeeklyGoal, writeWeeklyGoal } from '../../../storage/weekly-goal'
import type { Routine } from '../../routines/routine-schema'
import { elapsedTime, makeWorkout, realizedRecord, type Session, type WorkoutRecord } from '../workout-model'

export function useWorkoutState() {
  const [session, setSession] = useState<Session>()
  const [history, setHistory] = useState<WorkoutRecord[]>([])
  const [weeklyTarget, setWeeklyTarget] = useState<number>()
  const library = useWorkoutLibrary()
  const { refreshLibrary } = library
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

  async function initialize() {
    const [data, , goal] = await Promise.all([readWorkoutData(), refreshLibrary(), readWeeklyGoal()])
    persisted.current = data.session
    replace(data.session)
    setHistory(data.history)
    setWeeklyTarget(goal)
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

  function start(routine?: Routine) {
    return exclusive(async () => {
      if (current.current) return current.current
      const library = await refreshLibrary()
      const now = Date.now()
      const next: Session = {
        ...makeWorkout(library, routine), name: routine?.name ?? 'Treino livre',
        performedAt: now, runningSince: now, elapsed: 0, phase: 'active', version: 1,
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

  async function saveWeeklyTarget(next?: number) {
    await writeWeeklyGoal(next)
    setWeeklyTarget(next)
  }

  async function refreshAfterRestore() {
    await initialize()
  }

  function retry() {
    void (ready ? flush() : initialize()).catch(() => setError('Não foi possível salvar ou recuperar o treino.'))
  }

  return { ...library, session, history, weeklyTarget, saveWeeklyTarget, refreshAfterRestore, ready, busy, error, start, close, update, saveRecord, removeRecord, retry }
}
