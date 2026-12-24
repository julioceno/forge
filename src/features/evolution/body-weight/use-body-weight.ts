import { useEffect, useState } from 'react'
import { localDay } from '../model/analytics'
import { readBodyWeights, removeBodyWeight, saveBodyWeight, type BodyWeight } from '../../../storage/body-weight-library'

export function useBodyWeight() {
  const [items, setItems] = useState<BodyWeight[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { void readBodyWeights().then(setItems).catch(() => setError('Não foi possível carregar as medições.')) }, [])
  async function save(date: string, input: string, id?: string) {
    const kg = Number(input.replace(',', '.'))
    if (!/^\d+(?:[.,]\d{1,2})?$/.test(input) || kg <= 0 || kg > 500 || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date > localDay(Date.now())) {
      setError('Informe um peso e uma data válidos.')
      return false
    }
    const item = { id: id ?? crypto.randomUUID(), date, kg }
    setBusy(true)
    try {
      await saveBodyWeight(item)
      setItems((current) => [...current.filter((entry) => entry.id !== item.id), item])
      setError('')
      return true
    } catch {
      setError('Não foi possível salvar a medição.')
      return false
    } finally { setBusy(false) }
  }
  async function remove(id: string) {
    setBusy(true)
    try {
      await removeBodyWeight(id)
      setItems((current) => current.filter((item) => item.id !== id))
      setError('')
    } catch { setError('Não foi possível excluir a medição.') }
    finally { setBusy(false) }
  }
  return { items: items.toSorted((a, b) => a.date.localeCompare(b.date)), error, busy, save, remove }
}
