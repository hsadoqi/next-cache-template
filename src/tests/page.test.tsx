import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import Page from '../app/(site)/home/page'

afterEach(cleanup)

describe('Home Page', () => {
  it('renders the Home page with the correct heading', () => {
    render(<Page />)
    expect(
      screen.getByRole('heading', { level: 2, name: 'Home' }),
    ).toBeDefined()
  })

  it('renders the EmptyState component with the correct title and description', () => {
    render(<Page />)
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Welcome to the Home Page',
      }),
    ).toBeDefined()
    expect(screen.getByText('This is a simple empty state.')).toBeDefined()
  })
})
