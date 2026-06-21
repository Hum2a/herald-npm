import type { HeraldConfig, HeraldEntry } from '@herald/core'

export interface UseHeraldReturn {
  entries: HeraldEntry[]
  unread: HeraldEntry[]
  unreadCount: number
  isLoading: boolean
  error: Error | null
  markSeen: (id: string) => void
  markAllSeen: () => void
  refetch: () => void
}

export interface HeraldProviderProps {
  config: HeraldConfig
  children: React.ReactNode
}

export type HeraldWidgetVariant = 'modal' | 'drawer' | 'popover' | 'banner' | 'inline'

export interface HeraldWidgetProps {
  variant?: HeraldWidgetVariant
  trigger?: React.ReactNode
  showOnce?: boolean
}
