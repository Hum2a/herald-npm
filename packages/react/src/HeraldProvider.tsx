import { createContext, useMemo } from 'react'
import { herald } from '@herald/core'
import type { HeraldInstance } from '@herald/core'
import type { HeraldProviderProps } from './types.js'

export const HeraldContext = createContext<HeraldInstance | null>(null)

export function HeraldProvider({ config, children }: HeraldProviderProps) {
  const instance = useMemo(() => herald(config), [config])
  return (
    <HeraldContext.Provider value={instance}>
      {children}
    </HeraldContext.Provider>
  )
}
