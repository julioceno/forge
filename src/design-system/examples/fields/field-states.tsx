import type { ReactNode } from 'react'
import { Sample } from '../../layout/sample'

const states = ['Vazio', 'Preenchido', 'Foco', 'Erro', 'Desabilitado'] as const

export type FieldState = typeof states[number]

export function FieldStates({ render }: {
  render: (state: FieldState, props: { disabled: boolean; 'data-preview'?: 'focus' }) => ReactNode
}) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
      {states.map((state) => (
        <Sample key={state} label={state}>{render(state, { disabled: state === 'Desabilitado', 'data-preview': state === 'Foco' ? 'focus' : undefined })}</Sample>
      ))}
    </div>
  )
}
