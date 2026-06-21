import { createContext, useContext, useState } from 'react'
import type { HeraldRootProps, HeraldWidgetVariant } from './types.js'

export interface HeraldUiContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  variant: HeraldWidgetVariant
}

export const HeraldUiContext = createContext<HeraldUiContextValue | null>(null)

/**
 * Access Herald UI state from composition primitives.
 *
 * @example
 * ```tsx
 * const { open, setOpen } = useHeraldUi()
 * ```
 */
export function useHeraldUi(): HeraldUiContextValue {
  const ctx = useContext(HeraldUiContext)
  if (!ctx) {
    throw new Error('Herald UI components must be used inside <HeraldRoot>')
  }
  return ctx
}

/**
 * Root container for a custom Herald UI. Sets `data-herald-widget` and `data-variant`.
 *
 * @example
 * ```tsx
 * <HeraldRoot variant="popover">
 *   <HeraldTrigger />
 *   <HeraldPanel>...</HeraldPanel>
 * </HeraldRoot>
 * ```
 */
export function HeraldRoot({ variant = 'popover', children }: HeraldRootProps) {
  const [open, setOpen] = useState(false)
  return (
    <HeraldUiContext.Provider value={{ open, setOpen, variant }}>
      <div data-herald-widget data-variant={variant}>
        {children}
      </div>
    </HeraldUiContext.Provider>
  )
}
