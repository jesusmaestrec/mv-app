import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthGate } from './AuthGate'

const useAuthMock = vi.fn()

vi.mock('@/hooks', () => ({
  useAuth: () => useAuthMock()
}))

describe('AuthGate', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders nothing while authentication loads', () => {
    useAuthMock.mockReturnValue({ user: null, loading: true })

    const { container } = render(
      <MemoryRouter>
        <AuthGate type="private">
          <p>Privado</p>
        </AuthGate>
      </MemoryRouter>
    )

    expect(container).toBeEmptyDOMElement()
  })

  it('redirects unauthenticated users from private routes', () => {
    useAuthMock.mockReturnValue({ user: null, loading: false })

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route
            path="/dashboard"
            element={
              <AuthGate type="private">
                <p>Privado</p>
              </AuthGate>
            }
          />
          <Route path="/login" element={<p>Login</p>} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByText('Login')).toBeInTheDocument()
  })

  it('redirects authenticated users away from public routes', () => {
    useAuthMock.mockReturnValue({
      user: { id: 'user-1', email: 'test@example.com' },
      loading: false
    })

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route
            path="/login"
            element={
              <AuthGate type="public">
                <p>Login</p>
              </AuthGate>
            }
          />
          <Route path="/dashboard" element={<p>Dashboard</p>} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByText('Dashboard')).toBeInTheDocument()
  })

  it('renders private content for authenticated users', () => {
    useAuthMock.mockReturnValue({
      user: { id: 'user-1', email: 'test@example.com' },
      loading: false
    })

    render(
      <MemoryRouter>
        <AuthGate type="private">
          <p>Privado</p>
        </AuthGate>
      </MemoryRouter>
    )

    expect(screen.getByText('Privado')).toBeInTheDocument()
  })
})
