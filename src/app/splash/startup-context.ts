import { createContext } from 'react'

export const StartupContext = createContext({ blocked: false, markReady: () => {} })
