import { useEffect, useRef, useState } from 'react'
import { useClock } from '../hooks/use-clock'
import { restRemaining, type RestTimer } from '../workout-model'
import { useWorkout } from '../hooks/use-workout'

export function useRestTimer(suggested: number) {
  const { session, update } = useWorkout()
  const rest = session?.rest
  const [length, setLength] = useState<number>()
  const now = useClock(rest?.endsAt !== undefined)
  const audio = useRef<AudioContext>(undefined)
  const announced = useRef<number>(undefined)
  const remaining = rest ? Math.ceil(restRemaining(rest, now) / 1000) : 0
  const running = rest?.endsAt !== undefined && remaining > 0
  const duration = length ?? suggested
  const active = session?.phase === 'active'

  useEffect(() => {
    if (!rest?.endsAt || remaining > 0 || announced.current === rest.endsAt) return
    announced.current = rest.endsAt
    const context = audio.current
    if (context?.state !== 'running') return
    const tone = context.createOscillator()
    const gain = context.createGain()
    gain.gain.value = 0.1
    tone.frequency.value = 660
    tone.connect(gain).connect(context.destination)
    tone.start()
    tone.stop(context.currentTime + 0.2)
  }, [rest?.endsAt, remaining])

  useEffect(() => () => { void audio.current?.close().catch(() => {}) }, [])

  function change(next?: RestTimer) {
    update((value) => ({ ...value, rest: next }))
  }

  function start(next = duration * 1000) {
    if (!active || !next) return
    try {
      audio.current ??= new AudioContext()
      void audio.current.resume().catch(() => {})
    } catch { /* O aviso visual continua disponível. */ }
    change({ duration: next, remaining: next, endsAt: Date.now() + next })
  }

  function toggle() {
    if (!rest || !active) return
    const left = restRemaining(rest)
    change({ ...rest, remaining: left, endsAt: running ? undefined : Date.now() + left })
  }

  function adjust(seconds: number) {
    if (!rest) return
    const left = Math.max(0, restRemaining(rest) + seconds * 1000)
    change({ ...rest, remaining: left, endsAt: running ? Date.now() + left : undefined })
  }

  return { rest, remaining, running, duration, setLength, start, toggle, adjust, cancel: () => change(), active }
}
