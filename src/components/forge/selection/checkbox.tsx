import { Check } from 'lucide-react'
import { Checkbox as CheckboxBase } from 'radix-ui'
import { useId, type ComponentProps } from 'react'
import { twMerge } from 'tailwind-merge'
import { choiceLabel, choiceStyle, type ChoiceLabel } from './choice-style'
import { Unavailable } from './unavailable'

export function Checkbox({ label, unavailable, ...props }: ChoiceLabel & ComponentProps<typeof CheckboxBase.Root>) {
  const id = useId()
  return (
    <label htmlFor={id} className={choiceLabel}>
      <CheckboxBase.Root {...props} id={id} className={twMerge(choiceStyle,
        'grid size-6 place-items-center rounded-md data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-text-on-primary disabled:data-[state=checked]:border-control-border disabled:data-[state=checked]:bg-border disabled:data-[state=checked]:text-text-secondary', props.className)}>
        <CheckboxBase.Indicator className="forge-check-pop"><Check aria-hidden="true" className="size-4 stroke-3" /></CheckboxBase.Indicator>
      </CheckboxBase.Root>
      {label}{unavailable && <Unavailable />}
    </label>
  )
}
