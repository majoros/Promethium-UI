import { createFileRoute, Outlet } from '@tanstack/react-router'
import { DashboardLayout } from '@toolpad/core/DashboardLayout'
import { PageContainer } from '@toolpad/core/PageContainer'

export const Route = createFileRoute('/_dashboard')({
  component: DashboardShell,
})

function DashboardShell() {
  return (
    <DashboardLayout>
      <PageContainer maxWidth='xl'>
        <Outlet />
      </PageContainer>
    </DashboardLayout>
  )
}
