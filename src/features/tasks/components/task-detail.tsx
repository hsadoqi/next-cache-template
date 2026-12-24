import { getMyTask } from '@/server/dal/tasks'
import { notFound } from 'next/navigation'
import { taskId } from '../schemas'

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

export async function TaskDetail({ id }: { id: string }) {
  // Postgres throws on a malformed uuid, so check before asking it
  if (!taskId.safeParse(id).success) notFound()

  // Someone else's task also comes back as null, so it looks like a missing one
  const task = await getMyTask(id)
  if (!task) notFound()

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">{task.title}</h1>
      <p className="text-muted-foreground text-sm">
        Added {dateFormat.format(task.createdAt)}
      </p>
    </div>
  )
}
