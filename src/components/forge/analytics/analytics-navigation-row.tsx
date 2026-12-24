import type { ComponentProps } from 'react'
import { ListRow } from '../surfaces/list-row'

export function AnalyticsNavigationRow(props: ComponentProps<typeof ListRow>) {
  return <ListRow {...props} className="rounded-control border-0" compactIcon />
}
