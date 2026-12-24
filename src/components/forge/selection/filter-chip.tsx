import { Check } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'
import { Unavailable } from './unavailable'

type FilterChipProps = ComponentProps<'button'> & {
  selected?: boolean
  icon?: ReactNode
  showCheck?: boolean
  unavailable?: boolean
}

export function FilterChip({ selected = false, icon, showCheck, unavailable, children, className, ...props }: FilterChipProps) {
  return (
    <button {...props} type="button" aria-pressed={selected}
      className={twMerge('tap-control forge-press inline-flex min-h-11 w-fit items-center justify-center gap-2 rounded-full border border-control-border bg-surface-elevated px-3 text-sm font-medium enabled:active:border-primary/40 enabled:active:bg-primary-muted data-[preview=pressed]:border-primary/40 data-[preview=pressed]:bg-primary-muted aria-pressed:border-primary aria-pressed:bg-primary-muted aria-pressed:font-bold disabled:border-control-border disabled:bg-border disabled:text-control-disabled [&_svg]:size-4 [&_svg]:shrink-0', className)}>
      {selected && showCheck ? <Check aria-hidden="true" className="text-primary" /> : icon}
      {children}{unavailable && <Unavailable />}
    </button>
  )
}
