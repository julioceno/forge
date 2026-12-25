import { useEffect, useState } from 'react'

export function useSheetKeyboard(enabled: boolean) {
  const [viewport, setViewport] = useState<{ bottom: number; maxHeight: string }>()

  useEffect(() => {
    const visual = window.visualViewport
    if (!enabled || !visual) {
      setViewport(undefined)
      return
    }
    function update() {
      if (!visual) return
      setViewport({
        bottom: Math.max(0, window.innerHeight - visual.height - visual.offsetTop),
        maxHeight: `calc(${visual.height}px - max(1rem, env(safe-area-inset-top)))`,
      })
    }
    update()
    visual.addEventListener('resize', update)
    visual.addEventListener('scroll', update)
    return () => {
      visual.removeEventListener('resize', update)
      visual.removeEventListener('scroll', update)
    }
  }, [enabled])

  return enabled ? viewport : undefined
}
