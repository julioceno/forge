import { SegmentedControl } from '../selection/segmented-control'

export function PeriodSelector({ label, options, value, onChange }: {
  label: string; options: readonly { value: string; label: string }[]; value: string; onChange: (value: string) => void
}) {
  return (
    <SegmentedControl aria-label={label} compact options={options} value={value} onValueChange={onChange}
      className="gap-0.5 border-transparent bg-surface-elevated [&_button]:rounded-lg [&_button[data-state=checked]]:border-transparent [&_button[data-state=checked]]:text-primary" />
  )
}
