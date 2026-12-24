import type { ReactNode } from 'react'
import { useHref, useLinkClickHandler } from 'react-router'
import { ListRow } from '../../../components/forge/surfaces/list-row'

export function WorkoutLinkRow({ to, title, description, icon, accent }: {
  to: string
  title: string
  description?: string
  icon: ReactNode
  accent?: boolean
}) {
  const href = useHref(to)
  const navigate = useLinkClickHandler<HTMLAnchorElement>(to)

  return (
    <ListRow href={href} onClick={navigate} title={title} description={description} icon={icon} iconAccent={accent} />
  )
}
