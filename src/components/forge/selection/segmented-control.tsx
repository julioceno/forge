import { RadioGroup } from 'radix-ui'
import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { twMerge } from 'tailwind-merge'

type Choice = { value: string; label: string; icon?: ReactNode; disabled?: boolean }

export function SegmentedControl({
  options, compact, value, defaultValue, onValueChange, ...props
}: ComponentProps<typeof RadioGroup.Root> & { options: readonly Choice[]; compact?: boolean }) {
  const id = useId()
  const reduced = useReducedMotion()
  const [local, setLocal] = useState(defaultValue)
  const selected = value ?? local
  return (
    <RadioGroup.Root {...props} value={selected} onValueChange={(next) => { setLocal(next); onValueChange?.(next) }} className={twMerge('flex flex-wrap rounded-control border border-control-border bg-surface-elevated p-0.5', props.className)}>
      {options.map(({ value, label, icon, disabled }) => (
        <RadioGroup.Item key={value} value={value} disabled={disabled}
          className={twMerge('tap-control forge-choice relative isolate flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-transparent px-2 text-sm font-medium data-[state=checked]:border-primary/25 data-[state=checked]:font-bold enabled:active:bg-forest-dark disabled:text-control-disabled [&_svg]:size-5 [&_svg]:shrink-0', compact && 'min-h-11 px-2 text-xs')}>
          {selected === value && <motion.span aria-hidden="true" layoutId={`${id}-selected`}
            className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-primary-muted"
            transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 440, damping: 37 }} />}
          {!compact && icon}{label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}
