import { screen } from '@testing-library/dom'
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Spinner } from './spinner'

afterEach(cleanup)

describe('Spinner', () => {
  it('renders the spinner with default props', () => {
    render(<Spinner />)

    const spinnerElement = screen.getByRole('status', { name: 'Loading' })
    expect(spinnerElement).toBeDefined()
  })

  it('applies custom className', () => {
    const customClassName = 'custom-spinner'
    render(<Spinner className={customClassName} />)

    const spinnerElement = screen.getByRole('status', { name: 'Loading' })
    expect(spinnerElement.classList).toContain(customClassName)
  })

  it('matches the snapshot', () => {
    const { container } = render(<Spinner />)
    expect(container).toMatchSnapshot()
  })

  it('is silent when aria-hidden', () => {
    const { container } = render(<Spinner aria-hidden />)
    expect(container.querySelector('[role], [aria-label]')).toBeNull()
  })
})
