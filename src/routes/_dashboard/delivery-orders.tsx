import { createFileRoute } from '@tanstack/react-router'

import DeliveryOrdersPage from '@/pages/delivery-orders'

export const Route = createFileRoute('/_dashboard/delivery-orders')({
  component: DeliveryOrdersPage,
})
