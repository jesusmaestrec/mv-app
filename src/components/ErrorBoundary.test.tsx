import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary'

function BrokenComponent(): never {
  throw new Error('Unexpected render failure')
}

describe('ErrorBoundary', () => {
  it('renders children normally', () => {
    render(
      <ErrorBoundary>
        <p>Contenido disponible</p>
      </ErrorBoundary>
    )

    expect(screen.getByText('Contenido disponible')).toBeInTheDocument()
  })

  it('renders a fallback when a child throws', () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined)

    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'La aplicación encontró un problema'
    )

    consoleError.mockRestore()
  })
})
