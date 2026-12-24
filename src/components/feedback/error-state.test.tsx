import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ErrorState } from './error-state'

afterEach(cleanup)

describe('ErrorState', () => {
  it.each(['inline', 'section', 'page'] as const)(
    'shows the message and actions (%s)',
    (scope) => {
      render(
        <ErrorState
          scope={scope}
          title="Couldn’t load notes"
          description="Check your connection."
          actions={<button>Try again</button>}
        />,
      )
      expect(screen.getByText('Couldn’t load notes')).toBeDefined()
      expect(screen.getByText('Check your connection.')).toBeDefined()
      expect(screen.getByRole('button', { name: 'Try again' })).toBeDefined()
    },
  )

  it('makes the title the page heading only for full pages', () => {
    const { rerender } = render(<ErrorState />)
    expect(screen.queryByRole('heading')).toBeNull()

    rerender(<ErrorState scope="page" />)
    expect(screen.getByRole('heading', { level: 1 })).toBeDefined()
  })

  it('stays quiet and leaves focus alone by default', () => {
    render(<ErrorState />)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(document.activeElement).toBe(document.body)
  })

  it.each(['inline', 'section'] as const)(
    'can announce itself and take focus (%s)',
    (scope) => {
      render(<ErrorState scope={scope} live="assertive" focusOnMount />)
      expect(document.activeElement).toBe(screen.getByRole('alert'))
    },
  )

  it('strips control characters from details', () => {
    render(<ErrorState details={'line one\u0000\nline two'} />)
    expect(screen.getByText(/line one/).textContent).toBe('line one\nline two')
  })
})
