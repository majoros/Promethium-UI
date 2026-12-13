import { createContext } from 'react'

import type { SiteProps } from '@/types'

export interface SiteContextType {
  site: SiteProps
}

export const SiteContext = createContext<SiteContextType | undefined>(undefined)
