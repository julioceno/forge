import { RadioGroup } from 'radix-ui'
import { useId, type ComponentProps, type ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'
import { choiceLabel, choiceStyle, type ChoiceLabel } from './choice-style'
import { Unavailable } from './unavailable'

type RadioChoiceProps = ChoiceLabel & ComponentProps<typeof RadioGroup.Item> & {
  className?: string
  variant?: 'default' | 'card'
  description?: string
  icon?: ReactNode
  badge?: string
}

export function RadioChoice({
  label, unavailable, className, variant = 'default', description, icon, badge, ...props
}: RadioChoiceProps) {
  const id = useId()
  const card = variant === 'card'
  return (
    <label htmlFor={id} className={twMerge(choiceLabel,
      card && 'forge-choice forge-press w-full cursor-pointer gap-3 rounded-panel border border-control-border bg-surface p-4 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary-muted has-disabled:cursor-default',
      className)}>
      <RadioGroup.Item {...props} id={id} aria-labelledby={card ? `${id}-label` : props['aria-labelledby']}
        aria-describedby={card && description ? `${id}-description` : props['aria-describedby']}
        className={twMerge(choiceStyle, 'grid size-6 place-items-center rounded-full data-[state=checked]:border-primary disabled:data-[state=checked]:border-control-border')}>
        <RadioGroup.Indicator className="forge-check-pop size-3 rounded-full bg-primary" />
      </RadioGroup.Item>
      {card ? <>
        {icon && <span aria-hidden="true" className="shrink-0 text-text-primary [&_svg]:size-8">{icon}</span>}
        <span className="min-w-0 flex-1">
          <span id={`${id}-label`} className="block text-base font-bold">{label}</span>
          {badge && <span className="mt-1 inline-flex rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-text-on-primary">{badge}</span>}
          {description && <span id={`${id}-description`} className="mt-1 block text-sm leading-snug font-normal text-text-secondary">{description}</span>}
        </span>
      </> : label}
      {unavailable && <Unavailable />}
    </label>
  )
}
