import type { MRT_Row } from 'material-react-table'

import { EditButton } from '@/components/Button'
import { PaymentMethodChip } from '@/components/Chip'
import ViewDialog from '@/components/dialogs/ViewDialog'
import type { CustomerProps } from '@/pages/customers/types'
import type { InvoiceProps } from '@/pages/invoices/types'
import type { UserProps } from '@/pages/users/types'
import { formatCurrency } from '@/utils/formatting'

import { getPaymentFields } from '../fields'
import type { PaymentProps } from '../types'

// Types

interface ViewPaymentDialogProps {
  readonly payment: MRT_Row<PaymentProps>
  readonly invoice?: InvoiceProps
  readonly customer?: CustomerProps
  readonly recordedBy?: UserProps
  readonly open: boolean
  readonly onClose: () => void
  readonly onEdit?: (row: MRT_Row<PaymentProps>) => void
}

// Component

export default function ViewPaymentDialog({
  payment,
  invoice,
  customer,
  recordedBy,
  open,
  onClose,
  onEdit,
}: ViewPaymentDialogProps) {
  const data = payment.original

  return (
    <ViewDialog
      open={open}
      onClose={onClose}
      title={`Payment of ${formatCurrency(data.amount)}`}
      header={<PaymentMethodChip method={data.method} />}
      fields={getPaymentFields(data, { invoice, customer, recordedBy })}
      actions={onEdit ? <EditButton onClick={() => onEdit(payment)} /> : undefined}
      testId='payments-view-dialog'
    />
  )
}
