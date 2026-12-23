import { RadioGroup } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'

type Choice = { value: string; label: string; icon?: ReactNode; disabled?: boolean }

export function SegmentedControl({
  options, compact, ...props
}: ComponentProps<typeof RadioGroup.Root> & { options: readonly Choice[]; compact?: boolean }) {
  return (
    <RadioGroup.Root {...props} className={twMerge('flex flex-wrap rounded-control border border-control-border bg-surface-elevated p-0.5', props.className)}>
      {options.map(({ value, label, icon, disabled }) => (
        <RadioGroup.Item key={value} value={value} disabled={disabled}
          className={twMerge('tap-control flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-transparent px-2 text-sm font-medium data-[state=checked]:border-primary/25 data-[state=checked]:bg-primary-muted data-[state=checked]:font-bold enabled:active:bg-forest-dark disabled:text-control-disabled [&_svg]:size-5 [&_svg]:shrink-0', compact && 'min-h-11 px-2 text-xs')}>
          {!compact && icon}{label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}
