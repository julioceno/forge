import type { SetState } from './set-row'

const status = {
  pending: ['Pendente', 'Aguardando conclusão.', 'bg-border text-text-secondary'],
  editing: ['Editando', 'Ajustando peso e repetições.', 'bg-primary-muted text-primary'],
  complete: ['Concluído', 'Série finalizada.', 'bg-primary-muted text-primary'],
  error: ['Erro', 'Erro ao salvar.', 'bg-danger-surface text-error'],
} as const

export function SetStatus({ state }: { state: SetState }) {
  const [label, description, style] = status[state]
  return <div role="status" className="text-xs">
    <span className={`inline-block rounded-full px-2.5 py-1 font-semibold ${style}`}>{label}</span>
    <p className="mt-1 text-text-secondary">{description}</p>
  </div>
}
