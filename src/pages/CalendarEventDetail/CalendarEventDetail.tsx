import { useCalendarEventDetail } from '@/hooks'

import { EmptyView, ErrorView, Loading } from '@/components'

import { EventHeader } from './EventHeader'
import { EventDescription } from './EventDescription'
import { AttendancePanel } from './AttendancePanel'
import { EventApplicants } from './EventApplicants'

export const CalendarEventDetail = () => {
  const { loading, error, calendarEvent, refetchAll } =
    useCalendarEventDetail()

  return (
    <div className="h-full">
      <Loading isLoading={loading}>
        {error ? (
          <ErrorView
            message={
              error instanceof Error
                ? error.message
                : 'No se pudo cargar el evento.'
            }
            onRetry={() => void refetchAll()}
          />
        ) : !calendarEvent ? (
          <EmptyView />
        ) : (
          <div className="bg-white px-4 py-6 space-y-6">
            <EventHeader />
            <EventDescription />
            <AttendancePanel />
            <EventApplicants />
          </div>
        )}
      </Loading>
    </div>
  )
}
