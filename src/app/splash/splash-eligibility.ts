export function shouldShowSplash() {
  const { userAgent } = navigator
  const ios = /iPhone|iPod/i.test(userAgent)
  const androidPhone = /Android.*Mobile/i.test(userAgent)
  if (!ios && !androidPhone) return false

  return window.matchMedia('(display-mode: standalone)').matches
    || (ios && (navigator as Navigator & { standalone?: boolean }).standalone === true)
}
