import { motion, useReducedMotion } from 'motion/react'
import { Check, Circle, Keyboard, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '../../../components/forge/actions/button'
import { IconButton } from '../../../components/forge/actions/icon-button'
import { ConfirmationDialog } from '../../../components/forge/feedback/confirmation-dialog'
import { Input } from '../../../components/forge/fields/input'
import { Stepper } from '../../../components/forge/fields/stepper'
import { Card } from '../../../components/forge/surfaces/card'
import { useSetEditor } from './use-set-editor'
import { completed, type WorkoutExercise } from '../workout-model'

export function WorkoutSetEditor({ exercise, onChange, inline = false }: {
  exercise: WorkoutExercise
  onChange: (exercise: WorkoutExercise) => void
  inline?: boolean
}) {
  const editor = useSetEditor(exercise, onChange)
  const reduced = useReducedMotion()
  const { current, select, expanded, setExpanded, changeSet, changeWeight, changeReps, toggle, remove, add, redo } = editor

  return (
    <div className="grid gap-3">
      <ol aria-label="Séries" className="grid gap-2">
        {exercise.sets.map((set, index) => {
          const number = index + 1
          const selected = current?.id === set.id
          const label = `Série ${number}`
          const weight = set.weightKg?.toLocaleString('pt-BR')
          if (inline) return (
            <motion.li key={set.id} layout={reduced ? false : "position"} transition={{ layout: { type: "spring", stiffness: 460, damping: 40 } }}>
              <Card className="flex flex-wrap items-center gap-2 p-2">
                <span className="w-full px-1 text-xs font-semibold text-text-secondary">Série {number}</span>
                <Input label={`Carga da série ${number} (kg)`} hideLabel kind="number" unit="kg"
                  className="w-24" defaultValue={set.weightKg === undefined ? '' : String(set.weightKg).replace('.', ',')}
                  onChange={(event) => changeWeight(set.id, event.target.value)} />
                <Input label={`Repetições da série ${number}`} hideLabel kind="number" integer unit="reps"
                  className="w-24" defaultValue={set.reps} onChange={(event) => changeReps(set.id, event.target.value)} />
                <IconButton variant="secondary" className={set.done ? 'text-primary' : 'text-text-secondary'}
                  aria-label={`${set.done ? 'Desmarcar' : 'Concluir'} série ${number}`}
                  icon={set.done ? <Check className="forge-check-pop" aria-hidden="true" /> : <Circle aria-hidden="true" />} onClick={() => toggle(set)} />
                <ConfirmationDialog title={`Remover série ${number}?`} description="O registro desta série será removido."
                  destructive confirmLabel="Remover" onConfirm={() => remove(set.id)}
                  trigger={<IconButton variant="ghost" aria-label={`Remover série ${number}`} icon={<Trash2 aria-hidden="true" />} />} />
              </Card>
            </motion.li>
          )
          return (
            <motion.li key={set.id} layout={reduced ? false : "position"} transition={{ layout: { type: "spring", stiffness: 460, damping: 40 } }}>
              <Card className={`grid gap-2 p-2 ${selected ? 'border-primary bg-primary-muted' : ''}`}>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    className="min-w-0 flex-1 justify-start px-2 text-left text-text-primary"
                    aria-label={`Editar série ${number}`}
                    aria-expanded={selected}
                    aria-controls={selected ? `serie-${set.id}` : undefined}
                    onClick={() => select(set.id)}
                    icon={<Pencil aria-hidden="true" className="text-text-secondary" />}
                  >
                    <span className="grid">
                      <span>{label}</span>
                      <span className="text-xs font-medium text-text-secondary">{set.reps} reps{weight !== undefined && ` · ${weight} kg`}</span>
                    </span>
                  </Button>
                  <IconButton
                    variant="secondary"
                    className={set.done ? 'text-primary' : 'text-text-secondary'}
                    aria-label={`${set.done ? 'Desmarcar' : 'Concluir'} série ${number}`}
                    icon={set.done ? <Check className="forge-check-pop" aria-hidden="true" /> : <Circle aria-hidden="true" />}
                    onClick={() => toggle(set)}
                  />
                </div>
                {selected && (
                  <div id={`serie-${set.id}`} role="group" aria-label={`Valores da série ${number}`}
                    className="forge-local-enter grid gap-2 border-t border-control-border pt-2">
                    <div className="grid gap-2 min-[380px]:grid-cols-2">
                      {expanded ? (
                        <>
                          <Input key={set.id + '-weight'} label={`Carga da série ${number} (kg)`} hideLabel kind="number" unit="kg"
                            placeholder="Carga" defaultValue={set.weightKg === undefined ? '' : String(set.weightKg).replace('.', ',')}
                            onChange={(event) => changeWeight(set.id, event.target.value)} />
                          <Input key={set.id + '-reps'} label={`Repetições da série ${number}`} hideLabel kind="number" integer unit="reps"
                            defaultValue={set.reps} onChange={(event) => changeReps(set.id, event.target.value)} />
                        </>
                      ) : (
                        <>
                          <Stepper label={`carga da série ${number}`} inline value={set.weightKg ?? 0} step={0.5} unit="kg"
                            onChange={(weightKg) => changeSet(set.id, { weightKg })} />
                          <Stepper label={`repetições da série ${number}`} inline value={set.reps} min={1} unit="reps"
                            onChange={(reps) => changeSet(set.id, { reps })} />
                        </>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <Button variant="ghost" className="min-h-11 px-2" icon={<Keyboard aria-hidden="true" />}
                        aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
                        {expanded ? 'Usar controles' : 'Digitar valores'}
                      </Button>
                      {set.done ? (
                        <ConfirmationDialog title={`Remover série ${number}?`} description="O registro desta série será removido."
                          destructive confirmLabel="Remover" onConfirm={() => remove(set.id)}
                          trigger={<IconButton variant="ghost" aria-label={`Remover série ${number}`} icon={<Trash2 aria-hidden="true" />} />} />
                      ) : (
                        <IconButton variant="ghost" aria-label={`Remover série ${number}`} icon={<Trash2 aria-hidden="true" />}
                          onClick={() => remove(set.id)} />
                      )}
                    </div>
                    {!set.done && (
                      <Button icon={<Check aria-hidden="true" />} onClick={() => toggle(set)}>Concluir série</Button>
                    )}
                  </div>
                )}
              </Card>
            </motion.li>
          )
        })}
      </ol>
      <Button variant="secondary" icon={<Plus aria-hidden="true" />} onClick={add}>Adicionar série</Button>
      {completed(exercise) && (
        <Button variant="secondary" icon={<RotateCcw aria-hidden="true" />} onClick={redo}>Refazer exercício</Button>
      )}
    </div>
  )
}
