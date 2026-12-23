import { Info } from 'lucide-react'

export function Unavailable() {
  return <><Info aria-hidden="true" className="size-4 shrink-0 text-text-secondary" /><span className="sr-only">Indisponível</span></>
}
