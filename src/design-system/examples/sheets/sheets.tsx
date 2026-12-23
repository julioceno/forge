import { Copy, Layers, Pencil, Plus, SlidersHorizontal, SquareCheck, Trash2 } from 'lucide-react'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { Button } from '../../../components/forge/actions/button'
import { SheetTrigger } from './sheet-trigger'
import { SelectionSheet } from './selection-sheet'
import { TimerSheet } from './timer-sheet'

const edit = <Pencil aria-hidden="true" />

const quickActions = [
  { label: 'Cadastrar novo exercício', icon: <Plus aria-hidden="true" className="text-primary" /> },
  { label: 'Duplicar de outro treino', icon: <Copy aria-hidden="true" /> },
  { label: 'Adicionar exercício avulso', icon: <SlidersHorizontal aria-hidden="true" /> },
  { label: 'Remover do treino', icon: <Trash2 aria-hidden="true" className="text-error" /> },
]

export function Sheets({ announce }: { announce: (message: string) => void }) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      <SheetTrigger name="Ações rápidas" description="Ações contextuais" icon={<Layers aria-hidden="true" />}>
        <BottomSheet title="Adicionar exercício" trigger={<Button variant="secondary" className="mt-auto w-full">Abrir ações</Button>}>
          {(finish) => (
            <div className="grid gap-2">
              {quickActions.map(({ label, icon }, index) => <Button key={label} variant="secondary"
                className={`h-auto min-h-12 justify-start bg-surface-elevated text-left whitespace-normal ${index === 3 ? 'mt-3' : ''}`} icon={icon} onClick={() => {
                  if (index === 3 && !window.confirm('Confirmar a remoção de demonstração?')) return
                  announce(label)
                  finish()
                }}>{label}</Button>)}
            </div>
          )}
        </BottomSheet>
      </SheetTrigger>
      <SheetTrigger name="Seleção de opção" description="Escolha única" icon={<SquareCheck aria-hidden="true" />}>
        <SelectionSheet announce={announce} />
      </SheetTrigger>
      <SheetTrigger name="Formulário" description="Ajustes de exemplo" icon={edit}>
        <TimerSheet announce={announce} />
      </SheetTrigger>
    </div>
  )
}
