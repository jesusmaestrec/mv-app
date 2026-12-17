import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useLogin } from './useLogin'
import { useLogout } from './useLogout'

const signIn = vi.fn()
const signOut = vi.fn()
const navigate = vi.fn()

vi.mock('@/services', () => ({
  signIn: (...args: unknown[]) => signIn(...args),
  signOut: () => signOut()
}))

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()
  return {
    ...actual,
    useNavigate: () => navigate
  }
})

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>{children}</MemoryRouter>
      </QueryClientProvider>
    )
  }
}

describe('auth mutations', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('caches the authenticated user after login', async () => {
    signIn.mockResolvedValue({
      id: 'user-1',
      email: 'test@example.com'
    })
    const queryClient = new QueryClient()
    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(queryClient)
    })

    await act(async () => {
      await result.current.mutateAsync({
        email: 'test@example.com',
        password: 'password'
      })
    })

    expect(queryClient.getQueryData(['auth'])).toEqual({
      id: 'user-1',
      email: 'test@example.com'
    })
  })

  it('clears auth and profile state after logout', async () => {
    signOut.mockResolvedValue(undefined)
    const queryClient = new QueryClient()
    queryClient.setQueryData(['auth'], {
      id: 'user-1',
      email: 'test@example.com'
    })
    queryClient.setQueryData(['profile', 'user-1'], { id: 'user-1' })

    const { result } = renderHook(() => useLogout(), {
      wrapper: createWrapper(queryClient)
    })

    await act(async () => {
      await result.current.mutateAsync()
    })

    await waitFor(() => {
      expect(queryClient.getQueryData(['auth'])).toBeNull()
      expect(queryClient.getQueryData(['profile', 'user-1'])).toBeUndefined()
      expect(navigate).toHaveBeenCalledWith('/login')
    })
  })
})
