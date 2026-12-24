import { Info } from 'lucide-react'
import { Switch as SwitchBase } from 'radix-ui'
import { useId, type ComponentProps } from 'react'
import { twMerge } from 'tailwind-merge'
import { choiceLabel, type ChoiceLabel } from './choice-style'
import { Unavailable } from './unavailable'

export function Switch({
  label, description, unavailable, ...props
}: ChoiceLabel & ComponentProps<typeof SwitchBase.Root> & { description?: string }) {
  const id = useId()
  return (
    <label htmlFor={id} className={twMerge(choiceLabel, props.className)}>
      <SwitchBase.Root {...props} id={id} aria-describedby={description ? `${id}-description` : undefined}
        className="forge-choice group relative h-7 w-12 shrink-0 rounded-full bg-control-border p-0.5 after:absolute after:inset-x-0 after:-inset-y-2.5 data-[state=checked]:bg-primary disabled:bg-border">
        <SwitchBase.Thumb className="block size-6 rounded-full bg-text-primary motion-safe:transition-transform motion-safe:duration-200 data-[state=checked]:translate-x-5 rtl:data-[state=checked]:-translate-x-5 group-disabled:bg-control-disabled" />
      </SwitchBase.Root>
      <span className="flex flex-col">
        <span className="flex items-center gap-2">{label}{unavailable && !description && <Unavailable />}{unavailable && description && <Info aria-hidden="true" className="size-4 text-text-secondary" />}</span>
        {description && <span id={`${id}-description`} className="text-xs text-text-secondary">{description}</span>}
      </span>
    </label>
  )
}
