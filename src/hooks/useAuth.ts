import { useAuthUser } from './useAuthUser'
import { useLogin } from './useLogin'
import { useLogout } from './useLogout'

export function useAuth() {
  const { data: user, isLoading, isFetching } = useAuthUser()

  const login = useLogin()
  const logout = useLogout()

  return {
    user,

    loading: isLoading,
    refreshing: isFetching,

    login: login.mutateAsync,
    isLogging: login.isPending,

    logout: logout.mutateAsync,

    isAuthenticated: !!user
  }
}
