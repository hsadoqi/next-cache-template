import { z } from 'zod'

export const taskId = z.uuid()

export const taskInput = z.object({
  title: z.string().trim().min(1, 'Title is required'),
})
