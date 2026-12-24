'use server'

import {
  actionFailure,
  actionSuccess,
  type ActionResult,
} from '@/lib/feedback/actions'
import { createMyTask, type TaskDTO } from '@/server/dal/tasks'
import { refresh } from 'next/cache'
import { z } from 'zod'
import { taskInput } from './schemas'

export async function createTask(
  _previous: ActionResult<TaskDTO> | null,
  formData: FormData,
): Promise<ActionResult<TaskDTO>> {
  const input = taskInput.safeParse({ title: formData.get('title') })
  if (!input.success) {
    return actionFailure(
      'VALIDATION_ERROR',
      'Check the form and try again.',
      z.flattenError(input.error).fieldErrors,
    )
  }

  // Checks the session: anyone can call an action, not just this form
  const task = await createMyTask(input.data)
  refresh()
  return actionSuccess(task)
}
