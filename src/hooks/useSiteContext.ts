import { useContext } from 'react'

import type { SiteContextType } from '@/contexts/types'
import { SiteContext } from '@/contexts/types'

export type { SiteContextType }

export function useSiteContext(): SiteContextType {
  const context = useContext(SiteContext)
  if (!context) {
    throw new Error('useSiteContext must be used within a SiteProvider')
  }
  return context
}
