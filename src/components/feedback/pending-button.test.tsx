import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PendingButton } from './pending-button'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('PendingButton', () => {
  it('keeps focus and refuses a second submit while pending', () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    const onClick = vi.fn()
    render(
      <form onSubmit={onSubmit}>
        <PendingButton
          type="submit"
          pending
          pendingLabel="Saving…"
          pendingAnnouncement="Saving changes"
          onClick={onClick}
        >
          Save changes
        </PendingButton>
      </form>,
    )
    const button = screen.getByRole('button')
    button.focus()
    fireEvent.click(button)

    expect(onClick).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(button)
    expect(screen.getByRole('status').textContent).toBe('Saving changes')
  })

  it('shows the pending label for at least 400 ms', () => {
    const button = (pending: boolean) => (
      <PendingButton pending={pending} pendingLabel="Saving…">
        Save changes
      </PendingButton>
    )
    const { rerender } = render(button(false))
    rerender(button(true))
    rerender(button(false))
    expect(screen.getByRole('button').getAttribute('aria-disabled')).toBe(
      'true',
    )

    act(() => vi.advanceTimersByTime(400))
    expect(screen.getByRole('button').hasAttribute('aria-disabled')).toBe(false)
  })

  it('runs its click handler when idle', () => {
    const onClick = vi.fn()
    render(
      <PendingButton pending={false} pendingLabel="Saving…" onClick={onClick}>
        Save changes
      </PendingButton>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(onClick).toHaveBeenCalledOnce()
  })
})
