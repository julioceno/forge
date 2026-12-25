import { useCallback, useEffect, useRef, useState } from 'react'
import type { SplashAnimation } from './splash-animation'

type Playback = 'pending' | 'playing' | 'complete' | 'static'

export function useSplash() {
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [playback, setPlayback] = useState<Playback>(reducedMotion ? 'static' : 'pending')
  const [Animation, setAnimation] = useState<typeof SplashAnimation>()
  const [appReady, setAppReady] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const loadTimeout = useRef<number>(undefined)
  const complete = useCallback(() => setPlayback((current) => current === 'static' ? current : 'complete'), [])
  const fail = useCallback(() => {
    window.clearTimeout(loadTimeout.current)
    setPlayback('static')
  }, [])
  const markReady = useCallback(() => setAppReady(true), [])

  const playerReady = useCallback(() => {
    window.clearTimeout(loadTimeout.current)
    setPlayback((current) => current === 'pending' ? 'playing' : current)
  }, [])

  useEffect(() => {
    if (reducedMotion || dismissed) return

    let active = true
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    function respectMotion() {
      if (!preference.matches) return
      setReducedMotion(true)
      fail()
    }

    preference.addEventListener('change', respectMotion)
    respectMotion()
    if (!preference.matches) {
      // Only guard loading failures. Normal playback always ends via Lottie's complete event.
      loadTimeout.current = window.setTimeout(fail, 8000)
      void import('./splash-animation').then(
        ({ SplashAnimation }) => { if (active) setAnimation(() => SplashAnimation) },
        () => { if (active) fail() },
      )
    }
    return () => {
      active = false
      preference.removeEventListener('change', respectMotion)
      window.clearTimeout(loadTimeout.current)
    }
  }, [dismissed, reducedMotion, fail])

  const fadeOut = appReady && (playback === 'complete' || playback === 'static')
  function finishExit(variant: unknown) {
    if (variant === 'hidden') setDismissed(true)
  }

  return { Animation, playback, reducedMotion, fadeOut, dismissed, markReady, playerReady, complete, fail, finishExit }
}
