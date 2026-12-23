import type { ComponentProps } from 'react'
import { twMerge } from 'tailwind-merge'

export const surface = 'rounded-panel border border-border bg-surface'

export function Card({ className, ...props }: ComponentProps<'div'>) {
  return <div {...props} className={twMerge(surface, 'p-4', className)} />
}
