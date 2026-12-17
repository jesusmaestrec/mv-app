import { updateUserAttendance } from '@/services'
import { useNotification } from './useNotification'
import { normalizeError } from '@/errors'

export function useUpdateUserAttendance() {
  const { showNotification } = useNotification()

  const update = async (id: string, confirmed: boolean) => {
    await updateUserAttendance(id, confirmed)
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

  return { update }
}
