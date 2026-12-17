import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Login } from './Login'

const login = vi.fn()
const navigate = vi.fn()
const showNotification = vi.fn()

vi.mock('@/hooks', () => ({
  useAuth: () => ({
    login,
    isLogging: false
  }),
  useNotification: () => ({ showNotification })
}))

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()
  return {
    ...actual,
    useNavigate: () => navigate
  }
})

describe('Login', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('does not submit invalid credentials', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    )

    fireEvent.change(screen.getByPlaceholderText('tu@email.com'), {
      target: { value: 'invalid' }
    })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { value: 'short' }
    })

    expect(screen.getByRole('button', { name: 'Continuar' })).toBeDisabled()
    expect(login).not.toHaveBeenCalled()
  })

  it('submits valid credentials and navigates to dashboard', async () => {
    login.mockResolvedValue(undefined)
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    )

    fireEvent.change(screen.getByPlaceholderText('tu@email.com'), {
      target: { value: 'test@example.com' }
    })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { value: 'password123' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }))

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123'
      })
      expect(navigate).toHaveBeenCalledWith('/dashboard')
    })
  })

  it('shows a notification when login fails', async () => {
    login.mockRejectedValue({ code: 'invalid_credentials' })
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    )

    fireEvent.change(screen.getByPlaceholderText('tu@email.com'), {
      target: { value: 'test@example.com' }
    })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { value: 'password123' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }))

    await waitFor(() => {
      expect(showNotification).toHaveBeenCalledWith(
        'error',
        'El email o la contraseña no son correctos.'
      )
    })
  })
})
