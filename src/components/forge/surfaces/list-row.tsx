import { Check, ChevronRight } from 'lucide-react'
import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'
import { surface } from './card'
import { IconTile } from './icon-tile'

type RowAction =
  | { href: string; onClick?: ComponentProps<'a'>['onClick']; selected?: never; wrapAction?: never }
  | { href?: never; onClick: () => void; selected?: boolean; wrapAction?: never }
  | { href?: never; onClick?: never; selected?: never; wrapAction: (action: ReactElement) => ReactNode }

type ListRowProps = RowAction & {
  title: string
  description?: ReactNode
  icon?: ReactNode
  iconAccent?: boolean
  secondaryAction?: ReactNode
  chevron?: boolean
  inset?: boolean
  elevated?: boolean
  className?: string
}

export function ListRow({
  title, description, icon, iconAccent, secondaryAction, href, onClick, wrapAction, selected, chevron = selected === undefined, inset, elevated, className,
}: ListRowProps) {
  const rowClass = twMerge('tap-control flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-[inherit] px-3 py-2 text-left active:bg-primary-muted',
    secondaryAction && 'rounded-r-none')
  const content = (
    <>
      {selected !== undefined ? (
        <span aria-hidden="true" className={twMerge('ml-1 grid size-6 shrink-0 place-items-center rounded-md border-2 border-text-secondary', selected && 'border-primary bg-primary text-text-on-primary')}>
          {selected && <Check className="size-4 stroke-3" />}
        </span>
      ) : icon && <IconTile accent={iconAccent}>{icon}</IconTile>}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{title}</span>
        {description && <span className="block text-xs text-text-secondary">{description}</span>}
      </span>
      {selected && <span aria-hidden="true" className="rounded-full bg-primary-muted px-2 py-1 text-xs font-medium text-primary">Selecionado</span>}
      {chevron && !secondaryAction && <ChevronRight aria-hidden="true" className="ml-auto size-5 shrink-0 text-text-secondary" />}
    </>
  )

  const action = href !== undefined
    ? <a className={rowClass} href={href} onClick={onClick}>{content}</a>
    : <button className={rowClass} type="button" aria-pressed={selected} onClick={onClick}>{content}</button>

  return (
    <div className={twMerge('flex items-center', inset ? 'rounded-lg' : surface, elevated && 'bg-surface-elevated', selected && 'border-primary bg-primary-muted/40', className)}>
      {wrapAction ? wrapAction(action) : action}
      {secondaryAction && <div className="flex shrink-0 items-center gap-2 pr-2">
        {secondaryAction}
        {chevron && <ChevronRight aria-hidden="true" className="size-5 text-text-secondary" />}
      </div>}
    </div>
  )
}
