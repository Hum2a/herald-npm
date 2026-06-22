import type { HeraldConfig, HeraldEntry } from '@techystuff/herald-core'
import type { ReactNode } from 'react'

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
  children: ReactNode
}

export type HeraldWidgetVariant = 'modal' | 'drawer' | 'popover' | 'banner' | 'inline'

export interface HeraldRootProps {
  variant?: HeraldWidgetVariant
  children: ReactNode
}

export interface HeraldTriggerProps {
  children?: ReactNode
}

export interface HeraldPanelProps {
  children?: ReactNode
}

export interface HeraldItemProps {
  entry: HeraldEntry
  unread?: boolean
  onSelect?: (id: string) => void
}

export interface HeraldWidgetProps {
  variant?: HeraldWidgetVariant
  trigger?: ReactNode
  showOnce?: boolean
}
