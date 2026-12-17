import { beforeEach, describe, expect, it, vi } from 'vitest'

const { single, from } = vi.hoisted(() => {
  const single = vi.fn()
  const eq = vi.fn(() => ({ single }))
  const select = vi.fn(() => ({ eq }))
  const from = vi.fn(() => ({ select }))
  return { single, eq, select, from }
})

vi.mock('./client', () => ({
  supabase: { from }
}))

import { getProfile } from './profile'

describe('profile service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads a profile for the given user', async () => {
    single.mockResolvedValue({
      data: {
        id: 'user-1',
        role: 'musician',
        name: 'Ana',
        lastName: 'Perez',
        voice: 'trompeta_1a'
      },
      error: null
    })

    await expect(getProfile('user-1')).resolves.toMatchObject({
      id: 'user-1',
      role: 'musician'
    })
  })

  it('normalizes missing profile errors', async () => {
    single.mockResolvedValue({
      data: null,
      error: { code: 'PGRST116', status: 404 }
    })

    await expect(getProfile('missing')).rejects.toMatchObject({
      code: 'not_found'
    })
  })
})
