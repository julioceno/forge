import { LottieLight } from 'lottie-react'
import animation from '../../assets/brand/forge-splash-logo.json'
import { useSplashPlayerError } from './use-splash-player-error'

type SplashAnimationProps = {
  onReady: () => void
  onComplete: () => void
  onError: () => void
}

export function SplashAnimation({ onReady, onComplete, onError }: SplashAnimationProps) {
  const lottieRef = useSplashPlayerError(onError)
  return (
    <div className="size-60">
      <LottieLight src={animation} autoplay loop={false} lottieRef={lottieRef}
        subscriptions={{ ready: onReady, complete: onComplete, error: onError }} />
    </div>
  )
}
