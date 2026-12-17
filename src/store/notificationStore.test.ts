import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useNotificationStore } from './notificationStore'

describe('notification store', () => {
  beforeEach(() => {
    vi.useRealTimers()
    useNotificationStore.setState({ notifications: [] })
  })

  it('adds and dismisses a notification', () => {
    useNotificationStore.getState().showNotification('error', 'Prueba', 0)

    expect(useNotificationStore.getState().notifications).toHaveLength(1)

    const notification = useNotificationStore.getState().notifications[0]

    useNotificationStore.getState().dismissNotification(notification.id)

    expect(useNotificationStore.getState().notifications).toHaveLength(0)
  })

  it('automatically dismisses notifications after duration', () => {
    vi.useFakeTimers()
    useNotificationStore.getState().showNotification('success', 'Guardado', 100)

    expect(useNotificationStore.getState().notifications).toHaveLength(1)

    vi.advanceTimersByTime(100)

    expect(useNotificationStore.getState().notifications).toHaveLength(0)
  })
})
