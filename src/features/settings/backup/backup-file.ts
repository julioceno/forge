import type { ForgeBackup } from './backup-schema'

export function makeBackupFile(backup: ForgeBackup) {
  const date = new Date(backup.createdAt).toLocaleDateString('pt-BR').replaceAll('/', '-')
  return new File([JSON.stringify(backup)], `forge-backup-${date}.json`, { type: 'application/json' })
}

export async function shareBackupFile(file: File) {
  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Backup do Forge' })
      return 'Compartilhamento concluído. Confira onde guardou o arquivo.'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return ''
      // Other platforms may advertise file sharing but reject JSON. Fall back to download.
    }
  }
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30000)
  return 'Download solicitado. Confira o arquivo salvo antes de continuar.'
}
