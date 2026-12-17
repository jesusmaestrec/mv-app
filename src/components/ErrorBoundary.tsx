import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'

type Props = {
  children: ReactNode
}

type State = {
  hasError: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('Unhandled application error', error, info)
    }
  }

  handleReload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          className="flex min-h-dvh items-center justify-center bg-white px-6"
          role="alert"
        >
          <div className="flex max-w-sm flex-col items-center gap-4 text-center">
            <AlertTriangle className="h-8 w-8 text-rose-500" />
            <h1 className="text-xl font-semibold text-gray-900">
              La aplicación encontró un problema
            </h1>
            <p className="text-sm text-gray-500">
              Recarga la página para volver a intentarlo.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="rounded-full bg-gray-900 px-5 py-2.5 text-sm font-medium text-white"
            >
              Recargar
            </button>
          </div>
        </main>
      )
    }

    return this.props.children
  }
}
