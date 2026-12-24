import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { EmptyState } from './empty-state'

afterEach(cleanup)

describe('EmptyState', () => {
  it('renders the title and description', () => {
    const title = 'No Data Available'
    const description = 'Please check back later for updates.'

    render(<EmptyState title={title} description={description} />)

    expect(screen.getByText(title)).toBeDefined()
    expect(screen.getByText(description)).toBeDefined()
  })

  it('makes the title the page heading only for full pages', () => {
    const { rerender } = render(<EmptyState title="No notes" />)
    expect(screen.queryByRole('heading')).toBeNull()

    rerender(<EmptyState variant="page" title="No notes" />)
    expect(
      screen.getByRole('heading', { level: 1, name: 'No notes' }),
    ).toBeDefined()
  })

  it('renders its action', () => {
    render(<EmptyState title="No notes" action={<button>New note</button>} />)
    expect(screen.getByRole('button', { name: 'New note' })).toBeDefined()
  })

  it('matches the snapshot', () => {
    const title = 'No Data Available'
    const description = 'Please check back later for updates.'

    const { container } = render(
      <EmptyState title={title} description={description} />,
    )

    expect(container).toMatchSnapshot()
  })
})
