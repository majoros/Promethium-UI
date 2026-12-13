import type { EnqueueSnackbar } from 'notistack'
import type { ReactNode } from 'react'

import type { ApiErrorDetail, HttpValidationError } from '@/types'

// Every call to the backend goes through here. It parses the PromethiumResponse
// envelope, turns the errors list into a readable snackbar, and throws an
// ApiFetchError so TanStack Query sees the failure.

export class ApiFetchError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.name = 'ApiFetchError'
    this.status = status
    this.body = body
  }
}

export interface AlertMessage {
  /** Past tense for snackbars: "created", "deleted", "updated". */
  action: string
  /** Singular object name: "Customer", "Delivery Order". */
  object: string
  /** Verb for the failure message, defaults to action: "Failed to create Customer". */
  verb?: string
}

export interface ApiFetchOptions extends RequestInit {
  method: string
  showSnackbarOnSuccess?: boolean
  showSnackbarOnError?: boolean
  alertMessage: AlertMessage
  enqueueSnackbar?: EnqueueSnackbar
}

const BULLET = '  • '

function callSnackbar(
  enqueueSnackbar: EnqueueSnackbar | undefined,
  message: string | ReactNode,
  variant: 'success' | 'error',
  show: boolean
) {
  if (!show || !enqueueSnackbar) return
  enqueueSnackbar(message, { variant, style: { whiteSpace: 'pre-line' } })
}

function isHttpValidationError(body: unknown): body is HttpValidationError {
  return (
    typeof body === 'object' && body !== null && Array.isArray((body as HttpValidationError).detail)
  )
}

/** The lines of a failure message, from whichever error shape the backend sent. */
function describeErrorBody(body: unknown): string[] {
  // FastAPI rejected the request before it reached a handler (bad query param, bad JSON).
  if (isHttpValidationError(body)) {
    return body.detail.map((detail) => {
      const field = detail.loc.filter((part) => part !== 'body' && part !== 'query').join('.')
      return field ? `${field}: ${detail.msg}` : detail.msg
    })
  }

  if (typeof body !== 'object' || body === null) return []
  const envelope = body as { status?: string; message?: string; errors?: ApiErrorDetail[] | null }

  const errors = envelope.errors ?? []
  if (envelope.status === 'VALIDATION_ERROR' && errors.length > 0) {
    return errors.map((err) => `${err.label || err.field || 'Field'}: ${err.message?.trim()}`)
  }
  const detailed = errors.filter((err) => err.message?.trim()).map((err) => err.message.trim())
  if (detailed.length > 0) return detailed
  if (envelope.message) return [envelope.message]
  return []
}

async function apiFetch<T>(url: string, options: ApiFetchOptions): Promise<Awaited<T>> {
  const {
    showSnackbarOnSuccess = true,
    showSnackbarOnError = true,
    alertMessage,
    enqueueSnackbar,
    headers = { 'Content-Type': 'application/json' },
    ...fetchOptions
  } = options
  let response: Response | undefined

  try {
    response = await fetch(url, { headers, credentials: 'same-origin', ...fetchOptions })

    if (!response.ok) {
      const responseText = await response.text()
      const baseMessage = `Failed to ${alertMessage.verb ?? alertMessage.action} ${alertMessage.object}`
      let parsedBody: unknown

      try {
        parsedBody = responseText ? JSON.parse(responseText) : undefined
      } catch {
        parsedBody = responseText
      }
      console.error(parsedBody)

      const lines = describeErrorBody(parsedBody)
      const errorMessage =
        lines.length > 0
          ? `${baseMessage}:\n${lines.map((line) => BULLET + line).join('\n')}`
          : `${baseMessage}: ${response.status} ${response.statusText || 'Unexpected error'}`

      callSnackbar(enqueueSnackbar, errorMessage, 'error', showSnackbarOnError)
      throw new ApiFetchError(errorMessage, response.status, parsedBody)
    }

    const object = alertMessage.object
    callSnackbar(
      enqueueSnackbar,
      `${object.charAt(0).toUpperCase()}${object.slice(1)} ${alertMessage.action} successfully`,
      'success',
      showSnackbarOnSuccess
    )

    const responseText = await response.text()
    return (responseText ? JSON.parse(responseText) : undefined) as Awaited<T>
  } catch (error) {
    if (!response) {
      // fetch() itself failed: the server is down, or the network is.
      const message = error instanceof Error ? error.message : 'Network error occurred'
      callSnackbar(
        enqueueSnackbar,
        `Failed to ${alertMessage.verb ?? alertMessage.action} ${alertMessage.object}:\n${BULLET}${message}`,
        'error',
        showSnackbarOnError
      )
    }
    throw error
  }
}

export default apiFetch
