import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createRootRoute, Outlet } from '@tanstack/react-router'
import { TanStackRouterAppProvider } from '@toolpad/core/tanstack-router'
import { SnackbarProvider } from 'notistack'
import { lazy, Suspense } from 'react'

import ErrorBoundary from '@/components/ErrorBoundary'
import Logo from '@/components/Logo'
import NotFound from '@/components/NotFound'
import { SiteProvider } from '@/contexts/SiteContext'
import { useSiteContext } from '@/hooks/useSiteContext'
import { navigation } from '@/lib/navigation'
import { theme } from '@/lib/theme'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 10,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      // One retry for transient failures. apiFetch has already shown the error.
      retry: 1,
    },
  },
})

const RouterDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-router-devtools').then((m) => ({
        default: m.TanStackRouterDevtools,
      }))
    )
  : () => null

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: ErrorBoundary,
})

function AppShell() {
  const { site } = useSiteContext()

  return (
    <TanStackRouterAppProvider
      navigation={navigation}
      theme={theme}
      branding={{ title: site.title, logo: <Logo size={32} title={site.title} /> }}
    >
      <SnackbarProvider maxSnack={3} anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
        <Outlet />
      </SnackbarProvider>
      <Suspense>
        <RouterDevtools position='bottom-right' />
      </Suspense>
    </TanStackRouterAppProvider>
  )
}

function RootComponent() {
  return (
    <SiteProvider>
      <QueryClientProvider client={queryClient}>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <AppShell />
        </LocalizationProvider>
      </QueryClientProvider>
    </SiteProvider>
  )
}
