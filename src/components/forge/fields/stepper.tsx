import { Minus, Plus } from 'lucide-react'
import { useId } from 'react'
import { twMerge } from 'tailwind-merge'
import { IconButton } from '../actions/icon-button'

type StepperProps = {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  unit?: string
  disabled?: boolean
  inline?: boolean
  compact?: boolean
  formatValue?: (value: number) => string
}

export function Stepper({ label, value, onChange, min = 0, max = Infinity, step = 1, unit, disabled, inline, compact, formatValue }: StepperProps) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} className={twMerge('space-y-2', compact && 'min-w-0 space-y-1.5')}>
      <span id={id} className={inline ? 'sr-only' : 'block text-sm font-semibold'}>{label}</span>
      <div className={twMerge('flex items-center justify-between gap-2 rounded-control border border-control-border bg-surface p-1.5', compact && 'h-14 min-w-0 gap-1 p-1', inline && 'gap-1 border-0 bg-transparent p-0')}>
        <IconButton variant="secondary" className={twMerge('border-transparent bg-border', (inline || compact) && 'size-11 min-h-11')} icon={<Minus aria-hidden="true" />}
          aria-label={`Diminuir ${label}`} disabled={disabled || value <= min} onClick={() => onChange(Math.max(min, value - step))} />
        <output aria-label={label} className={twMerge('text-center text-xl font-bold tabular-nums', compact && 'min-w-0 flex-1 truncate text-base', inline && 'px-1 text-sm whitespace-nowrap')}>{formatValue ? formatValue(value) : value.toLocaleString('pt-BR')}{unit && ` ${unit}`}</output>
        <IconButton variant="secondary" className={twMerge('border-transparent bg-primary-muted enabled:active:bg-forest-dark', (inline || compact) && 'size-11 min-h-11')} icon={<Plus aria-hidden="true" />}
          aria-label={`Aumentar ${label}`} disabled={disabled || value >= max} onClick={() => onChange(Math.min(max, value + step))} />
      </div>
    </div>
  )
}
