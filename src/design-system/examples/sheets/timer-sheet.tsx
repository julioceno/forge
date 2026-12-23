import { Bell, Play } from 'lucide-react'
import { useState } from 'react'
import { BottomSheet } from '../../../components/forge/overlays/bottom-sheet'
import { Button } from '../../../components/forge/actions/button'
import { Stepper } from '../../../components/forge/fields/stepper'
import { RadioChoice } from '../../../components/forge/selection/radio-choice'
import { RadioChoices } from '../../../components/forge/selection/radio-choices'
import { Switch } from '../../../components/forge/selection/switch'

const play = <Play aria-hidden="true" fill="currentColor" />

const defaultTimer = { minutes: 1, seconds: 30, sound: 'Padrão', repeat: true }

export function TimerSheet({ announce }: { announce: (message: string) => void }) {
  const [timer, setTimer] = useState(defaultTimer)
  const [showSounds, setShowSounds] = useState(false)
  const dirty = timer.minutes !== defaultTimer.minutes || timer.seconds !== defaultTimer.seconds ||
    timer.sound !== defaultTimer.sound || timer.repeat !== defaultTimer.repeat
  const empty = timer.minutes === 0 && timer.seconds === 0

  function reset() {
    setTimer(defaultTimer)
    setShowSounds(false)
  }

  return (
    <BottomSheet title="Timer de descanso" trigger={<Button variant="secondary" className="mt-auto w-full">Abrir formulário</Button>}
      confirmDismiss={() => {
        if (dirty && !window.confirm('Descartar os ajustes do timer?')) return false
        reset()
        return true
      }}
      footer={(finish) => <Button className="w-full" icon={play} disabled={empty} onClick={() => {
        announce(`Ajustes confirmados: ${timer.minutes} min e ${timer.seconds} s`)
        reset()
        finish()
      }}>Iniciar timer</Button>}>
      <div className="grid gap-4">
        <Stepper label="Tempo (min)" value={timer.minutes} max={59} onChange={(minutes) => setTimer({ ...timer, minutes })} />
        <Stepper label="Segundos" value={timer.seconds} max={59} onChange={(seconds) => setTimer({ ...timer, seconds })} />
        <div className="space-y-2">
          <p className="text-sm font-semibold">Som de conclusão</p>
          <Button variant="secondary" className="w-full justify-start" icon={<Bell aria-hidden="true" />} aria-expanded={showSounds}
            onClick={() => setShowSounds(!showSounds)}>{timer.sound}</Button>
          {showSounds && <RadioChoices aria-label="Som de conclusão" value={timer.sound}
            onValueChange={(sound) => { setTimer({ ...timer, sound }); setShowSounds(false) }}>
            {['Padrão', 'Suave', 'Silencioso'].map((sound) => <RadioChoice key={sound} label={sound} value={sound} />)}
          </RadioChoices>}
        </div>
        <Switch label="Repetir automaticamente" checked={timer.repeat} onCheckedChange={(repeat) => setTimer({ ...timer, repeat })} />
      </div>
    </BottomSheet>
  )
}
