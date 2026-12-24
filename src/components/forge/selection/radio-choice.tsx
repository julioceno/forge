import { RadioGroup } from 'radix-ui'
import { useId, type ComponentProps } from 'react'
import { twMerge } from 'tailwind-merge'
import { choiceLabel, choiceStyle, type ChoiceLabel } from './choice-style'
import { Unavailable } from './unavailable'

export function RadioChoice({
  label, unavailable, className, ...props
}: ChoiceLabel & ComponentProps<typeof RadioGroup.Item> & { className?: string }) {
  const id = useId()
  return (
    <label htmlFor={id} className={twMerge(choiceLabel, className)}>
      <RadioGroup.Item {...props} id={id} className={twMerge(choiceStyle, 'grid size-6 place-items-center rounded-full data-[state=checked]:border-primary disabled:data-[state=checked]:border-control-border')}>
        <RadioGroup.Indicator className="forge-check-pop size-3 rounded-full bg-primary" />
      </RadioGroup.Item>
      {label}{unavailable && <Unavailable />}
    </label>
  )
}
