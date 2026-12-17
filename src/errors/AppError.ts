export type AppErrorCode =
  | 'authentication'
  | 'network'
  | 'permission'
  | 'not_found'
  | 'validation'
  | 'unknown'

export class AppError extends Error {
  readonly code: AppErrorCode
  readonly canRetry: boolean

  constructor(
    message: string,
    code: AppErrorCode = 'unknown',
    canRetry = true
  ) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.canRetry = canRetry
  }
}

type SupabaseLikeError = {
  message?: string
  code?: string
  status?: number
}

export function normalizeError(error: unknown): AppError {
  if (error instanceof AppError) return error

  if (error instanceof TypeError || error instanceof DOMException) {
    return new AppError(
      'No se pudo conectar con el servidor. Comprueba tu conexión.',
      'network',
      true
    )
  }

  if (typeof error === 'object' && error !== null) {
    const supabaseError = error as SupabaseLikeError
    const code = supabaseError.code ?? ''

    if (code === 'invalid_credentials') {
      return new AppError(
        'El email o la contraseña no son correctos.',
        'authentication',
        false
      )
    }

    if (
      code === 'PGRST301' ||
      code === '401' ||
      code === '42501' ||
      supabaseError.status === 401 ||
      supabaseError.status === 403
    ) {
      return new AppError(
        'Tu sesión no tiene permiso para realizar esta acción.',
        'permission',
        false
      )
    }

    if (
      code === 'PGRST116' ||
      supabaseError.status === 404 ||
      code === '404'
    ) {
      return new AppError(
        'No se encontró la información solicitada.',
        'not_found',
        false
      )
    }

    if (
      code === '23505' ||
      code === '23514' ||
      code === '22P02' ||
      supabaseError.status === 400 ||
      supabaseError.status === 422
    ) {
      return new AppError(
        'Los datos enviados no son válidos.',
        'validation',
        false
      )
    }

    if (supabaseError.status && supabaseError.status >= 500) {
      return new AppError(
        'El servicio no está disponible temporalmente. Inténtalo de nuevo.',
        'network',
        true
      )
    }
  }

  return new AppError(
    'Ha ocurrido un error inesperado. Inténtalo de nuevo.',
    'unknown',
    true
  )
}
