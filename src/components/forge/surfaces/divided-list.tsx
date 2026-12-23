import type { ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'
import { surface } from './card'

export function DividedList({ children }: { children: ReactNode }) {
  return <ul className={twMerge(surface, 'divide-y divide-border px-1')}>{children}</ul>
}
