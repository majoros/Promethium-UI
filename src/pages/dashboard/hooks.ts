import { useQuery } from '@tanstack/react-query'
import { useSnackbar } from 'notistack'

import type { QueryParamValue } from '@/config/api'
import { API_ENDPOINTS, buildApiUrl } from '@/config/api'
import { useSiteContext } from '@/hooks/useSiteContext'
import type {
  DeliveriesReport,
  DeliveriesReportParams,
  DriverActivityReport,
  DateRangeParams,
  ReceivablesReport,
  RefillProjectionParams,
  RefillProjectionReport,
} from '@/pages/reports/types'
import type { ApiResponse } from '@/types'
import apiFetch from '@/utils/apiFetch'

// The dashboard's data: one query per report. Reports return a single object with
// their rows inside, so these are plain object queries rather than paginated ones.
// Failures surface in the tile (TileState) rather than as a snackbar, so a broken
// report does not nag on every refetch.

const REPORT_STALE_TIME = 60 * 1000

interface UseReportParams {
  path: string
  queryKeyPrefix: string
  /** Named in the error message if the request fails. */
  object: string
  params?: Record<string, QueryParamValue>
  enabled?: boolean
}

function useReport<T>({
  path,
  queryKeyPrefix,
  object,
  params = {},
  enabled = true,
}: UseReportParams) {
  const { site } = useSiteContext()
  const { enqueueSnackbar } = useSnackbar()

  const query = useQuery<ApiResponse<T>>({
    queryKey: [queryKeyPrefix, params],
    queryFn: () =>
      apiFetch<ApiResponse<T>>(buildApiUrl(site, path, params), {
        method: 'GET',
        showSnackbarOnSuccess: false,
        showSnackbarOnError: false,
        alertMessage: { action: 'load', object },
        enqueueSnackbar,
      }),
    staleTime: REPORT_STALE_TIME,
    enabled,
  })

  return {
    data: query.data?.data ?? undefined,
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: query.refetch,
  }
}

export const useDeliveriesReport = (params: DeliveriesReportParams) =>
  useReport<DeliveriesReport>({
    path: API_ENDPOINTS.reports.deliveries,
    queryKeyPrefix: 'REPORT_DELIVERIES',
    object: 'deliveries report',
    params: { ...params },
  })

export const useDriverActivityReport = (params: DateRangeParams) =>
  useReport<DriverActivityReport>({
    path: API_ENDPOINTS.reports.driverActivity,
    queryKeyPrefix: 'REPORT_DRIVER_ACTIVITY',
    object: 'driver activity report',
    params: { ...params },
  })

export const useReceivablesReport = () =>
  useReport<ReceivablesReport>({
    path: API_ENDPOINTS.reports.receivables,
    queryKeyPrefix: 'REPORT_RECEIVABLES',
    object: 'receivables report',
  })

export const useRefillProjectionReport = (params: RefillProjectionParams) =>
  useReport<RefillProjectionReport>({
    path: API_ENDPOINTS.reports.refillProjection,
    queryKeyPrefix: 'REPORT_REFILL_PROJECTION',
    object: 'refill projection',
    params: { ...params },
  })
