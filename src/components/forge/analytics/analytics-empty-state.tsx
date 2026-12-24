import { InterfaceState } from '../interface/interface-state'

export function AnalyticsEmptyState({ title, description }: { title: string; description: string }) {
  return <InterfaceState variant="empty" title={title} description={description} compact />
}
