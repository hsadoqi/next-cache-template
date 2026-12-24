import { getCurrentUser } from '@/server/auth/sessions'
import { db } from '@/server/db/client'
import { tasks } from '@/server/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import 'server-only'

// Every function looks up the user itself and filters by owner. Don't add
// 'use cache' here: these rows belong to one user.

export type TaskDTO = { id: string; title: string; createdAt: Date }

const taskFields = {
  id: tasks.id,
  title: tasks.title,
  createdAt: tasks.createdAt,
}

export async function listMyTasks(): Promise<TaskDTO[]> {
  const user = await getCurrentUser()
  return db
    .select(taskFields)
    .from(tasks)
    .where(eq(tasks.userId, user.id))
    .orderBy(desc(tasks.createdAt))
}

export async function getMyTask(id: string): Promise<TaskDTO | null> {
  const user = await getCurrentUser()
  const [task] = await db
    .select(taskFields)
    .from(tasks)
    .where(and(eq(tasks.id, id), eq(tasks.userId, user.id)))
  return task ?? null
}

export async function createMyTask(input: { title: string }): Promise<TaskDTO> {
  const user = await getCurrentUser()
  const [task] = await db
    .insert(tasks)
    .values({ userId: user.id, title: input.title })
    .returning(taskFields)
  return task!
}
