import type { InstrumentVoice } from './profile'

export interface UserAttendance {
  id: string
  eventId: string
  userId: string
  confirmed: boolean
}

export interface EventAttendance {
  total: number
  confirmed: number
  rejected: number
}

export interface EventApplicant {
  id: string
  name: string
  lastName: string
  voice: InstrumentVoice
  confirmed: boolean | null
}
