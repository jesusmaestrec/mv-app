import { beforeEach, describe, expect, it, vi } from 'vitest'

const rpc = vi.hoisted(() => vi.fn())
const single = vi.hoisted(() => vi.fn())
const select = vi.hoisted(() => vi.fn())
const eq = vi.hoisted(() => vi.fn())
const limit = vi.hoisted(() => vi.fn())
const insert = vi.hoisted(() => vi.fn())
const update = vi.hoisted(() => vi.fn())
const from = vi.hoisted(() =>
  vi.fn(() => ({
    select,
    insert,
    update
  }))
)

vi.mock('./client', () => ({
  supabase: { rpc, from }
}))

import {
  createUserAttendance,
  getEventAttendance,
  getEventApplicants,
  getUserAttendance,
  updateUserAttendance
} from './attendance'

describe('attendance services', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads the current user attendance', async () => {
    select.mockReturnValue({ eq })
    eq.mockReturnValue({ eq, limit })
    limit.mockResolvedValue({
      data: [{ id: 'attendance-1', confirmed: true }],
      error: null
    })

    await expect(getUserAttendance('event-1', 'user-1')).resolves.toMatchObject(
      { id: 'attendance-1' }
    )
  })

  it('loads event attendance totals', async () => {
    rpc.mockReturnValue({ single })
    single.mockResolvedValue({
      data: { total: 10, confirmed: 8, rejected: 2 },
      error: null
    })

    await expect(getEventAttendance('event-1')).resolves.toEqual({
      total: 10,
      confirmed: 8,
      rejected: 2
    })
  })

  it('loads event applicants', async () => {
    rpc.mockResolvedValue({
      data: [{ id: 'applicant-1' }],
      error: null
    })

    await expect(getEventApplicants('event-1')).resolves.toEqual([
      { id: 'applicant-1' }
    ])
  })

  it('creates attendance', async () => {
    insert.mockReturnValue({ select })
    select.mockReturnValue({ single })
    single.mockResolvedValue({
      data: { id: 'attendance-1', confirmed: true },
      error: null
    })

    await expect(
      createUserAttendance('event-1', 'user-1', true)
    ).resolves.toMatchObject({ id: 'attendance-1' })
  })

  it('updates attendance', async () => {
    update.mockReturnValue({ eq })
    eq.mockReturnValue({ select })
    select.mockReturnValue({ single })
    single.mockResolvedValue({
      data: { id: 'attendance-1', confirmed: false },
      error: null
    })

    await expect(
      updateUserAttendance('attendance-1', false)
    ).resolves.toMatchObject({ confirmed: false })
  })
})
