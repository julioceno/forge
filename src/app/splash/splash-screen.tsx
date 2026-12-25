import { motion } from 'motion/react'
import symbol from '../../assets/brand/forge-symbol.svg'
import { SplashPlayerBoundary } from './splash-player-boundary'
import type { useSplash } from './use-splash'

type SplashScreenProps = Pick<ReturnType<typeof useSplash>,
  'Animation' | 'playback' | 'reducedMotion' | 'fadeOut' | 'playerReady' | 'complete' | 'fail' | 'finishExit'>

const opacity = { visible: { opacity: 1 }, hidden: { opacity: 0 } }

export function SplashScreen({
  Animation, playback, reducedMotion, fadeOut, playerReady, complete, fail, finishExit,
}: SplashScreenProps) {
  return (
    <motion.div aria-hidden="true" data-cy="forge-splash" data-playback={playback}
      className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-background"
      initial={false} variants={opacity} animate={fadeOut ? 'hidden' : 'visible'} onAnimationComplete={finishExit}
      transition={{ duration: reducedMotion ? 0 : 0.18, ease: 'easeOut' }}>
      {playback === 'static' ? <img src={symbol} alt="" className="w-[105px]" /> : Animation && (
        <SplashPlayerBoundary onError={fail}>
          <Animation onReady={playerReady} onComplete={complete} onError={fail} />
        </SplashPlayerBoundary>
      )}
    </motion.div>
  )
}
