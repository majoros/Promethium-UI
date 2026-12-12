import type { QueryMeta } from '@tanstack/react-query'
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import type {
  MRT_ColumnFiltersState,
  MRT_PaginationState,
  MRT_SortingState,
} from 'material-react-table'
import type { EnqueueSnackbar } from 'notistack'

import type { QueryParamValue } from '@/config/api'
import { buildApiUrl } from '@/config/api'
import { useSiteContext } from '@/hooks/useSiteContext'
import type { ApiListResponse, ApiResponse, Pid } from '@/types'
import apiFetch from '@/utils/apiFetch'

// Table-backed data access. Every hook takes an endpoint path from API_ENDPOINTS
// and builds the URL from the site config, so pages never assemble URLs.

// Reads

export interface UsePaginatedQueryParams<T> {
  /** List endpoint path, e.g. API_ENDPOINTS.customers.list */
  path: string
  /** Cache key prefix, unique per table: 'CUSTOMERS_TABLE' */
  queryKeyPrefix: string
  /** Singular object name for the error snackbar. */
  object: string
  columnFilters: MRT_ColumnFiltersState
  globalFilter: string
  pagination: MRT_PaginationState
  sorting: MRT_SortingState
  snackbar: EnqueueSnackbar
  transformResponse?: (json: ApiListResponse<T>) => ApiListResponse<T>
  /** Extra query params, e.g. { limit_by_enabled: true } */
  additionalQueryParams?: Record<string, QueryParamValue>
  enabled?: boolean
  meta?: QueryMeta
}

export function usePaginatedQuery<T>(params: UsePaginatedQueryParams<T>) {
  const { site } = useSiteContext()

  return useQuery<ApiListResponse<T>>({
    queryKey: [
      params.queryKeyPrefix,
      {
        columnFilters: params.columnFilters,
        globalFilter: params.globalFilter,
        pagination: params.pagination,
        sorting: params.sorting,
        additionalQueryParams: params.additionalQueryParams,
      },
    ],
    queryFn: async () => {
      const url = new URL(buildApiUrl(site, params.path, params.additionalQueryParams))
      url.searchParams.set('start', `${params.pagination.pageIndex * params.pagination.pageSize}`)
      url.searchParams.set('size', `${params.pagination.pageSize}`)
      url.searchParams.set('filters', JSON.stringify(params.columnFilters ?? []))
      url.searchParams.set('globalFilter', params.globalFilter ?? '')
      url.searchParams.set('sorting', JSON.stringify(params.sorting ?? []))

      const ret = await apiFetch<ApiListResponse<T>>(url.href, {
        method: 'GET',
        showSnackbarOnSuccess: false,
        alertMessage: { action: 'load', object: params.object },
        enqueueSnackbar: params.snackbar,
      })
      return params.transformResponse ? params.transformResponse(ret) : ret
    },
    placeholderData: keepPreviousData,
    enabled: params.enabled,
    meta: params.meta,
  })
}

export interface UseObjectQueryParams {
  /** Endpoint path that returns one object. */
  path: string
  queryKeyPrefix: string
  object: string
  /** Query params that identify the object: { pid } or { email } */
  params: Record<string, QueryParamValue>
  snackbar: EnqueueSnackbar
  enabled?: boolean
}

/** One object by pid (or another lookup param), e.g. a customer with its tanks. */
export function useObjectQuery<T>(options: UseObjectQueryParams) {
  const { site } = useSiteContext()

  return useQuery<ApiResponse<T>>({
    queryKey: [options.queryKeyPrefix, options.params],
    queryFn: () =>
      apiFetch<ApiResponse<T>>(buildApiUrl(site, options.path, options.params), {
        method: 'GET',
        showSnackbarOnSuccess: false,
        alertMessage: { action: 'load', object: options.object },
        enqueueSnackbar: options.snackbar,
      }),
    enabled: options.enabled,
  })
}

// Writes
//
// D is the object the API returns, P the payload it accepts. Pages pass the Create /
// Update types from their types.ts so a form cannot send a field the API rejects.

interface MutationProps<D> {
  /** Single-object endpoint path, e.g. API_ENDPOINTS.customers.one */
  path: string
  object: string
  snackbar: EnqueueSnackbar
  onSuccess?: (data: ApiResponse<D>) => Promise<void> | void
  showSuccessSnackbar?: boolean
}

export function useCreateRow<D, P>(props: MutationProps<D>) {
  const { site } = useSiteContext()

  return useMutation({
    mutationFn: (payload: P) =>
      apiFetch<ApiResponse<D>>(buildApiUrl(site, props.path), {
        method: 'POST',
        alertMessage: { action: 'created', object: props.object, verb: 'create' },
        enqueueSnackbar: props.snackbar,
        showSnackbarOnSuccess: props.showSuccessSnackbar ?? true,
        body: JSON.stringify(payload),
      }),
    onSuccess: (data) => props.onSuccess?.(data),
  })
}

export interface EditRowVariables<P> {
  pid: Pid
  payload: P
}

export function useEditRow<D, P>(props: MutationProps<D>) {
  const { site } = useSiteContext()

  return useMutation({
    mutationFn: ({ pid, payload }: EditRowVariables<P>) =>
      apiFetch<ApiResponse<D>>(buildApiUrl(site, props.path, { pid }), {
        method: 'PATCH',
        alertMessage: { action: 'updated', object: props.object, verb: 'update' },
        enqueueSnackbar: props.snackbar,
        showSnackbarOnSuccess: props.showSuccessSnackbar ?? true,
        body: JSON.stringify(payload),
      }),
    onSuccess: (data) => props.onSuccess?.(data),
  })
}

export function useDeleteRow(props: MutationProps<boolean>) {
  const { site } = useSiteContext()

  return useMutation({
    mutationFn: ({ pid }: { pid: Pid }) =>
      apiFetch<ApiResponse<boolean>>(buildApiUrl(site, props.path, { pid }), {
        method: 'DELETE',
        alertMessage: { action: 'deleted', object: props.object, verb: 'delete' },
        enqueueSnackbar: props.snackbar,
        showSnackbarOnSuccess: props.showSuccessSnackbar ?? true,
      }),
    onSuccess: (data) => props.onSuccess?.(data),
  })
}

export interface RowActionVariables<P> {
  pid: Pid
  payload?: P
}

interface RowActionProps<D> extends MutationProps<D> {
  /** Past tense for the snackbar: 'scheduled', 'dispatched', 'voided'. */
  action: string
  /** Verb for the failure message; defaults to the action with -ed/-d stripped. */
  verb?: string
}

/**
 * A lifecycle action on one object: the POST endpoints that take ?pid= and an
 * optional body (schedule, dispatch, complete, cancel, void).
 */
export function useRowAction<D, P = undefined>(props: RowActionProps<D>) {
  const { site } = useSiteContext()
  const verb = props.verb ?? props.action.replace(/(ed|d)$/, '')

  return useMutation({
    mutationFn: ({ pid, payload }: RowActionVariables<P>) =>
      apiFetch<ApiResponse<D>>(buildApiUrl(site, props.path, { pid }), {
        method: 'POST',
        alertMessage: { action: props.action, object: props.object, verb },
        enqueueSnackbar: props.snackbar,
        showSnackbarOnSuccess: props.showSuccessSnackbar ?? true,
        body: payload === undefined ? undefined : JSON.stringify(payload),
      }),
    onSuccess: (data) => props.onSuccess?.(data),
  })
}
