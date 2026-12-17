import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getCurrentUser, onAuthStateChange } from '@/services'

export function useAuthUser() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['auth'],
    queryFn: getCurrentUser,
    refetchInterval: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    staleTime: 60 * 1000
  })

  useEffect(() => {
    const { data } = onAuthStateChange((user) => {
      queryClient.setQueryData(['auth'], user)

      if (!user) {
        queryClient.removeQueries({ queryKey: ['profile'] })
      }
    })

    return () => data.subscription.unsubscribe()
  }, [queryClient])

  return query
}
