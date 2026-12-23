import { Search } from 'lucide-react'
import { useId, type ComponentProps } from 'react'
import { twMerge } from 'tailwind-merge'
import { Field, fieldStyle, type FieldDetails } from './field'

type InputProps = ComponentProps<'input'> & FieldDetails & {
  kind?: 'text' | 'search' | 'number'
  unit?: string
  integer?: boolean
}

export function Input({
  id, label, error, hideLabel, kind = 'text', type, unit, integer, className, 'aria-describedby': description, ...props
}: InputProps) {
  const fieldId = useId()
  id ??= fieldId

  return (
    <Field id={id} label={label} error={error} hideLabel={hideLabel}>
      <div className="relative">
        {kind === 'search' && <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-text-secondary" />}
        <input {...props} id={id} type={type ?? (kind === 'number' ? 'text' : kind)}
          inputMode={kind === 'number' ? (integer ? 'numeric' : 'decimal') : props.inputMode}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={[description, error && `${id}-error`].filter(Boolean).join(' ') || undefined}
          className={twMerge(fieldStyle, 'h-12', kind === 'search' && 'pl-10', unit && 'pr-13', className)} />
        {unit && <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-text-secondary">{unit}</span>}
      </div>
    </Field>
  )
}
