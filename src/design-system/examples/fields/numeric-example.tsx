import { useState } from 'react'
import { Input } from '../../../components/forge/fields/input'
import type { FieldState } from './field-states'

export function NumericExample({ label, unit, example, invalid, integer, state, disabled, preview }: {
  label: string; unit: string; example: string; invalid: string; integer?: boolean; state: FieldState; disabled: boolean; preview?: 'focus'
}) {
  const [value, setValue] = useState(state === 'Vazio' ? '' : state === 'Erro' ? invalid : example)
  const [edited, setEdited] = useState(state === 'Erro')
  const format = integer ? /^\d+$/ : /^\d+(?:[.,]\d+)?$/
  const valid = format.test(value.trim()) && Number(value.replace(',', '.')) >= (integer ? 1 : 0)
  return <Input label={label} kind="number" unit={unit} integer={integer} hideLabel value={value}
    disabled={disabled} data-preview={preview} error={edited && value !== '' && !valid ? 'Informe um valor válido.' : undefined}
    onChange={(event) => setValue(event.target.value)} onBlur={() => setEdited(true)} />
}
