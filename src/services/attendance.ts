import { supabase } from './client'
import type {
  EventApplicant,
  EventAttendance,
  UserAttendance
} from '@/interfaces'
import { normalizeError } from '@/errors'

export async function getUserAttendance(
  eventId: string,
  userId: string
): Promise<UserAttendance | null> {
  const { data, error } = await supabase
    .from('attendances_view')
    .select('*')
    .eq('eventId', eventId)
    .eq('userId', userId)
    .limit(1)

  if (error) throw normalizeError(error)
  if (!data) throw normalizeError({ code: 'PGRST116', status: 404 })

  return data[0]
}

export async function getEventAttendance(
  eventId: string
): Promise<EventAttendance> {
  const { data, error } = await supabase
    .rpc('get_event_attendance_detail', {
      event_id: eventId
    })
    .single<EventAttendance>()

  if (error) throw normalizeError(error)

  return {
    total: data?.total ?? 0,
    confirmed: data?.confirmed ?? 0,
    rejected: data?.rejected ?? 0
  }
}

export async function getEventApplicants(
  eventId: string
): Promise<EventApplicant[]> {
  const { data, error } = await supabase.rpc('get_event_applicants', {
    p_event_id: eventId
  })

  if (error) throw normalizeError(error)

  return data ?? []
}

export async function createUserAttendance(
  eventId: string,
  userId: string,
  confirmed: boolean
): Promise<UserAttendance | null> {
  const payload = {
    event_id: eventId,
    user_id: userId,
    confirmed
  }

  const { data, error } = await supabase
    .from('attendances')
    .insert(payload)
    .select()
    .single()

  if (error) throw normalizeError(error)
  if (!data) throw normalizeError({ code: 'PGRST116', status: 404 })

  return data
}

export async function updateUserAttendance(
  id: string,
  confirmed: boolean
): Promise<UserAttendance | null> {
  const { data, error } = await supabase
    .from('attendances')
    .update({ confirmed })
    .eq('id', id)
    .select()
    .single()

  if (error) throw normalizeError(error)
  if (!data) throw normalizeError({ code: 'PGRST116', status: 404 })

  return data
}
