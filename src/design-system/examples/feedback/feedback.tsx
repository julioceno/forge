import { CircleCheck, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../components/forge/actions/button'
import { ConfirmationDialog } from '../../../components/forge/feedback/confirmation-dialog'
import { FeedbackBanner } from '../../../components/forge/feedback/feedback-banner'
import { SuccessToast } from '../../../components/forge/feedback/success-toast'
import { Panel } from '../../layout/panel'

export function Feedback() {
  const [toast, setToast] = useState({ title: 'Treino salvo com sucesso', open: false })
  const [error, setError] = useState(true)
  const [offline, setOffline] = useState(true)
  function notify(title: string) { setToast({ title, open: true }) }

  return (
    <div className="grid gap-x-4 gap-y-6 md:grid-cols-2">
      <Panel bare title="Diálogo de confirmação" description="Confirme alterações importantes.">
        <ConfirmationDialog title="Salvar alterações?" description="As mudanças feitas na ficha de treino serão aplicadas."
          trigger={<Button className="w-full" icon={<CircleCheck aria-hidden="true" />}>Salvar alterações</Button>}
          onConfirm={() => notify('Treino salvo com sucesso')} />
      </Panel>
      <Panel bare title="Diálogo destrutivo" description="Confirme ações irreversíveis.">
        <ConfirmationDialog destructive title="Excluir ficha?" description="Esta ação não pode ser desfeita. A ficha será removida da sua lista."
          confirmLabel="Excluir" trigger={<Button variant="destructive" className="w-full" icon={<Trash2 aria-hidden="true" />}>Excluir ficha</Button>}
          onConfirm={() => notify('Ficha de exemplo excluída')} />
      </Panel>
      <Panel bare className="md:col-span-2" title="Toast de sucesso">
        <FeedbackBanner title="Treino salvo com sucesso" variant="success" />
        <Button variant="secondary" onClick={() => notify('Treino salvo com sucesso')}>Mostrar toast</Button>
        <SuccessToast title={toast.title} open={toast.open} onOpenChange={(open) => setToast({ ...toast, open })} />
      </Panel>
      <Panel bare className="md:col-span-2" title="Alerta de erro">
        {error ? <FeedbackBanner title="Não foi possível concluir o treino" description="Ocorreu um erro de conexão. Tente novamente."
          variant="error" onClose={() => setError(false)}
          action={{ label: 'Tentar novamente', onClick: () => { setError(false); notify('Operação concluída') } }} />
          : <Button variant="secondary" onClick={() => setError(true)}>Mostrar alerta de erro</Button>}
      </Panel>
      <Panel bare className="md:col-span-2" title="Aviso de offline">
        {offline ? <FeedbackBanner title="Você está offline" description="Algumas funcionalidades precisam de internet para funcionar."
          variant="offline" onClose={() => setOffline(false)}
          action={{ label: 'Tentar novamente', onClick: () => { setOffline(false); notify('Conexão restabelecida no exemplo') } }} />
          : <Button variant="secondary" onClick={() => setOffline(true)}>Mostrar aviso de offline</Button>}
      </Panel>
    </div>
  )
}
