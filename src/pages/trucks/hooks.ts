import { useQuery } from '@tanstack/react-query'
import { useSnackbar } from 'notistack'
import { useMemo } from 'react'

import { API_ENDPOINTS, buildApiUrl } from '@/config/api'
import { useSiteContext } from '@/hooks/useSiteContext'
import type { ApiListResponse, Pid } from '@/types'
import apiFetch from '@/utils/apiFetch'

import type { TruckProps } from './types'

// Trucks in service as lookup data for the delivery order table and schedule form.
// The active trucks endpoint is not paginated.

export function useTruckOptions({ enabled = true }: { enabled?: boolean } = {}) {
  const { site } = useSiteContext()
  const { enqueueSnackbar } = useSnackbar()

  const query = useQuery<ApiListResponse<TruckProps>>({
    queryKey: ['TRUCK_OPTIONS'],
    queryFn: () =>
      apiFetch<ApiListResponse<TruckProps>>(buildApiUrl(site, API_ENDPOINTS.trucks.active), {
        method: 'GET',
        showSnackbarOnSuccess: false,
        alertMessage: { action: 'load', object: 'Truck list' },
        enqueueSnackbar,
      }),
    staleTime: 60 * 1000,
    enabled,
  })

  const trucks = useMemo(() => query.data?.data ?? [], [query.data])
  const byPid = useMemo(
    () => new Map<Pid, TruckProps>(trucks.map((truck) => [truck.pid, truck])),
    [trucks]
  )

  return { trucks, byPid, isLoading: query.isLoading, refetch: query.refetch }
}
