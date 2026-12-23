import { Button } from '../actions/button'
import { Stepper } from '../fields/stepper'
import { formatTime } from './use-timer'

const shortcuts = [[15, '+15s'], [30, '+30s'], [60, '+1min']] as const

export function TimeAdjustments({ seconds, onChange }: { seconds: number; onChange: (seconds: number) => void }) {
  return (
    <div className="space-y-2">
      <Stepper label="Duração" value={seconds} step={15} formatValue={formatTime} onChange={onChange} />
      <div className="grid grid-cols-3 gap-2">
        {shortcuts.map(([amount, label]) => <Button key={amount} variant="secondary" onClick={() => onChange(seconds + amount)}>{label}</Button>)}
      </div>
    </div>
  )
}
