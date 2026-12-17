import { createRoot } from 'react-dom/client'
import {
  QueryCache,
  QueryClient,
  QueryClientProvider
} from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { AppRouter } from './routes'
import {
  ErrorBoundary,
  NotificationList,
  OfflineIndicator
} from './components'
import { normalizeError } from './errors'
import { useNotificationStore } from './store'
import './index.css'

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      const appError = normalizeError(error)
      useNotificationStore
        .getState()
        .showNotification('error', appError.message)
    }
  }),
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false
    }
  }
})

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <ErrorBoundary>
      <NotificationList />
      <OfflineIndicator />
      <AppRouter />
      <ReactQueryDevtools initialIsOpen={false} />
    </ErrorBoundary>
  </QueryClientProvider>
)
