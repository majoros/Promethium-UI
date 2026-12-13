import type { ReactNode } from 'react'
import { useMemo } from 'react'

import type { SiteProps } from '@/types'

import { SiteContext } from './types'

// Runtime site config, read once from the window.* globals that index.html sets
// (and docker-entrypoint.sh fills in for deployed environments).

function readSiteProps(): SiteProps {
  return {
    title: window.site_title ?? 'Promethium',
    base_url: window.site_base_url ?? window.location.origin,
    api_path: window.site_api_path ?? '/api/v1',
    env: window.site_env ?? 'DEV',
  }
}

interface SiteProviderProps {
  readonly children: ReactNode
}

export function SiteProvider({ children }: SiteProviderProps) {
  const value = useMemo(() => ({ site: readSiteProps() }), [])
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}
