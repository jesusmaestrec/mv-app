import { createUserAttendance } from '@/services'
import { useNotification } from './useNotification'
import { normalizeError } from '@/errors'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { calendarEventKeys } from './useCalendarEventDetail'

export function useCreateUserAttendance() {
  const { showNotification } = useNotification()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: ({
      eventId,
      userId,
      confirmed
    }: {
      eventId: string
      userId: string
      confirmed: boolean
    }) => createUserAttendance(eventId, userId, confirmed),
    onSuccess: (_data, variables) => {
        showNotification(
          'success',
          `Asistencia ${variables.confirmed ? 'confirmada' : 'rechazada'}`
        )
        void queryClient.invalidateQueries({
          queryKey: calendarEventKeys.detail(variables.eventId)
        })
    },
    onError: (error) => {
      showNotification('error', normalizeError(error).message)
    }
  })

  return {
    create: mutation.mutateAsync,
    loading: mutation.isPending
  }
}
