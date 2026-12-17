import { updateUserAttendance } from '@/services'
import { useNotification } from './useNotification'
import { normalizeError } from '@/errors'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { calendarEventKeys } from './useCalendarEventDetail'

export function useUpdateUserAttendance() {
  const { showNotification } = useNotification()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: ({
      id,
      confirmed
    }: {
      id: string
      confirmed: boolean
    }) => updateUserAttendance(id, confirmed),
    onSuccess: (_data, variables) => {
        showNotification(
          'success',
          `Asistencia ${variables.confirmed ? 'confirmada' : 'rechazada'}`
        )
        void queryClient.invalidateQueries({
          queryKey: calendarEventKeys.all
        })
    },
    onError: (error) => {
      showNotification('error', normalizeError(error).message)
    }
  })

  return {
    update: mutation.mutateAsync,
    loading: mutation.isPending
  }
}
