import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ErrorView } from './ErrorView'

describe('ErrorView', () => {
  it('renders the default error message', () => {
    render(<ErrorView />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'No se pudo cargar la información.'
    )
  })

  it('renders a custom message and executes retry', () => {
    const onRetry = vi.fn()

    render(
      <ErrorView message="No hay conexión con el servidor." onRetry={onRetry} />
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'No hay conexión con el servidor.'
    )

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })
})
