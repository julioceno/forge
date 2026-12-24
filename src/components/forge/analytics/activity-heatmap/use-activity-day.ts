import { useState } from 'react'

export function useActivityDay(period: string) {
  const [selection, setSelection] = useState<{ period: string; date: string } | null>(null)
  const date = selection?.period === period ? selection.date : null

  function select(day: string) {
    setSelection(day === date ? null : { period, date: day })
  }

  return { date, select }
}
