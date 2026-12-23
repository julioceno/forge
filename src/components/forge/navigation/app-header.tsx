import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'
import logo from '../../../assets/brand/forge-logo-horizontal.svg'
import { IconButton } from '../actions/icon-button'

type HeaderProps = { actions?: ReactNode; className?: string } & (
  | { variant: 'app' }
  | { variant?: 'detail' | 'leading'; title: string; onBack?: () => void }
)

export function AppHeader(props: HeaderProps) {
  const app = props.variant === 'app'
  return (
    <header className={twMerge(
      'grid min-h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-panel border border-border bg-surface px-2.5 py-2',
      !app && props.variant !== 'leading' && 'grid-cols-[1fr_minmax(0,2fr)_1fr]',
      props.className,
    )}>
      {app ? <img src={logo} alt="Forge" className="col-span-2 ml-2 w-28 max-w-full tap-control" draggable={false} /> :
        <>
          <div>{props.onBack && <IconButton variant="secondary" aria-label="Voltar" icon={<ChevronLeft aria-hidden="true" />} onClick={props.onBack} />}</div>
          <p className={twMerge('tap-control min-w-0 break-words text-base leading-tight font-bold', props.variant !== 'leading' && 'text-center')}>{props.title}</p>
        </>}
      <div className="flex items-center justify-end gap-2">{props.actions}</div>
    </header>
  )
}
