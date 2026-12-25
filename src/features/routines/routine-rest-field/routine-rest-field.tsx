import { Clock } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { Input } from '../../../components/forge/fields/input'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'

const restOptions = ['', '30', '60', '90', '120'] as const

export function RoutineRestField({ value, error, onChange, className = '' }: { value: string; error?: string; className?: string; onChange: (value: string) => void }) {
  return (
    <div className="relative">
      <Input
        label="Descanso (s)"
        kind="number"
        integer
        value={value}
        placeholder="Opcional"
        error={error}
        className={`pr-11 ${className}`}
        onChange={(event) => onChange(event.target.value)}
      />
      <BottomSheet
        title="Descanso entre séries"
        trigger={<IconButton variant="ghost" aria-label="Opções de descanso" icon={<Clock aria-hidden="true" />}
          className="absolute top-7 right-0 size-11 min-h-11 text-text-secondary" />}
      >
        {(finish) => <div className="grid gap-2 p-0.5">
          {restOptions.map((option) => <Button key={option} variant="secondary" aria-pressed={value === option}
            className="justify-start aria-pressed:border-primary aria-pressed:bg-primary-muted"
            onClick={() => { onChange(option); finish() }}>
            {option ? `${option} segundos` : 'Sem descanso configurado'}
          </Button>)}
        </div>}
      </BottomSheet>
    </div>
  )
}
