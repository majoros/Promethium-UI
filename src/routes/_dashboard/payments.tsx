import { createFileRoute } from '@tanstack/react-router'

import PaymentsPage from '@/pages/payments'

export const Route = createFileRoute('/_dashboard/payments')({
  component: PaymentsPage,
})
