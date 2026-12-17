import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createCalendarEvent } from '@/services'
import type { NewCalendarEvent } from '@/interfaces'
import { useNotification } from './useNotification'
import { normalizeError } from '@/errors'

export function useCreateCalendarEvent() {
  const { showNotification } = useNotification()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (newCalendarEvent: NewCalendarEvent) =>
      createCalendarEvent(newCalendarEvent),
    onSuccess: () => {
      showNotification('success', 'Evento creado con exito')
      void queryClient.invalidateQueries({ queryKey: ['activities'] })
      void queryClient.invalidateQueries({ queryKey: ['rehearsals'] })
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
