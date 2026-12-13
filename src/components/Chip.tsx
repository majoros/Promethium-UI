import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import BusinessIcon from '@mui/icons-material/Business'
import CancelIcon from '@mui/icons-material/Cancel'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import EventIcon from '@mui/icons-material/Event'
import HomeIcon from '@mui/icons-material/Home'
import HourglassBottomIcon from '@mui/icons-material/HourglassBottom'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import PaymentsIcon from '@mui/icons-material/Payments'
import PendingIcon from '@mui/icons-material/Pending'
import PhoneInTalkIcon from '@mui/icons-material/PhoneInTalk'
import ReceiptIcon from '@mui/icons-material/Receipt'
import ScheduleIcon from '@mui/icons-material/Schedule'
import WarningIcon from '@mui/icons-material/Warning'
import type { ChipProps } from '@mui/material'
import { Chip, Tooltip } from '@mui/material'
import type { ReactElement } from 'react'

import type {
  ChipColor,
  CustomerType,
  InvoiceStatus,
  OrderStatus,
  OrderType,
  PaymentMethod,
  UserRole,
} from '@/config/constants'
import {
  CUSTOMER_TYPE_LABELS,
  INVOICE_STATUS_LABELS,
  ORDER_STATUS_LABELS,
  ORDER_TYPE_LABELS,
  PAYMENT_METHOD_LABELS,
  USER_ROLE_LABELS,
} from '@/config/constants'

// Status chips. StatusChip is the generic renderer; the named chips below bind it to
// one backend enum so tables and dialogs show the same colors and labels everywhere.

export interface StatusConfig {
  label: string
  color: ChipColor
  icon?: ReactElement
  tooltip?: string
  variant?: ChipProps['variant']
}

type ChipSize = 'small' | 'medium'

interface StatusChipProps {
  readonly status: string
  readonly config: Record<string, StatusConfig>
  readonly size?: ChipSize
  readonly defaultConfig?: StatusConfig
}

export function StatusChip({ status, config, size = 'small', defaultConfig }: StatusChipProps) {
  const statusConfig = config[status] ??
    defaultConfig ?? { label: status, color: 'default' as const }
  const variant = statusConfig.variant ?? (statusConfig.color === 'default' ? 'outlined' : 'filled')

  return (
    <Tooltip title={statusConfig.tooltip ?? ''}>
      <Chip
        icon={statusConfig.icon}
        label={statusConfig.label}
        size={size}
        color={statusConfig.color}
        variant={variant}
      />
    </Tooltip>
  )
}

// Enabled / disabled

interface EnabledStatusChipProps {
  readonly enabled: boolean
  readonly size?: ChipSize
  readonly activeLabel?: string
  readonly inactiveLabel?: string
}

export function EnabledStatusChip({
  enabled,
  size = 'small',
  activeLabel = 'Enabled',
  inactiveLabel = 'Disabled',
}: EnabledStatusChipProps) {
  const key = String(enabled)
  const label = enabled ? activeLabel : inactiveLabel
  const config: Record<string, StatusConfig> = {
    true: { label, color: 'success', icon: <CheckCircleIcon />, tooltip: label },
    false: { label, color: 'default', icon: <CancelIcon />, tooltip: label },
  }
  return <StatusChip status={key} config={config} size={size} />
}

// Delivery order status

const ORDER_STATUS_CONFIG: Record<OrderStatus, StatusConfig> = {
  PENDING: {
    label: ORDER_STATUS_LABELS.PENDING,
    color: 'default',
    icon: <PendingIcon />,
    tooltip: 'Waiting to be scheduled',
  },
  SCHEDULED: {
    label: ORDER_STATUS_LABELS.SCHEDULED,
    color: 'info',
    icon: <EventIcon />,
    tooltip: 'Day, driver and truck assigned',
  },
  DISPATCHED: {
    label: ORDER_STATUS_LABELS.DISPATCHED,
    color: 'warning',
    icon: <LocalShippingIcon />,
    tooltip: 'Driver is on the road',
  },
  DELIVERED: {
    label: ORDER_STATUS_LABELS.DELIVERED,
    color: 'success',
    icon: <CheckCircleIcon />,
    tooltip: 'Delivered and invoiced',
  },
  CANCELLED: {
    label: ORDER_STATUS_LABELS.CANCELLED,
    color: 'error',
    icon: <CancelIcon />,
    tooltip: 'Cancelled',
  },
}

interface OrderStatusChipProps {
  readonly status: OrderStatus
  readonly size?: ChipSize
}

export function OrderStatusChip({ status, size = 'small' }: OrderStatusChipProps) {
  return <StatusChip status={status} config={ORDER_STATUS_CONFIG} size={size} />
}

// Delivery order type

