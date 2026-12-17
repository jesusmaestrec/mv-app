import { createUserAttendance } from '@/services'
import { useNotification } from './useNotification'
import { normalizeError } from '@/errors'
import { useQueryClient } from '@tanstack/react-query'
import { calendarEventKeys } from './useCalendarEventDetail'

export function useCreateUserAttendance() {
  const { showNotification } = useNotification()
  const queryClient = useQueryClient()

  const create = async (
    eventId: string,
    userId: string,
    confirmed: boolean
  ) => {
    await createUserAttendance(eventId, userId, confirmed)
      .then(() => {
        showNotification(
          'success',
          `Asistencia ${confirmed ? 'confirmada' : 'rechazada'}`
        )
        void queryClient.invalidateQueries({
          queryKey: calendarEventKeys.detail(eventId)
        })
      })
      .catch((error) => {
        showNotification('error', normalizeError(error).message)
        throw error
      })
  }

  return { create }
}
