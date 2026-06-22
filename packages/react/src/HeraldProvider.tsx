import { createContext, useMemo } from 'react'
import { herald } from '@techystuff/herald-core'
import type { HeraldInstance } from '@techystuff/herald-core'
import type { HeraldProviderProps } from './types.js'

export const HeraldContext = createContext<HeraldInstance | null>(null)

/**
 * Provides a Herald instance to child hooks and components.
 *
 * @example
 * ```tsx
 * <HeraldProvider config={{ source: jsonAdapter({ entries }) }}>
 *   <HeraldWidget />
 * </HeraldProvider>
 * ```
 */
export function HeraldProvider({ config, children }: HeraldProviderProps) {
  const instance = useMemo(() => herald(config), [config])
  return (
    <HeraldContext.Provider value={instance}>
      {children}
    </HeraldContext.Provider>
  )
}
