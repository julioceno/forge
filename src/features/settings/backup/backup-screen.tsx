import { ChevronLeft, Download, Info, ShieldCheck, TriangleAlert, Upload } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { FeedbackBanner } from '../../../components/forge/feedback/feedback-banner'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { Card } from '../../../components/forge/surfaces/card'
import { IconTile } from '../../../components/forge/surfaces/icon-tile'
import { BackupAction } from './backup-action'
import { BackupFilePanel } from './backup-file-panel'
import { BackupSummary } from './backup-summary'
import { useBackup } from './use-backup'

export function BackupScreen() {
  const state = useBackup()
  const { preview, file, busy, sharing, blocked, session, error, notice, input, prepareExport, selectFile, readFile, saveFile, back, restore, completeRestore } = state
  return (
    <div className="flex min-h-full flex-1 flex-col gap-5 pb-4">
      <div>
        <IconButton variant="ghost" aria-label="Voltar" className="-ml-2 text-primary" icon={<ChevronLeft aria-hidden="true" />}
          disabled={busy || sharing} onClick={back} />
        <h1 className="mt-2 text-2xl font-bold tracking-tight">{preview ? 'Revisar backup' : 'Backup dos dados'}</h1>
        <p className="mt-1 text-sm text-text-secondary">{preview ? 'Confira os dados antes de restaurar.' : 'Guarde seus treinos com segurança.'}</p>
      </div>
      {session && <FeedbackBanner variant="error" title="Treino em andamento" description="Finalize o treino antes de exportar ou restaurar um backup." />}
      {!preview ? <>
        <Card className="flex items-center gap-3 border-primary/40 bg-primary-muted">
          <IconTile accent><ShieldCheck aria-hidden="true" /></IconTile>
          <div>
            <p className="font-bold">Seus dados ficam neste dispositivo.</p>
            <p className="mt-1 text-sm text-text-secondary">Exporte um arquivo antes de trocar de celular.</p>
          </div>
        </Card>
        <h2 className="text-lg font-bold">Gerenciar backup</h2>
        <div className="grid gap-3">
          <BottomSheet title={file ? 'Backup pronto' : 'Exportar backup'} confirmDismiss={() => !busy && !sharing}
            trigger={<BackupAction title="Exportar backup" description="Salvar uma cópia dos seus dados" icon={<Download aria-hidden="true" />}
              disabled={blocked || busy || sharing} onClick={() => void prepareExport()} />}>
            {(finish) => <BackupFilePanel file={file} busy={busy} sharing={sharing} error={error} notice={notice}
              onSave={() => void saveFile()} onRetry={() => void prepareExport()} onClose={finish} />}
          </BottomSheet>
          <BackupAction title="Importar backup" description="Restaurar a partir de um arquivo" icon={<Upload aria-hidden="true" />}
            disabled={blocked || busy || sharing} onClick={selectFile} />
          <input ref={input} type="file" accept=".json,application/json" aria-label="Selecionar arquivo de backup" className="sr-only"
            tabIndex={-1} disabled={blocked || busy} onChange={(event) => void readFile(event)} />
        </div>
        <p className="flex items-center gap-2 text-sm text-text-secondary"><Info aria-hidden="true" className="size-4 shrink-0" /> Funciona sem internet.</p>
        {error && <FeedbackBanner variant="error" title="Não foi possível concluir" description={error} />}
        {notice && <FeedbackBanner variant="success" title={notice} />}
      </> : <>
        <BackupSummary filename={preview.filename} data={preview.data} />
        <div className="mt-auto space-y-2 pt-2">
          <BottomSheet title="Restaurar backup?" description="Os dados atuais serão substituídos pelo conteúdo do arquivo."
            confirmDismiss={() => !busy && !sharing}
            trigger={<Button className="w-full" disabled={blocked || busy || sharing} onClick={() => void prepareExport()}>Continuar</Button>}>
            {(finish, finishThen) => <div className="space-y-3">
              <div className="flex justify-center py-2"><IconTile className="size-14 bg-warning/10 text-warning [&_svg]:size-8"><TriangleAlert aria-hidden="true" /></IconTile></div>
              <p className="text-sm text-text-secondary">Recomendamos salvar uma cópia dos dados atuais antes de substituir.</p>
              {error && <FeedbackBanner variant="error" title="Não foi possível concluir" description={error}
                action={!file && !busy ? { label: 'Tentar novamente', onClick: () => void prepareExport() } : undefined} />}
              {notice && <p role="status" className="text-sm text-text-secondary">{notice}</p>}
              <Button variant="secondary" className="w-full" icon={<Download aria-hidden="true" />} disabled={!file || busy || blocked}
                loading={sharing} onClick={() => void saveFile()}>Salvar backup atual</Button>
              <Button variant="destructive" className="w-full" loading={busy} loadingLabel="Aguarde…" disabled={!file || blocked || sharing}
                onClick={() => void restore().then((success) => { if (success) finishThen(completeRestore) })}>Substituir e restaurar</Button>
              <Button variant="secondary" className="w-full" disabled={busy || sharing} onClick={finish}>Cancelar restauração</Button>
            </div>}
          </BottomSheet>
          <Button variant="ghost" className="w-full text-text-secondary" disabled={busy || sharing} onClick={back}>Cancelar</Button>
        </div>
      </>}
    </div>
  )
}
