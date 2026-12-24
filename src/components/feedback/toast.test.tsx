import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FeedbackToaster, feedbackToast, toast } from './toast'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('feedbackToast', () => {
  it('never auto-dismisses errors', () => {
    const add = vi.spyOn(toast, 'add').mockReturnValue('id')
    feedbackToast.error('Couldn’t copy the link')
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'error', timeout: 0, priority: 'high' }),
    )
  })

  it('keeps a toast with Undo up for 10 s', () => {
    const add = vi.spyOn(toast, 'add').mockReturnValue('id')
    feedbackToast.undo('Note archived', () => {})
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({
        timeout: 10_000,
        actionProps: expect.objectContaining({ children: 'Undo' }),
      }),
    )
  })

  it('shows up in the mounted toaster', () => {
    render(<FeedbackToaster />)
    act(() => void feedbackToast.success('Link copied'))
    expect(screen.getAllByText('Link copied').length).toBeGreaterThan(0)
  })
})
