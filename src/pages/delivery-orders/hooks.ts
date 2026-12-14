import { useQuery } from '@tanstack/react-query'
import { useSnackbar } from 'notistack'
import { useMemo } from 'react'

import { API_ENDPOINTS, buildApiUrl } from '@/config/api'
import { OBJECT_LABELS, OrderStatuses } from '@/config/constants'
import { useSiteContext } from '@/hooks/useSiteContext'
import type { InvoiceProps } from '@/pages/invoices/types'
import type { ApiListResponse, Pid } from '@/types'
import apiFetch from '@/utils/apiFetch'

import type { DeliveryOrderProps } from './types'

// A customer's completed deliveries that have no invoice yet, for raising one by hand
// after an order was completed with "create invoice" switched off. Orders do not say
// whether they are invoiced, so the customer's invoices are fetched alongside and the
// order_pids they reference are excluded. Both endpoints are non-paginated.

interface UseUninvoicedOrdersParams {
  customerPid: Pid | null | undefined
  enabled?: boolean
}

export function useUninvoicedOrders({ customerPid, enabled = true }: UseUninvoicedOrdersParams) {
  const { site } = useSiteContext()
  const { enqueueSnackbar } = useSnackbar()
  const active = enabled && Boolean(customerPid)

  const orders = useQuery<ApiListResponse<DeliveryOrderProps>>({
    queryKey: ['CUSTOMER_ORDERS', customerPid],
    queryFn: () =>
      apiFetch<ApiListResponse<DeliveryOrderProps>>(
        buildApiUrl(site, API_ENDPOINTS.deliveryOrders.byCustomer, { customer_pid: customerPid }),
        {
          method: 'GET',
          showSnackbarOnSuccess: false,
          alertMessage: { action: 'load', object: `${OBJECT_LABELS.DELIVERY_ORDER} list` },
          enqueueSnackbar,
        }
      ),
    staleTime: 30 * 1000,
    enabled: active,
  })

  const invoices = useQuery<ApiListResponse<InvoiceProps>>({
    queryKey: ['CUSTOMER_INVOICES', customerPid],
    queryFn: () =>
      apiFetch<ApiListResponse<InvoiceProps>>(
        buildApiUrl(site, API_ENDPOINTS.invoices.byCustomer, { customer_pid: customerPid }),
        {
          method: 'GET',
          showSnackbarOnSuccess: false,
          alertMessage: { action: 'load', object: `${OBJECT_LABELS.INVOICE} list` },
          enqueueSnackbar,
        }
      ),
    staleTime: 30 * 1000,
    enabled: active,
  })

  const uninvoiced = useMemo(() => {
    const invoiced = new Set(
      (invoices.data?.data ?? []).map((invoice) => invoice.order_pid).filter(Boolean)
    )
    return (orders.data?.data ?? [])
      .filter((order) => order.status === OrderStatuses.DELIVERED && !invoiced.has(order.pid))
      .sort((a, b) => (b.delivered_at ?? '').localeCompare(a.delivered_at ?? ''))
  }, [orders.data, invoices.data])

  return {
    orders: uninvoiced,
    isLoading: active && (orders.isLoading || invoices.isLoading),
  }
}
