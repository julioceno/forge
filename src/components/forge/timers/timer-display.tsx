import { formatTime } from './use-timer'

export function TimerDisplay({ seconds, label, className }: { seconds: number; label: string; className?: string }) {
  const time = formatTime(seconds)
  return <time role="timer" dateTime={`PT${seconds}S`} aria-label={`${label}: ${time}`}
    className={`font-bold tabular-nums ${className ?? ''}`}>{time}</time>
}
