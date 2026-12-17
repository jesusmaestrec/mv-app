import { useMutation, useQueryClient } from '@tanstack/react-query'
import { signIn } from '@/services'

export function useLogin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      signIn(email, password),

    onSuccess: (user) => {
      queryClient.setQueryData(['auth'], {
        id: user.id,
        email: user.email ?? ''
      })
    }
  })
}
