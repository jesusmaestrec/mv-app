import { Outlet } from 'react-router-dom'
import { useAuth, useProfile } from './hooks'
import { AppHeader, Loading } from './components'

export const App = () => {
  const { loading: authLoading } = useAuth()
  const { loading: profileLoading } = useProfile()

  const loading = authLoading || profileLoading

  return (
    <Loading isLoading={loading}>
      <div className="h-dvh flex flex-col bg-white text-gray-900 overflow-hidden">
        <AppHeader />

        <main className="flex-1 min-h-0 overflow-y-auto">
          <div className="min-h-dvh mx-auto w-full max-w-5xl px-4 py-5 sm:px-6 sm:py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </Loading>
  )
}
