import type { ReactNode } from 'react'

export type ChartDatum = {
  label: string
  value: number
  detail?: ReactNode
}
