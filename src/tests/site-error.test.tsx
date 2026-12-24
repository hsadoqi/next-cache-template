import SiteError from '@/app/(site)/error'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('Site error page', () => {
  it('logs the error and retries', () => {
    const error = new Error('Database is down')
    const retry = vi.fn()
    render(<SiteError error={error} retry={retry} />)

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(retry).toHaveBeenCalledOnce()
    expect(console.error).toHaveBeenCalledWith(error)
  })

  it('shows the error reference but never the message', () => {
    const error = Object.assign(new Error('Database is down'), {
      digest: '12345',
    })
    render(<SiteError error={error} retry={() => {}} />)

    expect(screen.getByText('Error ref 12345')).toBeDefined()
    expect(screen.queryByText(/Database is down/)).toBeNull()
  })

  it('handles thrown values that are not errors', () => {
    render(<SiteError error="oops" retry={() => {}} />)
    expect(
      screen.getByRole('heading', { name: 'Couldn’t load this page' }),
    ).toBeDefined()
    expect(screen.queryByText(/Error ref/)).toBeNull()
  })
})
