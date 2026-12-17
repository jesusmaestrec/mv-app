import { describe, expect, it } from 'vitest'
import { AppError, normalizeError } from './AppError'

describe('normalizeError', () => {
  it('preserves an existing AppError', () => {
    const error = new AppError('Sesión expirada', 'authentication', false)

    expect(normalizeError(error)).toBe(error)
  })

  it('normalizes invalid credentials', () => {
    const error = normalizeError({ code: 'invalid_credentials' })

    expect(error.code).toBe('authentication')
    expect(error.canRetry).toBe(false)
    expect(error.message).toBe('El email o la contraseña no son correctos.')
  })

  it('normalizes permission errors', () => {
    const error = normalizeError({ status: 403 })

    expect(error.code).toBe('permission')
    expect(error.canRetry).toBe(false)
  })

  it('normalizes missing resources', () => {
    const error = normalizeError({ code: 'PGRST116', status: 404 })

    expect(error.code).toBe('not_found')
    expect(error.canRetry).toBe(false)
  })

  it('normalizes validation errors', () => {
    const error = normalizeError({ code: '23505', status: 400 })

    expect(error.code).toBe('validation')
    expect(error.canRetry).toBe(false)
  })

  it('normalizes server failures as retryable', () => {
    const error = normalizeError({ status: 503 })

    expect(error.code).toBe('network')
    expect(error.canRetry).toBe(true)
  })

  it('normalizes unknown errors safely', () => {
    const error = normalizeError(new Error('secret technical detail'))

    expect(error.code).toBe('unknown')
    expect(error.message).not.toContain('secret technical detail')
  })

  it('normalizes connection failures', () => {
    const error = normalizeError(new TypeError('Failed to fetch'))

    expect(error.code).toBe('network')
    expect(error.canRetry).toBe(true)
  })

  it('normalizes row-level permission denial', () => {
    const error = normalizeError({ code: '42501', status: 403 })

    expect(error.code).toBe('permission')
    expect(error.canRetry).toBe(false)
  })
})
