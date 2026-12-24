import { Dumbbell } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../components/forge/actions/button'
import { InterfaceState } from '../../../components/forge/interface/interface-state'
import { LoadingRows } from '../../../components/forge/interface/loading-rows'
import { UpdateNotice } from '../../../components/forge/interface/update-notice'
import { ListRow } from '../../../components/forge/surfaces/list-row'
import { Panel } from '../../layout/panel'

export function InterfaceStates({ announce }: { announce: (message: string) => void }) {
  const [added, setAdded] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [retried, setRetried] = useState(false)
  const [online, setOnline] = useState(false)
  const [updated, setUpdated] = useState(false)
  const [showUpdate, setShowUpdate] = useState(true)
  const showExercise = () => announce('Supino reto')

  return (
    <div className="grid gap-x-4 gap-y-6 md:grid-cols-2">
      <Panel bare title="Estado vazio">
        {added ? <ListRow title="Supino reto" description="Peito · Barra" icon={<Dumbbell aria-hidden="true" />} onClick={showExercise} />
          : <InterfaceState variant="empty" title="Nenhum exercício cadastrado" description="Adicione seu primeiro exercício para começar."
            action={{ label: 'Adicionar exercício', onClick: () => setAdded(true) }} />}
      </Panel>
      <Panel bare title="Carregamento (skeleton)">
        {loaded ? <ListRow title="Supino reto" description="Peito · Barra" icon={<Dumbbell aria-hidden="true" />} onClick={showExercise} /> : <LoadingRows />}
        <Button variant="secondary" onClick={() => setLoaded(!loaded)}>{loaded ? 'Mostrar carregamento' : 'Concluir carregamento'}</Button>
      </Panel>
      <Panel bare title="Estado de erro">
        {retried ? <ListRow title="Supino reto" description="Peito · Barra" icon={<Dumbbell aria-hidden="true" />} onClick={showExercise} />
          : <InterfaceState variant="error" title="Não foi possível carregar" description="Ocorreu um erro inesperado. Tente novamente."
            action={{ label: 'Tentar novamente', onClick: () => setRetried(true) }} />}
      </Panel>
      <Panel bare title="Estado offline">
        {online ? <p role="status" className="text-sm text-primary">Conexão restabelecida no exemplo.</p>
          : <InterfaceState variant="offline" title="Você está offline" description="Conecte-se à internet e tente novamente."
            action={{ label: 'Tentar novamente', onClick: () => setOnline(true) }} />}
      </Panel>
      <Panel bare title="Atualização disponível" className="md:col-span-2">
        {showUpdate && <UpdateNotice current={updated} onUpdate={() => setUpdated(true)}
          onDismiss={() => setShowUpdate(false)} />}
        {!showUpdate && <Button variant="secondary" onClick={() => setShowUpdate(true)}>Mostrar aviso</Button>}
      </Panel>
    </div>
  )
}
