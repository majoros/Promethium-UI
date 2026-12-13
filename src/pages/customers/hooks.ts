import { useQuery } from '@tanstack/react-query'
import { useSnackbar } from 'notistack'
import { useMemo } from 'react'

import { API_ENDPOINTS, buildApiUrl } from '@/config/api'
import { OBJECT_LABELS } from '@/config/constants'
import { useSiteContext } from '@/hooks/useSiteContext'
import type { ApiListResponse, Pid } from '@/types'
import apiFetch from '@/utils/apiFetch'

import type { CustomerProps } from './types'

// Customers as lookup data for other pages: the tank table shows a customer name for
// each customer_pid, and forms pick a customer from a list. One page of the list
// endpoint, sorted by last name, cached for a minute. Large enough for a local oil
// company; switch to server-side search in CustomerAutocomplete if that stops being true.

export const CUSTOMER_OPTIONS_LIMIT = 500

interface UseCustomerOptionsParams {
  enabledOnly?: boolean
  enabled?: boolean
}

export function useCustomerOptions({
  enabledOnly = false,
  enabled = true,
}: UseCustomerOptionsParams = {}) {
  const { site } = useSiteContext()
  const { enqueueSnackbar } = useSnackbar()

  const query = useQuery<ApiListResponse<CustomerProps>>({
    queryKey: ['CUSTOMER_OPTIONS', { enabledOnly }],
    queryFn: () =>
      apiFetch<ApiListResponse<CustomerProps>>(
        buildApiUrl(site, API_ENDPOINTS.customers.list, {
          start: 0,
          size: CUSTOMER_OPTIONS_LIMIT,
          sorting: JSON.stringify([{ id: 'last_name', desc: false }]),
          limit_by_enabled: enabledOnly,
        }),
        {
          method: 'GET',
          showSnackbarOnSuccess: false,
          alertMessage: { action: 'load', object: `${OBJECT_LABELS.CUSTOMER} list` },
          enqueueSnackbar,
        }
      ),
    staleTime: 60 * 1000,
    enabled,
  })

  const customers = useMemo(() => query.data?.data ?? [], [query.data])
  const byPid = useMemo(
    () => new Map<Pid, CustomerProps>(customers.map((customer) => [customer.pid, customer])),
    [customers]
  )

  return { customers, byPid, isLoading: query.isLoading, refetch: query.refetch }
}
