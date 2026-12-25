import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useBlocker } from 'react-router'
import { useAppNavigate } from '../../../app/use-app-navigate'
import { useWorkout } from '../../workouts/hooks/use-workout'
import { createBackup, restoreBackup } from '../../../storage/backup'
import { makeBackupFile, shareBackupFile } from './backup-file'
import { readBackupFile, type ForgeBackup } from './backup-schema'

type Preview = { filename: string; data: ForgeBackup }

export function useBackup() {
  const navigate = useAppNavigate()
  const { ready, busy: workoutBusy, session, refreshAfterRestore } = useWorkout()
  const [preview, setPreview] = useState<Preview>()
  const [file, setFile] = useState<File>()
  const [busy, setBusy] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const pending = useRef(false)
  const blocked = !ready || workoutBusy || Boolean(session)
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    (busy || sharing) && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    if (blocker.state === 'blocked') blocker.reset()
  }, [blocker])

  function fail(cause: unknown) {
    setError(cause instanceof Error ? cause.message : 'Não foi possível concluir. Tente novamente.')
  }

  async function run(action: () => Promise<void>) {
    if (pending.current || blocked) return
    pending.current = true
    setBusy(true)
    setError('')
    setNotice('')
    try { await action() } catch (cause) { fail(cause) }
    finally { pending.current = false; setBusy(false) }
  }

  function prepareExport() {
    setFile(undefined)
    return run(async () => { setFile(makeBackupFile(await createBackup())) })
  }

  function selectFile() {
    if (blocked || busy) return
    input.current?.click()
  }

  async function readFile(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!selected) return
    await run(async () => {
      const data = await readBackupFile(selected)
      setPreview({ filename: selected.name, data })
      document.getElementById('conteudo-app')?.scrollTo({ top: 0 })
    })
  }

  async function saveFile() {
    if (!file || pending.current || blocked) return
    pending.current = true
    setSharing(true)
    setError('')
    try { setNotice(await shareBackupFile(file)) } catch (cause) { fail(cause) }
    finally { pending.current = false; setSharing(false) }
  }

  function back() {
    if (busy || sharing) return
    setError('')
    setNotice('')
    setFile(undefined)
    if (preview) setPreview(undefined)
    else void navigate('/app/ajustes')
  }

  async function restore(): Promise<boolean> {
    if (!preview || !file || blocked || pending.current) return false
    let committed = false
    await run(async () => {
      await restoreBackup(preview.data)
      committed = true
      try {
        await refreshAfterRestore()
        setNotice('Backup restaurado com sucesso.')
      } catch {
        setError('Backup restaurado. Reabra o Forge para atualizar os dados exibidos.')
      }
    })
    return committed
  }

  function completeRestore() {
    setPreview(undefined)
    setFile(undefined)
    document.getElementById('conteudo-app')?.scrollTo({ top: 0 })
  }

  return { preview, file, busy, sharing, blocked, session, error, notice, input,
    prepareExport, selectFile, readFile, saveFile, back, restore, completeRestore }
}
