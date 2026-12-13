import { useQuery } from '@tanstack/react-query'
import { useSnackbar } from 'notistack'
import { useMemo } from 'react'

import { API_ENDPOINTS, buildApiUrl } from '@/config/api'
import { useSiteContext } from '@/hooks/useSiteContext'
import type { ApiListResponse, Pid } from '@/types'
import apiFetch from '@/utils/apiFetch'

import type { UserProps } from './types'

// Users as lookup data. Drivers come from the non-paginated drivers endpoint for the
// delivery order table and schedule form; the full user list resolves recorded_by on
// payments (a handful of office staff, so one page is plenty).

export const USER_OPTIONS_LIMIT = 200

interface UseUserOptionsParams {
  enabled?: boolean
}

export function useUserOptions({ enabled = true }: UseUserOptionsParams = {}) {
  const { site } = useSiteContext()
  const { enqueueSnackbar } = useSnackbar()

  const query = useQuery<ApiListResponse<UserProps>>({
    queryKey: ['USER_OPTIONS'],
    queryFn: () =>
      apiFetch<ApiListResponse<UserProps>>(
        buildApiUrl(site, API_ENDPOINTS.users.list, {
          start: 0,
          size: USER_OPTIONS_LIMIT,
          sorting: JSON.stringify([{ id: 'last_name', desc: false }]),
        }),
        {
          method: 'GET',
          showSnackbarOnSuccess: false,
          alertMessage: { action: 'load', object: 'User list' },
          enqueueSnackbar,
        }
      ),
    staleTime: 60 * 1000,
    enabled,
  })

  const users = useMemo(() => query.data?.data ?? [], [query.data])
  const byPid = useMemo(
    () => new Map<Pid, UserProps>(users.map((user) => [user.pid, user])),
    [users]
  )

  return { users, byPid, isLoading: query.isLoading, refetch: query.refetch }
}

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
