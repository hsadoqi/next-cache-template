// src/app/(app)/tasks/[id]/page.tsx
import { DetailSkeleton } from '@/features/tasks/components/detail-skeleton'
import { TaskDetail } from '@/features/tasks/components/task-detail'
import { Suspense } from 'react'

export default function TaskPage({ params }: PageProps<'/tasks/[id]'>) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      {params.then(({ id }) => (
        <TaskDetail id={id} />
      ))}
    </Suspense>
  )
}
