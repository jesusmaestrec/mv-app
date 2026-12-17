import { createUserAttendance } from '@/services'
import { useNotification } from './useNotification'
import { normalizeError } from '@/errors'

export function useCreateUserAttendance() {
  const { showNotification } = useNotification()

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
      })
      .catch((error) => {
        showNotification(
          'error',
          normalizeError(error).message
        )
        throw error
      })
  }

  return { create }
}
