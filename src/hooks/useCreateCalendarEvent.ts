import { useState } from 'react'
import { createCalendarEvent } from '@/services'
import type { NewCalendarEvent } from '@/interfaces'
import { useNotification } from './useNotification'
import { normalizeError } from '@/errors'

export function useCreateCalendarEvent() {
  const { showNotification } = useNotification()

  const [loading, setLoading] = useState(false)

  const create = async (newCalendarEvent: NewCalendarEvent) => {
    setLoading(true)
    await createCalendarEvent(newCalendarEvent)
      .then(() => {
        showNotification('success', 'Evento creado con exito')
      })
      .catch((error) => {
        showNotification('error', normalizeError(error).message)
        throw error
      })
      .finally(() => {
        setLoading(false)
      })
  }

  return { create, loading }
}
