import { Download } from 'lucide-react'
import { Button } from '../actions/button'
import { Card } from '../surfaces/card'
import { IconTile } from '../surfaces/icon-tile'

export function UpdateNotice({ onUpdate, loading, current }: { onUpdate: () => void; loading?: boolean; current?: boolean }) {
  return (
    <Card className="flex flex-wrap items-center gap-3 border-control-border">
      <IconTile accent className="size-14 [&_svg]:size-7"><Download aria-hidden="true" /></IconTile>
      <div role="status" className="min-w-[9rem] flex-1 border-l border-control-border pl-3">
        <p className="text-base font-bold">{current ? 'Forge atualizado' : 'Nova versão disponível'}</p>
        <p className="text-sm text-text-secondary">{current ? 'Você está na versão mais recente.' : 'Atualize o Forge para ter novidades e melhorias.'}</p>
      </div>
      {!current && <Button icon={<Download aria-hidden="true" />} loading={loading} loadingLabel="Atualizando…" onClick={onUpdate}>Atualizar</Button>}
    </Card>
  )
}
