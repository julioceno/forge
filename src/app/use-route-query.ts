import { useLayoutEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'

/** Keep controlled inputs synchronous while the router commits URL replacements.
 * A route update from a previous keystroke must not replace the newer draft.
 */
export function useRouteQuery() {
  const [url, replaceUrl] = useSearchParams()
  const [params, setParams] = useState(() => new URLSearchParams(url))
  const current = useRef(params)
  const pending = useRef<string | undefined>(undefined)

  useLayoutEffect(() => {
    const value = url.toString()
    if (pending.current !== undefined) {
      if (value === pending.current) pending.current = undefined
      else return
    }
    if (current.current.toString() === value) return
    const next = new URLSearchParams(url)
    current.current = next
    setParams(next)
  }, [url])

  function replace(value: URLSearchParams | Record<string, string>) {
    const next = new URLSearchParams(value)
    const serialized = next.toString()
    if (serialized === current.current.toString()) return
    current.current = next
    pending.current = serialized
    setParams(next)
    replaceUrl(next, { replace: true })
  }

  return [params, replace] as const
}
