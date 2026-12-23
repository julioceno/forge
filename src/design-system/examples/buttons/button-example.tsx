import { useEffect, useRef, useState } from 'react'
import { Button, type ButtonProps } from '../../../components/forge/actions/button'
import { Panel } from '../../layout/panel'
import { Sample } from '../../layout/sample'

type ButtonExampleData = Pick<ButtonProps, 'variant' | 'icon'> & { title: string; text: string; loading: string }

export function ButtonExample({ example, announce }: { example: ButtonExampleData; announce: (message: string) => void }) {
  const [pending, setPending] = useState(false)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const { icon } = example
  return (
    <Panel title={example.title}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Sample label="Normal"><Button variant={example.variant} icon={icon} loading={pending} loadingLabel={example.loading} onClick={() => {
          if (example.variant === 'destructive' && !window.confirm('Confirmar esta ação de demonstração?')) return
          setPending(true)
          timer.current = window.setTimeout(() => {
            setPending(false)
            announce(`Ação concluída: ${example.text}`)
          }, 700)
        }}>{example.text}</Button></Sample>
        <Sample label="Pressionado"><Button variant={example.variant} icon={icon} data-preview="pressed" onClick={() => announce(example.text)}>{example.text}</Button></Sample>
        <Sample label="Desabilitado"><Button variant={example.variant} icon={icon} disabled>{example.text}</Button></Sample>
        <Sample label="Carregando"><Button variant={example.variant} loading loadingLabel={example.loading}>{example.text}</Button></Sample>
      </div>
    </Panel>
  )
}
