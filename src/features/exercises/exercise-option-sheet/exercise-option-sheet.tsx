import { Check, Circle } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { Button } from '../../../components/forge/actions/button'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { IconTile } from '../../../components/forge/surfaces/icon-tile'
import { ListRow } from '../../../components/forge/surfaces/list-row'

export function ExerciseOptionSheet<Option extends string>({ label, value, options, renderIcon, onChange }: {
  label: string
  value: Option | ''
  options: readonly Option[]
  renderIcon: (option: Option | '') => ReactNode
  onChange: (value: Option) => void
}) {
  const labelId = useId()
  const prompt = `Selecionar ${label.toLocaleLowerCase('pt-BR')}`
  return (
    <div role="group" aria-labelledby={labelId} className="space-y-2">
      <p id={labelId} className="text-base font-bold">{label}</p>
      <ListRow title={value || prompt} icon={renderIcon(value)} wrapAction={(trigger) => (
        <BottomSheet title={prompt} trigger={trigger}>
          {(finish) => (
            <div role="group" aria-label={label} className="grid gap-2 p-0.5">
              {options.map((option) => (
                <Button key={option} variant="secondary" aria-pressed={value === option}
                  className="min-h-12 justify-between gap-3 px-2.5 text-left whitespace-normal aria-pressed:border-primary aria-pressed:bg-primary-muted"
                  onClick={() => { onChange(option); finish() }}>
                  <IconTile className="size-9">{renderIcon(option)}</IconTile>
                  <span className="min-w-0 flex-1">{option}</span>
                  {value === option ? <Check aria-hidden="true" className="rounded-full bg-primary p-0.5 text-text-on-primary" />
                    : <Circle aria-hidden="true" className="text-text-secondary" />}
                </Button>
              ))}
            </div>
          )}
        </BottomSheet>
      )} />
    </div>
  )
}
