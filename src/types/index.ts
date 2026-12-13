// Shared API and site types. Domain entity types live beside their pages
// (src/pages/<domain>/types.ts) and mirror the backend's OpenAPI schemas
// (docs/openapi.json).

/** UUID string. The backend calls every object's public identifier a PID. */
export type Pid = string

/** A decimal serialized as a string, e.g. "275.00". Use Number() before arithmetic. */
export type DecimalString = string

/** A calendar date, YYYY-MM-DD. */
export type IsoDate = string

/** An ISO 8601 timestamp. */
export type IsoDateTime = string

/** Runtime site config, set on window.* by index.html (see src/global.d.ts). */
export interface SiteProps {
  title: string
  base_url: string
  api_path: string
  env: string
}

/** Timestamps every persisted object carries. */
export interface Timestamped {
  created_at: IsoDateTime | null
  updated_at: IsoDateTime | null
}

// API envelope (PromethiumResponse[T])

export interface ApiErrorDetail {
  field?: string
  label?: string
  message: string
}

export interface ResponseMeta {
  /** -1 when the endpoint is not paginated. */
  total_row_count: number | null
  timestamp: IsoDateTime | null
  api_version: string | null
}

export interface ApiResponse<D> {
  status: string
  code: number
  message: string
  data: D | null
  errors?: ApiErrorDetail[] | null
  debug?: unknown
  context?: Record<string, unknown>
  meta: ResponseMeta
}

export type ApiListResponse<D> = ApiResponse<D[]>

/** FastAPI's own 422 body, returned before a request reaches a Promethium handler. */
export interface HttpValidationError {
  detail: {
    loc: (string | number)[]
    msg: string
    type: string
  }[]
}

// Table search (the paginated list endpoints)

export type SearchFilterValue = string | boolean | number | (string | null)[]

export interface SearchFilter {
  /** Column id to filter. */
  id: string
  /** String for text filters, two-item list for date ranges, list for multi-select. */
  value: SearchFilterValue
}

export interface SearchSorting {
  id: string
  desc: boolean
}

/** Query params every paginated list endpoint accepts. */
export interface PaginatedQueryParams {
  start?: number
  size?: number
  sorting?: SearchSorting[]
  filters?: SearchFilter[]
  globalFilter?: string | null
  limit_by_enabled?: boolean | null
  limit_by_user?: boolean | null
}
