import { Download, FileJson } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { Card } from '../../../components/forge/surfaces/card'
import { FeedbackBanner } from '../../../components/forge/feedback/feedback-banner'

export function BackupFilePanel({ file, busy, sharing, error, notice, onSave, onRetry, onClose }: {
  file?: File; busy: boolean; sharing: boolean; error: string; notice: string
  onSave: () => void; onRetry: () => void; onClose: () => void
}) {
  return (
    <div className="space-y-4 text-center">
      {busy ? <p role="status" className="py-4 text-text-secondary">Preparando seus dados…</p> : file && <>
        <p className="text-sm text-text-secondary">Salve o arquivo em um local seguro. Ele contém seus dados de treino.</p>
        <Card className="flex items-center justify-center gap-2 p-3 text-left">
          <FileJson aria-hidden="true" className="size-5 shrink-0" />
          <p className="min-w-0 wrap-anywhere text-sm font-semibold">{file.name}</p>
        </Card>
        <Button className="w-full" icon={<Download aria-hidden="true" />} loading={sharing} onClick={onSave}>Salvar arquivo</Button>
      </>}
      {error && <FeedbackBanner variant="error" title="Não foi possível gerar ou salvar o backup" description={error}
        action={!file && !busy ? { label: 'Tentar novamente', onClick: onRetry } : undefined} />}
      {notice && <p role="status" className="text-sm text-text-secondary">{notice}</p>}
      <Button variant="secondary" className="w-full" disabled={busy || sharing} onClick={onClose}>Fechar backup</Button>
    </div>
  )
}
