import { useQuery } from '@tanstack/react-query'
import { getRehearsalsThisWeek } from '@/services'
import { normalizeError } from '@/errors'
import type {
  InstrumentVoice,
  UseRehearsalsThisWeekReturn
} from '@/interfaces'

export function useRehearsalsThisWeek(
  voice?: InstrumentVoice | null
): UseRehearsalsThisWeekReturn {
  const query = useQuery({
    queryKey: ['rehearsals', voice],
    queryFn: () => getRehearsalsThisWeek(voice as InstrumentVoice),
    enabled: !!voice
  })

  const refetch = async () => {
    await query.refetch()
  }

  return {
    rehearsalsThisWeek: query.data ?? null,
    loading: query.isLoading,
    error: query.error ? normalizeError(query.error).message : null,
    refetch
  }
}
