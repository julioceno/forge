import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { completeOnboarding, readOnboarding, saveOnboardingProgress, type LibraryChoice, type OnboardingState } from '../../storage/onboarding'

export function useOnboarding() {
  const navigate = useNavigate()
  const [state, setState] = useState<OnboardingState>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [direction, setDirection] = useState(1)
  const active = useRef(false)
  const pending = useRef(false)

  async function load() {
    setError('')
    try {
      const next = await readOnboarding()
      if (active.current) setState(next)
    } catch {
      if (active.current) setError('Não foi possível abrir seus dados locais. Tente novamente.')
    }
  }

  useEffect(() => {
    active.current = true
    void load()
    return () => { active.current = false }
  }, [])

  function select(choice: LibraryChoice) {
    if (pending.current || !state || state === 'complete') return
    setState({ ...state, choice })
  }

  async function advance(step: 1 | 2 | 3) {
    if (pending.current || !state || state === 'complete' || step === state.step) return
    pending.current = true
    setBusy(true)
    setError('')
    try {
      const next = await saveOnboardingProgress({ ...state, step })
      if (!active.current) return
      setDirection(step > state.step ? 1 : -1)
      setState(next)
    } catch {
      if (active.current) setError('Não foi possível salvar seu progresso. Tente novamente.')
    } finally {
      pending.current = false
      if (active.current) setBusy(false)
    }
  }

  async function finish(createRoutine: boolean) {
    if (pending.current || !state || state === 'complete') return
    pending.current = true
    setBusy(true)
    setError('')
    try {
      await completeOnboarding(state.choice)
      if (!active.current) return
      // O caminho existente da ficha já explica como cadastrar exercícios quando a biblioteca está vazia.
      void navigate(createRoutine ? '/app/fichas/nova' : '/app', { replace: true })
      setState('complete')
    } catch {
      if (active.current) setError('Não foi possível concluir. Seus dados estão protegidos; tente novamente.')
    } finally {
      pending.current = false
      if (active.current) setBusy(false)
    }
  }

  return { state, busy, error, direction, retry: load, select, advance, finish }
}
