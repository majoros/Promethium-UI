import { createFileRoute } from '@tanstack/react-router'

import InvoicesPage from '@/pages/invoices'

export const Route = createFileRoute('/_dashboard/invoices')({
  component: InvoicesPage,
})
