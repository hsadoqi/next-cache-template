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

  it('matches the snapshot', () => {
    const title = 'No Data Available'
    const description = 'Please check back later for updates.'

    const { container } = render(
      <EmptyState title={title} description={description} />,
    )

    expect(container).toMatchSnapshot()
  })
})
