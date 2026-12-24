import { useState } from 'react'

export function useChartSelection() {
  const [selected, setSelected] = useState<number | null>(null)
  function select(index: number) {
    setSelected((current) => current === index ? null : index)
  }
  return { selected, select }
}
