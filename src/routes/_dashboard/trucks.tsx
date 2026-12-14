import { createFileRoute } from '@tanstack/react-router'

import TrucksPage from '@/pages/trucks'

export const Route = createFileRoute('/_dashboard/trucks')({
  component: TrucksPage,
})
