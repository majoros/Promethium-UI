import { lazy, Suspense } from 'react'
import { createRootRoute, Outlet } from '@tanstack/react-router'
import { TanStackRouterAppProvider } from '@toolpad/core/tanstack-router'
import { navigation } from '@/lib/navigation'
import { theme } from '@/lib/theme'

const RouterDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-router-devtools').then((m) => ({
        default: m.TanStackRouterDevtools,
      })),
    )
  : () => null

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <TanStackRouterAppProvider
      navigation={navigation}
      theme={theme}
      branding={{ title: 'Promethium' }}
    >
      <Outlet />
      <Suspense>
        <RouterDevtools position="bottom-right" />
      </Suspense>
    </TanStackRouterAppProvider>
  )
}
