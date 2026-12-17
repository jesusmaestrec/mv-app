import { act, renderHook } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useCreateCalendarEvent } from './useCreateCalendarEvent'
import { useCreateUserAttendance } from './useCreateUserAttendance'
import { useUpdateUserAttendance } from './useUpdateUserAttendance'
import { useNotificationStore } from '@/store'

const createCalendarEvent = vi.fn()
const createUserAttendance = vi.fn()
const updateUserAttendance = vi.fn()

vi.mock('@/services', () => ({
  createCalendarEvent: (...args: unknown[]) => createCalendarEvent(...args),
  createUserAttendance: (...args: unknown[]) => createUserAttendance(...args),
  updateUserAttendance: (...args: unknown[]) => updateUserAttendance(...args)
}))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  })

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }
}

describe('error-aware mutation hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useNotificationStore.setState({ notifications: [] })
  })

  it('shows success and tracks loading for event creation', async () => {
    createCalendarEvent.mockResolvedValue(undefined)
    const { result } = renderHook(() => useCreateCalendarEvent(), {
      wrapper: createWrapper()
    })

    await act(async () => {
      await result.current.create({
        title: 'Ensayo',
        eventType: 'rehearsal',
        voices: [],
        description: 'Prueba',
        location: 'Sala',
        startsAt: '2026-01-01T10:00:00.000Z'
      })
    })

    expect(result.current.loading).toBe(false)
    expect(useNotificationStore.getState().notifications[0]).toMatchObject({
      type: 'success',
      message: 'Evento creado con exito'
    })
  })

  it('shows a normalized error and rethrows event creation failures', async () => {
    createCalendarEvent.mockRejectedValue({ status: 503 })
    const { result } = renderHook(() => useCreateCalendarEvent(), {
      wrapper: createWrapper()
    })

    await act(async () => {
      await expect(
        result.current.create({
          title: 'Ensayo',
          eventType: 'rehearsal',
          voices: [],
          description: 'Prueba',
          location: 'Sala',
          startsAt: '2026-01-01T10:00:00.000Z'
        })
      ).rejects.toMatchObject({ status: 503 })
    })

    expect(result.current.loading).toBe(false)
    expect(useNotificationStore.getState().notifications[0].type).toBe('error')
  })

  it('creates confirmed attendance and notifies success', async () => {
    createUserAttendance.mockResolvedValue({ id: 'attendance-1' })
    const { result } = renderHook(() => useCreateUserAttendance(), {
      wrapper: createWrapper()
    })

    await act(async () => {
      await result.current.create({
        eventId: 'event-1',
        userId: 'user-1',
        confirmed: true
      })
    })

    expect(createUserAttendance).toHaveBeenCalledWith('event-1', 'user-1', true)
    expect(useNotificationStore.getState().notifications[0].message).toBe(
      'Asistencia confirmada'
    )
  })

  it('normalizes attendance creation failures', async () => {
    createUserAttendance.mockRejectedValue({ code: '23505', status: 400 })
    const { result } = renderHook(() => useCreateUserAttendance(), {
      wrapper: createWrapper()
    })

    await act(async () => {
      await expect(
        result.current.create({
          eventId: 'event-1',
          userId: 'user-1',
          confirmed: false
        })
      ).rejects.toMatchObject({ code: '23505' })
    })

    expect(useNotificationStore.getState().notifications[0].type).toBe('error')
  })

  it('updates attendance and notifies the rejection', async () => {
    updateUserAttendance.mockResolvedValue({ id: 'attendance-1' })
    const { result } = renderHook(() => useUpdateUserAttendance(), {
      wrapper: createWrapper()
    })

    await act(async () => {
      await result.current.update({
        id: 'attendance-1',
        confirmed: false
      })
    })

    expect(updateUserAttendance).toHaveBeenCalledWith('attendance-1', false)
    expect(useNotificationStore.getState().notifications[0].message).toBe(
      'Asistencia rechazada'
    )
  })
})
