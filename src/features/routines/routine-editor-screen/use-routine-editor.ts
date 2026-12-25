import { useAppNavigate } from '../../../app/use-app-navigate'
import { useLayoutEffect, useRef, useState, type SubmitEvent } from 'react'
import { useBeforeUnload, useBlocker, useLocation } from 'react-router'
import { useRoutineLibrary } from '../hooks/use-routine-library'
import { draftFromExercise, exerciseDraftValid, newExerciseDraft, parseExerciseDraft, routineSchema, type ExerciseDraft, type Routine } from '../routine-schema'

type Step = 'name' | 'pick' | 'order' | 'configure'
const headings: Record<Step, { title: string; description: string }> = {
  name: { title: 'Nova ficha', description: 'Crie uma ficha de treino para organizar seus exercícios.' },
  pick: { title: 'Adicionar exercícios', description: 'Selecione os exercícios da biblioteca para incluir na ficha.' },
  order: { title: 'Organizar exercícios', description: 'Defina a ordem dos exercícios da sua ficha.' },
  configure: { title: 'Configurar exercícios', description: 'Defina séries, repetições, carga e descanso.' },
}

export function useRoutineEditor(routine?: Routine) {
  const { exercises, save: persist } = useRoutineLibrary()
  const location = useLocation()
  const navigate = useAppNavigate()
  const firstStep = routine ? 'configure' : 'name'
  const [step, setStep] = useState<Step>(firstStep)
  const [pickReturn, setPickReturn] = useState<Step>('order')
  const [nameReturn, setNameReturn] = useState<Step>('order')
  const [initial] = useState(() => ({
    name: routine?.name ?? '',
    description: routine?.description ?? '',
    drafts: routine?.exercises.map(draftFromExercise) ?? [],
  }))
  const [name, setName] = useState(initial.name)
  const [description, setDescription] = useState(initial.description)
  const [drafts, setDrafts] = useState<ExerciseDraft[]>(initial.drafts)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [moveNotice, setMoveNotice] = useState('')
  const titleRef = useRef<HTMLHeadingElement>(null)
  const screenRef = useRef<HTMLDivElement>(null)
  const previousStep = useRef(step)
  const busy = useRef(false)
  const committed = useRef(false)
  const dirty = name !== initial.name || description !== initial.description || JSON.stringify(drafts) !== JSON.stringify(initial.drafts)
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    dirty && !committed.current && currentLocation.pathname !== nextLocation.pathname,
  )
  const items = drafts.flatMap((draft) => {
    const exercise = exercises.find(({ id }) => id === draft.exerciseId)
    return exercise ? [{ ...exercise, draft }] : []
  })
  const existing = new Set(drafts.map(({ exerciseId }) => exerciseId))
  const valid = items.length === drafts.length && routineSchema.safeParse({
    name, description, exercises: drafts.map(parseExerciseDraft),
  }).success
  const heading = headings[step]
  const descriptionHint = routine && step === 'name' ? 'Atualize o nome e a descrição da ficha.' : heading.description
  const compact = step === 'configure'
  const title = routine && compact ? 'Editar treino'
    : routine && step === 'name' ? 'Editar dados da ficha' : heading.title

  useLayoutEffect(() => {
    document.getElementById('conteudo-app')?.scrollTo({ top: 0 })
    titleRef.current?.focus({ preventScroll: true })
    const before = previousStep.current
    previousStep.current = step
    if (before === step || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const steps: Step[] = ['name', 'pick', 'order', 'configure']
    const direction = steps.indexOf(before) > steps.indexOf(step) ? -1 : 1
    // Translating this container would make the fixed footer follow its bounds.
    const keyframes = compact
      ? [{ opacity: 0.7 }, { opacity: 1 }]
      : [{ opacity: 0.7, translate: `${direction * 18}px 0` }, { opacity: 1, translate: '0 0' }]
    const animation = screenRef.current?.animate(keyframes,
      { duration: 190, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
    return () => animation?.cancel()
  }, [step, compact])

  useBeforeUnload((event) => {
    if (dirty && !committed.current) {
      event.preventDefault()
      event.returnValue = true
    }
  })

  function leave(saved = false) {
    if (location.state?.fromRoutineList || (!saved && location.state?.fromRoutineDetails)) void navigate(-1)
    else void navigate('/app/fichas', { replace: true })
  }

  function back() {
    if (step === 'pick') setStep(drafts.length || routine ? pickReturn : 'name')
    else if (step === 'configure' && !routine) setStep('order')
    else if (step === 'name' && (drafts.length || routine)) setStep(nameReturn)
    else leave()
  }

  function pick(returnTo: Step) {
    setPickReturn(returnTo)
    setStep('pick')
  }

  function add(ids: string[]) {
    setDrafts((current) => [...current, ...ids.filter((id) => !current.some(({ exerciseId }) => exerciseId === id)).map(newExerciseDraft)])
    setStep(pickReturn)
  }

  function move(from: number, to: number) {
    const next = [...drafts]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    setDrafts(next)
    const exercise = exercises.find(({ id }) => id === item.exerciseId)
    if (exercise) setMoveNotice(`${exercise.name}: posição ${to + 1}`)
  }

  function update(id: string, patch: Partial<ExerciseDraft>) {
    setError('')
    setDrafts((current) => current.map((item) => item.exerciseId === id ? { ...item, ...patch } : item))
  }

  async function save() {
    if (!valid || busy.current) return
    busy.current = true
    setSaving(true)
    setError('')
    try {
      await persist({ name, description, exercises: drafts.map(parseExerciseDraft) }, routine?.id)
      committed.current = true
      if (blocker.state === 'blocked') blocker.reset()
      leave(true)
    } catch {
      setError('Não foi possível salvar agora. Seus dados continuam na ficha. Tente novamente.')
    } finally {
      busy.current = false
      setSaving(false)
    }
  }

  const canContinue = Boolean(name.trim())
  const canSave = valid && (!routine || dirty)
  const hasInvalidExercises = drafts.some((draft) => !exerciseDraftValid(draft))
  const discardOpen = blocker.state === 'blocked'

  function continueFromName(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canContinue) return
    if (drafts.length || routine) setStep(nameReturn)
    else pick('order')
  }

  function rename() {
    setNameReturn(step)
    setStep('name')
  }

  function remove(id: string) {
    setDrafts((current) => current.filter(({ exerciseId }) => exerciseId !== id))
  }

  function addExercises() {
    pick(step)
  }

  function configure() {
    setStep('configure')
  }

  function keepEditing() {
    if (blocker.state === 'blocked') blocker.reset()
  }

  function discardChanges() {
    if (blocker.state === 'blocked') blocker.proceed()
  }

  return {
    step, compact, title, descriptionHint, titleRef, screenRef, name, description, items, existing,
    moveNotice, saving, error, canContinue, canSave, hasInvalidExercises, discardOpen,
    keepEditing, discardChanges, back, continueFromName, setName, setDescription, add,
    rename, move, remove, update, addExercises, configure, save,
  }
}
