import { History } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import { BottomSheet } from '../overlays/bottom-sheet'
import { ListRow } from '../surfaces/list-row'

export function PreviousWorkoutSummary({ summary, children }: { summary: string; children?: ReactNode }) {
  const action = children ? {
    wrapAction: (trigger: ReactElement) => (
      <BottomSheet title="Séries do último treino" description={summary} trigger={trigger}>{children}</BottomSheet>
    ),
  } : {}
  return (
    <ListRow title="Último treino" description={summary} icon={<History aria-hidden="true" />} compactIcon
      className="rounded-control border-0" chevron={Boolean(children)} {...action} />
  )
}
