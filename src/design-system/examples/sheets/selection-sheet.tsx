import { useState } from 'react'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { Button } from '../../../components/forge/actions/button'
import { RadioChoice } from '../../../components/forge/selection/radio-choice'
import { RadioChoices } from '../../../components/forge/selection/radio-choices'

const groups = ['Peito', 'Costas', 'Pernas', 'Ombros', 'Braços', 'Abdômen']

export function SelectionSheet({ announce }: { announce: (message: string) => void }) {
  const [confirmed, setConfirmed] = useState('Pernas')
  const [draft, setDraft] = useState(confirmed)
  return (
    <BottomSheet title="Selecione o grupo muscular" trigger={<Button variant="secondary" className="mt-auto w-full">Abrir seleção</Button>}
      footer={(finish) => <Button className="w-full" onClick={() => { setConfirmed(draft); announce(`Grupo selecionado: ${draft}`); finish() }}>Confirmar</Button>}
      confirmDismiss={() => {
        if (draft !== confirmed && !window.confirm('Descartar a seleção?')) return false
        setDraft(confirmed)
        return true
      }}>
      <RadioChoices aria-label="Grupo muscular" value={draft} onValueChange={setDraft}
        className="grid divide-y divide-border rounded-panel border border-border bg-surface-elevated p-0.5">
        {groups.map((item) => <RadioChoice value={item} key={item} label={item}
          className="w-full rounded-xl px-3 has-[button[data-state=checked]]:bg-primary-muted" />)}
      </RadioChoices>
    </BottomSheet>
  )
}
