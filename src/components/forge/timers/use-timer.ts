import { useEffect, useState } from 'react'

type TimerOptions = {
  initialSeconds: number
  countdown?: boolean
  resetSeconds?: number
}

type TimerState = { seconds: number; startedAt: number | null }

function readTimer(state: TimerState, now: number, countdown: boolean) {
  if (state.startedAt === null) return state.seconds
  const elapsed = Math.floor(Math.max(0, now - state.startedAt) / 1000)
  return countdown ? Math.max(0, state.seconds - elapsed) : state.seconds + elapsed
}

export function useTimer({ initialSeconds, countdown = false, resetSeconds = initialSeconds }: TimerOptions) {
  const [now, setNow] = useState(Date.now)
  const [state, setState] = useState<TimerState>(() => ({ seconds: initialSeconds, startedAt: null }))
  const seconds = readTimer(state, now, countdown)
  const running = state.startedAt !== null && (!countdown || seconds > 0)

  useEffect(() => {
    if (!running) return
    const tick = () => setNow(Date.now())
    const intervalId = window.setInterval(tick, 250)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [running])

  function toggle() {
    const time = Date.now()
    setNow(time)
    setState((current) => {
      const remaining = readTimer(current, time, countdown)
      if (current.startedAt !== null && (!countdown || remaining > 0)) return { seconds: remaining, startedAt: null }
      return { seconds: remaining || (countdown ? resetSeconds : 0), startedAt: time }
    })
  }

  function setSeconds(value: number) {
    const time = Date.now()
    setNow(time)
    setState((current) => ({
      seconds: Math.max(0, Math.trunc(value)),
      startedAt: value > 0 && current.startedAt !== null && readTimer(current, time, countdown) > 0 ? time : null,
    }))
  }

  function reset() {
    setState({ seconds: resetSeconds, startedAt: null })
  }

  return { seconds, running, toggle, setSeconds, reset }
}

export function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remaining = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`
}
