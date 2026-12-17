import { useMutation, useQueryClient } from '@tanstack/react-query'
import { signOut } from '@/services'
import { useNavigate } from 'react-router-dom'

export function useLogout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: signOut,

    onSuccess: () => {
      queryClient.setQueryData(['auth'], null)
      queryClient.removeQueries({ queryKey: ['profile'] })
      navigate('/login')
    }
  })
}
