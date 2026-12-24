import type { ReactNode } from 'react'
import { useHref } from 'react-router'
import { ListRow } from '../../../components/forge/surfaces/list-row'

export function WorkoutLinkRow({ to, title, description, icon, accent }: {
  to: string
  title: string
  description?: string
  icon: ReactNode
  accent?: boolean
}) {
  const href = useHref(to)
  return (
    <ListRow href={href} title={title} description={description} icon={icon} iconAccent={accent} />
  )
}
