export const mainTabs = new Set(['/app', '/app/exercicios', '/app/fichas', '/app/evolucao', '/app/ajustes'])
export const normalizeRoute = (path: string) => path.replace(/\/$/, '') || '/'
const depth = (path: string) => path.split('/').filter(Boolean).length

export function isTabChange(before: string, next: string) {
  return mainTabs.has(normalizeRoute(before)) && mainTabs.has(normalizeRoute(next))
}

export function routeDirection(before: string, next: string, pop: boolean, explicit?: unknown) {
  if (isTabChange(before, next)) return 'tab'
  if (next === '/app' || before.startsWith(next + '/') || depth(next) < depth(before)) return 'back'
  if (next.startsWith(before + '/')) return 'forward'
  if (!pop && explicit === 'back') return 'back'
  return pop ? 'back' : 'forward'
}
