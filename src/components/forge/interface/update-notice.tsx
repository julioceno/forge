import { Download, X } from 'lucide-react'
import { Button } from '../actions/button'
import { IconButton } from '../actions/icon-button'
import { Card } from '../surfaces/card'
import { IconTile } from '../surfaces/icon-tile'

export function UpdateNotice({ onUpdate, onDismiss, loading, current }: {
  onUpdate: () => void; onDismiss?: () => void; loading?: boolean; current?: boolean
}) {
  return (
    <Card className="space-y-3 border-control-border">
      <div className="flex items-start gap-3">
        <IconTile accent className="size-14 [&_svg]:size-7"><Download aria-hidden="true" /></IconTile>
        <div role="status" className="min-w-0 flex-1 border-l border-control-border pl-3">
          <p className="text-base font-bold">{current ? 'Forge atualizado' : 'Nova versão disponível'}</p>
          <p className="text-sm text-text-secondary">{current ? 'Você está na versão mais recente.' : 'Atualize o Forge para ter novidades e melhorias.'}</p>
        </div>
        {onDismiss && !current && <IconButton variant="ghost" icon={<X aria-hidden="true" />}
          aria-label="Dispensar atualização" onClick={onDismiss} className="size-11 shrink-0 text-text-secondary" />}
      </div>
      {!current && <Button className="w-full" icon={<Download aria-hidden="true" />} loading={loading}
        loadingLabel="Atualizando…" onClick={onUpdate}>Atualizar</Button>}
    </Card>
  )
}
