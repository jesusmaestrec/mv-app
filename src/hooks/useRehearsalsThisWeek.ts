import { useCallback, useEffect, useState } from 'react'
import { getRehearsalsThisWeek } from '@/services'
import type {
  CalendarEvent,
  InstrumentVoice,
  UseRehearsalsThisWeekReturn
} from '@/interfaces'

export function useRehearsalsThisWeek(
  voice?: InstrumentVoice | null
): UseRehearsalsThisWeekReturn {
  const [rehearsalsThisWeek, setRehearsalsThisWeek] = useState<
    CalendarEvent[] | null
  >(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadRehearsals = useCallback(async () => {
    if (!voice) {
      setRehearsalsThisWeek(null)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await getRehearsalsThisWeek(voice)
      setRehearsalsThisWeek(data)
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Error cargando los eventos del calendario'
      setError(message)
      setRehearsalsThisWeek(null)
    } finally {
      setLoading(false)
    }
  }, [voice])

  useEffect(() => {
    void loadRehearsals()
  }, [loadRehearsals])

  return {
    rehearsalsThisWeek,
    loading,
    error,
    refetch: loadRehearsals
  }
}
