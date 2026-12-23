import { useId, type ComponentProps } from 'react'
import { twMerge } from 'tailwind-merge'
import { Field, fieldStyle, type FieldDetails } from './field'

export function Textarea({
  id, label, error, hideLabel, className, 'aria-describedby': description, ...props
}: ComponentProps<'textarea'> & FieldDetails) {
  const fieldId = useId()
  id ??= fieldId

  return (
    <Field id={id} label={label} error={error} hideLabel={hideLabel}>
      <textarea {...props} id={id} aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={[description, error && `${id}-error`].filter(Boolean).join(' ') || undefined}
        className={twMerge(fieldStyle, 'block min-h-24 resize-y py-2.5', className)} />
    </Field>
  )
}
