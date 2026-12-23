import { useState } from 'react'
import { SetRow, type SetState, type SetValues } from '../../../components/forge/workout/set-row'
import { SetStatus } from '../../../components/forge/workout/set-status'

const initialValues: SetValues = { weight: 20, reps: 12 }

export function SetExample({ number = 1, initial = 'pending', compact, showStatus }: {
  number?: number; initial?: SetState; compact?: boolean; showStatus?: boolean
}) {
  const [state, setState] = useState(initial)
  const [previous, setPrevious] = useState<SetState>('pending')
  const [values, setValues] = useState(initialValues)
  const [draft, setDraft] = useState(initialValues)

  return <div className={showStatus ? 'grid items-center gap-2 lg:grid-cols-[minmax(0,1fr)_11rem]' : undefined}>
    <SetRow number={number} values={state === 'editing' ? draft : values} state={state} compact={compact}
      onToggle={() => setState(state === 'complete' ? 'pending' : 'complete')}
      onEdit={() => { setPrevious(state); setDraft(values); setState('editing') }}
      onChange={setDraft}
      onSave={() => { setValues(draft); setState(previous === 'error' ? 'complete' : previous) }}
      onCancel={() => setState(previous)} />
    {showStatus && <SetStatus state={state} />}
  </div>
}
