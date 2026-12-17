import { Route, Routes, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { App } from '@/App'
import { AuthGate } from './AuthGate'

const CalendarEventDetail = lazy(() =>
  import('@/pages/CalendarEventDetail/CalendarEventDetail').then(
    (module) => ({ default: module.CalendarEventDetail })
  )
)
const CreateEventPage = lazy(() =>
  import('@/pages/Admin/CreateEventPage/CreateEventPage').then(
    (module) => ({ default: module.CreateEventPage })
  )
)
const Dashboard = lazy(() =>
  import('@/pages/Dashboard/Dashboard').then((module) => ({
    default: module.Dashboard
  }))
)
const Login = lazy(() =>
  import('@/pages/Login/Login').then((module) => ({ default: module.Login }))
)
const ProfilePage = lazy(() =>
  import('@/pages/ProfilePage/ProfilePage').then((module) => ({
    default: module.ProfilePage
  }))
)

function RouteFallback() {
  return (
    <div
      className="flex min-h-40 items-center justify-center text-sm text-gray-500"
      role="status"
    >
      Cargando...
    </div>
  )
}

export function RouteConfig() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route
          path="/login"
          element={
            <AuthGate type="public">
              <Login />
            </AuthGate>
          }
        />

        <Route element={<App />}>
          <Route
            path="dashboard"
            element={
              <AuthGate type="private">
                <Dashboard />
              </AuthGate>
            }
          />
          <Route
            path="events/:id"
            element={
              <AuthGate type="private">
                <CalendarEventDetail />
              </AuthGate>
            }
          />
          <Route
            path="profile"
            element={
              <AuthGate type="private">
                <ProfilePage />
              </AuthGate>
            }
          />
          <Route
            path="admin/events/new"
            element={
              <AuthGate type="private">
                <CreateEventPage />
              </AuthGate>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
