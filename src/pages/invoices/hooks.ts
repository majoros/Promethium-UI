import { useQuery } from '@tanstack/react-query'
import { useSnackbar } from 'notistack'
import { useMemo } from 'react'

import { API_ENDPOINTS, buildApiUrl } from '@/config/api'
import { OBJECT_LABELS } from '@/config/constants'
import { useSiteContext } from '@/hooks/useSiteContext'
import type { ApiListResponse, Pid } from '@/types'
import apiFetch from '@/utils/apiFetch'

import type { InvoiceProps } from './types'

// Invoices as lookup data: the payment table shows an invoice number for each
// invoice_pid, and the record-payment form picks an open invoice. With openOnly the
// non-paginated /invoices/open endpoint is used; otherwise the most recent page of
// the list, which is where the payments being looked at almost always are.

export const INVOICE_OPTIONS_LIMIT = 500

interface UseInvoiceOptionsParams {
  /** Only invoices that can still take a payment (OPEN or PARTIAL). */
  openOnly?: boolean
  enabled?: boolean
}

export function useInvoiceOptions({
  openOnly = false,
  enabled = true,
}: UseInvoiceOptionsParams = {}) {
  const { site } = useSiteContext()
  const { enqueueSnackbar } = useSnackbar()

  const query = useQuery<ApiListResponse<InvoiceProps>>({
    queryKey: ['INVOICE_OPTIONS', { openOnly }],
    queryFn: () =>
      apiFetch<ApiListResponse<InvoiceProps>>(
        openOnly
          ? buildApiUrl(site, API_ENDPOINTS.invoices.open)
          : buildApiUrl(site, API_ENDPOINTS.invoices.list, {
              start: 0,
              size: INVOICE_OPTIONS_LIMIT,
              sorting: JSON.stringify([{ id: 'issued_on', desc: true }]),
            }),
        {
          method: 'GET',
          showSnackbarOnSuccess: false,
          alertMessage: { action: 'load', object: `${OBJECT_LABELS.INVOICE} list` },
          enqueueSnackbar,
        }
      ),
    staleTime: 60 * 1000,
    enabled,
  })

  const invoices = useMemo(() => query.data?.data ?? [], [query.data])
  const byPid = useMemo(
    () => new Map<Pid, InvoiceProps>(invoices.map((invoice) => [invoice.pid, invoice])),
    [invoices]
  )

  return { invoices, byPid, isLoading: query.isLoading, refetch: query.refetch }
}
