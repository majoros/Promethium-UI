// Formatting

export const DATE_DISPLAY_FORMAT = 'YYYY-MM-DD'
export const DATETIME_DISPLAY_FORMAT = 'YYYY-MM-DD HH:mm:ss'
export const LOCALE = 'en-US'
export const CURRENCY = 'USD'

// Tables

export const DEFAULT_PAGE_SIZE = 10
export const TABLE_PAGE_SIZES = [10, 25, 50, 100]

// Messages

export const FALLBACK_MESSAGES = {
  NOT_AVAILABLE: 'Not Available',
  NONE: 'None',
  UNASSIGNED: 'Unassigned',
  NOT_SCHEDULED: 'Not Scheduled',
  NO_PAYMENTS: 'No payments yet',
}

export const DELETE_CONFIRMATION = 'Are you sure you want to proceed?'
export const DELETE_WARNING = "You're about to delete:"

export const DISABLED_MESSAGES = {
  NOT_SUPPORTED: 'Not Supported',
  ADMIN_ONLY: 'Requires Admin Access',
  ORDER_NOT_OPEN: 'Only open orders can be changed',
  ORDER_NOT_DELETABLE: 'Only pending or cancelled orders can be deleted',
  INVOICE_HAS_PAYMENTS: 'Invoices with payments cannot be changed',
  INVOICE_VOID: 'A void invoice cannot be changed',
  INVOICE_NOT_OPEN: 'Only open or partially paid invoices can take payments',
  INVOICE_NOT_VOIDABLE: 'Paid invoices and invoices with payments cannot be voided',
  INVOICE_NOT_DELETABLE: 'Invoices with payments cannot be deleted; void them instead',
  CUSTOMER_IN_USE: 'Customers with orders or invoices cannot be deleted',
  TANK_IN_USE: 'Tanks with orders cannot be deleted',
}

export const TOOLTIP_MESSAGES = {
  REFRESH_DATA: 'Refresh Data',
  VIEW_DETAILS: 'View Details',
  EDIT: 'Edit',
  DELETE: 'Delete',
  MORE: 'More',
  COPY_TO_CLIPBOARD: 'Copy to clipboard',
  EXPORT_DATA: 'Export Data',
  SAVE: 'Save',
  CLOSE: 'Close',
  DELETE_AND_CLOSE: 'Delete',
  FULLSCREEN: 'Fullscreen',
  EXIT_FULLSCREEN: 'Exit fullscreen',
}

export const SNACKBAR_MESSAGES = {
  COPIED_TO_CLIPBOARD: 'Copied to clipboard',
  COPY_FAILED: 'Failed to copy',
}
