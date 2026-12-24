import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { useLocation, useNavigationType } from 'react-router'

export function RouteTransition({ children }: { children: ReactNode }) {
  const location = useLocation()
  const navigationType = useNavigationType()
  const reduceMotion = useReducedMotion()
  const tab = ['/app', '/app/exercicios', '/app/fichas', '/app/evolucao', '/app/historico'].includes(location.pathname)
  const offset = navigationType === 'POP' ? -14 : 14

  return (
    <motion.div
      key={location.pathname}
      initial={reduceMotion ? false : { opacity: tab ? 0.86 : 0.7, x: tab ? 0 : offset }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: reduceMotion ? 0 : tab ? 0.16 : 0.24, ease: [0.22, 1, 0.36, 1] }}
    >{children}</motion.div>
  )
}
