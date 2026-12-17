import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useCalendarEventDetailStore } from './calendarEventDetailStore'

const getCalendarEvent = vi.fn()
const getUserAttendance = vi.fn()
const getEventAttendance = vi.fn()
const getEventApplicants = vi.fn()

vi.mock('@/services', () => ({
  getCalendarEvent: (...args: unknown[]) => getCalendarEvent(...args),
  getUserAttendance: (...args: unknown[]) => getUserAttendance(...args),
  getEventAttendance: (...args: unknown[]) => getEventAttendance(...args),
  getEventApplicants: (...args: unknown[]) => getEventApplicants(...args)
}))

describe('calendar event detail store', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useCalendarEventDetailStore.setState({
      loading: true,
      calendarEvent: null,
      userAttendance: null,
      eventAttendance: null,
      eventApplicants: []
    })
  })

  it('initializes all event detail data', async () => {
    getCalendarEvent.mockResolvedValue({ id: 'event-1', title: 'Ensayo' })
    getUserAttendance.mockResolvedValue({
      id: 'attendance-1',
      confirmed: true
    })
    getEventAttendance.mockResolvedValue({
      total: 10,
      confirmed: 8,
      rejected: 2
    })
    getEventApplicants.mockResolvedValue([{ id: 'applicant-1' }])

    await useCalendarEventDetailStore
      .getState()
      .initCalendarEventDetail('event-1', 'user-1')

    expect(useCalendarEventDetailStore.getState()).toMatchObject({
      loading: false,
      calendarEvent: { id: 'event-1' },
      userAttendance: { confirmed: true },
      eventAttendance: { confirmed: 8 },
      eventApplicants: [{ id: 'applicant-1' }]
    })
  })

  it('stops loading and rethrows when initialization fails', async () => {
    getCalendarEvent.mockRejectedValue(new Error('load failed'))
    getUserAttendance.mockResolvedValue(null)
    getEventAttendance.mockResolvedValue({
      total: 0,
      confirmed: 0,
      rejected: 0
    })
    getEventApplicants.mockResolvedValue([])

    await expect(
      useCalendarEventDetailStore
        .getState()
        .initCalendarEventDetail('event-1', 'user-1')
    ).rejects.toThrow('load failed')

    expect(useCalendarEventDetailStore.getState().loading).toBe(false)
  })
})
