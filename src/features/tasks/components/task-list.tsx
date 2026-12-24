import { EmptyState } from '@/components/feedback/empty-state'
import { listMyTasks } from '@/server/dal/tasks'
import Link from 'next/link'

export async function TaskList() {
  const tasks = await listMyTasks()

  if (tasks.length === 0) {
    return (
      <EmptyState
        title="No tasks yet"
        description="Add your first one above."
      />
    )
  }

  return (
    <ul aria-label="Tasks" className="divide-y rounded-md border">
      {tasks.map((task) => (
        <li key={task.id}>
          <Link
            href={`/tasks/${task.id}`}
            className="hover:bg-muted block p-4 text-sm"
          >
            {task.title}
          </Link>
        </li>
      ))}
    </ul>
  )
}
