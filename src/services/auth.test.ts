import { beforeEach, describe, expect, it, vi } from 'vitest'

const { auth } = vi.hoisted(() => ({
  auth: {
    signInWithPassword: vi.fn(),
    signOut: vi.fn(),
    getUser: vi.fn(),
    onAuthStateChange: vi.fn()
  }
}))

vi.mock('./client', () => ({
  supabase: { auth }
}))

import { getCurrentUser, onAuthStateChange, signIn, signOut } from './auth'

describe('auth services', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('signs in and returns the Supabase user', async () => {
    auth.signInWithPassword.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'test@example.com' } },
      error: null
    })

    await expect(signIn('test@example.com', 'password')).resolves.toMatchObject(
      {
        id: 'user-1'
      }
    )
  })

  it('normalizes sign-in errors', async () => {
    auth.signInWithPassword.mockResolvedValue({
      data: { user: null },
      error: { code: 'invalid_credentials', status: 400 }
    })

    await expect(signIn('test@example.com', 'bad')).rejects.toMatchObject({
      code: 'authentication'
    })
  })

  it('returns null when there is no current user', async () => {
    auth.getUser.mockResolvedValue({
      data: { user: null },
      error: null
    })

    await expect(getCurrentUser()).resolves.toBeNull()
  })

  it('maps the current Supabase user', async () => {
    auth.getUser.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'test@example.com' } },
      error: null
    })

    await expect(getCurrentUser()).resolves.toEqual({
      id: 'user-1',
      email: 'test@example.com'
    })
  })

  it('signs out and propagates normalized errors', async () => {
    auth.signOut.mockResolvedValue({ error: null })
    await expect(signOut()).resolves.toBeUndefined()

    auth.signOut.mockResolvedValue({
      error: { code: '42501', status: 403 }
    })
    await expect(signOut()).rejects.toMatchObject({ code: 'permission' })
  })

  it('subscribes to auth state changes and maps the session user', () => {
    auth.onAuthStateChange.mockImplementation(
      (callback: (event: string, session: unknown) => void) => {
        callback('SIGNED_IN', {
          user: { id: 'user-1', email: 'test@example.com' }
        })
        return { data: { subscription: { unsubscribe: vi.fn() } } }
      }
    )

    const callback = vi.fn()
    onAuthStateChange(callback)

    expect(callback).toHaveBeenCalledWith({
      id: 'user-1',
      email: 'test@example.com'
    })
  })
})
