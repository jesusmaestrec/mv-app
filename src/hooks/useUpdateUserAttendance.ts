import { updateUserAttendance } from '@/services'
import { useNotification } from './useNotification'
import { normalizeError } from '@/errors'
import { useQueryClient } from '@tanstack/react-query'
import { calendarEventKeys } from './useCalendarEventDetail'

export function useUpdateUserAttendance() {
  const { showNotification } = useNotification()
  const queryClient = useQueryClient()

  const update = async (
    id: string,
    confirmed: boolean,
    eventId?: string
  ) => {
    await updateUserAttendance(id, confirmed)
      .then(() => {
        showNotification(
          'success',
          `Asistencia ${confirmed ? 'confirmada' : 'rechazada'}`
        )
        void queryClient.invalidateQueries({
          queryKey: eventId
            ? calendarEventKeys.detail(eventId)
            : calendarEventKeys.all
        })
      })
      .catch((error) => {
        showNotification('error', normalizeError(error).message)
        throw error
      })
  }

  return { update }
}
