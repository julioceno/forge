import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import { AppRouter, startsInApp } from './app-router'
import { AppStartup } from './splash/app-startup'
import { shouldShowSplash } from './splash/splash-eligibility'
import '../styles/index.css'

const root = document.getElementById('root')

if (root) {
  const eligible = startsInApp && shouldShowSplash()
  createRoot(root).render(
    <MotionConfig reducedMotion="user">
      {eligible ? <AppStartup><AppRouter /></AppStartup> : <AppRouter />}
    </MotionConfig>,
  )
}
