import { supabase } from './client'
import type {
  CalendarEvent,
  NewCalendarEvent,
  InstrumentVoice
} from '@/interfaces'
import { normalizeError } from '@/errors'

export async function getRehearsalsThisWeek(
  voice: InstrumentVoice
): Promise<CalendarEvent[]> {
  const { data, error } = await supabase.rpc('get_rehearsals_this_week', {
    v: voice
  })

  if (error) throw normalizeError(error)
  if (!data) throw normalizeError({ code: 'PGRST116', status: 404 })

  return data
}

export async function getActivities(
  voice: InstrumentVoice
): Promise<CalendarEvent[] | null> {
  const { data, error } = await supabase.rpc('get_activities', {
    v: voice
  })

  if (error) throw normalizeError(error)
  if (!data) throw normalizeError({ code: 'PGRST116', status: 404 })

  return data
}

export async function getCalendarEvent(
  id: string
): Promise<CalendarEvent | null> {
  const { data, error } = await supabase
    .from('calendar_events_view')
    .select('*')
    .eq('id', id)
    .single<CalendarEvent>()

  if (error) throw normalizeError(error)
  if (!data) throw normalizeError({ code: 'PGRST116', status: 404 })

  return data
}

export async function createCalendarEvent(
  newCalendarEvent: NewCalendarEvent
): Promise<void> {
  const payload = {
    title: newCalendarEvent.title,
    description: newCalendarEvent.description,
    event_type: newCalendarEvent.eventType,
    location: newCalendarEvent.location,
    starts_at: newCalendarEvent.startsAt,
    voices: newCalendarEvent.voices
  }

  const { error } = await supabase
    .from('calendar_events')
    .insert(payload)
    .select()
    .single()

  if (error) throw normalizeError(error)
}
