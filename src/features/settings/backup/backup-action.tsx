import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button, type ButtonProps } from '../../../components/forge/actions/button'
import { IconTile } from '../../../components/forge/surfaces/icon-tile'

export function BackupAction({ title, description, icon, ...props }: ButtonProps & { title: string; description: string; icon: ReactNode }) {
  return (
    <Button {...props} variant="secondary" className="h-auto min-h-18 w-full justify-start gap-3 rounded-panel px-3 py-3 text-left whitespace-normal">
      <IconTile className="bg-transparent [&_svg]:size-6">{icon}</IconTile>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-bold">{title}</span>
        <span className="block text-sm font-normal text-text-secondary">{description}</span>
      </span>
      <ChevronRight aria-hidden="true" className="ml-auto text-text-secondary" />
    </Button>
  )
}
