import { createFileRoute } from '@tanstack/react-router'

import TanksPage from '@/pages/tanks'

export const Route = createFileRoute('/_dashboard/tanks')({
  component: TanksPage,
})
