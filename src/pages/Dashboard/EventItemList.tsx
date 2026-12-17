import { useRehearsalsThisWeek, useProfile, useActivities } from '@/hooks'
import { EmptyView, ErrorView, Loading } from '@/components'
import { EventItem } from './EventItem'

export const EventItemList = () => {
  const { profile } = useProfile()

  const {
    rehearsalsThisWeek,
    loading: rehearsalLoading,
    error: rehearsalError,
    refetch: refetchRehearsals
  } = useRehearsalsThisWeek(profile?.voice)

  const {
    activities,
    loading: activityLoading,
    error: activityError,
    refetch: refetchActivities
  } = useActivities(profile?.voice)

  return (
    <>
      <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-gray-400">
        Ensayos
      </h2>
      <Loading isLoading={rehearsalLoading} label={null}>
        {rehearsalError ? (
          <ErrorView
            message={rehearsalError}
            onRetry={() => void refetchRehearsals()}
          />
        ) : rehearsalsThisWeek?.length ? (
          rehearsalsThisWeek.map((calendarEvent) => (
            <EventItem key={calendarEvent.id} calendarEvent={calendarEvent} />
          ))
        ) : (
          <EmptyView />
        )}
      </Loading>

      <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-gray-400">
        Eventos
      </h2>
      <Loading isLoading={activityLoading} label={null}>
        {activityError ? (
          <ErrorView
            message={activityError}
            onRetry={() => void refetchActivities()}
          />
        ) : activities?.length ? (
          activities.map((calendarEvent) => (
            <EventItem key={calendarEvent.id} calendarEvent={calendarEvent} />
          ))
        ) : (
          <EmptyView />
        )}
      </Loading>
    </>
  )
}
