import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import {
  getCalendarEvent,
  getEventApplicants,
  getEventAttendance,
  getUserAttendance
} from '@/services'
import { supabase } from '@/services/client'
import { useAuth } from './useAuth'

export const calendarEventKeys = {
  all: ['calendar-event'] as const,
  detail: (eventId: string) => [...calendarEventKeys.all, eventId] as const,
  calendarEvent: (eventId: string) =>
    [...calendarEventKeys.detail(eventId), 'event'] as const,
  attendance: (eventId: string) =>
    [...calendarEventKeys.detail(eventId), 'attendance'] as const,
  userAttendance: (eventId: string, userId: string) =>
    [...calendarEventKeys.detail(eventId), 'attendance', userId] as const,
  applicants: (eventId: string) =>
    [...calendarEventKeys.detail(eventId), 'applicants'] as const
}

export function useCalendarEventDetail() {
  const { id: routeId } = useParams()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const eventId = routeId ?? ''
  const userId = user?.id ?? ''
  const enabled = !!eventId

  const calendarEventQuery = useQuery({
    queryKey: calendarEventKeys.calendarEvent(eventId),
    queryFn: () => getCalendarEvent(eventId),
    enabled
  })

  const eventAttendanceQuery = useQuery({
    queryKey: calendarEventKeys.attendance(eventId),
    queryFn: () => getEventAttendance(eventId),
    enabled
  })

  const userAttendanceQuery = useQuery({
    queryKey: calendarEventKeys.userAttendance(eventId, userId),
    queryFn: () => getUserAttendance(eventId, userId),
    enabled: enabled && !!userId
  })

  const eventApplicantsQuery = useQuery({
    queryKey: calendarEventKeys.applicants(eventId),
    queryFn: () => getEventApplicants(eventId),
    enabled
  })

  const refetchAll = async () => {
    await Promise.all([
      calendarEventQuery.refetch(),
      eventAttendanceQuery.refetch(),
      userAttendanceQuery.refetch(),
      eventApplicantsQuery.refetch()
    ])
  }

  const invalidateEvent = async (requestedEventId = eventId) => {
    await queryClient.invalidateQueries({
      queryKey: calendarEventKeys.detail(requestedEventId)
    })
  }

  useEffect(() => {
    if (!eventId) return

    const invalidateDetail = () => {
      void queryClient.invalidateQueries({
        queryKey: calendarEventKeys.detail(eventId)
      })
      void queryClient.invalidateQueries({ queryKey: ['activities'] })
      void queryClient.invalidateQueries({ queryKey: ['rehearsals'] })
    }

    const channel = supabase
      .channel(`calendar-event-${eventId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'calendar_events',
          filter: `id=eq.${eventId}`
        },
        invalidateDetail
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'attendances',
          filter: `event_id=eq.${eventId}`
        },
        invalidateDetail
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [eventId, queryClient])

  return {
    loading:
      calendarEventQuery.isLoading ||
      eventAttendanceQuery.isLoading ||
      userAttendanceQuery.isLoading ||
      eventApplicantsQuery.isLoading,
    error:
      calendarEventQuery.error ??
      eventAttendanceQuery.error ??
      userAttendanceQuery.error ??
      eventApplicantsQuery.error,
    calendarEvent: calendarEventQuery.data ?? null,
    eventAttendance: eventAttendanceQuery.data ?? null,
    userAttendance: userAttendanceQuery.data ?? null,
    eventApplicants: eventApplicantsQuery.data ?? [],
    initCalendarEventDetail: async (
      requestedEventId: string,
      requestedUserId: string
    ) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: calendarEventKeys.calendarEvent(requestedEventId)
        }),
        queryClient.invalidateQueries({
          queryKey: calendarEventKeys.attendance(requestedEventId)
        }),
        queryClient.invalidateQueries({
          queryKey: calendarEventKeys.userAttendance(
            requestedEventId,
            requestedUserId
          )
        }),
        queryClient.invalidateQueries({
          queryKey: calendarEventKeys.applicants(requestedEventId)
        })
      ])
    },
    getCalendarEvent: (requestedEventId: string) =>
      invalidateEvent(requestedEventId),
    getEventAttendance: (requestedEventId: string) =>
      invalidateEvent(requestedEventId),
    getUserAttendance: (requestedEventId: string, requestedUserId: string) =>
      queryClient.invalidateQueries({
        queryKey: calendarEventKeys.userAttendance(
          requestedEventId,
          requestedUserId
        )
      }),
    getEventApplicants: (requestedEventId: string) =>
      queryClient.invalidateQueries({
        queryKey: calendarEventKeys.applicants(requestedEventId)
      }),
    refetchAll
  }
}