const ORDER_TYPE_CONFIG: Record<OrderType, StatusConfig> = {
  AUTOMATIC: {
    label: ORDER_TYPE_LABELS.AUTOMATIC,
    color: 'primary',
    variant: 'outlined',
    icon: <ScheduleIcon />,
    tooltip: 'Scheduled by the office from projected usage',
  },
  WILL_CALL: {
    label: ORDER_TYPE_LABELS.WILL_CALL,
    color: 'default',
    variant: 'outlined',
    icon: <PhoneInTalkIcon />,
    tooltip: 'Requested by the customer',
  },
  EMERGENCY: {
    label: ORDER_TYPE_LABELS.EMERGENCY,
    color: 'error',
    icon: <WarningIcon />,
    tooltip: 'Emergency delivery; surcharge applies',
  },
}

interface OrderTypeChipProps {
  readonly type: OrderType
  readonly size?: ChipSize
}

export function OrderTypeChip({ type, size = 'small' }: OrderTypeChipProps) {
  return <StatusChip status={type} config={ORDER_TYPE_CONFIG} size={size} />
}

// Invoice status

const INVOICE_STATUS_CONFIG: Record<InvoiceStatus, StatusConfig> = {
  OPEN: {
    label: INVOICE_STATUS_LABELS.OPEN,
    color: 'info',
    icon: <ReceiptIcon />,
    tooltip: 'No payments yet',
  },
  PARTIAL: {
    label: INVOICE_STATUS_LABELS.PARTIAL,
    color: 'warning',
    icon: <HourglassBottomIcon />,
    tooltip: 'Some payment received, balance remains',
  },
  PAID: {
    label: INVOICE_STATUS_LABELS.PAID,
    color: 'success',
    icon: <CheckCircleIcon />,
    tooltip: 'Paid in full',
  },
  VOID: {
    label: INVOICE_STATUS_LABELS.VOID,
    color: 'default',
    icon: <CancelIcon />,
    tooltip: 'Voided; nothing is owed',
  },
}

interface InvoiceStatusChipProps {
  readonly status: InvoiceStatus
  readonly size?: ChipSize
}

export function InvoiceStatusChip({ status, size = 'small' }: InvoiceStatusChipProps) {
  return <StatusChip status={status} config={INVOICE_STATUS_CONFIG} size={size} />
}

// Payment method

const PAYMENT_METHOD_CONFIG: Record<PaymentMethod, StatusConfig> = {
  CASH: { label: PAYMENT_METHOD_LABELS.CASH, color: 'default', icon: <PaymentsIcon /> },
  CHECK: { label: PAYMENT_METHOD_LABELS.CHECK, color: 'default', icon: <ReceiptIcon /> },
  CREDIT_CARD: {
    label: PAYMENT_METHOD_LABELS.CREDIT_CARD,
    color: 'default',
    icon: <CreditCardIcon />,
  },
  ACH: { label: PAYMENT_METHOD_LABELS.ACH, color: 'default', icon: <AccountBalanceIcon /> },
}

interface PaymentMethodChipProps {
  readonly method: PaymentMethod
  readonly size?: ChipSize
}

export function PaymentMethodChip({ method, size = 'small' }: PaymentMethodChipProps) {
  return <StatusChip status={method} config={PAYMENT_METHOD_CONFIG} size={size} />
}

// Customer type

const CUSTOMER_TYPE_CONFIG: Record<CustomerType, StatusConfig> = {
  RESIDENTIAL: {
    label: CUSTOMER_TYPE_LABELS.RESIDENTIAL,
    color: 'default',
    variant: 'outlined',
    icon: <HomeIcon />,
  },
  COMMERCIAL: {
    label: CUSTOMER_TYPE_LABELS.COMMERCIAL,
    color: 'primary',
    variant: 'outlined',
    icon: <BusinessIcon />,
  },
}

interface CustomerTypeChipProps {
  readonly type: CustomerType
  readonly size?: ChipSize
}

export function CustomerTypeChip({ type, size = 'small' }: CustomerTypeChipProps) {
  return <StatusChip status={type} config={CUSTOMER_TYPE_CONFIG} size={size} />
}

// User role

const USER_ROLE_CONFIG: Record<UserRole, StatusConfig> = {
  ADMIN: { label: USER_ROLE_LABELS.ADMIN, color: 'secondary', tooltip: 'Full access' },
  DISPATCHER: {
    label: USER_ROLE_LABELS.DISPATCHER,
    color: 'primary',
    tooltip: 'Schedules deliveries and manages customers',
  },
  DRIVER: {
    label: USER_ROLE_LABELS.DRIVER,
    color: 'default',
    icon: <LocalShippingIcon />,
    tooltip: 'Can be assigned deliveries',
  },
}

interface UserRoleChipProps {
  readonly role: UserRole
  readonly size?: ChipSize
}

export function UserRoleChip({ role, size = 'small' }: UserRoleChipProps) {
  return <StatusChip status={role} config={USER_ROLE_CONFIG} size={size} />
}
