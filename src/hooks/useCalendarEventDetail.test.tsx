import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useCalendarEventDetail } from './useCalendarEventDetail'

const {
  getCalendarEvent,
  getEventApplicants,
  getEventAttendance,
  getUserAttendance
} = vi.hoisted(() => ({
  getCalendarEvent: vi.fn(),
  getEventApplicants: vi.fn(),
  getEventAttendance: vi.fn(),
  getUserAttendance: vi.fn()
}))

vi.mock('@/services', () => ({
  getCalendarEvent: (...args: unknown[]) => getCalendarEvent(...args),
  getEventApplicants: (...args: unknown[]) => getEventApplicants(...args),
  getEventAttendance: (...args: unknown[]) => getEventAttendance(...args),
  getUserAttendance: (...args: unknown[]) => getUserAttendance(...args)
}))

const channel = {
  on: vi.fn(),
  subscribe: vi.fn()
}
channel.on.mockReturnValue(channel)
channel.subscribe.mockReturnValue(channel)

vi.mock('@/services/client', () => ({
  supabase: {
    channel: vi.fn(() => channel),
    removeChannel: vi.fn()
  }
}))

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()
  return {
    ...actual,
    useParams: () => ({ id: 'event-1' })
  }
})

vi.mock('./useAuth', () => ({
  useAuth: () => ({
    user: { id: 'user-1', email: 'test@example.com' }
  })
}))

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }
}

describe('useCalendarEventDetail', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads event, attendance and applicant data', async () => {
    getCalendarEvent.mockResolvedValue({ id: 'event-1', title: 'Ensayo' })
    getEventAttendance.mockResolvedValue({
      total: 10,
      confirmed: 8,
      rejected: 2
    })
    getUserAttendance.mockResolvedValue({
      id: 'attendance-1',
      confirmed: true
    })
    getEventApplicants.mockResolvedValue([{ id: 'applicant-1' }])

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } }
    })
    const { result } = renderHook(() => useCalendarEventDetail(), {
      wrapper: createWrapper(queryClient)
    })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.calendarEvent).toEqual({
      id: 'event-1',
      title: 'Ensayo'
    })
    expect(result.current.eventAttendance?.confirmed).toBe(8)
    expect(result.current.userAttendance?.confirmed).toBe(true)
    expect(result.current.eventApplicants).toEqual([{ id: 'applicant-1' }])
  })

  it('exposes query errors and can refetch all data', async () => {
    getCalendarEvent
      .mockRejectedValueOnce(new Error('load failed'))
      .mockResolvedValueOnce({ id: 'event-1', title: 'Ensayo' })
    getEventAttendance.mockResolvedValue({
      total: 0,
      confirmed: 0,
      rejected: 0
    })
    getUserAttendance.mockResolvedValue(null)
    getEventApplicants.mockResolvedValue([])

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } }
    })
    const { result } = renderHook(() => useCalendarEventDetail(), {
      wrapper: createWrapper(queryClient)
    })

    await waitFor(() => {
      expect(result.current.error).toBeInstanceOf(Error)
    })

    await result.current.refetchAll()

    await waitFor(() => {
      expect(result.current.error).toBeNull()
      expect(result.current.calendarEvent?.title).toBe('Ensayo')
    })
  })
})
