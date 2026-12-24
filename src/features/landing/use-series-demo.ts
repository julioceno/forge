import { useState } from 'react'

const example = [
  { id: 1, weight: 40, reps: 10 },
  { id: 2, weight: 40, reps: 10 },
  { id: 3, weight: 45, reps: 8 },
  { id: 4, weight: 45, reps: 8 },
]

export function useSeriesDemo() {
  const [done, setDone] = useState<number[]>([1])

  return {
    sets: example.map((set) => ({ ...set, done: done.includes(set.id) })),
    count: done.length,
    toggle: (id: number) => setDone((current) => current.includes(id)
      ? current.filter((value) => value !== id)
      : [...current, id]),
    reset: () => setDone([1]),
  }
}
