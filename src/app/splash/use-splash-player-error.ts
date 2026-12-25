import { useCallback } from 'react'
import type { LottieHandle } from 'lottie-react'

export function useSplashPlayerError(onError: () => void) {
  // The wrapper's error subscription handles loading; the engine also emits rendering errors.
  return useCallback((handle: LottieHandle | null) =>
    handle?.animationItem?.addEventListener('error', onError),
  [onError])
}
