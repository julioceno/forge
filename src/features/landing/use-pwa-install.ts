import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useReducedMotion } from 'motion/react'

type InstallPromptEvent = Event & {
  prompt: () => Promise<unknown>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function usePwaInstall() {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(() =>
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true,
  )
  const [requesting, setRequesting] = useState(false)
  const navigate = useNavigate()
  const reduced = useReducedMotion()

  useEffect(() => {
    function rememberPrompt(event: Event) {
      event.preventDefault()
      setPrompt(event as InstallPromptEvent)
    }
    function markInstalled() {
      setInstalled(true)
      setPrompt(null)
    }
    window.addEventListener('beforeinstallprompt', rememberPrompt)
    window.addEventListener('appinstalled', markInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', rememberPrompt)
      window.removeEventListener('appinstalled', markInstalled)
    }
  }, [])

  function showGuide() {
    document.getElementById('instalar')?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })
    document.getElementById('instalar-titulo')?.focus({ preventScroll: true })
  }

  async function install() {
    if (requesting) return
    if (installed) {
      navigate('/app')
      return
    }
    if (!prompt) {
      showGuide()
      return
    }

    setRequesting(true)
    setPrompt(null)
    try {
      await prompt.prompt()
      const choice = await prompt.userChoice
      if (choice.outcome === 'dismissed') showGuide()
    } catch {
      showGuide()
    } finally {
      setRequesting(false)
    }
  }

  return { install, installed, requesting, canPrompt: prompt !== null }
}
