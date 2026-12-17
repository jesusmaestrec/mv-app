import { useQuery } from '@tanstack/react-query'
import { getActivities } from '@/services'
import { normalizeError } from '@/errors'
import type {
  InstrumentVoice,
  UseActivitiesReturn
} from '@/interfaces'

export function useActivities(
  voice?: InstrumentVoice | null
): UseActivitiesReturn {
  const query = useQuery({
    queryKey: ['activities', voice],
    queryFn: () => getActivities(voice as InstrumentVoice),
    enabled: !!voice
  })

  const refetch = async () => {
    await query.refetch()
  }

  return {
    activities: query.data ?? null,
    loading: query.isLoading,
    error: query.error ? normalizeError(query.error).message : null,
    refetch
  }
}
