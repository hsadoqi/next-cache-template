import { LoadingState } from '@/components/feedback/loading-state'
import { NewTaskForm } from '@/features/tasks/components/new-task-form'
import { TaskList } from '@/features/tasks/components/task-list'
import { Suspense } from 'react'

export default function TasksPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
      <h1 className="text-3xl font-bold">Tasks</h1>
      <NewTaskForm />
      <Suspense fallback={<LoadingState title="Loading tasks…" />}>
        <TaskList />
      </Suspense>
    </main>
  )
}
