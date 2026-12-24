import { DetailSkeleton } from '@/features/tasks/components/detail-skeleton'
import { TaskDetail } from '@/features/tasks/components/task-detail'
import Link from 'next/link'
import { Suspense } from 'react'

export default function TaskPage({ params }: PageProps<'/tasks/[id]'>) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-6">
      <Link
        href="/tasks"
        className="text-sm underline-offset-4 hover:underline"
      >
        Back to tasks
      </Link>
      <Suspense fallback={<DetailSkeleton />}>
        {params.then(({ id }) => (
          <TaskDetail id={id} />
        ))}
      </Suspense>
    </main>
  )
}
