import { useQuery } from '@tanstack/react-query'
import { useSnackbar } from 'notistack'
import { useMemo } from 'react'

import { API_ENDPOINTS, buildApiUrl } from '@/config/api'
import { useSiteContext } from '@/hooks/useSiteContext'
import type { ApiListResponse, Pid } from '@/types'
import apiFetch from '@/utils/apiFetch'

import type { UserProps } from './types'

// Drivers as lookup data: the delivery order table shows and filters by driver, and
// the schedule form picks one. The drivers endpoint is not paginated.

interface UseDriverOptionsParams {
  /** Only drivers who can currently be assigned (the server default). */
  enabledOnly?: boolean
  enabled?: boolean
}

export function useDriverOptions({
  enabledOnly = true,
  enabled = true,
}: UseDriverOptionsParams = {}) {
  const { site } = useSiteContext()
  const { enqueueSnackbar } = useSnackbar()

  const query = useQuery<ApiListResponse<UserProps>>({
    queryKey: ['DRIVER_OPTIONS', { enabledOnly }],
    queryFn: () =>
      apiFetch<ApiListResponse<UserProps>>(
        buildApiUrl(site, API_ENDPOINTS.users.drivers, { enabled_only: enabledOnly }),
        {
          method: 'GET',
          showSnackbarOnSuccess: false,
          alertMessage: { action: 'load', object: 'Driver list' },
          enqueueSnackbar,
        }
      ),
    staleTime: 60 * 1000,
    enabled,
  })

  const drivers = useMemo(() => query.data?.data ?? [], [query.data])
  const byPid = useMemo(
    () => new Map<Pid, UserProps>(drivers.map((driver) => [driver.pid, driver])),
    [drivers]
  )

  return { drivers, byPid, isLoading: query.isLoading, refetch: query.refetch }
}
