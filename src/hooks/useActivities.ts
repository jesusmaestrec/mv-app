import { useCallback, useEffect, useState } from 'react'
import { getActivities } from '@/services'
import type {
  CalendarEvent,
  InstrumentVoice,
  UseActivitiesReturn
} from '@/interfaces'

export function useActivities(
  voice?: InstrumentVoice | null
): UseActivitiesReturn {
  const [activities, setActivities] = useState<CalendarEvent[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadActivities = useCallback(async () => {
    if (!voice) {
      setActivities(null)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await getActivities(voice)
      setActivities(data)
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Error cargando los eventos del calendario'
      setError(message)
      setActivities(null)
    } finally {
      setLoading(false)
    }
  }, [voice])

  useEffect(() => {
    void loadActivities()
  }, [loadActivities])

  return {
    activities,
    loading,
    error,
    refetch: loadActivities
  }
}
