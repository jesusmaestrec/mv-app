import { act, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useActivities } from './useActivities'
import { useRehearsalsThisWeek } from './useRehearsalsThisWeek'

const { getActivities, getRehearsalsThisWeek } = vi.hoisted(() => ({
  getActivities: vi.fn(),
  getRehearsalsThisWeek: vi.fn()
}))

vi.mock('@/services', () => ({
  getActivities: (...args: unknown[]) => getActivities(...args),
  getRehearsalsThisWeek: (...args: unknown[]) => getRehearsalsThisWeek(...args)
}))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    )
  }
}

describe('dashboard queries', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads activities and supports retry', async () => {
    getActivities
      .mockRejectedValueOnce({ status: 503 })
      .mockResolvedValueOnce([{ id: 'event-1' }])

    const { result } = renderHook(() => useActivities('trompeta_1a'), {
      wrapper: createWrapper()
    })

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBeTruthy()
    expect(result.current.activities).toBeNull()

    await act(async () => {
      await result.current.refetch()
    })

    await waitFor(() => {
      expect(result.current.error).toBeNull()
      expect(result.current.activities).toEqual([{ id: 'event-1' }])
    })
  })

  it('loads rehearsals for the selected voice', async () => {
    getRehearsalsThisWeek.mockResolvedValue([{ id: 'rehearsal-1' }])

    const { result } = renderHook(
      () => useRehearsalsThisWeek('bombardino_1'),
      { wrapper: createWrapper() }
    )

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(getRehearsalsThisWeek).toHaveBeenCalledWith('bombardino_1')
    expect(result.current.rehearsalsThisWeek).toEqual([{ id: 'rehearsal-1' }])
  })

  it('does not load data without a profile voice', async () => {
    const { result } = renderHook(() => useActivities(null), {
      wrapper: createWrapper()
    })

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(getActivities).not.toHaveBeenCalled()
    expect(result.current.activities).toBeNull()
  })
})
