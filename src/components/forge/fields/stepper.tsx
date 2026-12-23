import { Minus, Plus } from 'lucide-react'
import { useId } from 'react'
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
}

export function Stepper({ label, value, onChange, min = 0, max = Infinity, step = 1, unit, disabled }: StepperProps) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} className="space-y-2">
      <span id={id} className="block text-sm font-semibold">{label}</span>
      <div className="flex items-center justify-between gap-2 rounded-control border border-control-border bg-surface p-1.5">
        <IconButton variant="secondary" className="border-transparent bg-border" icon={<Minus aria-hidden="true" />}
          aria-label={`Diminuir ${label}`} disabled={disabled || value <= min} onClick={() => onChange(Math.max(min, value - step))} />
        <output aria-label={label} className="text-center text-xl font-bold tabular-nums">{value.toLocaleString('pt-BR')}{unit && ` ${unit}`}</output>
        <IconButton variant="secondary" className="border-transparent bg-primary-muted enabled:active:bg-forest-dark" icon={<Plus aria-hidden="true" />}
          aria-label={`Aumentar ${label}`} disabled={disabled || value >= max} onClick={() => onChange(Math.min(max, value + step))} />
      </div>
    </div>
  )
}
