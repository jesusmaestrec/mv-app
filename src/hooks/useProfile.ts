import { useQuery } from '@tanstack/react-query'
import { getProfile } from '@/services'
import { useAuth } from './useAuth'

export function useProfile() {
  const { user } = useAuth()

  const {
    data: profile,
    isLoading: loading,
    error,
    refetch
  } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: () => {
      if (!user?.id) throw new Error('Cannot load profile without a user')
      return getProfile(user.id)
    },
    enabled: !!user?.id
  })

  return {
    profile,
    loading,
    error,
    refetch
  }
}
