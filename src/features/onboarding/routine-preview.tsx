import { Layers } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Card } from '../../components/forge/surfaces/card'
import { EquipmentIcon } from '../../components/forge/exercise/equipment-icon'
import { ListRow } from '../../components/forge/surfaces/list-row'

export function RoutinePreview() {
  const reduced = useReducedMotion()
  return (
    <Card className="space-y-4 border-control-border p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xl font-bold">Treino A</p>
          <p className="text-sm text-text-secondary">Exemplo de ficha</p>
        </div>
        <Layers aria-hidden="true" className="size-5 text-primary" />
      </div>
      <div className="grid gap-2">
        {['Supino reto', 'Remada curvada', 'Rosca direta'].map((title, index) => (
          <motion.div key={title} initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0 : 0.2, delay: reduced ? 0 : 0.04 * index, ease: 'easeOut' }}>
            <ListRow title={title} icon={<EquipmentIcon equipment="Barra" />} chevron={false}
              className="border-control-border bg-surface-elevated" />
          </motion.div>
        ))}
      </div>
      <p className="border-t border-border pt-3 text-sm text-text-secondary">3 exercícios · Exemplo ilustrativo</p>
    </Card>
  )
}
