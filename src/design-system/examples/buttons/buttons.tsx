import { Bookmark, Play, Trash2 } from 'lucide-react'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { Panel } from '../../layout/panel'
import { Sample } from '../../layout/sample'
import { ButtonExample } from './button-example'

const play = <Play aria-hidden="true" fill="currentColor" />

const bookmark = <Bookmark aria-hidden="true" />

const trash = <Trash2 aria-hidden="true" />

const buttonExamples = [
  { title: 'Primário', text: 'Iniciar treino', loading: 'Carregando…', variant: 'primary' },
  { title: 'Secundário', text: 'Salvar', loading: 'Salvando…', variant: 'secondary', icon: bookmark },
  { title: 'Fantasma (textual)', text: 'Cancelar', loading: 'Carregando…', variant: 'ghost' },
  { title: 'Destrutivo', text: 'Excluir', loading: 'Excluindo…', variant: 'destructive', icon: trash },
  { title: 'Com ícone', text: 'Iniciar treino', loading: 'Iniciando…', variant: 'primary', icon: play },
] as const

export function Buttons({ announce }: { announce: (message: string) => void }) {
  return (
    <div className="grid gap-3">
      {buttonExamples.map((example) => <ButtonExample key={example.title} example={example} announce={announce} />)}
      <Panel title="Botão de ícone">
        <div className="grid grid-cols-4 gap-1 [&_button]:self-center">
          <Sample label="Normal"><IconButton variant="primary" aria-label="Reproduzir" icon={play} onClick={() => announce('Reproduzir')} /></Sample>
          <Sample label="Pressionado"><IconButton variant="primary" aria-label="Reproduzir (pressionado)" icon={play} data-preview="pressed" onClick={() => announce('Reproduzir')} /></Sample>
          <Sample label="Desabilitado"><IconButton variant="primary" aria-label="Reproduzir (desabilitado)" icon={play} disabled /></Sample>
          <Sample label="Destrutivo"><IconButton variant="destructive" aria-label="Excluir exemplo" icon={trash} onClick={() => {
            if (window.confirm('Confirmar esta ação de demonstração?')) announce('Excluir exemplo')
          }} /></Sample>
        </div>
      </Panel>
    </div>
  )
}
