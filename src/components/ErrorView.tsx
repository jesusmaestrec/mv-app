import { AlertTriangle, RotateCcw } from 'lucide-react'

type Props = {
  message?: string
  onRetry?: () => void
}

export function ErrorView({
  message = 'No se pudo cargar la información.',
  onRetry
}: Props) {
  return (
    <div
      className="flex min-h-40 w-full flex-col items-center justify-center gap-3 rounded-3xl border border-rose-100 bg-rose-50/60 px-4 py-6 text-center"
      role="alert"
    >
      <AlertTriangle className="h-6 w-6 text-rose-500" />
      <p className="max-w-sm text-sm text-rose-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-800 shadow-sm ring-1 ring-black/5"
        >
          <RotateCcw className="h-4 w-4" />
          Reintentar
        </button>
      )}
    </div>
  )
}
