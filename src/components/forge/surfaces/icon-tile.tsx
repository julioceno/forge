import type { ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'

export function IconTile({ children, accent, className }: { children: ReactNode; accent?: boolean; className?: string }) {
  return <span className={twMerge('grid size-11 shrink-0 place-items-center rounded-xl bg-surface-elevated [&_svg]:size-6', accent && 'bg-primary-muted text-primary', className)}>{children}</span>
}
