import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { OfflineIndicator } from './OfflineIndicator'

describe('OfflineIndicator', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows an offline status when the browser goes offline', () => {
    vi.stubGlobal('navigator', { onLine: true })
    render(<OfflineIndicator />)

    act(() => {
      vi.stubGlobal('navigator', { onLine: false })
      window.dispatchEvent(new Event('offline'))
    })

    expect(screen.getByRole('status')).toHaveTextContent('Sin conexión')
  })

  it('hides the offline status after reconnection', () => {
    vi.stubGlobal('navigator', { onLine: false })
    render(<OfflineIndicator />)

    expect(screen.getByRole('status')).toHaveTextContent('Sin conexión')

    act(() => {
      vi.stubGlobal('navigator', { onLine: true })
      window.dispatchEvent(new Event('online'))
    })

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
