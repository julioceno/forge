import { Card } from '../surfaces/card'

export function LoadingRows({ count = 3, label = 'Carregando exercícios' }: { count?: number; label?: string }) {
  return (
    <Card role="status" className="forge-loading-rows border-control-border">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="divide-y divide-control-border">
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className="flex items-center gap-3 py-3 motion-safe:animate-pulse">
            <span className="size-13 shrink-0 rounded-xl bg-control-border sm:size-15" />
            <div className="grid flex-1 gap-2">
              <span className="h-3.5 rounded-full bg-control-border" />
              <span className="h-3 w-3/5 rounded-full bg-control-border" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
