import {
  type ActionResult,
  actionFailure,
  actionSuccess,
} from '@/lib/feedback/actions'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ConfirmDestructiveDialog } from './confirm-destructive-dialog'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function setup(onConfirm: () => Promise<ActionResult<unknown>>) {
  const onOpenChange = vi.fn()
  render(
    <ConfirmDestructiveDialog
      open
      onOpenChange={onOpenChange}
      title="Delete “Meeting notes” permanently?"
      impacts={['remove it from 2 dashboards']}
      confirmLabel="Delete permanently"
      pendingLabel="Deleting…"
      onConfirm={onConfirm}
    />,
  )
  const confirm = () =>
    fireEvent.click(screen.getByRole('button', { name: 'Delete permanently' }))
  return { onOpenChange, confirm }
}

describe('ConfirmDestructiveDialog', () => {
  it('starts on Cancel and lists what else breaks', async () => {
    setup(async () => actionSuccess(null))
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole('button', { name: 'Cancel' }),
      ),
    )
    expect(screen.getByRole('alertdialog').textContent).toContain(
      'This can’t be undone. It will also:',
    )
    expect(screen.getByText('remove it from 2 dashboards')).toBeDefined()
  })

  it('closes once the action succeeds', async () => {
    const { onOpenChange, confirm } = setup(async () => actionSuccess(null))
    confirm()
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
  })

  it('stays open with the error and offers Try again', async () => {
    const { onOpenChange, confirm } = setup(async () =>
      actionFailure('UNKNOWN_ERROR', 'Couldn’t delete this note.'),
    )
    confirm()
    expect(await screen.findByText('Couldn’t delete this note.')).toBeDefined()
    expect(
      await screen.findByRole('button', { name: 'Try again' }),
    ).toBeDefined()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('shows a safe message when the action throws', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { onOpenChange, confirm } = setup(async () => {
      throw new Error('secret database detail')
    })
    confirm()
    expect(
      await screen.findByText('Something went wrong. Please try again.'),
    ).toBeDefined()
    expect(screen.queryByText(/secret/)).toBeNull()
    expect(onOpenChange).not.toHaveBeenCalled()
  })
})
